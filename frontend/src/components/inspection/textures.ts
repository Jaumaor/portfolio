import * as THREE from 'three';

/* Paleta — espelha tailwind.config.ts (o verde da cena é um tom mais vivo). */
export const INK = '#161616';
export const PAPER = '#F1ECE2';
export const SAFETY = '#FFC21A';
export const SIGNAL = '#FF5B1F';
export const PASS = '#1FA971';
export const FAIL = '#D62F33';
export const CARDBOARD = '#CFA06A';
const CARDBOARD_DARK = '#A8743F';

const MONO = '"JetBrains Mono", ui-monospace, monospace';
const DISPLAY = '"Space Grotesk", ui-sans-serif, sans-serif';

export interface DrawnTexture {
  texture: THREE.CanvasTexture;
  /** Redesenha (ex.: quando a fonte terminar de carregar). */
  redraw: () => void;
}

function drawn(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat = false,
): DrawnTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  const redraw = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
    texture.needsUpdate = true;
  };
  redraw();
  return { texture, redraw };
}

/** Pseudo-aleatório com semente: o papelão tem sempre as mesmas manchas. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function cardboard(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  ctx.fillStyle = CARDBOARD;
  ctx.fillRect(0, 0, w, h);
  const rand = seeded(seed);
  for (let n = 0; n < 160; n++) {
    ctx.fillStyle = `rgba(110, 70, 30, ${0.04 + rand() * 0.08})`;
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1 + rand() * 3);
  }
  ctx.strokeStyle = CARDBOARD_DARK;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, family: string) {
  let s = size;
  do {
    ctx.font = `700 ${s}px ${family}`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 12);
}

/** Lateral da caixa: etiqueta branca com o nome da skill. */
export function labelTexture(label: string, seed: number): DrawnTexture {
  return drawn(256, 256, (ctx, w, h) => {
    cardboard(ctx, w, h, seed);
    // Setas de "este lado para cima".
    ctx.fillStyle = 'rgba(22,22,22,0.55)';
    ctx.font = `700 22px ${MONO}`;
    ctx.fillText('↑↑', 20, 40);
    ctx.font = `500 16px ${MONO}`;
    ctx.fillText('LOTE · QA', 150, 38);

    ctx.fillStyle = '#FBF8F1';
    ctx.fillRect(26, 78, w - 52, 106);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 78, w - 52, 106);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fitFont(ctx, label, w - 80, 44, MONO);
    ctx.fillText(label, w / 2, 131);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Código de barras de mentira.
    const rand = seeded(seed + 7);
    let x = 34;
    ctx.fillStyle = INK;
    while (x < w - 34) {
      const bw = 2 + Math.floor(rand() * 4);
      ctx.fillRect(x, 200, bw, 30);
      x += bw + 2 + Math.floor(rand() * 4);
    }
  });
}

/** Lateral da caixa-bug: etiqueta vermelha com um besouro desenhado. */
export function bugTexture(): DrawnTexture {
  return drawn(256, 256, (ctx, w, h) => {
    cardboard(ctx, w, h, 99);
    ctx.fillStyle = FAIL;
    ctx.fillRect(26, 70, w - 52, 120);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 70, w - 52, 120);

    // Besouro: corpo, cabeça, pernas.
    const cx = 74;
    const cy = 130;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (const dy of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + dy - 6);
      ctx.lineTo(cx + 26, cy + dy + 6);
      ctx.moveTo(cx + 26, cy + dy - 6);
      ctx.lineTo(cx - 26, cy + dy + 6);
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 46px ${MONO}`;
    ctx.fillText('BUG', 110, 146);
  });
}

/** Tampa: fita adesiva atravessando. */
export function tapeTexture(): DrawnTexture {
  return drawn(256, 256, (ctx, w, h) => {
    cardboard(ctx, w, h, 3);
    ctx.fillStyle = 'rgba(236, 205, 140, 0.9)';
    ctx.fillRect(w / 2 - 34, 0, 68, h);
    ctx.strokeStyle = 'rgba(120, 80, 30, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(w / 2 - 34, -2, 68, h + 4);
  });
}

/** Selo redondo colado na tampa depois da inspeção. */
export function stickerTexture(kind: 'pass' | 'fail'): DrawnTexture {
  return drawn(128, 128, (ctx, w) => {
    const c = w / 2;
    ctx.fillStyle = kind === 'pass' ? PASS : FAIL;
    ctx.beginPath();
    ctx.arc(c, c, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (kind === 'pass') {
      ctx.moveTo(36, 66);
      ctx.lineTo(56, 86);
      ctx.lineTo(94, 44);
    } else {
      ctx.moveTo(42, 42);
      ctx.lineTo(86, 86);
      ctx.moveTo(86, 42);
      ctx.lineTo(42, 86);
    }
    ctx.stroke();
  });
}

/** Lona da esteira: borracha escura com nervuras (repete e anda via offset). */
export function beltTexture(): DrawnTexture {
  return drawn(
    128,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = '#2C2C30';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#3B3B41';
      ctx.fillRect(0, 0, 10, h);
      ctx.fillRect(w / 2, 0, 10, h);
    },
    true,
  );
}

/** Faixa zebrada amarela e preta. */
export function hazardTexture(): DrawnTexture {
  return drawn(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = SAFETY;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = INK;
      for (let x = -h; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + 32, h);
        ctx.lineTo(x + 32 + h, 0);
        ctx.lineTo(x + h, 0);
        ctx.closePath();
        ctx.fill();
      }
    },
    true,
  );
}

/** Placa no topo do portal. */
export function signTexture(): DrawnTexture {
  return drawn(512, 128, (ctx, w, h) => {
    ctx.fillStyle = SAFETY;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = INK;
    ctx.font = `700 62px ${DISPLAY}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('INSPECTOR', 30, h / 2 + 2);
    ctx.font = `600 22px ${MONO}`;
    ctx.fillText('QA · v1', w - 120, h / 2 + 2);
  });
}

/** Frente da lixeira. */
export function binTexture(): DrawnTexture {
  return drawn(256, 128, (ctx, w, h) => {
    ctx.fillStyle = FAIL;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 40px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BUGS', w / 2, h / 2 + 2);
  });
}

/** Garante que as fontes do canvas carregaram antes de redesenhar. */
export function whenFontsReady(): Promise<unknown> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  return Promise.all([
    document.fonts.load(`700 40px ${MONO}`),
    document.fonts.load(`700 40px ${DISPLAY}`),
  ]).catch(() => undefined);
}
