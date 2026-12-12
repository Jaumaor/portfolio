import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { BugCounter } from '@/components/bughunt/BugHunt';
import { navItems } from '@/data/navigation';
import { profile, ui } from '@/data/profile';
import { useActiveSection } from '@/hooks/useActiveSection';
import { scrollToSection } from '@/hooks/useLenis';
import { cn } from '@/lib/cn';
import { EASE_EXPO } from '@/lib/motion';
import { MobileMenu, MenuToggle } from './MobileMenu';

const sectionIds = navItems.map((item) => item.id);

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchor = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    scrollToSection(id);
  };

  const toggleMenu = () => setMenuOpen((open) => !open);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const navigateFromMenu = useCallback((id: string) => {
    setMenuOpen(false);
    // Espera o scroll ser destravado antes de rolar.
    requestAnimationFrame(() => scrollToSection(id));
  }, []);

  return (
    <>
      <header
        data-component="Nav"
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b-2 transition-[background-color,border-color] duration-300',
          scrolled || menuOpen ? 'border-ink bg-paper' : 'border-transparent bg-transparent',
        )}
      >
        <nav aria-label={ui.mainNav} className="container-site flex h-nav items-center justify-between gap-4">
          <a
            href="#topo"
            onClick={(event) => handleAnchor(event, 'topo')}
            className="pressable relative z-10 grid h-11 w-11 place-items-center border-2 border-ink bg-safety font-display text-sm font-bold shadow-hard"
            aria-label={`${profile.name} — início`}
          >
            {profile.initials}
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleAnchor(event, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="relative block px-3 py-1.5 font-mono text-[0.8rem] uppercase tracking-[0.06em] hover:underline hover:decoration-2 hover:underline-offset-4"
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-0 -rotate-1 bg-safety"
                        transition={{ duration: 0.45, ease: EASE_EXPO }}
                      />
                    ) : null}
                    <span className="relative">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <BugCounter />
            <MenuToggle ref={toggleRef} open={menuOpen} onToggle={toggleMenu} />
          </div>
        </nav>
      </header>

      <MobileMenu
        open={menuOpen}
        active={active}
        onClose={closeMenu}
        onNavigate={navigateFromMenu}
        returnFocusTo={toggleRef}
      />
    </>
  );
}
