export interface NavItem {
  /** id da <section> correspondente. */
  id: string;
  label: string;
}

/**
 * Ordem das seções da página (sem o chat "Pergunte ao João", previsto para a
 * fase 2). O índice também define a alternância de fundo deep/void.
 */
export const navItems: readonly NavItem[] = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'stack', label: 'Stack' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'experiencia', label: 'Experiência' },
  { id: 'formacao', label: 'Formação' },
  { id: 'contato', label: 'Contato' },
];
