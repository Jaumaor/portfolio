import { motion } from 'framer-motion';
import { Check, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Section } from '@/components/layout/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  experienceSection,
  experiences,
  type Experience as ExperienceItem,
} from '@/data/experience';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';
import { DURATION, EASE_EXPO } from '@/lib/motion';

const SECTION_ID = 'experiencia';

/**
 * Timeline: a linha laranja cresce com o scroll (scrub 0.6) e cada checkbox
 * recebe ✓ quando a ponta da linha passa por ele. Um item marcado permanece.
 */
export function Experience() {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [litCount, setLitCount] = useState(0);
  const lit = reduced ? experiences.length : litCount;

  useEffect(() => {
    const list = listRef.current;
    const line = lineRef.current;
    if (reduced || !list || !line) return;

    let lastCount = 0;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 70%',
            end: 'bottom 65%',
            scrub: 0.6,
          },
          // Roda a cada quadro do scrub: compara a ponta da linha com os nós.
          onUpdate: () => {
            const listTop = list.getBoundingClientRect().top;
            const tip = Number(gsap.getProperty(line, 'scaleY')) * list.offsetHeight;
            const count = nodeRefs.current.filter((node) => {
              if (!node) return false;
              const rect = node.getBoundingClientRect();
              return rect.top + rect.height / 2 - listTop <= tip + 1;
            }).length;
            if (count > lastCount) {
              lastCount = count;
              setLitCount(count);
            }
          },
        },
      );
    });
    return () => ctx.revert();
  }, [reduced]);

  return (
    <Section id={SECTION_ID} name="Experience">
      <SectionHeader
        sectionId={SECTION_ID}
        eyebrow={experienceSection.eyebrow}
        title={experienceSection.title}
      />

      <ol
        ref={listRef}
        className="relative flex max-w-3xl flex-col gap-14 pl-12 md:gap-20 md:pl-16"
      >
        <HiddenBug id="experiencia" className="-right-2 bottom-0 md:-right-24" />
        {/* Trilho tracejado + linha laranja que cresce (scaleY, origem no topo). */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-[12px] top-3 w-0 border-l-2 border-dashed border-ink/30"
        />
        <span
          ref={lineRef}
          aria-hidden="true"
          className="absolute bottom-0 left-[11px] top-3 w-1 origin-top bg-signal"
          style={{ transform: reduced ? 'none' : 'scaleY(0)' }}
        />

        {experiences.map((item, index) => (
          <TimelineItem
            key={item.organization}
            item={item}
            lit={index < lit}
            reduced={reduced}
            nodeRef={(el) => {
              nodeRefs.current[index] = el;
            }}
          />
        ))}
      </ol>
    </Section>
  );
}

interface TimelineItemProps {
  item: ExperienceItem;
  lit: boolean;
  reduced: boolean;
  nodeRef: (el: HTMLSpanElement | null) => void;
}

function TimelineItem({ item, lit, reduced, nodeRef }: TimelineItemProps) {
  return (
    <li className="relative">
      {/* Checkbox: vazio até a linha chegar, então recebe ✓. */}
      <motion.span
        ref={nodeRef}
        aria-hidden="true"
        className={cn(
          'absolute -left-12 top-0.5 grid h-7 w-7 place-items-center border-2 border-ink transition-colors duration-300 md:-left-16',
          lit ? 'bg-pass text-white' : 'bg-sheet',
        )}
        animate={lit && !reduced ? { scale: [1, 1.3, 1], rotate: [0, -8, 0] } : { scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_EXPO }}
      >
        {lit ? <Check size={16} strokeWidth={3.5} /> : null}
      </motion.span>

      <motion.div
        initial={false}
        animate={lit ? { opacity: 1, x: 0 } : { opacity: 0, x: reduced ? 0 : -40 }}
        transition={{ duration: reduced ? DURATION.reduced : DURATION.enter, ease: EASE_EXPO }}
      >
        <p className="label-mono inline-block bg-ink px-2 py-0.5 text-paper">{item.period}</p>
        <h3 className="mt-3 text-h3">{item.organization}</h3>
        <p className="mt-1 font-medium text-ink/80">{item.role}</p>

        <ul className="mt-5 space-y-2.5">
          {item.bullets.map((bullet) =>
            bullet.award ? (
              <li
                key={bullet.text}
                className="mt-4 flex items-start gap-3 border-2 border-ink bg-safety px-4 py-3 shadow-hard-sm"
              >
                <Trophy aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
                <span>
                  <span className="label-mono mr-2 font-bold">{experienceSection.awardBadge}</span>
                  {bullet.text}
                </span>
              </li>
            ) : (
              <li key={bullet.text} className="flex gap-3 text-ink/80">
                <span aria-hidden="true" className="mt-[0.6em] h-2 w-2 shrink-0 border-2 border-ink" />
                {bullet.text}
              </li>
            ),
          )}
        </ul>
      </motion.div>
    </li>
  );
}
