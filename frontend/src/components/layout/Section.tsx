import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type SectionTone = 'paper' | 'ink' | 'safety';

interface SectionProps {
  id: string;
  /** Nome exibido no modo wireframe. */
  name: string;
  children: ReactNode;
  /** Fundo da seção: papel (padrão), nanquim ou amarelo de segurança. */
  tone?: SectionTone;
  className?: string;
}

const tones: Record<SectionTone, string> = {
  paper: 'text-ink',
  ink: 'bg-ink text-paper',
  safety: 'bg-safety text-ink',
};

/** Wrapper de seção: filete de nanquim no topo e o fundo do tom escolhido. */
export function Section({ id, name, children, tone = 'paper', className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-component={name}
      data-tone={tone}
      className={cn(
        'relative isolate overflow-x-clip border-t-2 border-ink py-section',
        tones[tone],
        className,
      )}
    >
      <div className="container-site relative">{children}</div>
    </section>
  );
}
