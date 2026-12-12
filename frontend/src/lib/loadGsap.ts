/**
 * Import dinâmico e memoizado do GSAP + ScrollTrigger. Mantém ~45 kB gzip fora
 * do bundle inicial: as animações de scroll só são necessárias depois que a
 * página já está na tela.
 */
let promise: Promise<typeof import('./gsap')> | null = null;

export function loadGsap(): Promise<typeof import('./gsap')> {
  promise ??= import('./gsap');
  return promise;
}
