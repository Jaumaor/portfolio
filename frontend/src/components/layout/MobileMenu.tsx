import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { forwardRef, useEffect, useRef, type RefObject } from 'react';
import { navItems } from '@/data/navigation';
import { profile, ui } from '@/data/profile';
import { setScrollLocked } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { EASE_EXPO, STAGGER } from '@/lib/motion';

interface MenuToggleProps {
  open: boolean;
  onToggle: () => void;
}

/** Botão hambúrguer que vira X. */
export const MenuToggle = forwardRef<HTMLButtonElement, MenuToggleProps>(function MenuToggle(
  { open, onToggle },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? ui.closeMenu : ui.openMenu}
      className="pressable relative z-10 flex h-11 w-11 items-center justify-center border-2 border-ink bg-sheet shadow-hard md:hidden"
    >
      <span aria-hidden="true" className="relative block h-3 w-5">
        <span
          className={cn(
            'absolute left-0 top-0 h-0.5 w-full bg-ink transition-transform duration-300 ease-expo',
            open && 'translate-y-[5px] rotate-45',
          )}
        />
        <span
          className={cn(
            'absolute bottom-0 left-0 h-0.5 w-full bg-ink transition-transform duration-300 ease-expo',
            open && '-translate-y-[5px] -rotate-45',
          )}
        />
      </span>
    </button>
  );
});

interface MobileMenuProps {
  open: boolean;
  active: string | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
  returnFocusTo: RefObject<HTMLButtonElement>;
}

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.list, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE_EXPO } },
};

/** Menu em tela cheia que desce como uma folha, com faixa zebrada no pé. */
export function MobileMenu({ open, active, onClose, onNavigate, returnFocusTo }: MobileMenuProps) {
  const reduced = useReducedMotion();
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Trava o scroll, isola o resto da página (inert) e gerencia o foco.
  useEffect(() => {
    if (!open) return;
    const outside = [document.getElementById('conteudo'), document.querySelector('footer')];
    setScrollLocked(true);
    outside.forEach((el) => el?.setAttribute('inert', ''));
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 50);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const toggle = returnFocusTo.current;
    return () => {
      window.clearTimeout(focusTimer);
      setScrollLocked(false);
      outside.forEach((el) => el?.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [open, onClose, returnFocusTo]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={ui.mobileNav}
          data-component="MobileMenu"
          className="fixed inset-0 z-40 flex flex-col justify-between bg-paper pt-[calc(var(--nav-height)+1.5rem)] md:hidden"
          initial={reduced ? { opacity: 0 } : { y: '-100%' }}
          animate={reduced ? { opacity: 1 } : { y: 0 }}
          exit={reduced ? { opacity: 0 } : { y: '-100%' }}
          transition={{ duration: reduced ? 0.2 : 0.5, ease: EASE_EXPO }}
        >
          <motion.ul
            variants={list}
            initial="hidden"
            animate="visible"
            className="flex flex-col px-gutter"
          >
            {navItems.map((navItem, index) => (
              <motion.li key={navItem.id} variants={reduced ? undefined : item}>
                <a
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={`#${navItem.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(navItem.id);
                  }}
                  aria-current={active === navItem.id ? 'location' : undefined}
                  className="flex items-baseline gap-4 border-b-2 border-ink py-3 font-display text-[clamp(2rem,9vw,3rem)] font-bold leading-none tracking-tight"
                >
                  <span className="label-mono">{String(index + 1).padStart(2, '0')}</span>
                  <span className={cn(active === navItem.id && 'bg-safety px-1')}>{navItem.label}</span>
                </a>
              </motion.li>
            ))}
          </motion.ul>

          <div>
            <a href={`mailto:${profile.email}`} className="label-mono block break-all px-gutter pb-6 underline">
              {profile.email}
            </a>
            <div aria-hidden="true" className="hazard-stripes h-6 border-t-2 border-ink" />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
