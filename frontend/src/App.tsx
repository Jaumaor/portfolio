import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { BugHuntProvider, BugHuntToast } from '@/components/bughunt/BugHunt';
import { Footer } from '@/components/layout/Footer';
import { Nav } from '@/components/layout/Nav';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { WireframeMode } from '@/components/layout/WireframeMode';
import { Hero } from '@/components/sections/Hero';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { ui } from '@/data/profile';
import { useIdleReady } from '@/hooks/useIdleReady';
import { scrollToSection, useSmoothScroll } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Seções abaixo da dobra em chunk próprio, montadas quando o navegador fica ocioso.
const BelowFold = lazy(() => import('@/components/sections/BelowFold'));

function HomePage() {
  // Chegando por âncora (/#projetos) as seções precisam existir já.
  const sectionsReady = useIdleReady({ immediate: window.location.hash.length > 1 });

  // Com as seções montadas, rola até a âncora da URL.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (sectionsReady && id) requestAnimationFrame(() => scrollToSection(id));
  }, [sectionsReady]);

  return (
    <BugHuntProvider>
      <a
        href="#conteudo"
        className="sr-only-focusable fixed left-4 top-4 z-[110] border-2 border-ink bg-safety px-4 py-2 font-semibold"
      >
        {ui.skipToContent}
      </a>
      <ScrollProgress />
      <Nav />
      <main id="conteudo">
        <Hero />
        {/* Fallback com altura: o rodapé não "pula" para dentro da dobra. */}
        <Suspense fallback={<div className="min-h-[100svh]" />}>
          {sectionsReady ? <BelowFold /> : <div className="min-h-[100svh]" />}
        </Suspense>
      </main>
      <Footer />
      <BugHuntToast />
      <WireframeMode />
    </BugHuntProvider>
  );
}

function NotFoundPage() {
  return (
    <main id="conteudo" className="flex min-h-[100svh] flex-col">
      <div className="container-site flex flex-1 flex-col items-start justify-center gap-6">
        <p className="label-mono border-2 border-ink bg-fail px-3 py-1 font-bold text-white">
          {ui.notFoundLabel}
        </p>
        <h1 className="max-w-[16ch] text-h2">{ui.notFoundTitle}</h1>
        <p className="max-w-[50ch] text-ink/75">{ui.notFoundText}</p>
        <Link to="/" className={buttonClasses({ size: 'md' })}>
          {ui.notFoundCta}
        </Link>
      </div>
      <div aria-hidden="true" className="hazard-stripes h-5 border-t-2 border-ink" />
    </main>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  useSmoothScroll(!reduced);

  return (
    // reducedMotion="user": Framer desliga transforms e mantém só opacidade.
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
