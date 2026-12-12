/**
 * Caça aos bugs: besouros escondidos pelas seções. Cada id aparece uma vez
 * na página (<HiddenBug id="…" />); achar todos mostra a mensagem final.
 */
export const bugIds = ['hero', 'sobre', 'stack', 'projetos', 'experiencia', 'contato'] as const;
export type BugId = (typeof bugIds)[number];

export const bugHunt = {
  bugLabel: 'Bug escondido — clique para capturar',
  caughtLabel: 'Bug capturado',
  counterLabel: (found: number, total: number) => `${found} de ${total} bugs encontrados`,
  hint: 'Há bugs escondidos nesta página.',
  doneTitle: 'Todos os bugs capturados!',
  doneText:
    'Você achou os 6. Esse é exatamente o meu trabalho — que tal conversarmos?',
  doneCta: 'Ir para o contato',
  dismiss: 'Fechar',
} as const;
