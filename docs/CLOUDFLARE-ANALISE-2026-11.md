# Análise Cloudflare — ivana.academy (29/10 a 28/11/2026)

Fonte: exportações do painel Analytics (tráfego, visitantes, segurança, desempenho, cache, origem, DNS) em `~/Downloads/cloudflare`.
A zona `ivana.academy` serve vários projetos (Moodle, n8n, Typebot, MinIO, etc.); o foco aqui é a landing (`courses.ivana.academy`).

## O que os números dizem

| Achado | Dado | Leitura |
|---|---|---|
| "Visitas" infladas por monitoramento | 641k visitas; Uptime-Kuma = 659k + 115k requisições; IP 137.131.141.93 (a própria VPS) = 809k | ~85–90% do tráfego é o Uptime-Kuma batendo no domínio público. Visitas reais: Chrome/Safari/Instagram etc. somam poucas dezenas de milhares. **Não usar o Cloudflare Analytics para medir público; usar GA4 e, agora, Clarity.** |
| Origem inacessível | 520 = 109,9k (8% de 5xx); "connection failed" 110,6k; alcance da origem 91,14% | Falhas de conexão com a VPS, com pico em 26–27/11. O erro de aplicação é só 0,06%. Cruzar por host (filtrar status 520 por `Host` no painel) para ver quais serviços ficam fora do ar. Provável: monitores apontando para serviços parados ou reinícios da VPS. |
| Cache 4,19% | HTML = 930k requisições sem cache; estáticos já cacheiam | A Cloudflare não cacheia HTML por padrão. Na landing, TTFB já é ~100 ms; uma Cache Rule para `courses.ivana.academy` (HTML, TTL curto + purge no deploy) é opcional. |
| 404 em massa | 126k 404 vindos da origem | Parte é varredura de bots (`wp-config.php.bak`, `/api/auth/signin`). Parte pode ser link antigo. |
| URLs `.html` com tráfego | `/curso-velas-oratorio.html` 3,2k, `/curso-saboaria-extrat….html` 3,2k, `/curso-imersao-velas.html` 2,35k | **Não são 404 nem URLs antigas:** são as páginas de produto da loja Magento (`loja.ivana.academy`), que respondem 200. O primeiro diagnóstico testou o host errado (`ivana.academy`, o Moodle). Não há redirect a fazer. A loja recebe tráfego real: 3 mil acessos por curso. |
| Instagram | 27k requisições de navegador Instagram; `/pt-br/links/` 10k | A bio é um canal real: a página de links tem de ser perfeita no celular (ótimo alvo para o mapa de calor). |
| Bots e segurança | 11,25k bloqueios (managed rules), scanner `TLM-Audit-Scanner/2.0` (29,7k), IPs 45.148.10.x e 34.21.x | WAF funcionando. Sem regras customizadas nem rate limiting: vale rate limit em `/login`, `/signin`, `/register` (43k acessos cada). |
| Países | Brasil 98% das visitas; Argentina 10k | Condiz com o foco. |
| Sem Cloudflare Web Analytics por host | — | Para a landing, olhar o GA4 (propriedade LandingPages). |

## Pendências sugeridas (por prioridade)

1. Investigar os 520 por host e a causa dos picos de 26–27/11 (VPS/Docker/Nginx).
2. Descobrir de onde vêm os 126k 404 (filtrar por host no painel; parte é varredura de bots).
3. Uptime-Kuma: ver seção abaixo.
4. Rate limiting nas rotas de login (Cloudflare WAF).
5. (Opcional) Cache Rule do HTML da landing.

## Cloudflare AI Search (busca pública para agentes de IA)

Instância: `822fd917-a642-4323-92a3-956b1af19196.search.ai.cloudflare.com` (testada em 28/11: responde sem autenticação).
Indexa as páginas de `courses.ivana.academy` com `title`, `description` e `image` como metadados.

| Endpoint | Uso |
|---|---|
| `POST /search` | Busca híbrida (vetorial + palavra-chave). Devolve trechos (`chunks`) com `score` e `item.key` (URL) e metadados. Não gasta modelo de geração. |
| `POST /chat/completions` | Resposta pronta em linguagem natural, com citação dos trechos (modelo Llama 3.3 70B). **Consome o plano de IA da conta (neurons).** |
| `/mcp` | Servidor MCP com a ferramenta `search` (parâmetros: `query`, `retrieval_type` vector/keyword/hybrid, `max_num_results` até 50, `match_threshold`, `filters` por metadado, `context_expansion`). |

Exemplos:

```bash
B=https://822fd917-a642-4323-92a3-956b1af19196.search.ai.cloudflare.com
# busca
curl -s $B/search -H 'content-type: application/json' \
  -d '{"query":"curso de velas online","max_num_results":5}'
# resposta pronta
curl -s $B/chat/completions -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"Quanto custa o curso online de velas?"}]}'
# conectar no Claude Code
claude mcp add --transport http ivana-busca $B/mcp
```

