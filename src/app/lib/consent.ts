// Consentimento de cookies e rastreamento (LGPD, art. 7º I e 8º).
//
// Regra: nada além do essencial é carregado antes do aceite. Hoje o único rastreador
// possível é o Google Analytics 4, e só carrega se o visitante aceitar "Estatísticas". Recusar é tão fácil quanto aceitar e pode ser
// mudado a qualquer momento pelo link "Preferências de cookies" do rodapé.

export interface ConsentState {
  v: number;            // versão do texto/categorias; se mudar, pedimos de novo
  analytics: boolean;
  ts: string;           // quando a escolha foi feita (prova do consentimento)
}

// ID do projeto no Microsoft Clarity (mapa de calor; público, não é segredo). VITE_CLARITY_ID sobrescreve o padrão;
// VITE_CLARITY_ID=off desliga o Clarity por completo.
const DEFAULT_CLARITY_ID = 'zks5dfvczh';
const envClarityId = (import.meta.env.VITE_CLARITY_ID as string | undefined)?.trim();
export const CLARITY_ID: string = envClarityId === 'off' ? '' : envClarityId || DEFAULT_CLARITY_ID;

// Ao ligar o Clarity a versão sobe, para o aviso pedir o aceite de novo com o texto atualizado.
export const CONSENT_VERSION = CLARITY_ID ? 2 : 1;
const KEY = 'ivana-consent';
export const CONSENT_EVENT = 'ivana:consent';
export const OPEN_PREFS_EVENT = 'ivana:open-cookie-prefs';

// ID de medição do GA4 (público, não é segredo). VITE_GA_ID no build sobrescreve o padrão;
// para desligar o rastreamento por completo, defina VITE_GA_ID=off.
const DEFAULT_GA_ID = 'G-1MFXBHFE71';
const envGaId = (import.meta.env.VITE_GA_ID as string | undefined)?.trim();
export const GA_ID: string = envGaId === 'off' ? '' : envGaId || DEFAULT_GA_ID;

/** Só há o que consentir se algum rastreador estiver configurado. */
export const hasTrackers = (): boolean => GA_ID.length > 0 || CLARITY_ID.length > 0;

// Cópia em memória: vale quando o navegador bloqueia o localStorage (só nesta visita).
let memoryConsent: ConsentState | null = null;

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return memoryConsent;
    const c = JSON.parse(raw) as ConsentState;
    // vale por 12 meses; depois pedimos de novo
    const fresh = Date.now() - new Date(c.ts).getTime() < 365 * 24 * 3600 * 1000;
    return c.v === CONSENT_VERSION && fresh ? c : memoryConsent;
  } catch {
    return memoryConsent;
  }
}

export function saveConsent(analytics: boolean): ConsentState {
  const state: ConsentState = { v: CONSENT_VERSION, analytics, ts: new Date().toISOString() };
  memoryConsent = state;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // armazenamento bloqueado: vale só nesta visita
  }
  applyConsent(state);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  return state;
}

export const openCookiePreferences = () => window.dispatchEvent(new Event(OPEN_PREFS_EVENT));

// ─── Google Analytics 4 (Consent Mode v2, começa negado) ────────────────────

type GtagFn = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

let gaLoaded = false;

function ensureGtag(): GtagFn {
  window.dataLayer = window.dataLayer ?? [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  return window.gtag;
}

const gaDisableKey = () => `ga-disable-${GA_ID}`;

function loadGA() {
  if (gaLoaded || !GA_ID) return;
  gaLoaded = true;
  const gtag = ensureGtag();
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  // O aceite é aplicado ANTES do config: assim o primeiro page_view já sai com consentimento.
  gtag('consent', 'update', { analytics_storage: 'granted' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
}

function clearGACookies() {
  const host = location.hostname;
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (name === '_ga' || name.startsWith('_ga_') || name === '_gid') {
      for (const domain of [host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
      }
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
}

// ─── Microsoft Clarity (mapa de calor e gravações; só com o aceite de "Estatísticas") ──────

let clarityLoaded = false;

function loadClarity() {
  if (clarityLoaded || !CLARITY_ID) return;
  clarityLoaded = true;
  // Snippet oficial do Clarity, sem alterar o comportamento.
  window.clarity =
    window.clarity ||
    function (...args: unknown[]) {
      (window.clarity!.q = window.clarity!.q || []).push(args);
    };
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`;
  document.head.appendChild(s);
  // Consent Mode v2 do Clarity: só estatística; publicidade sempre negada.
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
}

function clearClarityCookies() {
  const host = location.hostname;
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (name === '_clck' || name === '_clsk' || name === 'CLID' || name === 'MUID') {
      for (const domain of [host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
      }
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
}

function applyClarity(state: ConsentState | null) {
  if (!CLARITY_ID) return;
  if (state?.analytics) {
    if (clarityLoaded) window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    else loadClarity();
  } else if (clarityLoaded) {
    window.clarity?.('consent', false); // encerra a sessão e apaga os cookies do Clarity
    clearClarityCookies();
  }
}

export function applyConsent(state: ConsentState | null) {
  applyClarity(state);
  if (!GA_ID) return;
  if (state?.analytics) {
    (window as unknown as Record<string, unknown>)[gaDisableKey()] = false;
    if (gaLoaded) ensureGtag()('consent', 'update', { analytics_storage: 'granted' });
    else loadGA();
  } else if (gaLoaded) {
    // Retirada do consentimento: para toda coleta (flag oficial do Google) e apaga os cookies.
    (window as unknown as Record<string, unknown>)[gaDisableKey()] = true;
    ensureGtag()('consent', 'update', { analytics_storage: 'denied' });
    clearGACookies();
  }
}

/** Chamado uma vez ao abrir a página: reaplica a escolha já guardada. */
export function initConsent() {
  applyConsent(readConsent());
}
