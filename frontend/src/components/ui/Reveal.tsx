import { motion, type Variants } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { DURATION, EASE_EXPO, fadeOnly } from '@/lib/motion';

/** Para onde o elemento se move ao entrar: 'up' = sobe de baixo até o lugar. */
export type RevealDirection = 'up' | 'down' | 'left' | 'right';

interface RevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  /** Deslocamento inicial em px. */
  distance?: number;
  once?: boolean;
  /** Fração visível necessária para disparar. */
  amount?: number;
  className?: string;
}

const offsets: Record<RevealDirection, (d: number) => { x?: number; y?: number }> = {
  up: (d) => ({ y: d }),
  down: (d) => ({ y: -d }),
  left: (d) => ({ x: d }),
  right: (d) => ({ x: -d }),
};

/** Anima qualquer filho ao entrar na viewport. */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  distance = 32,
  once = true,
  amount = 0.2,
  className,
}: RevealProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const variants: Variants = reduced
    ? fadeOnly
    : {
        hidden: { opacity: 0, ...offsets[direction](distance) },
        visible: {
          opacity: 1,
          x: 0,
          y: 0,
          transition: { duration: DURATION.enter, ease: EASE_EXPO, delay },
        },
      };

  // will-change só enquanto a animação roda.
  const setWillChange = (value: string) => {
    if (ref.current) ref.current.style.willChange = value;
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      onAnimationStart={() => setWillChange('transform, opacity')}
      onAnimationComplete={() => setWillChange('auto')}
    >
      {children}
    </motion.div>
  );
}
