import { useEffect, useState } from 'react';

interface TypewriterOptions {
  typeMs?: number;
  deleteMs?: number;
  /** Tempo que a palavra completa fica na tela antes de apagar. */
  holdMs?: number;
  startDelayMs?: number;
  /** Sem digitação: troca a palavra inteira a cada holdMs (reduced-motion). */
  instant?: boolean;
}

/**
 * Cicla entre palavras digitando e apagando caractere a caractere.
 * Retorna o texto parcial atual.
 */
export function useTypewriter(
  words: readonly string[],
  {
    typeMs = 55,
    deleteMs = 28,
    holdMs = 2800,
    startDelayMs = 0,
    instant = false,
  }: TypewriterOptions = {},
): string {
  const [text, setText] = useState(instant ? (words[0] ?? '') : '');

  useEffect(() => {
    if (words.length === 0) return;
    let timer: number;
    let cancelled = false;

    if (instant) {
      let index = 0;
      setText(words[0] ?? '');
      const id = window.setInterval(() => {
        index = (index + 1) % words.length;
        setText(words[index] ?? '');
      }, holdMs);
      return () => window.clearInterval(id);
    }

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      if (cancelled) return;
      const word = words[wordIndex % words.length] ?? '';

      if (!deleting) {
        charIndex += 1;
        setText(word.slice(0, charIndex));
        if (charIndex >= word.length) {
          deleting = true;
          timer = window.setTimeout(tick, holdMs);
          return;
        }
        timer = window.setTimeout(tick, typeMs);
        return;
      }

      charIndex -= 1;
      setText(word.slice(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        wordIndex += 1;
        timer = window.setTimeout(tick, 320);
        return;
      }
      timer = window.setTimeout(tick, deleteMs);
    };

    timer = window.setTimeout(tick, startDelayMs);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [words, typeMs, deleteMs, holdMs, startDelayMs, instant]);

  return text;
}
