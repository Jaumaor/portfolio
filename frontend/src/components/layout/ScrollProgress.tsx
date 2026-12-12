import { motion, useScroll, useSpring } from 'framer-motion';

/** Barra de 4px no topo; usa scaleX (nunca width) para acompanhar o progresso. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      data-component="ScrollProgress"
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-signal"
      style={{ scaleX }}
    />
  );
}
