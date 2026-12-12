import { useEffect, useState, type RefObject } from 'react';

interface InViewOptions {
  /** Fração do elemento visível para disparar (0–1). */
  amount?: number;
  /** Para de observar após a primeira entrada. */
  once?: boolean;
  rootMargin?: string;
}

export function useInView<T extends Element>(
  ref: RefObject<T>,
  { amount = 0.2, once = false, rootMargin = '0px' }: InViewOptions = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { threshold: amount, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, amount, once, rootMargin]);

  return inView;
}
