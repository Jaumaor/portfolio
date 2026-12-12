import { GraduationCap, Languages } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { education, educationSection } from '@/data/education';
import { profile } from '@/data/profile';
import { STAGGER } from '@/lib/motion';

const SECTION_ID = 'formacao';

export function Education() {
  return (
    <Section id={SECTION_ID} name="Education">
      <SectionHeader sectionId={SECTION_ID} eyebrow={educationSection.eyebrow} title={educationSection.title} />

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {education.map((item, index) => (
          <li key={`${item.title}-${item.institution}`}>
            <Reveal delay={index * STAGGER.list} className="h-full">
              <Card interactive className="flex h-full flex-col">
                <div className="label-mono flex items-center justify-between gap-4 border-b-2 border-ink px-5 py-2.5">
                  <span className="bg-safety px-1.5 font-bold">{item.kind}</span>
                  <span className="text-ink/70">{item.meta}</span>
                </div>
                <div className="p-5 md:p-6">
                  <h3 className="text-xl leading-snug">{item.title}</h3>
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                    <GraduationCap aria-hidden="true" size={16} />
                    {item.institution}
                  </p>
                  {item.description ? (
                    <p className="mt-4 text-sm leading-relaxed text-ink/70">{item.description}</p>
                  ) : null}
                </div>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal delay={0.1}>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t-2 border-dashed border-ink/40 pt-8">
          <span className="label-mono flex items-center gap-2 font-bold">
            <Languages aria-hidden="true" size={16} />
            {educationSection.languagesLabel}
          </span>
          {profile.languages.map((language) => (
            <span key={language} className="text-ink/85">
              {language}
            </span>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
