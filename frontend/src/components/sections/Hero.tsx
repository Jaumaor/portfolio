import { motion, type Variants } from 'framer-motion';
import { ArrowRight, Bug, Download, Github } from 'lucide-react';
import { lazy, Suspense, useCallback, useMemo, useRef, useState, type MouseEvent } from 'react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Line, type LineStats } from '@/components/inspection/simulation';
import { ButtonLink } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { SplitText } from '@/components/ui/SplitText';
import { hero, inspectionLine, profile } from '@/data/profile';
import { useIdleReady } from '@/hooks/useIdleReady';
import { useInView } from '@/hooks/useInView';
import { scrollToSection } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTypewriter } from '@/hooks/useTypewriter';
import { canRender3D } from '@/lib/device';
import { cn } from '@/lib/cn';
import { DURATION, EASE_EXPO, STAGGER } from '@/lib/motion';

// three.js só é baixado se a cena for de fato renderizada.
const InspectionLine = lazy(() => import('@/components/inspection/InspectionLine'));

/* Sequência de entrada — delays em segundos. */
const TIMING = { label: 0.1, title: 0.2, roles: 0.7, body: 0.9, panel: 1.3 } as const;

const fadeUp = (delay: number, reduced: boolean, distance = 14): Variants => ({
  hidden: reduced ? { opacity: 0 } : { opacity: 0, y: distance },
  visible: {
    opacity: 1,
    y: 0,
    transition: reduced
      ? { duration: DURATION.reduced }
      : { duration: DURATION.enter, ease: EASE_EXPO, delay },
  },
});

const lot = (n: number) => String(n).padStart(4, '0');

export function Hero() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0 });
  const [can3D] = useState(canRender3D);
  // O three.js só começa a baixar depois do load, com o navegador ocioso.
  const idle = useIdleReady();
  const show3D = can3D && idle;

  const line = useMemo(() => new Line(), []);
  const [stats, setStats] = useState<LineStats | null>(null);
  const [injected, setInjected] = useState<number | null>(null);
  const inject = useCallback(() => setInjected(line.inject()), [line]);

  const handleProjects = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(hero.primaryCta.href.replace('#', ''));
  };

  return (
    <section
      ref={sectionRef}
      id="topo"
      aria-labelledby="hero-title"
      data-component="Hero"
      className="relative isolate overflow-hidden"
    >
      <div className="relative flex flex-col lg:block lg:min-h-[100svh]">
        {/* Cena 3D: à direita no desktop, abaixo do texto no celular. */}
        {can3D ? (
          <div className="relative order-2 h-[82vw] max-h-[58svh] w-full lg:absolute lg:bottom-0 lg:left-[34%] lg:right-0 lg:top-nav lg:h-auto lg:max-h-none">
            <p className="sr-only">{inspectionLine.sceneDescription}</p>
            {show3D ? (
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <Suspense fallback={null}>
                  <InspectionLine line={line} still={reduced} paused={!inView} onStats={setStats} />
                </Suspense>
              </motion.div>
            ) : null}
            <p
              aria-hidden="true"
              className="pointer-events-none absolute left-[13%] top-[27%] hidden -rotate-3 font-mono text-xs text-ink/70 xl:block"
            >
              {inspectionLine.annotation[0]}
              <br />
              {inspectionLine.annotation[1]}
            </p>
          </div>
        ) : null}

        <div className="container-site relative z-10 order-1 w-full pb-6 pt-[calc(var(--nav-height)+2.5rem)] lg:flex lg:min-h-[100svh] lg:items-center lg:pb-28 lg:pt-nav">
          <div className="relative max-w-[34rem]">
            <HiddenBug id="hero" className="-right-2 top-0 sm:-right-10" />

            <motion.p
              className="label-mono inline-block border-2 border-ink bg-paper px-3 py-1"
              variants={fadeUp(TIMING.label, reduced)}
              initial="hidden"
              animate="visible"
            >
              {hero.label}
            </motion.p>

            <SplitText
              as="h1"
              id="hero-title"
              text={profile.name}
              by="char"
              trigger="mount"
              delay={TIMING.title}
              stagger={0.022}
              className="mt-6 text-h1"
            />

            <HeroRoles reduced={reduced} />

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: STAGGER.list, delayChildren: TIMING.body } },
              }}
            >
              <motion.p
                variants={fadeUp(0, reduced)}
                className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-ink/80"
              >
                {hero.description}
              </motion.p>

              <motion.div variants={fadeUp(0, reduced)} className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href={hero.primaryCta.href} onClick={handleProjects} icon={<ArrowRight size={18} />}>
                  {hero.primaryCta.label}
                </ButtonLink>
                {profile.github ? (
                  <ButtonLink
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="ghost"
                    icon={<Github size={18} />}
                  >
                    {hero.githubLabel}
                  </ButtonLink>
                ) : null}
                {hero.secondaryCta.href ? (
                  <ButtonLink href={hero.secondaryCta.href} download variant="ghost" icon={<Download size={18} />}>
                    {hero.secondaryCta.label}
                  </ButtonLink>
                ) : null}
              </motion.div>
            </motion.div>
          </div>
        </div>

        {can3D ? (
          <motion.aside
            aria-label={inspectionLine.panelLabel}
            className="container-site relative z-10 order-3 w-full pb-12 lg:absolute lg:bottom-12 lg:right-10 lg:w-[22rem] lg:p-0"
            variants={fadeUp(TIMING.panel, reduced, 24)}
            initial="hidden"
            animate="visible"
          >
            <LinePanel stats={stats} injected={injected} onInject={inject} still={reduced} />
          </motion.aside>
        ) : null}
      </div>

      <div aria-hidden="true" className="hazard-stripes relative h-5 border-t-2 border-ink" />
    </section>
  );
}

