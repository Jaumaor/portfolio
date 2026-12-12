import type { Transition, Variants } from 'framer-motion';

/** Easings globais (seção 5). */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_BACK = [0.34, 1.56, 0.64, 1] as const;

export const DURATION = {
  micro: 0.2,
  enter: 0.7,
  section: 1.2,
  reduced: 0.2,
} as const;

export const STAGGER = {
  letters: 0.05,
  list: 0.08,
  cards: 0.12,
} as const;

export const enterTransition = (delay = 0): Transition => ({
  duration: DURATION.enter,
  ease: EASE_EXPO,
  delay,
});

/** Fade + subida — padrão de entrada de elementos. */
export const fadeUp = (distance = 32): Variants => ({
  hidden: { opacity: 0, y: distance },
  visible: { opacity: 1, y: 0 },
});

/** Versão reduced-motion: só fade curto. */
export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.reduced } },
};

export const staggerContainer = (stagger: number = STAGGER.list, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Easing usado pelo Counter (easeOutExpo). */
export const easeOutExpo = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
