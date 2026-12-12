import { ArrowUpRight } from 'lucide-react';
import type { AnchorHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface SwapLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
  detail?: string;
}

/**
 * Link grande com troca vertical de texto no hover/foco: o texto atual sobe e
 * sai, a cópia entra por baixo.
 */
export function SwapLink({ label, detail, className, ...rest }: SwapLinkProps) {
  const swap = 'block transition-transform duration-500 ease-expo';

  return (
    <a
      className={cn(
        'group flex items-center justify-between gap-4 border-b-2 border-ink py-5 md:py-6',
        className,
      )}
      {...rest}
    >
      <span className="relative block overflow-hidden font-display text-h3 font-bold">
        <span
          className={cn(
            swap,
            'group-hover:-translate-y-full group-focus-visible:-translate-y-full',
          )}
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            swap,
            'absolute inset-0 translate-y-full text-signal group-hover:translate-y-0 group-focus-visible:translate-y-0',
          )}
        >
          {label}
        </span>
      </span>
      <span className="flex min-w-0 items-center gap-3">
        {detail ? <span className="hidden truncate font-mono text-sm sm:block">{detail}</span> : null}
        <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-ink bg-sheet transition-colors duration-200 group-hover:bg-ink group-hover:text-safety">
          <ArrowUpRight
            aria-hidden="true"
            size={18}
            className="transition-transform duration-300 ease-back group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </a>
  );
}
