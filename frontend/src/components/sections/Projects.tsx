import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight, FileText, Github } from 'lucide-react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Section } from '@/components/layout/Section';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { projects, projectsSection, type Project, type ProjectLink } from '@/data/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { EASE_EXPO, STAGGER, fadeOnly } from '@/lib/motion';
import { ClusterViz } from './ClusterViz';

const SECTION_ID = 'projetos';

const cardEnter: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_EXPO } },
};

export function Projects() {
  const reduced = useReducedMotion();

  return (
    <Section id={SECTION_ID} name="Projects">
      <SectionHeader
        sectionId={SECTION_ID}
        eyebrow={projectsSection.eyebrow}
        title={projectsSection.title}
        intro={projectsSection.intro}
      />

      <motion.ul
        className="grid gap-8 lg:grid-cols-2"
        initial="hidden"
        whileInView="visible"
        // Gatilho pela borda, não por fração: a lista é alta demais no celular para
        // que 15% dela caibam na tela, e os cards nunca apareceriam.
        viewport={{ once: true, amount: 'some', margin: '0px 0px -12% 0px' }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: STAGGER.cards } } }}
      >
        {projects.map((project, index) => (
          <motion.li
            key={project.id}
            variants={reduced ? fadeOnly : cardEnter}
            className={cn('relative min-w-0', project.featured && 'lg:col-span-2')}
          >
            {index === projects.length - 1 ? <HiddenBug id="projetos" className="-bottom-8 right-0" /> : null}
            <ProjectCard project={project} number={index + 1} />
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}

/** Card no formato de relatório de inspeção, com carimbo de status. */
function ProjectCard({ project, number }: { project: Project; number: number }) {
  const links = project.links.filter(
    (link): link is ProjectLink & { href: string } => link.href !== null,
  );

  return (
    <Card as="article" interactive className="flex h-full flex-col">
      {/* Cabeçalho do relatório */}
      <div className="label-mono flex items-center justify-between gap-4 border-b-2 border-ink bg-paper-deep px-5 py-2.5 sm:px-8">
        <span className="shrink-0 whitespace-nowrap font-bold">
          {projectsSection.reportLabel} {String(number).padStart(3, '0')}
        </span>
        <span className="min-w-0 truncate text-ink/70">{project.label}</span>
      </div>

      <div
        className={cn(
          'relative flex flex-1 flex-col p-5 sm:p-8',
          project.featured && 'lg:flex-row lg:gap-12 lg:p-10',
        )}
      >
        <Stamp text={project.stamp.text} tone={project.stamp.tone} />

        <div className={cn('flex flex-1 flex-col', project.featured && 'lg:basis-[55%]')}>
          <h3 className={cn('pr-28 sm:pr-36', project.featured ? 'text-h2' : 'text-h3')}>
            {project.title}
          </h3>
          {project.subtitle ? <p className="mt-3 max-w-[52ch] font-medium">{project.subtitle}</p> : null}
          <p className="mt-4 max-w-[65ch] text-[0.95rem] leading-relaxed text-ink/75">{project.description}</p>

          {project.metrics ? (
            <div className="mt-7">
              <p className="label-mono mb-2 text-ink/60">{projectsSection.metricsLabel}</p>
              <dl
                className="grid max-w-md border-2 border-ink"
                style={{ gridTemplateColumns: `repeat(${project.metrics.length}, minmax(0, 1fr))` }}
              >
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex flex-col-reverse border-ink px-3 py-2 [&:not(:last-child)]:border-r-2"
                  >
                    <dt className="label-mono text-[0.62rem] text-ink/60">{metric.label}</dt>
                    <dd className="font-mono text-xl font-bold">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="mt-7">
            <p className="label-mono mb-2 text-ink/60">{projectsSection.stackLabel}</p>
            <ul className="flex flex-wrap gap-2" aria-label={`Tecnologias de ${project.title}`}>
              {project.tags.map((tag) => (
                <li key={tag}>
                  <Tag className="px-2.5 py-1 text-xs">{tag}</Tag>
                </li>
              ))}
            </ul>
          </div>

          {links.length > 0 ? (
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              {links.map((link) => (
                <ButtonLink
                  key={link.label}
                  href={link.href}
                  variant="ghost"
                  size="md"
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={linkIcon(link.kind)}
                >
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          ) : null}
        </div>

        {project.featured ? (
          <div className="relative mt-10 flex items-center lg:mt-12 lg:basis-[45%]">
            <div className="w-full border-2 border-ink bg-white p-3 sm:p-5">
              <ClusterViz labels={projectsSection.clusterLabels} caption={projectsSection.clusterCaption} />
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

/** Carimbo de borracha: cai sobre o card quando ele entra na tela. */
function Stamp({ text, tone }: Project['stamp']) {
  const reduced = useReducedMotion();
  const color = tone === 'pass' ? 'border-pass text-pass' : 'border-signal text-signal';

  return (
    <motion.span
      aria-label={`Status: ${text}`}
      role="img"
      className={cn(
        'pointer-events-none absolute right-4 top-5 z-10 rotate-[-9deg] border-[3px] px-2.5 py-1 font-mono text-[0.72rem] font-bold uppercase tracking-[0.1em] sm:right-7 sm:top-7 sm:text-sm',
        'bg-sheet/80 outline outline-1 outline-offset-2',
        color,
      )}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 2.4, rotate: -20 }}
      whileInView={reduced ? { opacity: 0.9 } : { opacity: 0.9, scale: 1, rotate: -9 }}
      viewport={{ once: true, amount: 1 }}
      transition={reduced ? { duration: 0.2 } : { type: 'spring', stiffness: 520, damping: 20, delay: 0.35 }}
    >
      {text}
    </motion.span>
  );
}

function linkIcon(kind: ProjectLink['kind']) {
  if (kind === 'repo') return <Github size={16} />;
  if (kind === 'details') return <FileText size={16} />;
  return <ArrowUpRight size={16} />;
}
