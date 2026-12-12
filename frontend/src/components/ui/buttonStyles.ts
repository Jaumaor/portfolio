import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'solid' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}

/* Botão "apertável": contorno de nanquim, sombra dura, afunda ao clicar. */
const base =
  'pressable group relative inline-flex items-center justify-center gap-2.5 border-2 border-ink ' +
  'font-display font-semibold shadow-hard disabled:pointer-events-none disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  solid: 'bg-ink text-paper',
  ghost: 'bg-sheet text-ink',
  danger: 'bg-fail text-white',
};

const sizes: Record<ButtonSize, string> = {
  md: 'h-11 px-4 text-[0.9375rem]',
  lg: 'h-[3.25rem] px-6 text-base',
};

/** Classes do botão — reutilizáveis em <Link> do router e afins. */
export function buttonClasses({ variant = 'solid', size = 'lg' }: ButtonStyleProps = {}): string {
  return cn(base, variants[variant], sizes[size]);
}
