import { Fragment, useRef, type ReactNode } from 'react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Section } from '@/components/layout/Section';
import { Counter } from '@/components/ui/Counter';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalBox } from '@/components/ui/TerminalBox';
import { about } from '@/data/about';
import { profile } from '@/data/profile';
import { useInView } from '@/hooks/useInView';
import { STAGGER } from '@/lib/motion';

const SECTION_ID = 'sobre';

export function About() {
  return (
    <Section id={SECTION_ID} name="About">
      <SectionHeader sectionId={SECTION_ID} eyebrow={about.eyebrow} title={about.title} />

      <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="space-y-6">
          {profile.avatarUrl ? (
            <Reveal>
              <IdBadge photo={profile.avatarUrl} />
            </Reveal>
          ) : null}
          {about.paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * STAGGER.list}>
              <p className="max-w-[60ch] text-ink/85">{renderKeywords(paragraph)}</p>
            </Reveal>
          ))}
        </div>

        <Reveal direction="up" delay={0.1} className="relative">
          <HiddenBug id="sobre" className="-bottom-9 right-2" />
          <TerminalBox
            title={about.terminal.title}
            prompt={about.terminal.prompt}
            blocks={about.terminal.blocks}
          />
        </Reveal>
      </div>

      <dl className="sheet mt-16 grid grid-cols-2 md:mt-20 md:grid-cols-4">
        {about.stats.map((stat, index) => (
          // <dl> aceita <div> agrupando dt/dd; o Reveal é esse <div>.
          <Reveal
            key={stat.label}
            delay={index * STAGGER.list}
            className="flex flex-col-reverse gap-2 border-ink px-5 py-6 odd:border-r-2 [&:nth-child(-n+2)]:border-b-2 md:px-7 md:py-8 md:[&:not(:last-child)]:border-r-2 md:[&:nth-child(-n+2)]:border-b-0"
          >
            <dt className="label-mono text-ink/65">{stat.label}</dt>
            <dd className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-none">
              <Counter value={stat.value} decimals={stat.decimals ?? 0} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}

/** Crachá de funcionário da "linha de inspeção", com a foto de perfil. */
function IdBadge({ photo }: { photo: string }) {
  const { badge } = about;
  return (
    <figure className="sheet flex w-fit max-w-full -rotate-1 overflow-hidden transition-transform duration-300 hover:rotate-0">
      <div className="hazard-stripes w-2.5 shrink-0 border-r-2 border-ink" aria-hidden="true" />
      <div className="flex items-center gap-4 p-3 pr-6 sm:gap-5">
        <img
          src={photo}
          alt={badge.photoAlt}
          width={480}
          height={600}
          loading="lazy"
          decoding="async"
          className="h-[7.5rem] w-24 shrink-0 border-2 border-ink object-cover sm:h-[8.75rem] sm:w-28"
        />
        <figcaption className="min-w-0">
          <p className="label-mono text-[0.68rem] text-ink/60">{badge.label}</p>
          <p className="mt-1.5 font-display text-lg font-bold leading-tight sm:text-xl">{badge.name}</p>
          <p className="mt-1 inline-block bg-safety px-1.5 font-semibold">{badge.role}</p>
          <p className="label-mono mt-3 text-[0.68rem] text-ink/60">{badge.access}</p>
        </figcaption>
      </div>
    </figure>
  );
}

/** Converte {{palavra}} em <Keyword>. */
function renderKeywords(text: string): ReactNode {
  return text
    .split(/\{\{(.+?)\}\}/g)
    .map((part, index) =>
      index % 2 === 1 ? <Keyword key={index}>{part}</Keyword> : <Fragment key={index}>{part}</Fragment>,
    );
}

/** Palavra-chave com marca-texto amarelo que "pinta" ao entrar na tela. */
function Keyword({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  return (
    <span ref={ref} data-on={inView} className="highlight whitespace-nowrap font-semibold">
      {children}
    </span>
  );
}