Como explorar:
- **Claude Code / Claude Desktop / Cursor:** adicionar o `/mcp` como servidor remoto. Qualquer agente passa a consultar o conteúdo oficial com URL de origem.
- **n8n / Typebot (já na VPS):** nó HTTP chamando `/search` para o bot de WhatsApp responder preço e agenda com base no site, sem duplicar dados.
- **Widget de busca/assistente no site:** chamar `/search` do navegador (CORS a confirmar) ou, melhor, por um Worker intermediário.
- **Auditoria de conteúdo:** consultar perguntas reais de clientes e ver se a página certa vem em 1º lugar (relevância baixa = conteúdo fraco ou ausente).

Pontos de atenção encontrados no teste:
- O índice tem **trechos duplicados** e **blocos de JSON-LD** como conteúdo; a página `/pt-br/interesse/` está com título genérico "Ivana Academy". Páginas sem `<title>` próprio perdem relevância.
- O endpoint é público; limites e cobrança ficam com a Cloudflare (ver seção no fim deste arquivo).
- Preço aparece no índice porque está nas páginas online; a agenda/preços da Argentina ficam só na tienda (decisão já documentada em `llms.txt`).
- `llms.txt` já lista as páginas principais; acrescentar a URL do MCP/busca quando for oficial.

## Microsoft Clarity (mapa de calor)

Implementado em `src/app/lib/consent.ts`: carrega **somente após o aceite de "Estatísticas"** (Consent Mode v2 do Clarity, publicidade sempre negada), apaga cookies ao retirar o aceite, com o ID `zks5dfvczh` já como padrão no arquivo (`VITE_CLARITY_ID=off` desliga).
Com o Clarity ligado, `CONSENT_VERSION` é 2 (o aviso de cookies é exibido de novo). Textos do banner e das políticas (pt e es) já foram atualizados.

Após o deploy:
1. Projeto já criado no Clarity (ID `zks5dfvczh`), não precisa de variável de ambiente.
3. No painel do Clarity: *Settings › Masking* = **Strict** ou Balanced (os formulários coletam nome, e-mail e telefone), e conectar ao GA4.
4. Deixar coletar 30 dias e então olhar: Dashboard › Heatmaps (cliques e rolagem), Rage/Dead clicks, e filtros por página (`/pt-br/`, `/pt-br/links/`, cursos, `/es-ar/carreras/*`) e por dispositivo (mobile é o que importa).
5. Critério de corte sugerido: seção abaixo de 10% de alcance de rolagem e sem cliques → candidata a sair; botão com cliques mortos → corrigir.

## Fonte preferencial do Google

Adicionado no rodapé (todas as páginas, pt e es) o link
`https://www.google.com/preferences/source?q=courses.ivana.academy`, o *deeplink* oficial: não carrega script de terceiros, então não afeta consentimento nem a regra de não colocar scripts externos no HTML.
Para o botão oficial (`publisher.js`) seria preciso carregar script do Google; não foi adotado.

Limites a ter em conta:
- Funciona em nível de domínio/subdomínio (`courses.ivana.academy` serve; `/pt-br/` não).
- O benefício (selo em "Top Stories", AI Mode e AI Overviews) vale para conteúdo noticioso. Uma loja de cursos pode não ser elegível; testar se `courses.ivana.academy` aparece em google.com/preferences/source.
- Para AI Overviews/AI Mode, o site precisa constar nos recursos de IA generativa do Search Console.
- Para valer de verdade, divulgar o link nas redes e na newsletter, não só no rodapé.

## Uptime-Kuma (ruído nas métricas)

O Kuma roda na própria VPS (137.131.141.93) e checa os serviços pela URL pública, então cada checagem passa pela Cloudflare e conta como visita/tráfego (cerca de 775 mil requisições em 30 dias, sobretudo em `/`). Isso não está neste repositório; o ajuste é na configuração do Kuma:
1. **Checar por dentro:** trocar a URL de cada monitor pelo endereço interno da rede Docker (ex.: `http://nginx/health`, `http://n8n:5678/healthz`); nada passa pela Cloudflare e some das métricas.
2. **Manter uma checagem pública só por serviço crítico** (landing e Moodle), com intervalo de 5 min ou mais e apontando para um endpoint leve (`/health` na landing), nunca para `/`.
3. **Se quiser manter tudo como está:** o ruído é identificável pelo User-Agent `Uptime-Kuma/*`. No painel da Cloudflare dá para filtrar com `User Agent não contém Uptime-Kuma`; para parar de gerar 520 de monitores de serviços parados, pausar esses monitores.
Observação: o Kuma checando por dentro deixa de detectar falha da Cloudflare/DNS/túnel; por isso o item 2.

## Sobre o endpoint público do AI Search
Os limites de uso e a cobrança são controlados pela Cloudflare no seu plano. O que continua sendo seu é acompanhar o consumo no painel (AI Search › uso) e, se abusarem do `/chat/completions`, desligar esse endpoint ou restringir por WAF. Para consulta de agentes, `/search` e `/mcp` já bastam.
