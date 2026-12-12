import Lenis from 'lenis';
import { useEffect, useSyncExternalStore } from 'react';
import { afterIdle } from '@/lib/idle';
import { loadGsap } from '@/lib/loadGsap';

/*
 * Instância única do Lenis, compartilhada via store externa para que Nav,
 * menu mobile e links de âncora usem o mesmo smooth scroll sem Context.
 */
let instance: Lenis | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Liga o smooth scroll (chamado uma vez, no App). Desligado em reduced-motion. */
export function useSmoothScroll(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    let frame = requestAnimationFrame(function loop(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });

    // O GSAP fica fora do bundle inicial; quando chega, o ScrollTrigger passa
    // a ser atualizado a cada evento de scroll do Lenis.
    let cancelled = false;
    const cancelIdle = afterIdle(() => {
      void loadGsap().then(({ ScrollTrigger }) => {
        if (!cancelled) lenis.on('scroll', ScrollTrigger.update);
      });
    });

    instance = lenis;
    emit();

    return () => {
      cancelled = true;
      cancelIdle();
      cancelAnimationFrame(frame);
      lenis.destroy();
      instance = null;
      emit();
    };
  }, [enabled]);
}

export function useLenis(): Lenis | null {
  return useSyncExternalStore(
    subscribe,
    () => instance,
    () => null,
  );
}

/** Rola até uma seção pelo id e move o foco para ela (acessibilidade). */
export function scrollToSection(id: string): void {
  const target = id === 'topo' ? document.body : document.getElementById(id);
  if (!target) return;

  const focusTarget = () => {
    if (target === document.body) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  if (instance) {
    instance.scrollTo(target === document.body ? 0 : target, { onComplete: focusTarget });
    return;
  }
  if (target === document.body) window.scrollTo({ top: 0 });
  else target.scrollIntoView();
  focusTarget();
}

/** Pausa/retoma o scroll (menu mobile aberto). */
export function setScrollLocked(locked: boolean): void {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
    return;
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
