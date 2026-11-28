// "Sobre a Ivana Academy": identidade oficial da marca, relação entre os domínios, biografia da Ivana Lerea e dados
// de contato padronizados (nome, sede, telefone, e-mail, perfis). Brasil e Argentina na mesma página (language).
import { BookOpen, Globe, GraduationCap, Store, Users } from 'lucide-react';
import { Language } from '../classes/types';
import SiteNavbar from '../components/SiteNavbar';
import Footer from '../components/Footer';
import { company } from '../legal/company';
import { about_text } from '../lang/about_section';
import { InfoBlocks, Profile, Section, SectionHeader, ContactCta, whatsappHref } from '../ui';
import type { InfoBlockItem } from '../ui';

const T = {
  pt: {
    kicker: 'Sobre',
    h1: 'Ivana Academy',
    lead: 'Escola de artesanato profissional de Ivana Lerea: cursos presenciais em Florianópolis e online, de velas, saboaria, aromas e resinas, com certificado e foco em transformar a técnica em renda.',
    whoK: 'Quem somos',
    whoT: 'Uma marca, quatro endereços',
    whoS: 'Ivana Academy é o nome comercial de Ivana Lerea LTDA. Cada site cuida de uma parte da jornada da aluna e todos pertencem à mesma empresa.',
    domains: [
      { title: 'courses.ivana.academy', text: 'Site oficial dos cursos: apresentação de cada curso, agenda de turmas, conteúdo gratuito e cadastro de interesse (Brasil e Argentina).', href: company.site },
      { title: 'loja.ivana.academy', text: 'Loja do Brasil: reserva de vaga e compra dos cursos presenciais e dos produtos.', href: company.store },
      { title: 'tienda.ivana.academy', text: 'Tienda de Argentina: inscrição nas carreras online (tecnicaturas e profesorados).', href: company.tienda },
      { title: 'ivana.academy', text: 'Plataforma de ensino (Moodle): onde as alunas assistem às aulas e acessam materiais.', href: company.platform },
    ],
    bioK: 'A professora',
    bioT: 'Ivana Lerea',
    bioAlt: 'Ivana Lerea, fundadora da Ivana Academy',
    storyK: 'A história',
    storyT: 'Do turismo ao ensino do artesanato',
    story: [
      'Ivana Lerea faz artesanato a vida toda, mas esse não era o seu trabalho: ela trabalhava com hotelaria e turismo.',
      'Na pandemia, quando tudo fechou, ficou só com o artesanato e, aos poucos, começou a ensinar. Conheceu muitas mulheres que precisavam de uma renda extra e queriam aprender algum tipo de artesanato.',
      'Decidiu deixar a hotelaria e passou a se dedicar 100% às aulas. Hoje mora no Brasil, tem mais de seis anos de ensino e vê, em suas palavras, tantas vidas mudadas e atravessadas pelo artesanato.',
    ],
    factsT: 'Em poucas linhas',
    facts: [
      { title: 'Mais de 6 anos ensinando', text: 'Workshops e imersões presenciais em Florianópolis (sede), Balneário Camboriú, Rio de Janeiro, Curitiba e cidades da Argentina.' },
      { title: 'Mais de 3.000 alunas', text: 'Comunidade de mulheres empreendedoras do Brasil e da Argentina.' },
      { title: 'Cursos bilíngues', text: 'Aulas em português e em espanhol, pela mesma professora.' },
      { title: 'Certificado', text: 'Certificado da Ivana Academy nos cursos do Brasil; na Argentina, títulos do Conservatorio Grassi nas carreras online.' },
    ],
    dataK: 'Dados oficiais',
    dataT: 'Como falar e onde encontrar a gente',
    data: [
      ['Nome comercial', 'Ivana Academy'],
      ['Razão social', `${company.legalName} · CNPJ ${company.cnpj}`],
      ['Sede', 'Rua João Patrício, 109, Ingleses, Florianópolis, SC, Brasil'],
      ['Argentina', 'Atendimento e carreras online (Buenos Aires)'],
      ['WhatsApp Brasil', company.whatsappLabel],
      ['WhatsApp Argentina', company.ar.whatsappLabel],
      ['E-mail', company.email],
      ['Instagram', '@ivana.lerea.br'],
      ['YouTube', '@ivanalerea719'],
      ['TikTok', '@ivanalerea'],
    ] as [string, string][],
    ctaT: 'Quer conhecer os cursos?',
    ctaText: 'Veja a agenda de turmas ou fale com a equipe pelo WhatsApp.',
    cta: 'Falar no WhatsApp',
    ctaMsg: 'Olá! Vim pela página Sobre da Ivana Academy e gostaria de conhecer os cursos.',
    other: { href: '/es-ar/sobre-nosotros/', label: 'Español (Argentina)', lang: 'es-AR' },
  },
  es: {
    kicker: 'Sobre nosotros',
    h1: 'Ivana Academy',
    lead: 'Escuela de artesanías profesional de Ivana Lerea: carreras online con título del Conservatorio Grassi y cursos presenciales en Florianópolis, de velas, jabonería, aromas y resinas.',
    whoK: 'Quiénes somos',
    whoT: 'Una marca, cuatro direcciones',
    whoS: 'Ivana Academy es el nombre comercial de Ivana Lerea LTDA. Cada sitio cubre una parte del recorrido de la alumna y todos pertenecen a la misma empresa.',
    domains: [
      { title: 'courses.ivana.academy', text: 'Sitio oficial de los cursos: presentación de cada carrera, agenda, contenido gratuito y registro de interés (Argentina y Brasil).', href: company.site },
      { title: 'tienda.ivana.academy', text: 'Tienda de Argentina: inscripción en las carreras online (tecnicaturas y profesorados).', href: company.tienda },
      { title: 'loja.ivana.academy', text: 'Tienda de Brasil: reserva de lugar y compra de los cursos presenciales y productos.', href: company.store },
      { title: 'ivana.academy', text: 'Plataforma de enseñanza (Moodle): donde las alumnas ven las clases y acceden a los materiales.', href: company.platform },
    ],
    bioK: 'La profesora',
    bioT: 'Ivana Lerea',
    bioAlt: 'Ivana Lerea, fundadora de Ivana Academy',
    storyK: 'La historia',
    storyT: 'Del turismo a la enseñanza de las artesanías',
    story: [
      'Ivana Lerea hace artesanías desde siempre, pero ese no era su trabajo: trabajaba en hotelería y turismo.',
      'En la pandemia, cuando todo cerró, se quedó solo con las artesanías y, de a poco, empezó a enseñar. Conoció a muchas mujeres que necesitaban un ingreso extra y querían aprender algún tipo de artesanía.',
      'Decidió dejar la hotelería y se dedicó 100% a sus clases. Hoy vive en Brasil, tiene más de seis años de enseñanza y ve, en sus palabras, tantas vidas cambiadas y atravesadas por las artesanías.',
    ],
    factsT: 'En pocas líneas',
    facts: [
      { title: 'Más de 6 años enseñando', text: 'Workshops e inmersiones presenciales en Florianópolis (sede), Balneário Camboriú, Río de Janeiro, Curitiba y ciudades de Argentina.' },
      { title: 'Más de 3.000 alumnas', text: 'Comunidad de mujeres emprendedoras de Argentina y Brasil.' },
      { title: 'Cursos bilingües', text: 'Clases en español y en portugués, con la misma profesora.' },
      { title: 'Títulos y certificados', text: 'Títulos del Conservatorio Grassi en las carreras online de Argentina; certificado de Ivana Academy en los cursos de Brasil.' },
    ],
    dataK: 'Datos oficiales',
    dataT: 'Cómo hablarnos y dónde encontrarnos',
    data: [
      ['Nombre comercial', 'Ivana Academy'],
      ['Razón social', `${company.legalName} · CNPJ ${company.cnpj}`],
      ['Sede', 'Rua João Patrício, 109, Ingleses, Florianópolis, SC, Brasil'],
      ['Argentina', 'Atención y carreras online (Buenos Aires)'],
      ['WhatsApp Argentina', company.ar.whatsappLabel],
      ['WhatsApp Brasil', company.whatsappLabel],
      ['E-mail', company.ar.email],
      ['Instagram', '@ivana.lerea.br'],
      ['YouTube', '@ivanalerea719'],
      ['TikTok', '@ivanalerea'],
    ] as [string, string][],
    ctaT: '¿Querés conocer las carreras?',
    ctaText: 'Mirá la agenda de la cohorte o escribinos por WhatsApp.',
    cta: 'Hablar por WhatsApp',
    ctaMsg: 'Hola! Vi la página Sobre nosotros de Ivana Academy y quisiera conocer las carreras.',
    other: { href: '/pt-br/sobre/', label: 'Português (Brasil)', lang: 'pt-BR' },
  },
} as const;

