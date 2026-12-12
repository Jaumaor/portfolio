import { useCallback, useEffect, useState } from 'react';
import { ui } from '@/data/profile';
import { useKeySequence } from '@/hooks/useKeySequence';

const DURATION_MS = 5000;

interface ComponentLabel {
  key: string;
  name: string;
  top: number;
  left: number;
}

/**
 * Easter egg: digitar "qa" mostra o grid de 12 colunas e o nome de cada
 * componente marcado com data-component, por 5 segundos.
 */
export function WireframeMode() {
  const [active, setActive] = useState(false);
  const [labels, setLabels] = useState<ComponentLabel[]>([]);

  const activate = useCallback(() => setActive(true), []);
  useKeySequence('qa', activate);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.setAttribute('data-wireframe', '');

    // Recalcula as posições dos rótulos a cada quadro enquanto o modo dura
    // (a página pode rolar nesse meio-tempo).
    let frame = 0;
    const measure = () => {
      const next: ComponentLabel[] = [];
      document.querySelectorAll<HTMLElement>('[data-component]').forEach((el, index) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight || rect.width === 0) return;
        next.push({
          key: `${el.dataset.component}-${index}`,
          name: el.dataset.component ?? '',
          top: Math.max(rect.top, 0),
          left: Math.max(rect.left, 0),
        });
      });
      setLabels(next);
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);

    const timer = window.setTimeout(() => setActive(false), DURATION_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      root.removeAttribute('data-wireframe');
      setLabels([]);
    };
  }, [active]);

  return (
    <>
      <p role="status" className="sr-only">
        {active ? ui.wireframeOn : ''}
      </p>
      {active ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
          <div className="container-site grid h-full grid-cols-4 gap-4 md:grid-cols-12 md:gap-6">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className={
                  i >= 4 ? 'hidden h-full bg-signal/[0.06] md:block' : 'h-full bg-signal/[0.06]'
                }
              />
            ))}
          </div>
          {labels.map((label) => (
            <span
              key={label.key}
              className="label-mono absolute bg-signal px-1.5 py-0.5 text-[0.625rem] font-bold text-ink"
              style={{
                transform: `translate3d(${label.left}px, ${label.top}px, 0)`,
                top: 0,
                left: 0,
              }}
            >
              {`<${label.name} />`}
            </span>
          ))}
          <span className="label-mono absolute bottom-4 left-4 border-2 border-ink bg-safety px-3 py-2">
            {ui.wireframeBadge}
          </span>
        </div>
      ) : null}
    </>
  );
}
