/**
 * Linha de inspeção do hero — lógica pura, sem three.js.
 *
 * Tudo é função do tempo `t`: a caixa `i` nasce em `i * CYCLE` e percorre
 * sempre o mesmo roteiro (cai na esteira → passa pelo Inspector → é
 * empilhada no palete ou, se for bug, empurrada para a lixeira). Assim a cena
 * não guarda estado frame a frame e um quadro parado (reduced motion) é só
 * "a linha no instante t".
 */

/* ------------------------------------------------------------- layout */

export const CYCLE = 2.8; // s entre caixas (= duração de um ciclo do braço)
export const DROP = 0.45; // queda do funil até a esteira
export const SPEED = 1.15; // unidades/s

export const BOX = 0.5;
export const BELT_TOP = 0.6;
export const BOX_Y = BELT_TOP + BOX / 2;
export const BELT_HALF_WIDTH = 0.5;

export const X0 = -4.2; // onde as caixas caem
export const X_END = 1.85; // batente no fim da esteira
export const GATE_X = -1.7; // portal do Inspector
export const PUSH_X = -0.35; // pistão que descarta bugs

export const BASE = { x: 3.1, z: -0.45 };
export const SHOULDER_Y = 1.05;
export const L1 = 1.35;
export const L2 = 1.25;
/** Do punho até a face de baixo da ventosa. */
export const PAD = 0.34;

export const PALLET = { x: 3.25, z: 1.45, top: 0.16 };
export const PALLET_SIZE = 8; // 2 × 2 × 2
export const BIN = { x: PUSH_X, z: -1.35, floor: 0.08 };

/* Pistão: a placa sai de PLATE_REST e anda PLATE_TRAVEL em -z. */
export const PLATE_REST = 0.62;
export const PLATE_TRAVEL = 1.17;
const PLATE_GAP = 0.27; // meia caixa + espessura da placa
const PUSH_OUT = 0.4;
const PUSH_BACK = 0.35;
const FALL = 0.4;
const PUSH_END_Z = PLATE_REST - PLATE_TRAVEL - PLATE_GAP;

/* Ciclo do braço, em segundos desde a chegada da caixa no batente. */
const GRIP_ON = 0.3;
const GRIP_OFF = 1.9;

/** Começa com a linha já rodando: palete parcial e bugs na lixeira. */
export const START_TIME = 41;

export const LABELS = [
  'Python',
  'SQL',
  'pytest',
  'FastAPI',
  'Pandas',
  'PostGIS',
  'React',
  'Git',
  'QA',
  'Docker',
  'TypeScript',
  'Linux',
] as const;
export const BUG_LABEL = 'BUG';

const beltTimeTo = (x: number) => DROP + (x - X0) / SPEED;
export const T_GATE = beltTimeTo(GATE_X);
const T_PUSH = beltTimeTo(PUSH_X);
const T_ARRIVE = beltTimeTo(X_END);

/* ------------------------------------------------------------- easing */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const easeOutBack = (k: number) => {
  const c = 1.70158;
  return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2;
};
function easeOutBounce(k: number) {
  const n = 7.5625;
  const d = 2.75;
  if (k < 1 / d) return n * k * k;
  if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
  if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
  return n * (k -= 2.625 / d) * k + 0.984375;
}

/* -------------------------------------------------------------- linha */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Quais caixas são bugs: uma a cada cinco, mais as que o visitante injeta.
 * Injeções só afetam caixas que ainda não nasceram, então o passado da
 * linha nunca muda.
 */
export class Line {
  private injected = new Set<number>();
  /** Último instante simulado — usado para saber qual é a próxima caixa. */
  now = START_TIME;

  isBug(i: number): boolean {
    return i % 5 === 3 || this.injected.has(i);
  }

  /** Quantos bugs existem entre as caixas 0..i-1. */
  bugsBefore(i: number): number {
    let n = Math.floor((i + 1) / 5);
    for (const k of this.injected) if (k < i) n += 1;
    return n;
  }

  /** Posição da caixa entre as aprovadas (define a vaga no palete e o rótulo). */
  passIndex(i: number): number {
    return i - this.bugsBefore(i);
  }

  label(i: number): string {
    return this.isBug(i) ? BUG_LABEL : LABELS[this.passIndex(i) % LABELS.length];
  }

  /** Transforma a próxima caixa a nascer em bug. Retorna o número do lote. */
  inject(): number {
    let j = Math.floor(this.now / CYCLE) + 1;
    while (this.isBug(j)) j += 1;
    this.injected.add(j);
    return j;
  }
}

/* -------------------------------------------------------------- braço */

export function slotCenter(p: number): Vec3 {
  const k = p % PALLET_SIZE;
  const layer = Math.floor(k / 4);
  const q = k % 4;
  const step = BOX + 0.06;
  return {
    x: PALLET.x + ((q % 2) - 0.5) * step,
    y: PALLET.top + BOX / 2 + layer * BOX,
    z: PALLET.z + (Math.floor(q / 2) - 0.5) * step,
  };
}

