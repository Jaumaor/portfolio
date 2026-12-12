import type { TerminalBlock } from '@/components/ui/TerminalBox';

export interface Stat {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
}

export const about = {
  eyebrow: 'Sobre',
  title: 'Qualidade de software com olhar de dados.',
  /**
   * Trechos entre {{chaves duplas}} viram palavras-chave destacadas, com
   * sublinhado animado.
   */
  paragraphs: [
    'Sou bacharel em Sistemas de Informação pelo IFBA (2022–2026), em Vitória da Conquista, e trabalho na interseção entre {{qualidade de software}}, automação e dados.',
    'Como estagiário de {{QA}} na TEIÚ, atuei na garantia de qualidade de sistemas internos e na melhoria de processos.',
    'No TCC construí o SENTINELA, um pipeline de {{machine learning}} sobre registros reais do e-SUS. Hoje busco uma vaga de QA Júnior com foco em {{automação}} e dados.',
  ],
  /** Crachá com a foto, no topo da coluna de texto. */
  badge: {
    label: 'Crachá · ID JHS-001',
    photoAlt: 'Foto de João Henrique Silva',
    name: 'João Henrique Silva',
    role: 'Analista de QA',
    access: 'Acesso: linha de inspeção',
  },
  terminal: {
    title: 'joao@portfolio — zsh',
    prompt: 'joao@portfolio:~$',
    blocks: [
      {
        command: 'whoami',
        output: '> Bacharel em Sistemas de Informação — IFBA (2022–2026)',
      },
      {
        command: 'cat focus.json',
        output: [
          '{',
          '  "area":       "QA, automação e dados",',
          '  "stack":      ["Python", "SQL", "pytest", "FastAPI"],',
          '  "aprendendo": ["RAG", "LangChain", "LLM APIs", "Cloud"],',
          '  "status":     "disponível para contratação"',
          '}',
        ].join('\n'),
      },
    ] satisfies TerminalBlock[],
  },
  stats: [
    { value: 772, label: 'registros analisados' },
    { value: 3, label: 'perfis de risco no TCC' },
    { value: 5, label: 'projetos no portfólio' },
    { value: 3, label: 'experiências profissionais' },
  ] as Stat[],
} as const;
