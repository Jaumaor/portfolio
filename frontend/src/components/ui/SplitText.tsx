import { motion, type Variants } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { DURATION, EASE_EXPO, STAGGER } from '@/lib/motion';
import { cn } from '@/lib/cn';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span';

interface SplitTextProps {
  text: string;
  as?: Tag;
  by?: 'char' | 'word';
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** 'mount' anima ao montar (hero); 'inView' ao entrar na viewport. */
  trigger?: 'mount' | 'inView';
}

/**
 * Divide o texto em caracteres ou palavras e revela cada pedaço subindo de
 * dentro de uma máscara (overflow hidden). Leitores de tela recebem o texto
 * inteiro via sr-only; os fragmentos visuais ficam aria-hidden.
 */
export function SplitText({
  text,
  as: Component = 'span',
  by = 'char',
  id,
  className,
  delay = 0,
  stagger,
  trigger = 'inView',
}: SplitTextProps) {
  const reduced = useReducedMotion();

  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduced ? 0 : (stagger ?? (by === 'char' ? 0.025 : STAGGER.list)),
        delayChildren: reduced ? 0 : delay,
      },
    },
  };

  const piece: Variants = reduced
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: DURATION.reduced } },
      }
    : {
        hidden: { y: '110%' },
        visible: { y: '0%', transition: { duration: 0.9, ease: EASE_EXPO } },
      };

  const animationProps =
    trigger === 'mount'
      ? { initial: 'hidden', animate: 'visible' }
      : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.5 } };

  const words = text.split(' ');

  return (
    <Component id={id} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" variants={container} {...animationProps}>
        {words.map((word, wordIndex) => (
          <span key={`${word}-${wordIndex}`}>
            <span className="inline-block whitespace-nowrap">
              {by === 'word' ? (
                <Mask>
                  <motion.span className="inline-block" variants={piece}>
                    {word}
                  </motion.span>
                </Mask>
              ) : (
                Array.from(word).map((char, charIndex) => (
                  <Mask key={`${char}-${charIndex}`}>
                    <motion.span className="inline-block" variants={piece}>
                      {char}
                    </motion.span>
                  </Mask>
                ))
              )}
            </span>
            {wordIndex < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </motion.span>
    </Component>
  );
}

/** Máscara de recorte; o padding evita cortar acentos e descendentes. */
function Mask({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block overflow-hidden pb-[0.12em] pt-[0.08em] align-top',
        '-mb-[0.12em] -mt-[0.08em]',
        className,
      )}
    >
      {children}
    </span>
  );
}
