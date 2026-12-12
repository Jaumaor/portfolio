import { useEffect, useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { easeOutExpo } from '@/lib/motion';

interface CounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Duração em segundos. */
  duration?: number;
  className?: string;
}

const format = (n: number, decimals: number) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Conta de 0 até value ao entrar na viewport (easeOutExpo). */
export function Counter({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1.6,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const display = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const finalText = `${prefix}${format(value, decimals)}${suffix}`;

  useEffect(() => {
    const el = display.current;
    if (!el || !inView) return;
    if (reduced) {
      el.textContent = finalText;
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      el.textContent = `${prefix}${format(value * easeOutExpo(t), decimals)}${suffix}`;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value, decimals, prefix, suffix, duration, finalText]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{finalText}</span>
      <span aria-hidden="true" className="tabular-nums" ref={display}>
        {`${prefix}${format(0, decimals)}${suffix}`}
      </span>
    </span>
  );
}
