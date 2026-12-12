/**
 * Dados pessoais e textos globais do site. Nenhum componente deve conter
 * strings de conteúdo — tudo que aparece na tela sai daqui ou dos outros
 * arquivos de src/data.
 */

export interface LinkTarget {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  initials: string;
  role: string;
  location: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
  github: string | null;
  linkedin: string | null;
  /** null = currículo ainda não publicado; o botão de download não é exibido. */
  resumeUrl: string | null;
  avatarUrl: string | null;
  languages: readonly string[];
  objective: string;
}

export const profile: Profile = {
  name: 'João Henrique Silva',
  initials: 'JHS',
  role: 'QA · Automação e Dados',
  location: 'Vitória da Conquista, Bahia, Brasil',
  email: 'joaohenriquejao21@gmail.com',
  phoneDisplay: '+55 (77) 9 8851-8436',
  phoneHref: 'tel:+5577988518436',
  whatsappHref: 'https://wa.me/5577988518436',
  github: 'https://github.com/Jaumaor',
  linkedin: null, // sem perfil no LinkedIn; o canal não é exibido
  resumeUrl: '/curriculo.pdf', // gerado a partir de scripts/curriculo.html
  avatarUrl: '/avatar.webp',
  languages: ['Português (nativo)', 'Inglês (intermediário, leitura técnica fluente)'],
  objective:
    'Vaga de QA Júnior — foco em automação com Python, qualidade de dados e testes de API',
};

export const hero = {
  label: 'Sistemas de Informação · IFBA · Vitória da Conquista, BA',
  roles: ['Analista de QA', 'Automação com Python', 'Qualidade de Dados'],
  description:
    'Garanto que sistemas e dados funcionem como deveriam: QA na prática, automação de rotinas com Python e análise de dados para apoiar decisões.',
  primaryCta: { label: 'Ver projetos', href: '#projetos' } satisfies LinkTarget,
  secondaryCta: { label: 'Baixar currículo', href: profile.resumeUrl },
  githubLabel: 'GitHub',
} as const;

/** Linha de inspeção 3D do hero e o painel ao lado dela. */
export const inspectionLine = {
  sceneDescription:
    'Animação: caixas com o nome de cada habilidade passam por uma esteira e pela estação de inspeção "Inspector". As aprovadas são empilhadas por um braço robótico; as caixas marcadas como bug são descartadas.',
  annotation: ['↗ cada caixa é uma skill.', 'bug não passa do Inspector.'],
  panelTitle: 'Painel · Inspector',
  panelLabel: 'Painel da linha de inspeção',
  running: 'rodando',
  paused: 'pausada',
  counters: { inspected: 'inspecionadas', approved: 'aprovadas', caught: 'bugs barrados' },
  waiting: 'aguardando o primeiro lote…',
  approvedVerdict: 'APROVADO',
  caughtVerdict: 'BARRADO',
  invite: 'tente passar um bug pela linha.',
  injected: (lot: string) => `bug injetado no lote #${lot}…`,
  caught: (lot: string) => `seu bug (#${lot}) foi barrado. ninguém passa.`,
  injectButton: 'Injetar um bug',
} as const;

export const footer = {
  builtWith: 'Construído com React, Three.js e FastAPI — e inspecionado antes de subir.',
  backToTop: 'Voltar ao topo',
  rights: 'João Henrique Silva',
} as const;

export const ui = {
  skipToContent: 'Pular para o conteúdo',
  openMenu: 'Abrir menu',
  closeMenu: 'Fechar menu',
  mainNav: 'Navegação principal',
  mobileNav: 'Menu de navegação',
  wireframeOn: 'Modo wireframe ativado — grid e componentes visíveis por 5 segundos.',
  wireframeBadge: 'wireframe · componentes',
  notFoundLabel: 'Erro 404 · lote não encontrado',
  notFoundTitle: 'Esse lote não passou pela linha.',
  notFoundText: 'O endereço acessado não existe. Volte para a página inicial do portfólio.',
  notFoundCta: 'Ir para o início',
} as const;
