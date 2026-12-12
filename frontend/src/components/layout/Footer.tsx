import { ArrowUp } from 'lucide-react';
import { footer } from '@/data/profile';
import { scrollToSection } from '@/hooks/useLenis';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer data-component="Footer" className="relative bg-ink text-paper">
      <div aria-hidden="true" className="hazard-stripes h-5 border-y-2 border-ink" />
      <div className="container-site flex flex-col gap-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
        <p className="text-paper/75">{footer.builtWith}</p>
        <p className="label-mono">
          © {year} · {footer.rights}
        </p>
        <a
          href="#topo"
          onClick={(event) => {
            event.preventDefault();
            scrollToSection('topo');
          }}
          className="label-mono inline-flex items-center gap-2 underline decoration-2 underline-offset-4 hover:text-safety"
        >
          {footer.backToTop}
          <ArrowUp aria-hidden="true" size={14} />
        </a>
      </div>
    </footer>
  );
}
