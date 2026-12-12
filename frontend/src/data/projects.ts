export interface ProjectLink {
  label: string;
  /** null = link ainda não disponível; o botão não é renderizado. */
  href: string | null;
  kind: 'repo' | 'live' | 'details';
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  id: string;
  label: string;
  title: string;
  subtitle?: string;
  description: string;
  tags: string[];
  metrics?: ProjectMetric[];
  links: ProjectLink[];
  /** Card de destaque: largura total, altura dupla e visualização própria. */
  featured?: boolean;
  /** Carimbo do "relatório de inspeção" do projeto. */
  stamp: { text: string; tone: 'pass' | 'signal' };
}

export const projectsSection = {
  eyebrow: 'Projetos',
  title: 'Projetos selecionados',
  intro:
    'Ciência de dados aplicada à saúde pública, uma ferramenta de rastreamento de bugs, uma simulação industrial em 3D e plataformas para clientes reais: uma entregue e outra em desenvolvimento.',
  clusterCaption: 'Visualização: pontos dispersos se agrupando nos 3 perfis de risco do SENTINELA.',
  clusterLabels: ['perfil 1', 'perfil 2', 'perfil 3'],
  /** Cabeçalho de cada card: "Relatório nº 001". */
  reportLabel: 'Relatório nº',
  metricsLabel: 'Medições',
  stackLabel: 'Componentes',
} as const;

export const projects: Project[] = [
  {
    id: 'sentinela',
    featured: true,
    stamp: { text: 'Aprovado', tone: 'pass' },
    label: 'Projeto de conclusão de curso · Artigo em preparação',
    title: 'SENTINELA',
    subtitle:
      'Sistema de apoio à decisão para rastreio de risco relacionado à obesidade em idosos na Atenção Primária',
    description:
      'Pipeline completo de ciência de dados sobre 772 registros reais do e-SUS (2019–2024) do município de Vitória da Conquista. Clustering não supervisionado com K-Prototypes e distância de Gower para dados mistos, resultando em 3 perfis de risco interpretáveis clinicamente. Análise territorial por microárea com PostGIS, cobrindo 79,5% da base. Metodologia CRISP-DM, back-end em FastAPI e interface em HTMX.',
    tags: [
      'Python',
      'scikit-learn',
      'K-Prototypes',
      'FastAPI',
      'PostgreSQL/PostGIS',
      'HTMX',
      'CRISP-DM',
      'Geoprocessamento',
    ],
    metrics: [
      { value: '772', label: 'registros' },
      { value: '3', label: 'perfis' },
      { value: '79,5%', label: 'cobertura' },
    ],
    links: [
      { label: 'Repositório', href: 'https://github.com/Jaumaor/sad-obesidade-idosos', kind: 'repo' },
      { label: 'Ver detalhes', href: null, kind: 'details' }, // TODO: página ou artigo com detalhes
    ],
  },
  {
    id: 'inspector',
    stamp: { text: 'Concluído', tone: 'pass' },
    label: 'Ferramenta de QA · Criada durante o estágio',
    title: 'Inspector — Rastreamento de Bugs',
    description:
      'Sistema para registrar e acompanhar bugs: cada registro tem projeto, stack, severidade, status, passos para reproduzir e evidência em imagem ou vídeo, com filtros e busca. Feito com atenção à segurança: senhas com bcrypt, sessão JWT em cookie httpOnly, queries parametrizadas, rate limit no login e recuperação de senha com token de uso único.',
    tags: ['React', 'Node.js', 'Express', 'PostgreSQL', 'JWT', 'Tailwind CSS'],
    metrics: [
      { value: '17', label: 'rotas na API' },
      { value: '4', label: 'filtros' },
    ],
    links: [{ label: 'Repositório', href: 'https://github.com/Jaumaor/inspector', kind: 'repo' }],
  },
  {
    id: 'robo-paletizador-3d',
    stamp: { text: 'Simulado', tone: 'signal' },
    label: 'Simulação industrial 3D · Projeto em dupla',
    title: 'Robô Paletizador 3D',
    description:
      'Simulador em Unity para montar receitas de paletização: define as medidas da caixa em milímetros, posiciona as caixas no pallet camada por camada, copia camadas já montadas e salva ou carrega a receita em JSON com os parâmetros dos eixos do robô.',
    tags: ['Unity 6', 'C#', 'URP', 'JSON', 'Simulação 3D'],
    links: [
      { label: 'Repositório', href: 'https://github.com/Jaumaor/robo-paletizador-3d', kind: 'repo' },
    ],
  },
  {
    id: 'aprender-eletrica',
    stamp: { text: 'Entregue', tone: 'pass' },
    label: 'Projeto comercial · Entregue',
    title: 'Aprender Elétrica — Plataforma de Cursos',
    description:
      'Plataforma de ensino a distância desenvolvida do zero para um cliente real: catálogo de cursos, player integrado à CDN de vídeo Bunny.net, área administrativa e deploy em produção.',
    tags: ['React', 'TypeScript', 'PHP', 'Bunny.net CDN', 'Deploy'],
    links: [{ label: 'aprendereletrica.com', href: 'https://aprendereletrica.com', kind: 'live' }],
  },
  {
    id: 'de-carona-com-voador',
    stamp: { text: 'Em construção', tone: 'signal' },
    label: 'Projeto comercial · Em desenvolvimento',
    title: 'Biblioteca de Vídeos Aéreos',
    description:
      'Biblioteca pública de vídeos aéreos organizados por cidade: assistir é grátis, e o arquivo original pode ser baixado com um apoio via Pix. API REST em PHP sem framework, pagamento pelo Mercado Pago com webhook assinado e reconciliação de pedidos, link de download com token, vídeos servidos pela Bunny.net e painel administrativo.',
    tags: ['React', 'TypeScript', 'PHP', 'MySQL', 'Mercado Pago (Pix)', 'Bunny.net CDN'],
    links: [
      { label: 'Repositório', href: 'https://github.com/Jaumaor/de-carona-com-voador', kind: 'repo' },
    ],
  },
];
