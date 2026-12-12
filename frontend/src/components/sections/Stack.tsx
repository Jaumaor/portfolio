import {
  Box,
  Braces,
  BrainCircuit,
  Bug,
  ChartScatter,
  CircleCheck,
  ClipboardList,
  Database,
  FlaskConical,
  GitBranch,
  Link2,
  MapPinned,
  Network,
  Palette,
  PanelsTopLeft,
  Plug,
  Search,
  Server,
  Sigma,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Section } from '@/components/layout/Section';
import { Marquee } from '@/components/ui/Marquee';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { stackRows, stackSection, type StackIcon } from '@/data/stack';

const SECTION_ID = 'stack';

const icons: Record<StackIcon, LucideIcon> = {
  code: Braces,
  database: Database,
  table: Table2,
  sigma: Sigma,
  chart: ChartScatter,
  brain: BrainCircuit,
  server: Server,
  flask: FlaskConical,
  api: Plug,
  map: MapPinned,
  git: GitBranch,
  container: Box,
  terminal: Terminal,
  sparkles: Sparkles,
  search: Search,
  link: Link2,
  network: Network,
  workflow: Workflow,
  layout: PanelsTopLeft,
  zap: Zap,
  palette: Palette,
  check: CircleCheck,
  bug: Bug,
  report: ClipboardList,
};

/** Seção escura: as faixas parecem esteiras levando etiquetas. */
export function Stack() {
  return (
    <Section id={SECTION_ID} name="Stack" tone="ink">
      <HiddenBug id="stack" className="right-0 top-0" />
      <SectionHeader
        sectionId={SECTION_ID}
        eyebrow={stackSection.eyebrow}
        title={stackSection.title}
        intro={stackSection.intro}
        tone="ink"
      />

      <div className="-mx-gutter space-y-5">
        {stackRows.map((row, index) => (
          <Reveal key={row.label} delay={index * 0.08}>
            <p className="label-mono mb-2 px-gutter text-safety">
              {String(index + 1).padStart(2, '0')} · {row.label}
            </p>
            {/* Trilho: bordas de esteira acima e abaixo das etiquetas. */}
            <div className="border-y-2 border-paper/25 bg-ink-soft">
              <Marquee duration={row.duration} direction={row.direction} label={row.label}>
                {row.items.map((item) => {
                  const Icon = icons[item.icon];
                  return (
                    <li key={item.name}>
                      <Tag
                        icon={<Icon size={16} strokeWidth={2} />}
                        badge={item.studying ? stackSection.studyingBadge : undefined}
                        className="px-4 py-2 text-[0.875rem] shadow-hard-paper transition-transform duration-200 hover:-translate-y-1"
                      >
                        {item.name}
                      </Tag>
                    </li>
                  );
                })}
              </Marquee>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
