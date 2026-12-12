import { useEffect } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { About } from './About';
import { Contact } from './Contact';
import { Education } from './Education';
import { Experience } from './Experience';
import { Projects } from './Projects';
import { Stack } from './Stack';

/**
 * Todas as seções abaixo da dobra, num chunk separado (React.lazy no App).
 * A ordem aqui deve seguir src/data/navigation.ts.
 */
export default function BelowFold() {
  // As seções (e as fontes) mudam a altura da página: recalcula os gatilhos.
  useEffect(() => {
    ScrollTrigger.refresh();
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <>
      <About />
      <Stack />
      <Projects />
      <Experience />
      <Education />
      <Contact />
    </>
  );
}