const PICK: Vec3 = { x: X_END, y: BOX_Y, z: 0 };
const wristOver = (c: Vec3, lift = 0): Vec3 => ({ x: c.x, y: c.y + BOX / 2 + PAD + lift, z: c.z });
const REST = wristOver(PICK, 0.55);

/** Interpola em coordenadas cilíndricas em volta da base: o braço gira, não corta caminho. */
function lerpAroundBase(a: Vec3, b: Vec3, k: number): Vec3 {
  const angA = Math.atan2(a.z - BASE.z, a.x - BASE.x);
  let angB = Math.atan2(b.z - BASE.z, b.x - BASE.x);
  if (angB - angA > Math.PI) angB -= Math.PI * 2;
  if (angA - angB > Math.PI) angB += Math.PI * 2;
  const ang = lerp(angA, angB, k);
  const r = lerp(Math.hypot(a.x - BASE.x, a.z - BASE.z), Math.hypot(b.x - BASE.x, b.z - BASE.z), k);
  return { x: BASE.x + Math.cos(ang) * r, y: lerp(a.y, b.y, k), z: BASE.z + Math.sin(ang) * r };
}

export interface ArmFrame {
  wrist: Vec3;
  suction: boolean;
}

function armAt(line: Line, t: number): ArmFrame {
  const i = Math.floor((t - T_ARRIVE) / CYCLE);
  const idle = { ...REST, y: REST.y + Math.sin(t * 2.2) * 0.03 };
  if (i < 0 || line.isBug(i)) return { wrist: idle, suction: false };

  const u = t - T_ARRIVE - i * CYCLE;
  const slot = slotCenter(line.passIndex(i));
  const P = wristOver(PICK);
  const L = wristOver(PICK, 0.9);
  const A = wristOver(slot, 0.75);
  const S = wristOver(slot);
  const path: Array<[number, number, Vec3, Vec3]> = [
    [0, 0.25, REST, P],
    [0.25, 0.4, P, P],
    [0.4, 0.7, P, L],
    [0.7, 1.45, L, A],
    [1.45, 1.8, A, S],
    [1.8, 1.95, S, S],
    [1.95, 2.25, S, A],
    [2.25, CYCLE, A, REST],
  ];
  const seg = path.find(([, end]) => u < end) ?? path[path.length - 1];
  const k = easeInOut(clamp01((u - seg[0]) / (seg[1] - seg[0])));
  return { wrist: lerpAroundBase(seg[2], seg[3], k), suction: u >= GRIP_ON && u < GRIP_OFF };
}

export interface ArmAngles {
  yaw: number;
  shoulder: number;
  elbow: number;
  wrist: number;
}

/** IK de dois elos (cotovelo para cima); o punho compensa para a ventosa ficar sempre vertical. */
export function solveArm(w: Vec3): ArmAngles {
  const dx = w.x - BASE.x;
  const dz = w.z - BASE.z;
  let r = Math.hypot(dx, dz);
  let h = w.y - SHOULDER_Y;
  let d = Math.hypot(r, h);
  const max = L1 + L2 - 0.001;
  if (d > max) {
    r *= max / d;
    h *= max / d;
    d = max;
  }
  const e = Math.acos(Math.min(1, Math.max(-1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2))));
  const shoulder = Math.atan2(h, r) + Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
  const elbow = -e;
  return { yaw: Math.atan2(-dz, dx), shoulder, elbow, wrist: -(shoulder + elbow) };
}

/* -------------------------------------------------------------- quadro */

export interface Frame {
  t: number;
  arm: ArmFrame;
  /** Extensão do pistão, 0–1. */
  pusher: number;
  gate: 'idle' | 'scanning' | 'pass' | 'fail';
  /** 0–1 enquanto escaneia (posição do feixe). */
  scan: number;
  lastPlaced: { p: number; at: number };
}

function pusherExt(tp: number): number {
  if (tp < 0) return 0;
  if (tp < PUSH_OUT) return easeInOut(tp / PUSH_OUT);
  if (tp < PUSH_OUT + PUSH_BACK) return 1 - easeInOut((tp - PUSH_OUT) / PUSH_BACK);
  return 0;
}

export function frameAt(line: Line, t: number): Frame {
  const ip = Math.floor((t - T_PUSH) / CYCLE);
  const pusher = ip >= 0 && line.isBug(ip) ? pusherExt(t - ip * CYCLE - T_PUSH) : 0;

  let gate: Frame['gate'] = 'idle';
  let scan = 0;
  const ig = Math.round((t - T_GATE) / CYCLE);
  const dg = t - ig * CYCLE - T_GATE;
  if (ig >= 0 && dg >= -0.45 && dg < 0) {
    gate = 'scanning';
    scan = (dg + 0.45) / 0.45;
  } else if (ig >= 0 && dg >= 0 && dg < 0.8) {
    gate = line.isBug(ig) ? 'fail' : 'pass';
  }

  let r = Math.floor((t - T_ARRIVE - GRIP_OFF) / CYCLE);
  while (r >= 0 && line.isBug(r)) r -= 1;
  const lastPlaced =
    r >= 0
      ? { p: line.passIndex(r), at: r * CYCLE + T_ARRIVE + GRIP_OFF }
      : { p: -1, at: -Infinity };

  return { t, arm: armAt(line, t), pusher, gate, scan, lastPlaced };
}