const DOMAIN_ICONS = [Globe, Store, Store, GraduationCap];

export default function AboutApp({ language = 'pt' }: { language?: Language }) {
  const t = T[language];
  const bio = about_text[language];
  const wa = language === 'es' ? company.ar.whatsappUrl : company.whatsappUrl;

  const domainItems: InfoBlockItem[] = t.domains.map((d, i) => ({ icon: DOMAIN_ICONS[i], tint: i % 2 ? 'gold' : 'rose', title: d.title, text: d.text, href: d.href }));
  const factItems: InfoBlockItem[] = t.facts.map((f, i) => ({ icon: [BookOpen, Users, Globe, GraduationCap][i], tint: i % 2 ? 'gold' : 'rose', title: f.title, text: f.text }));

  return (
    <div className="min-h-screen bg-surface-cream text-gray-900 font-sans flex flex-col justify-between">
      <SiteNavbar />
      <main id="conteudo" tabIndex={-1} className="grow pt-28 focus:outline-none">
        <Section pad="md">
          <SectionHeader as="h1" kicker={t.kicker} title={t.h1} sub={t.lead} />
          <p className="text-center text-xs">
            <a href={t.other.href} hrefLang={t.other.lang} lang={t.other.lang} className="underline text-primary">{t.other.label}</a>
          </p>
        </Section>

        <Section bg="white" border="y" width="mid">
          <SectionHeader kicker={t.whoK} title={t.whoT} sub={t.whoS} />
          <InfoBlocks items={domainItems} layout="side" columns={2} />
        </Section>

        <Section width="mid">
          <Profile
            img={{ src: '/images/portfolio/ivana-servindo-cera.webp', alt: t.bioAlt }}
            kicker={t.bioK}
            title={t.bioT}
            text={`${bio.subtitle} ${bio.bio1} ${bio.bio2}`}
          />
        </Section>

        <Section bg="white" border="y" width="narrow">
          <SectionHeader kicker={t.storyK} title={t.storyT} />
          <div className="space-y-4 text-sm md:text-base text-on-surface-variant leading-relaxed">
            {t.story.map((para) => <p key={para}>{para}</p>)}
          </div>
        </Section>

        <Section width="mid">
          <SectionHeader title={t.factsT} />
          <InfoBlocks items={factItems} layout="side" columns={2} />
        </Section>

        <Section id="dados" bg="white" border="y" width="narrow">
          <SectionHeader kicker={t.dataK} title={t.dataT} />
          <dl className="bg-white border border-muted rounded-2xl divide-y divide-muted text-sm">
            {t.data.map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-3 gap-1 px-5 py-3">
                <dt className="font-mono text-xs font-bold uppercase tracking-wider text-primary">{k}</dt>
                <dd className="sm:col-span-2 text-gray-800">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-5 text-xs" aria-label={t.dataT}>
            <li><a className="underline text-primary inline-flex min-h-11 items-center" href={company.social.instagram} target="_blank" rel="noreferrer me">Instagram</a></li>
            <li><a className="underline text-primary inline-flex min-h-11 items-center" href={company.social.youtube} target="_blank" rel="noreferrer me">YouTube</a></li>
            <li><a className="underline text-primary inline-flex min-h-11 items-center" href={company.social.tiktok} target="_blank" rel="noreferrer me">TikTok</a></li>
          </ul>
        </Section>

        <ContactCta tone="cream" title={t.ctaT} text={t.ctaText} action={{ label: t.cta, href: whatsappHref(wa, t.ctaMsg) }} />
      </main>
      <Footer />
    </div>
  );
}
