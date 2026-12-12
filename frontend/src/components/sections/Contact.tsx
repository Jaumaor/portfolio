import { MapPin, Phone } from 'lucide-react';
import { HiddenBug } from '@/components/bughunt/BugHunt';
import { Section } from '@/components/layout/Section';
import { Reveal } from '@/components/ui/Reveal';
import { SplitText } from '@/components/ui/SplitText';
import { SwapLink } from '@/components/ui/SwapLink';
import { contactChannels, contactSection, type ContactChannel } from '@/data/contact';
import { navItems } from '@/data/navigation';
import { profile } from '@/data/profile';
import { ContactForm } from './ContactForm';

const SECTION_ID = 'contato';

/** Seção em amarelo de segurança: o fim da linha, onde a conversa começa. */
export function Contact() {
  const channels = contactChannels.filter(
    (channel): channel is ContactChannel & { href: string } => channel.href !== null,
  );
  const number = String(navItems.findIndex((item) => item.id === SECTION_ID) + 1).padStart(2, '0');

  return (
    <Section id={SECTION_ID} name="Contact" tone="safety">
      <div className="relative">
        <HiddenBug id="contato" className="-bottom-10 right-0" />
        <Reveal distance={12}>
          <p className="label-mono mb-6 inline-flex items-stretch border-2 border-ink">
            <span className="bg-ink px-2.5 py-1 text-safety">{number}</span>
            <span className="px-2.5 py-1">{contactSection.eyebrow}</span>
          </p>
        </Reveal>
        {/* H2 gigante: usa a escala do H1. */}
        <SplitText
          as="h2"
          id={`${SECTION_ID}-title`}
          text={contactSection.title}
          by="word"
          className="max-w-[14ch] text-h1"
        />
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-[56ch] text-ink/85">{contactSection.intro}</p>
        </Reveal>
      </div>

      <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <Reveal>
          <div className="sheet p-5 sm:p-8">
            <ContactForm />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h3 className="label-mono mb-2 font-bold">{contactSection.channelsLabel}</h3>
          <ul className="border-t-2 border-ink">
            {channels.map((channel) => {
              const external = channel.href.startsWith('http');
              return (
                <li key={channel.id}>
                  <SwapLink
                    href={channel.href}
                    label={channel.label}
                    detail={channel.detail}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  />
                </li>
              );
            })}
          </ul>

          <dl className="mt-8 space-y-3 text-sm font-medium">
            <div className="flex items-center gap-3">
              <dt>
                <Phone aria-hidden="true" size={16} />
                <span className="sr-only">{contactSection.phoneLabel}</span>
              </dt>
              <dd>
                <a href={profile.phoneHref} className="underline decoration-2 underline-offset-4 hover:text-signal">
                  {profile.phoneDisplay}
                </a>
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt>
                <MapPin aria-hidden="true" size={16} />
                <span className="sr-only">{contactSection.locationLabel}</span>
              </dt>
              <dd>{contactSection.location}</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
