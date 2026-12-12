import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { buttonClasses, type ButtonStyleProps as StyleProps } from './buttonStyles';

function Content({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      {icon ? (
        <span
          aria-hidden="true"
          className="transition-transform duration-300 ease-back group-hover:translate-x-0.5"
        >
          {icon}
        </span>
      ) : null}
    </>
  );
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant, size, icon, className, children, type, ...rest }: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={cn(buttonClasses({ variant, size }), className)}
      {...rest}
    >
      <Content icon={icon}>{children}</Content>
    </button>
  );
}

type ButtonLinkProps = StyleProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function ButtonLink({ variant, size, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <a className={cn(buttonClasses({ variant, size }), className)} {...rest}>
      <Content icon={icon}>{children}</Content>
    </a>
  );
}
