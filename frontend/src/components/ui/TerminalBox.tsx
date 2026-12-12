import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

export interface TerminalBlock {
  command: string;
  output: string;
}

interface TerminalBoxProps {
  title: string;
  prompt: string;
  blocks: readonly TerminalBlock[];
  /** ms por caractere. */
  charDelay?: number;
  /** Pausa entre blocos, em ms. */
  blockPause?: number;
  className?: string;
}

interface Segment {
  kind: 'command' | 'output';
  text: string;
  /** Índice global do primeiro caractere do segmento. */
  start: number;
  blockIndex: number;
}

/**
 * Terminal fake que "digita" comandos e saídas ao entrar na viewport.
 * O texto completo fica disponível para leitores de tela desde o início.
 */
export function TerminalBox({
  title,
  prompt,
  blocks,
  charDelay = 18,
  blockPause = 400,
  className,
}: TerminalBoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();

  const { segments, total, blockEnds } = useMemo(() => {
    const list: Segment[] = [];
    const ends: number[] = [];
    let cursor = 0;
    blocks.forEach((block, blockIndex) => {
      list.push({ kind: 'command', text: block.command, start: cursor, blockIndex });
      cursor += block.command.length;
      list.push({ kind: 'output', text: block.output, start: cursor, blockIndex });
      cursor += block.output.length;
      ends.push(cursor);
    });
    return { segments: list, total: cursor, blockEnds: ends };
  }, [blocks]);

  const [typed, setTyped] = useState(0);
  const shown = reduced ? total : typed;

  useEffect(() => {
    if (!inView || reduced) return;
    let timer = 0;
    let count = 0;

    const step = () => {
      count += 1;
      setTyped(count);
      if (count >= total) return;
      timer = window.setTimeout(step, blockEnds.includes(count) ? blockPause : charDelay);
    };
    timer = window.setTimeout(step, charDelay);
    return () => window.clearTimeout(timer);
  }, [inView, reduced, total, blockEnds, charDelay, blockPause]);

  // O prompt de um bloco aparece assim que o anterior termina; a saída, a
  // partir do primeiro caractere digitado.
  const visibleSegments = segments.filter((s) =>
    s.kind === 'command' ? shown >= s.start : shown > s.start,
  );

  const fullText = blocks.map((b) => `${prompt} ${b.command}\n${b.output}`).join('\n\n');

  return (
    <div
      ref={ref}
      data-component="TerminalBox"
      className={cn('overflow-hidden border-2 border-ink bg-ink text-paper shadow-hard', className)}
    >
      <div className="flex items-center gap-2 border-b-2 border-ink bg-safety px-4 py-2.5 text-ink">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-3 w-3 border-2 border-ink bg-fail" />
          <span className="h-3 w-3 border-2 border-ink bg-paper" />
          <span className="h-3 w-3 border-2 border-ink bg-pass" />
        </span>
        <span className="label-mono ml-2 font-bold">{title}</span>
      </div>

      <pre className="sr-only">{fullText}</pre>

      <pre
        aria-hidden="true"
        className="min-h-[20rem] overflow-x-auto whitespace-pre-wrap break-words p-5 font-mono text-[0.8125rem] leading-relaxed sm:p-6"
      >
        {visibleSegments.map((segment, index) => {
          const text = segment.text.slice(0, Math.max(0, shown - segment.start));
          // O cursor acompanha o último segmento visível enquanto digita.
          const caret = shown < total && index === visibleSegments.length - 1 ? <Caret /> : null;

          return segment.kind === 'command' ? (
            <span
              key={`${segment.kind}-${segment.start}`}
              className={cn('block', segment.blockIndex > 0 && 'mt-5')}
            >
              <span className="text-safety">{prompt}</span>{' '}
              <span className="text-white">{text}</span>
              {caret}
            </span>
          ) : (
            <span key={`${segment.kind}-${segment.start}`} className="block text-paper/70">
              {text}
              {caret}
            </span>
          );
        })}
        {shown >= total ? (
          <span className="mt-5 block">
            <span className="text-safety">{prompt}</span> <Caret />
          </span>
        ) : null}
      </pre>
    </div>
  );
}

function Caret() {
  return (
    <span className="ml-0.5 inline-block h-[1.1em] w-[0.55em] animate-blink bg-safety align-[-0.2em]" />
  );
}
