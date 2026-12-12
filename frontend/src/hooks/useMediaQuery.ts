import { useCallback, useSyncExternalStore } from 'react';

/** Assina uma media query e re-renderiza só quando o resultado muda. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
export const MOBILE_QUERY = '(max-width: 767px)';
