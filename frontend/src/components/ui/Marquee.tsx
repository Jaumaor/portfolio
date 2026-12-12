import type { ReactNode } from 'react';
import { cn, type CSSVars } from '@/lib/cn';

interface MarqueeProps {
  /** Itens (<li>) da faixa. São renderizados duas vezes para o loop contínuo. */
  children: ReactNode;
  /** Segundos para percorrer metade da trilha (um ciclo completo). */
  duration: number;
  direction?: 'left' | 'right';
  /** Nome acessível da lista. */
  label: string;
  className?: string;
}

/**
 * Faixa infinita em CSS puro: a trilha contém duas cópias e anda -50%.
 * Pausa no hover; em reduced-motion para e quebra em linhas (globals.css).
 */
export function Marquee({
  children,
  duration,
  direction = 'left',
  label,
  className,
}: MarqueeProps) {
  const style: CSSVars = {
    '--marquee-duration': `${duration}s`,
    animationDirection: direction === 'right' ? 'reverse' : 'normal',
  };

  return (
    <div className={cn('marquee-mask group relative overflow-hidden py-3', className)}>
      <div
        className="marquee-track flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={style}
      >
        <ul aria-label={label} className="flex shrink-0 gap-3 pr-3">
          {children}
        </ul>
        <ul aria-hidden="true" className="flex shrink-0 gap-3 pr-3">
          {children}
        </ul>
      </div>
    </div>
  );
}
