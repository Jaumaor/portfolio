import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface CardProps {
  children: ReactNode;
  /** Sobe e reforça a sombra no hover (cards clicáveis/de destaque). */
  interactive?: boolean;
  className?: string;
  as?: 'div' | 'article' | 'li';
}

/** Folha de papel com contorno de nanquim e sombra dura. */
export function Card({ children, interactive = false, className, as: Component = 'div' }: CardProps) {
  return (
    <Component
      className={cn(
        'sheet relative',
        interactive &&
          'transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lg',
        className,
      )}
    >
      {children}
    </Component>
  );
}
