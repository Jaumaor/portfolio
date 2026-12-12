type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Momento (ms desde o início da navegação) antes do qual nada pesado começa:
 * a coreografia de entrada do hero dura ~1.8s e não deve disputar rede/CPU
 * com o canvas 3D, o GSAP ou as seções abaixo da dobra.
 */
const HERO_INTRO_MS = 1900;

/**
 * Executa o callback depois do evento load, do fim da entrada do hero e num
 * momento ocioso do navegador. Retorna uma função de cancelamento.
 */
export function afterIdle(callback: () => void, timeout = 2000): () => void {
  const win = window as IdleWindow;
  let idleId: number | undefined;
  let timerId: number | undefined;

  const runWhenIdle = () => {
    if (win.requestIdleCallback) idleId = win.requestIdleCallback(callback, { timeout });
    else timerId = window.setTimeout(callback, 200);
  };

  const schedule = () => {
    const wait = HERO_INTRO_MS - performance.now();
    if (wait > 0) timerId = window.setTimeout(runWhenIdle, wait);
    else runWhenIdle();
  };

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });

  return () => {
    window.removeEventListener('load', schedule);
    if (idleId !== undefined) win.cancelIdleCallback?.(idleId);
    if (timerId !== undefined) window.clearTimeout(timerId);
  };
}
