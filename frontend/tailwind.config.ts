import type { Config } from 'tailwindcss';

/**
 * Tokens de design — linguagem "linha de inspeção": papel de prancheta,
 * nanquim, amarelo de segurança. Os valores espelham src/styles/tokens.css e
 * src/components/inspection/textures.ts. A paleta default do Tailwind é
 * substituída, não estendida.
 */
const colors = {
  transparent: 'transparent',
  current: 'currentColor',
  inherit: 'inherit',
  white: '#FFFFFF',
  paper: '#F1ECE2',
  'paper-deep': '#E7DFCF',
  sheet: '#FBF8F1',
  ink: '#161616',
  'ink-soft': '#2B2B2E',
  safety: '#FFC21A',
  signal: '#FF5B1F',
  pass: '#1A8F5F',
  fail: '#D62F33',
};

const easeExpo = 'cubic-bezier(0.16, 1, 0.3, 1)';
const easeBack = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors,
    borderRadius: {
      none: '0',
      sm: '4px',
      md: '8px',
      full: '9999px',
    },
    fontFamily: {
      display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
    },
    extend: {
      fontSize: {
        h1: ['clamp(3rem, 7.5vw, 6.25rem)', { lineHeight: '0.92', letterSpacing: '-0.045em' }],
        h2: ['clamp(2.1rem, 5vw, 3.75rem)', { lineHeight: '1.02', letterSpacing: '-0.035em' }],
        h3: ['clamp(1.25rem, 2.5vw, 1.75rem)', { lineHeight: '1.2', letterSpacing: '-0.015em' }],
        body: ['clamp(1rem, 1.1vw, 1.0625rem)', { lineHeight: '1.7' }],
        label: ['0.72rem', { lineHeight: '1.4', letterSpacing: '0.12em' }],
      },
      maxWidth: {
        container: '1240px',
      },
      spacing: {
        section: 'clamp(5rem, 12vh, 9rem)',
        gutter: 'clamp(1.25rem, 5vw, 4rem)',
        nav: '72px',
      },
      boxShadow: {
        // Sombra dura, sem desfoque: o "carimbo" visual do site.
        hard: '4px 4px 0 0 #161616',
        'hard-sm': '2px 2px 0 0 #161616',
        'hard-lg': '7px 7px 0 0 #161616',
        'hard-paper': '4px 4px 0 0 #F1ECE2',
      },
      transitionTimingFunction: {
        expo: easeExpo,
        back: easeBack,
      },
      keyframes: {
        marquee: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-8deg)' },
          '50%': { transform: 'rotate(8deg)' },
        },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 30s) linear infinite',
        blink: 'blink 1s step-end infinite',
        wiggle: 'wiggle 0.35s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
