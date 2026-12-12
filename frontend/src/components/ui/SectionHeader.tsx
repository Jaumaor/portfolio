import { navItems } from '@/data/navigation';
import { cn } from '@/lib/cn';
import type { SectionTone } from '@/components/layout/Section';
import { Reveal } from './Reveal';
import { SplitText } from './SplitText';

interface SectionHeaderProps {
  /** id da seção — gera o número (01, 02…) e o id do título. */
  sectionId: string;
  eyebrow: string;
  title: string;
  intro?: string;
  tone?: SectionTone;
  className?: string;
  titleClassName?: string;
}

/** Etiqueta "SEÇÃO 01 / SOBRE" + H2 com SplitText. */
export function SectionHeader({
  sectionId,
  eyebrow,
  title,
  intro,
  tone = 'paper',
  className,
  titleClassName,
}: SectionHeaderProps) {
  const number = String(navItems.findIndex((item) => item.id === sectionId) + 1).padStart(2, '0');
  const onInk = tone === 'ink';

  return (
    <header className={cn('relative mb-12 max-w-3xl md:mb-16', className)}>
      <Reveal distance={12}>
        <p
          className={cn(
            'label-mono mb-6 inline-flex items-stretch border-2',
            onInk ? 'border-paper' : 'border-ink',
          )}
        >
          <span className={cn('px-2.5 py-1', onInk ? 'bg-paper text-ink' : 'bg-ink text-paper')}>
            {number}
          </span>
          <span className="px-2.5 py-1">{eyebrow}</span>
        </p>
      </Reveal>
      <SplitText
        as="h2"
        id={`${sectionId}-title`}
        text={title}
        by="word"
        className={cn('text-h2', titleClassName)}
      />
      {intro ? (
        <Reveal delay={0.15}>
          <p className={cn('mt-6 max-w-[60ch]', onInk ? 'text-paper/75' : 'text-ink/75')}>{intro}</p>
        </Reveal>
      ) : null}
    </header>
  );
}