/** Subtítulo com marca-texto e typewriter ciclando entre os papéis. */
function HeroRoles({ reduced }: { reduced: boolean }) {
  const text = useTypewriter(hero.roles, {
    holdMs: 2800,
    startDelayMs: (TIMING.roles + 0.4) * 1000,
    instant: reduced,
  });

  return (
    <motion.p
      className="mt-6 min-h-[1.6em] font-display text-[clamp(1.3rem,2.4vw,1.9rem)] font-semibold"
      variants={fadeUp(TIMING.roles, reduced, 0)}
      initial="hidden"
      animate="visible"
    >
      <span className="sr-only">{hero.roles.join(' · ')}</span>
      <span aria-hidden="true" className="-ml-1 inline-block -rotate-1 bg-safety px-2 py-0.5">
        {text}
        <span className="ml-1 inline-block h-[0.9em] w-[3px] animate-blink bg-ink align-[-0.1em]" />
      </span>
    </motion.p>
  );
}

interface LinePanelProps {
  stats: LineStats | null;
  injected: number | null;
  onInject: () => void;
  still: boolean;
}

/** Painel de controle da linha: contadores, último lote e o botão de injetar bug. */
function LinePanel({ stats, injected, onInject, still }: LinePanelProps) {
  const t = inspectionLine;
  const caughtInjected = injected !== null && stats !== null && stats.inspected > injected;

  return (
    <div className="sheet p-4">
      <div className="label-mono flex items-center justify-between">
        <span>{t.panelTitle}</span>
        <span className="flex items-center gap-1.5">
          <span className={cn('h-2 w-2 rounded-full', still ? 'bg-ink/40' : 'animate-pulse bg-pass')} />
          {still ? t.paused : t.running}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-3 border-y-2 border-ink py-2 text-center">
        <PanelCounter label={t.counters.inspected} value={stats?.inspected} />
        <PanelCounter label={t.counters.approved} value={stats?.approved} className="text-pass" />
        <PanelCounter label={t.counters.caught} value={stats?.caught} className="text-fail" />
      </dl>

      <p className="mt-3 min-h-[2.5rem] font-mono text-xs leading-relaxed">
        {stats?.last ? (
          <>
            lote #{lot(stats.last.id)} · {stats.last.label} ·{' '}
            <strong className={stats.last.bug ? 'text-fail' : 'text-pass'}>
              {stats.last.bug ? t.caughtVerdict : t.approvedVerdict}
            </strong>
          </>
        ) : (
          t.waiting
        )}
        <br />
        <span className="text-ink/60">
          {injected === null ? t.invite : caughtInjected ? t.caught(lot(injected)) : t.injected(lot(injected))}
        </span>
      </p>

      {!still ? (
        <button
          type="button"
          onClick={onInject}
          className={cn(buttonClasses({ variant: 'danger', size: 'md' }), 'mt-3 w-full')}
        >
          <Bug size={18} aria-hidden="true" /> {t.injectButton}
        </button>
      ) : null}
    </div>
  );
}

function PanelCounter({ label, value, className }: { label: string; value?: number; className?: string }) {
  return (
    // dt antes de dd no DOM (semântica); número em cima no visual.
    <div className="flex flex-col-reverse">
      <dt className="font-mono text-[0.6rem] uppercase tracking-[0.08em] text-ink/60">{label}</dt>
      <dd className={cn('font-display text-2xl font-bold tabular-nums', className)}>{value ?? '–'}</dd>
    </div>
  );
}
