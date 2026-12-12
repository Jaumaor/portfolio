export interface EducationItem {
  /** Tipo exibido no rótulo mono (Graduação, Curso, Certificação…). */
  kind: string;
  title: string;
  institution: string;
  /** Período ou carga horária. */
  meta: string;
  description?: string;
}

export const educationSection = {
  eyebrow: 'Formação',
  title: 'Formação e certificações',
  languagesLabel: 'Idiomas',
} as const;

/**
 * Para adicionar uma certificação (IA generativa, cloud…), basta incluir um
 * item no array — o grid se ajusta sozinho.
 */
export const education: EducationItem[] = [
  {
    kind: 'Graduação',
    title: 'Bacharelado em Sistemas de Informação',
    institution: 'IFBA',
    meta: '2022–2026',
  },
  {
    kind: 'Curso',
    title: 'Análise de Dados com Python',
    institution: 'IFBA',
    meta: '60h',
    description: 'Pandas, NumPy, visualização e automação de rotinas de análise.',
  },
  {
    kind: 'Curso',
    title: 'Como Dominar a Qualidade do Software do Início ao Fim',
    institution: 'Udemy · Code Like a Tester',
    meta: '7h · 2025',
    description: 'Qualidade de software além do teste: processos, prevenção de defeitos e o papel do QA no ciclo de desenvolvimento.',
  },
  {
    kind: 'Curso',
    title: 'Curso de Python 3 do básico ao avançado',
    institution: 'Udemy · Luiz Otávio Miranda',
    meta: '141,5h · 2024',
    description: 'POO, testes e TDD, automação com Selenium, Regex e design patterns.',
  },
  {
    kind: 'Curso',
    title: 'Git e GitHub do básico ao avançado',
    institution: 'Udemy · Hora de Codar',
    meta: '9,5h · 2024',
    description: 'Controle de versão, branches, fluxo com GitHub, Gist e GitHub Pages.',
  },
];
