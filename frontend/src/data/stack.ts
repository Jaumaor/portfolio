/** Nomes de ícone mapeados para lucide-react em Stack.tsx. */
export type StackIcon =
  | 'code'
  | 'database'
  | 'table'
  | 'sigma'
  | 'chart'
  | 'brain'
  | 'server'
  | 'flask'
  | 'api'
  | 'map'
  | 'git'
  | 'container'
  | 'terminal'
  | 'sparkles'
  | 'search'
  | 'link'
  | 'network'
  | 'workflow'
  | 'layout'
  | 'zap'
  | 'palette'
  | 'check'
  | 'bug'
  | 'report';

export interface StackItem {
  name: string;
  icon: StackIcon;
  /** Aprendizado em andamento — recebe o selo "EM ESTUDO". */
  studying?: boolean;
}

export interface StackRow {
  label: string;
  /** Segundos por ciclo. */
  duration: number;
  direction: 'left' | 'right';
  items: StackItem[];
}

export const stackSection = {
  eyebrow: 'Stack',
  title: 'Ferramentas que uso — e as que estou aprendendo.',
  intro:
    'Itens com o selo EM ESTUDO são aprendizado em andamento: já pratico, mas ainda não usei em produção.',
  studyingBadge: 'Em estudo',
} as const;

export const stackRows: StackRow[] = [
  {
    label: 'Qualidade e testes',
    duration: 22,
    direction: 'right',
    items: [
      { name: 'pytest', icon: 'check' },
      { name: 'Testes de API', icon: 'api' },
      { name: 'Testes funcionais', icon: 'bug' },
      { name: 'Relatórios de qualidade', icon: 'report' },
      { name: 'Melhoria de processos', icon: 'workflow' },
      { name: 'Qualidade de dados', icon: 'table' },
      { name: 'CRISP-DM', icon: 'workflow' },
    ],
  },
  {
    label: 'Linguagens e dados',
    duration: 25,
    direction: 'left',
    items: [
      { name: 'Python', icon: 'code' },
      { name: 'SQL', icon: 'database' },
      { name: 'TypeScript', icon: 'code' },
      { name: 'JavaScript', icon: 'code' },
      { name: 'PHP', icon: 'code' },
      { name: 'Pandas', icon: 'table' },
      { name: 'NumPy', icon: 'sigma' },
      { name: 'scikit-learn', icon: 'brain' },
    ],
  },
  {
    label: 'Back-end e infra',
    duration: 32,
    direction: 'right',
    items: [
      { name: 'FastAPI', icon: 'zap' },
      { name: 'Flask', icon: 'flask' },
      { name: 'REST APIs', icon: 'api' },
      { name: 'PostgreSQL', icon: 'database' },
      { name: 'PostGIS', icon: 'map' },
      { name: 'Git', icon: 'git' },
      { name: 'Docker', icon: 'container' },
      { name: 'Linux', icon: 'terminal' },
    ],
  },
  {
    label: 'IA e front-end',
    duration: 20,
    direction: 'left',
    items: [
      { name: 'LLM APIs (Claude / OpenAI / Gemini)', icon: 'sparkles', studying: true },
      { name: 'RAG', icon: 'search', studying: true },
      { name: 'LangChain', icon: 'link', studying: true },
      { name: 'Clustering', icon: 'network' },
      { name: 'React', icon: 'layout' },
      { name: 'HTMX', icon: 'server' },
      { name: 'Tailwind', icon: 'palette' },
    ],
  },
];
