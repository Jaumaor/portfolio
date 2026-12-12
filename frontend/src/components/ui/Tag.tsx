import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface TagProps {
  children: ReactNode;
  icon?: ReactNode;
  /** Selo mono à direita (ex.: "EM ESTUDO"). */
  badge?: string;
  className?: string;
}

/** Etiqueta de caixa: contorno de nanquim, texto mono. */
export function Tag({ children, icon, badge, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap border-2 border-ink bg-sheet text-ink',
        'px-3 py-1.5 font-mono text-[0.8rem]',
        className,
      )}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
      {badge ? (
        <span className="label-mono bg-safety px-1.5 py-0.5 text-[0.6rem] font-bold">{badge}</span>
      ) : null}
    </span>
  );
}
