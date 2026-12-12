import { motion } from 'framer-motion';
import { useMemo, useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ClusterVizProps {
  labels: readonly string[];
  caption: string;
}

const WIDTH = 480;
const HEIGHT = 360;
const POINTS_PER_CLUSTER = 34;
const EASE_IN_OUT_CUBIC = [0.65, 0, 0.35, 1] as const;

/* Cores dos 3 perfis — sinalização do site (verde, laranja, nanquim). */
const CLUSTERS = [
  { cx: 140, cy: 120, spread: 34, color: '#1A8F5F' },
  { cx: 345, cy: 105, spread: 30, color: '#FF5B1F' },
  { cx: 250, cy: 260, spread: 38, color: '#161616' },
] as const;
const GRID = '#E7DFCF';
const IDLE = '#A39A8A';

/** PRNG determinístico: a mesma nuvem em todo render e em todo visitante. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Amostra aproximadamente normal (Box-Muller). */
function gaussian(random: () => number) {
  const u = Math.max(random(), 1e-6);
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

interface Point {
  id: number;
  cluster: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  r: number;
  delay: number;
}

/**
 * Representação visual do clustering do SENTINELA: pontos espalhados que,
 * ao entrar na viewport, migram para 3 nuvens coloridas (1.4s, easeInOutCubic).
 * É ilustrativa — não plota os dados reais.
 */
export function ClusterViz({ labels, caption }: ClusterVizProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const settled = inView || reduced;

  const points = useMemo<Point[]>(() => {
    const random = mulberry32(772);
    return CLUSTERS.flatMap((cluster, clusterIndex) =>
      Array.from({ length: POINTS_PER_CLUSTER }, (_, i) => ({
        id: clusterIndex * POINTS_PER_CLUSTER + i,
        cluster: clusterIndex,
        from: { x: 24 + random() * (WIDTH - 48), y: 24 + random() * (HEIGHT - 48) },
        to: {
          x: cluster.cx + gaussian(random) * cluster.spread,
          y: cluster.cy + gaussian(random) * cluster.spread * 0.8,
        },
        r: 2.2 + random() * 2.2,
        delay: random() * 0.25,
      })),
    );
  }, []);

  return (
    <figure ref={ref} className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={caption}
      >
        {/* Grade de fundo, estilo plot. */}
        <g stroke={GRID} strokeWidth="1">
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v${i}`} x1={(i + 1) * 60} y1="0" x2={(i + 1) * 60} y2={HEIGHT} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={(i + 1) * 60} x2={WIDTH} y2={(i + 1) * 60} />
          ))}
        </g>

        {/* Halo de cada cluster aparece quando os pontos chegam. */}
        {CLUSTERS.map((cluster, index) => (
          <motion.circle
            key={`halo-${index}`}
            cx={cluster.cx}
            cy={cluster.cy}
            r={cluster.spread * 2.1}
            fill={cluster.color}
            fillOpacity={0.05}
            stroke={cluster.color}
            strokeOpacity={0.6}
            strokeWidth={1.5}
            strokeDasharray="4 5"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={settled ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
            transition={{
              duration: reduced ? 0.2 : 0.8,
              delay: reduced ? 0 : 1.1,
              ease: 'easeOut',
            }}
            style={{ transformOrigin: `${cluster.cx}px ${cluster.cy}px` }}
          />
        ))}

        {points.map((point) => {
          const color = CLUSTERS[point.cluster]?.color ?? IDLE;
          return (
            <motion.circle
              key={point.id}
              cx={0}
              cy={0}
              r={point.r}
              initial={{ x: point.from.x, y: point.from.y, fill: IDLE, opacity: 0.6 }}
              animate={
                settled
                  ? { x: point.to.x, y: point.to.y, fill: color, opacity: 0.9 }
                  : { x: point.from.x, y: point.from.y, fill: IDLE, opacity: 0.6 }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 1.4, ease: EASE_IN_OUT_CUBIC, delay: point.delay }
              }
            />
          );
        })}

        {CLUSTERS.map((cluster, index) => (
          <motion.text
            key={`label-${index}`}
            x={cluster.cx}
            y={cluster.cy - cluster.spread * 2.1 - 8}
            textAnchor="middle"
            className="font-mono uppercase"
            fontSize="12"
            fontWeight="700"
            letterSpacing="0.08em"
            fill={cluster.color}
            initial={{ opacity: 0 }}
            animate={{ opacity: settled ? 1 : 0 }}
            transition={{ duration: 0.5, delay: reduced ? 0 : 1.4 }}
          >
            {labels[index]}
          </motion.text>
        ))}
      </svg>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
