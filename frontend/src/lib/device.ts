type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/**
 * Decide se a linha de inspeção 3D do hero deve carregar. Fica de fora com
 * economia de dados ligada, em aparelhos bem fracos ou sem WebGL — nesses
 * casos o hero mostra só o texto.
 */
export function canRender3D(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as NavigatorWithHints;

  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 3) return false;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4) return false;

  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
