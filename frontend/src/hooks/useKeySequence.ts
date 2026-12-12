import { useEffect, useRef } from 'react';

/**
 * Dispara o callback quando a sequência de teclas é digitada fora de campos
 * de texto. Ex.: useKeySequence('ia', ativarWireframe).
 */
export function useKeySequence(sequence: string, onMatch: () => void): void {
  const callback = useRef(onMatch);
  callback.current = onMatch;

  useEffect(() => {
    let buffer = '';
    const target = sequence.toLowerCase();

    const onKeyDown = (event: KeyboardEvent) => {
      const el = event.target;
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLElement && el.isContentEditable)
      ) {
        return;
      }
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;

      buffer = (buffer + event.key.toLowerCase()).slice(-target.length);
      if (buffer === target) {
        buffer = '';
        callback.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sequence]);
}
