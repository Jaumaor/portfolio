export interface ExperienceBullet {
  text: string;
  /** Destaque visual com troféu (prêmio/indicação). */
  award?: boolean;
}

export interface Experience {
  period: string;
  organization: string;
  role: string;
  bullets: ExperienceBullet[];
}

export const experienceSection = {
  eyebrow: 'Experiência',
  title: 'Trajetória',
  awardBadge: 'Prêmio IEL',
} as const;

export const experiences: Experience[] = [
  {
    period: 'Mai 2025 – Jun 2026',
    organization: 'TEIÚ Indústria e Comércio',
    role: 'Estagiário — Sistemas de Informação, QA e Projetos',
    bullets: [
      { text: 'Melhoria de processos e garantia de qualidade (QA) em sistemas internos' },
      { text: 'Estruturação de fluxos e acompanhamento de projetos de tecnologia' },
      { text: 'Relatórios técnicos de qualidade para apoio à decisão' },
      { text: 'Indicado ao Prêmio IEL de Talentos pelas melhorias geradas', award: true },
    ],
  },
  {
    period: 'Ago 2025 – Jul 2026',
    organization: 'PET Saúde Digital',
    role: 'Estudante Pesquisador e Monitor',
    bullets: [
      { text: 'Engenharia de dados e desenvolvimento de software para saúde digital' },
      { text: 'Pipelines de limpeza, criação de atributos e gestão de bases' },
      { text: 'Indicadores e relatórios para a coordenação do projeto' },
    ],
  },
  {
    period: 'Ago 2023 – Ago 2024',
    organization: 'INSS',
    role: 'Estagiário Administrativo',
    bullets: [
      { text: 'Digitalização e controle de arquivos da unidade' },
      { text: 'Planilhas de controle e acompanhamento de fluxos internos' },
    ],
  },
];
