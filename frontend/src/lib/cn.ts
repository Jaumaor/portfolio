import type { CSSProperties } from 'react';

/** Junta classes condicionais, ignorando valores falsy. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** CSSProperties que aceita custom properties (--x). */
export type CSSVars = CSSProperties & Record<`--${string}`, string | number>;
