import { AnimatePresence, motion } from 'framer-motion';
import { Bug, Check, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { bugHunt, bugIds, type BugId } from '@/data/bugHunt';
import { scrollToSection } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { EASE_EXPO } from '@/lib/motion';

const STORAGE_KEY = 'jhs:bugs';

interface BugHuntState {
  found: ReadonlySet<BugId>;
  capture: (id: BugId) => void;
  dismissed: boolean;
  dismiss: () => void;
}

const BugHuntContext = createContext<BugHuntState | null>(null);

function readStored(): Set<BugId> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(
      Array.isArray(list) ? list.filter((id): id is BugId => bugIds.includes(id as BugId)) : [],
    );
  } catch {
    return new Set();
  }
}

/** Guarda os bugs achados na sessão (recarregar a página não zera o jogo). */
export function BugHuntProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useState<Set<BugId>>(readStored);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...found]));
    } catch {
      /* modo privado sem storage: o jogo só não persiste */
    }
  }, [found]);

  const capture = useCallback((id: BugId) => {
    setFound((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);
  const dismiss = useCallback(() => setDismissed(true), []);

  const value = useMemo(() => ({ found, capture, dismissed, dismiss }), [found, capture, dismissed, dismiss]);
  return <BugHuntContext.Provider value={value}>{children}</BugHuntContext.Provider>;
}

function useBugHunt(): BugHuntState {
  const ctx = useContext(BugHuntContext);
  if (!ctx) throw new Error('useBugHunt fora do BugHuntProvider');
  return ctx;
}

/**
 * Besouro escondido. Fica discreto (cinza, pequeno) e se mexe no hover; ao
 * clicar é "esmagado" e vira um ✓. Posicionado pelo className do pai.
 */
export function HiddenBug({ id, className }: { id: BugId; className?: string }) {
  const { found, capture } = useBugHunt();
  const reduced = useReducedMotion();
  const caught = found.has(id);

  return (
    <span className={cn('absolute z-20', className)}>
      <AnimatePresence mode="wait" initial={false}>
        {caught ? (
          <motion.span
            key="caught"
            role="img"
            aria-label={bugHunt.caughtLabel}
            className="grid h-7 w-7 place-items-center rounded-full border-2 border-pass text-pass"
            initial={reduced ? { opacity: 0 } : { scale: 0, rotate: -40 }}
            animate={reduced ? { opacity: 0.7 } : { scale: 1, rotate: 0, opacity: 0.7 }}
            transition={{ type: 'spring', stiffness: 420, damping: 14 }}
          >
            <Check size={14} strokeWidth={3} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.button
            key="bug"
            type="button"
            onClick={() => capture(id)}
            aria-label={bugHunt.bugLabel}
            className="grid h-7 w-7 place-items-center text-current opacity-30 transition-opacity hover:animate-wiggle hover:text-fail hover:opacity-100 focus-visible:opacity-100"
            exit={reduced ? { opacity: 0 } : { scaleY: 0.1, scaleX: 1.6, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Bug size={18} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </span>
  );
}

/** Contador na navbar. */
export function BugCounter({ className }: { className?: string }) {
  const { found } = useBugHunt();
  const total = bugIds.length;
  const complete = found.size === total;

  return (
    <span
      title={bugHunt.hint}
      className={cn(
        'inline-flex items-center gap-1.5 border-2 border-ink px-2 py-1 font-mono text-xs font-bold tabular-nums',
        complete ? 'bg-pass text-white' : 'bg-sheet',
        className,
      )}
    >
      <Bug size={14} aria-hidden="true" />
      <span aria-hidden="true">
        {found.size}/{total}
      </span>
      <span className="sr-only" aria-live="polite">
        {bugHunt.counterLabel(found.size, total)}
      </span>
    </span>
  );
}

/** Aviso quando todos os bugs foram achados. */
export function BugHuntToast() {
  const { found, dismissed, dismiss } = useBugHunt();
  const show = found.size === bugIds.length && !dismissed;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          role="status"
          className="sheet fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-md p-5 sm:inset-x-auto sm:right-6"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_EXPO }}
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label={bugHunt.dismiss}
            className="absolute right-3 top-3 p-1 hover:text-signal"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <p className="label-mono text-pass">✓ {bugHunt.doneTitle}</p>
          <p className="mt-2 pr-6 text-[0.95rem]">{bugHunt.doneText}</p>
          <button
            type="button"
            onClick={() => {
              dismiss();
              scrollToSection('contato');
            }}
            className="pressable mt-4 border-2 border-ink bg-ink px-4 py-2 font-display font-semibold text-paper shadow-hard"
          >
            {bugHunt.doneCta}
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