export const plateZ = (ext: number) => PLATE_REST - ext * PLATE_TRAVEL;

/* -------------------------------------------------------------- caixas */

export interface BoxPose extends Vec3 {
  visible: boolean;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  /** 0 = sem selo, 1 = aprovado, 2 = barrado. */
  sticker: 0 | 1 | 2;
  stickerScale: number;
}

export const emptyPose = (): BoxPose => ({
  visible: false,
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  scale: 1,
  sticker: 0,
  stickerScale: 0,
});

/** Onde está a caixa `i` no quadro `f`. Escreve em `out` para não alocar por quadro. */
export function poseBox(line: Line, i: number, f: Frame, out: BoxPose): BoxPose {
  const tau = f.t - i * CYCLE;
  out.visible = i >= 0 && tau >= 0;
  if (!out.visible) return out;

  const bug = line.isBug(i);
  out.x = X0;
  out.y = BOX_Y;
  out.z = 0;
  out.rx = 0;
  out.ry = 0;
  out.rz = 0;
  out.scale = 1;
  const sk = tau - T_GATE;
  out.sticker = sk > 0 ? (bug ? 2 : 1) : 0;
  out.stickerScale = sk > 0 ? easeOutBack(clamp01(sk / 0.3)) : 0;

  if (tau < DROP) {
    out.y = BOX_Y + (1 - easeOutBounce(tau / DROP)) * 2.4;
    return out;
  }

  if (bug) {
    if (tau < T_PUSH) {
      out.x = X0 + SPEED * (tau - DROP);
      return out;
    }
    const tp = tau - T_PUSH;
    out.x = PUSH_X;
    if (tp < PUSH_OUT) {
      out.z = Math.min(0, plateZ(pusherExt(tp)) - PLATE_GAP);
      return out;
    }

    // Lugar na lixeira: espalhado pelo número do bug, para não empilhar no mesmo ponto.
    const b = line.bugsBefore(i);
    const rest = {
      x: BIN.x + ((b % 3) - 1) * 0.36,
      y: BIN.floor + BOX / 2,
      z: BIN.z + ((b % 2) - 0.5) * 0.22,
    };
    const rz = (((b * 7) % 5) - 2) * 0.1;
    const ry = (((b * 3) % 4) - 1.5) * 0.3;
    const k = clamp01((tp - PUSH_OUT) / FALL);
    out.x = lerp(PUSH_X, rest.x, k);
    out.z = lerp(PUSH_END_Z, rest.z, k);
    out.y = lerp(BOX_Y, rest.y, k * k);
    out.rx = -0.5 * Math.sin(k * Math.PI);
    out.ry = ry * k;
    out.rz = rz * k;

    // A lixeira mostra só os 3 bugs mais recentes.
    let newer = 0;
    for (let j = i + 1; f.t - j * CYCLE >= T_PUSH + PUSH_OUT + FALL; j++) {
      if (line.isBug(j)) newer += 1;
    }
    if (newer >= 3) out.visible = false;
    return out;
  }

  if (tau < T_ARRIVE) {
    out.x = X0 + SPEED * (tau - DROP);
    return out;
  }
  const u = tau - T_ARRIVE;
  if (u < GRIP_ON) {
    out.x = X_END;
    return out;
  }
  if (u < GRIP_OFF) {
    out.x = f.arm.wrist.x;
    out.y = f.arm.wrist.y - PAD - BOX / 2;
    out.z = f.arm.wrist.z;
    return out;
  }

  const p = line.passIndex(i);
  const slot = slotCenter(p);
  out.x = slot.x;
  out.y = slot.y;
  out.z = slot.z;

  // Palete cheio: depois de um instante, é "despachado" e some.
  const last = f.lastPlaced;
  if (Math.floor(p / PALLET_SIZE) < Math.floor(last.p / PALLET_SIZE)) {
    out.visible = false;
  } else if (last.p % PALLET_SIZE === PALLET_SIZE - 1) {
    const c = clamp01((f.t - last.at - 1) / 0.35);
    out.scale = 1 - c;
    if (c >= 1) out.visible = false;
  }
  return out;
}

/* ------------------------------------------------------------ painel */

export interface LineStats {
  inspected: number;
  approved: number;
  caught: number;
  /** Último lote que passou pelo Inspector. */
  last: { id: number; label: string; bug: boolean } | null;
}

export function statsAt(line: Line, t: number): LineStats {
  const inspected = Math.max(0, Math.floor((t - T_GATE) / CYCLE) + 1);
  const caught = line.bugsBefore(inspected);
  const id = inspected - 1;
  return {
    inspected,
    approved: inspected - caught,
    caught,
    last: id >= 0 ? { id, label: line.label(id), bug: line.isBug(id) } : null,
  };
}
