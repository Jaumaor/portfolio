import { Edges } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactElement,
  type RefObject,
} from 'react';
import * as THREE from 'three';
import {
  BASE,
  BELT_HALF_WIDTH,
  BELT_TOP,
  BIN,
  BOX,
  BOX_Y,
  BUG_LABEL,
  CYCLE,
  GATE_X,
  L1,
  L2,
  LABELS,
  Line,
  PAD,
  PALLET,
  PLATE_REST,
  PUSH_X,
  SHOULDER_Y,
  SPEED,
  START_TIME,
  X0,
  X_END,
  emptyPose,
  frameAt,
  plateZ,
  poseBox,
  solveArm,
  statsAt,
  type LineStats,
} from './simulation';
import {
  CARDBOARD,
  FAIL,
  INK,
  PASS,
  SAFETY,
  SIGNAL,
  beltTexture,
  binTexture,
  bugTexture,
  hazardTexture,
  labelTexture,
  signTexture,
  stickerTexture,
  tapeTexture,
  whenFontsReady,
  type DrawnTexture,
} from './textures';

interface InspectionLineProps {
  line: Line;
  /** Congela a linha num quadro só (reduced motion). */
  still: boolean;
  /** Para o render loop (hero fora da tela). */
  paused?: boolean;
  onStats: (stats: LineStats) => void;
}

export default function InspectionLine({ line, still, paused = false, onStats }: InspectionLineProps) {
  return (
    <Canvas
      orthographic
      shadows
      dpr={[1, 2]}
      frameloop={still ? 'demand' : paused ? 'never' : 'always'}
      camera={{ position: [9, 8.5, 12], zoom: 60, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <CameraRig />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={['#ffffff', '#d9cbb3', 0.6]} />
      <directionalLight
        position={[4, 10, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />
      <Floor />
      <Scene line={line} still={still} onStats={onStats} />
    </Canvas>
  );
}

/** Enquadra a linha inteira: zoom acompanha o tamanho do canvas. */
function CameraRig() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    if (size.width >= 700) {
      // Desktop: alvo à direita e abaixo do centro — a cena sobe e abre espaço para o painel.
      camera.lookAt(1.7, -0.3, 1.0);
      camera.zoom = Math.min(size.width / 13.5, size.height / 8.2);
    } else {
      // Celular: a cena ocupa uma faixa própria, centralizada.
      camera.lookAt(0.5, 0.45, 0.55);
      camera.zoom = Math.min(size.width / 10.8, size.height / 6.6);
    }
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function Floor() {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <shadowMaterial opacity={0.16} />
    </mesh>
  );
}

/* ------------------------------------------------------------ materiais */

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

function useMaterials() {
  const textures = useMemo(() => {
    const labels = new Map<string, DrawnTexture>();
    LABELS.forEach((label, n) => labels.set(label, labelTexture(label, n + 11)));
    labels.set(BUG_LABEL, bugTexture());
    return {
      labels,
      tape: tapeTexture(),
      pass: stickerTexture('pass'),
      fail: stickerTexture('fail'),
      belt: beltTexture(),
      hazard: hazardTexture(),
      sign: signTexture(),
      bin: binTexture(),
    };
  }, []);

  const materials = useMemo(() => {
    const plain = mat(CARDBOARD, { roughness: 0.95 });
    const top = new THREE.MeshStandardMaterial({ map: textures.tape.texture, roughness: 0.95 });
    const boxes = new Map<string, THREE.Material[]>();
    for (const [label, tex] of textures.labels) {
      const side = new THREE.MeshStandardMaterial({ map: tex.texture, roughness: 0.95 });
      // Ordem das faces do BoxGeometry: +x, -x, +y, -y, +z, -z.
      boxes.set(label, [side, plain, top, plain, side, plain]);
    }
    const sticker = (t: DrawnTexture) =>
      new THREE.MeshBasicMaterial({
        map: t.texture,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
    textures.belt.texture.repeat.set(12, 1);
    textures.hazard.texture.repeat.set(6, 0.5);
    return {
      boxes,
      pass: sticker(textures.pass),
      fail: sticker(textures.fail),
      belt: new THREE.MeshStandardMaterial({ map: textures.belt.texture, roughness: 0.9 }),
      hazard: new THREE.MeshStandardMaterial({ map: textures.hazard.texture, roughness: 0.8 }),
      sign: new THREE.MeshStandardMaterial({ map: textures.sign.texture, roughness: 0.7 }),
      binFront: new THREE.MeshStandardMaterial({ map: textures.bin.texture, roughness: 0.7 }),
      yellow: mat(SAFETY, { roughness: 0.55 }),
      dark: mat('#2F3034', { roughness: 0.6 }),
      steel: mat('#BFC4CC', { roughness: 0.4, metalness: 0.3 }),
      wood: mat('#C38D52', { roughness: 0.9 }),
      red: mat(FAIL),
      pad: mat(INK),
      light: new THREE.MeshStandardMaterial({ color: SAFETY, emissive: SAFETY, emissiveIntensity: 0.6 }),
      beam: new THREE.MeshBasicMaterial({
        color: SAFETY,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    };
  }, [textures]);

  // A fonte mono entra sob demanda: redesenha as etiquetas quando chegar.
  useEffect(() => {
    let alive = true;
    void whenFontsReady().then(() => {
      if (!alive) return;
      textures.labels.forEach((t) => t.redraw());
      textures.sign.redraw();
      textures.bin.redraw();
    });
    return () => {
      alive = false;
    };
  }, [textures]);

  useEffect(
    () => () => {
      Object.values(materials).forEach((m) => {
        if (m instanceof THREE.Material) m.dispose();
      });
      materials.boxes.forEach((list) => list.forEach((m) => m.dispose()));
      textures.labels.forEach((t) => t.texture.dispose());
      [textures.tape, textures.pass, textures.fail, textures.belt, textures.hazard, textures.sign, textures.bin].forEach(
        (t) => t.texture.dispose(),
      );
    },
    [materials, textures],
  );

  return materials;
}

type Materials = ReturnType<typeof useMaterials>;

/* ---------------------------------------------------------------- cena */

const POOL = 24;
const PASS_COLOR = new THREE.Color(PASS);
const FAIL_COLOR = new THREE.Color(FAIL);
const IDLE_COLOR = new THREE.Color(SAFETY);
const SCAN_COLOR = new THREE.Color(SIGNAL);
const PAD_ON = new THREE.Color(SIGNAL);
const PAD_OFF = new THREE.Color(INK);

const BELT_LENGTH = X_END - X0 + 0.9;
const BELT_CENTER = (X0 + X_END) / 2 - 0.05;

function Scene({ line, still, onStats }: Omit<InspectionLineProps, 'paused'>) {
  const m = useMaterials();
  const invalidate = useThree((s) => s.invalidate);

  const turret = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const fore = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  const plate = useRef<THREE.Group>(null);
  const rod = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Mesh>(null);
  const boxRefs = useRef<Array<THREE.Mesh | null>>([]);
  const stickerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const boxLabels = useRef<string[]>([]);
  const pose = useMemo(emptyPose, []);
  const lastInspected = useRef(-1);

  // Fontes carregadas / redimensionamento num quadro parado: pede novo render.
  useEffect(() => {
    if (still) void whenFontsReady().then(() => invalidate());
  }, [still, invalidate]);

  useFrame((state) => {
    const t = START_TIME + (still ? 0 : state.clock.elapsedTime);
    line.now = t;
    const f = frameAt(line, t);

    // Esteira andando.
    if (m.belt.map) m.belt.map.offset.x = -((t * SPEED * 12) / BELT_LENGTH);

    // Braço.
    const a = solveArm(f.arm.wrist);
    if (turret.current) turret.current.rotation.y = a.yaw;
    if (upper.current) upper.current.rotation.z = a.shoulder;
    if (fore.current) fore.current.rotation.z = a.elbow;
    if (wrist.current) wrist.current.rotation.z = a.wrist;
    m.pad.color.copy(f.arm.suction ? PAD_ON : PAD_OFF);

    // Pistão: placa anda, haste estica até a carcaça.
    const pz = plateZ(f.pusher);
    if (plate.current) plate.current.position.z = pz;
    if (rod.current) {
      rod.current.scale.y = HOUSING_FRONT - pz;
      rod.current.position.z = (HOUSING_FRONT + pz) / 2;
    }

    // Portal do Inspector.
    const gateColor =
      f.gate === 'pass' ? PASS_COLOR : f.gate === 'fail' ? FAIL_COLOR : f.gate === 'scanning' ? SCAN_COLOR : IDLE_COLOR;
    m.light.color.copy(gateColor);
    m.light.emissive.copy(gateColor);
    m.light.emissiveIntensity = f.gate === 'idle' ? 0.35 : 1;
    m.beam.color.copy(gateColor);
    m.beam.opacity = f.gate === 'idle' ? 0 : 0.28;
    if (beam.current) {
      beam.current.position.y = f.gate === 'scanning' ? 1.55 - f.scan * 0.9 : 1.1;
      beam.current.scale.y = f.gate === 'scanning' ? 0.12 : 1;
    }

    // Caixas: pool circular, a caixa i usa o slot i % POOL.
    const newest = Math.floor(t / CYCLE);
    for (let i = newest - POOL + 1; i <= newest; i++) {
      const slot = ((i % POOL) + POOL) % POOL;
      const mesh = boxRefs.current[slot];
      const sticker = stickerRefs.current[slot];
      if (!mesh || !sticker) continue;
      poseBox(line, i, f, pose);
      mesh.visible = pose.visible;
      if (!pose.visible) continue;

      const label = line.label(i);
      const boxMaterial = m.boxes.get(label);
      if (boxLabels.current[slot] !== label && boxMaterial) {
        boxLabels.current[slot] = label;
        mesh.material = boxMaterial;
      }
      mesh.position.set(pose.x, pose.y, pose.z);
      mesh.rotation.set(pose.rx, pose.ry, pose.rz);
      mesh.scale.setScalar(Math.max(pose.scale, 0.001));
      sticker.visible = pose.sticker !== 0;
      if (sticker.visible) {
        sticker.material = pose.sticker === 1 ? m.pass : m.fail;
        sticker.scale.setScalar(Math.max(pose.stickerScale, 0.001));
      }
    }

    const stats = statsAt(line, t);
    if (stats.inspected !== lastInspected.current) {
      lastInspected.current = stats.inspected;
      onStats(stats);
    }
  });

  return (
    <>
      <Belt m={m} />
      <Gate m={m} beamRef={beam} />
      <Pusher m={m} plateRef={plate} rodRef={rod} />
      <Bin m={m} />
      <Pallet m={m} />
      <HazardZone m={m} />
      <Chute m={m} />

      {/* Braço robótico */}
      <group position={[BASE.x, 0, BASE.z]}>
        <Part m={m.dark} geo={<cylinderGeometry args={[0.55, 0.65, 0.22, 32]} />} y={0.11} />
        <group ref={turret}>
          <Part m={m.yellow} geo={<cylinderGeometry args={[0.38, 0.45, 0.7, 32]} />} y={0.57} />
          <group ref={upper} position={[0, SHOULDER_Y, 0]}>
            <Part m={m.dark} geo={<cylinderGeometry args={[0.2, 0.2, 0.42, 24]} />} rx={Math.PI / 2} />
            <Part m={m.yellow} geo={<boxGeometry args={[L1, 0.26, 0.26]} />} x={L1 / 2} />
            <group ref={fore} position={[L1, 0, 0]}>
              <Part m={m.dark} geo={<cylinderGeometry args={[0.16, 0.16, 0.34, 24]} />} rx={Math.PI / 2} />
              <Part m={m.yellow} geo={<boxGeometry args={[L2, 0.2, 0.2]} />} x={L2 / 2} />
              <group ref={wrist} position={[L2, 0, 0]}>
                <Part m={m.dark} geo={<cylinderGeometry args={[0.12, 0.12, 0.26, 20]} />} rx={Math.PI / 2} />
                <Part m={m.steel} geo={<cylinderGeometry args={[0.045, 0.045, PAD - 0.06, 12]} />} y={-(PAD - 0.06) / 2} />
                <Part m={m.pad} geo={<cylinderGeometry args={[0.17, 0.12, 0.06, 24]} />} y={-PAD + 0.03} />
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Caixas */}
      {Array.from({ length: POOL }, (_, slot) => (
        <mesh
          key={slot}
          ref={(el) => {
            boxRefs.current[slot] = el;
          }}
          visible={false}
          castShadow
          material={m.boxes.get(LABELS[0])}
        >
          <boxGeometry args={[BOX, BOX, BOX]} />
          <Edges color={INK} threshold={20} />
          <mesh
            ref={(el) => {
              stickerRefs.current[slot] = el;
            }}
            position={[0.08, BOX / 2 + 0.002, 0.08]}
            rotation-x={-Math.PI / 2}
            visible={false}
          >
            <planeGeometry args={[0.26, 0.26]} />
          </mesh>
        </mesh>
      ))}
    </>
  );
}

/* ------------------------------------------------------------ peças */

interface PartProps {
  m: THREE.Material;
  geo: ReactElement;
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  outline?: boolean;
}

/** Malha com contorno de nanquim — o "traço de desenho" da cena toda. */
function Part({ m, geo, x = 0, y = 0, z = 0, rx = 0, outline = true }: PartProps) {
  return (
    <mesh position={[x, y, z]} rotation-x={rx} material={m} castShadow receiveShadow>
      {geo}
      {outline ? <Edges color={INK} threshold={25} /> : null}
    </mesh>
  );
}

function Belt({ m }: { m: Materials }) {
  const legsX = [X0 - 0.2, (X0 + X_END) / 2, X_END + 0.1];
  return (
    <group>
      {/* Lona */}
      <mesh position={[BELT_CENTER, BELT_TOP + 0.001, 0]} rotation-x={-Math.PI / 2} material={m.belt} receiveShadow>
        <planeGeometry args={[BELT_LENGTH, BELT_HALF_WIDTH * 2]} />
      </mesh>
      {/* Estrutura */}
      <Part m={m.dark} geo={<boxGeometry args={[BELT_LENGTH, 0.14, BELT_HALF_WIDTH * 2]} />} x={BELT_CENTER} y={BELT_TOP - 0.07} />
      {/* Guardas laterais amarelas */}
      {[-1, 1].map((side) => (
        <Part
          key={side}
          m={m.yellow}
          geo={<boxGeometry args={[BELT_LENGTH, 0.08, 0.06]} />}
          x={BELT_CENTER}
          y={BELT_TOP + 0.02}
          z={side * (BELT_HALF_WIDTH + 0.03)}
        />
      ))}
      {/* Roletes das pontas */}
      {[BELT_CENTER - BELT_LENGTH / 2, BELT_CENTER + BELT_LENGTH / 2].map((x) => (
        <Part key={x} m={m.steel} geo={<cylinderGeometry args={[0.09, 0.09, 1.08, 16]} />} x={x} y={BELT_TOP - 0.07} rx={Math.PI / 2} />
      ))}
      {/* Pernas */}
      {legsX.flatMap((x) =>
        [-1, 1].map((side) => (
          <Part
            key={`${x}${side}`}
            m={m.dark}
            geo={<boxGeometry args={[0.08, BELT_TOP - 0.14, 0.08]} />}
            x={x}
            y={(BELT_TOP - 0.14) / 2}
            z={side * (BELT_HALF_WIDTH - 0.08)}
          />
        )),
      )}
      {/* Batente no fim */}
      <Part m={m.red} geo={<boxGeometry args={[0.06, 0.18, BELT_HALF_WIDTH * 2]} />} x={X_END + BOX / 2 + 0.05} y={BELT_TOP + 0.09} />
    </group>
  );
}

/** Funil de onde as caixas caem. */
function Chute({ m }: { m: Materials }) {
  return (
    <group position={[X0, 2.75, 0]}>
      <Part m={m.steel} geo={<cylinderGeometry args={[0.5, 0.36, 0.45, 4, 1, true]} />} />
      <Part m={m.dark} geo={<boxGeometry args={[0.06, 2.2, 0.06]} />} x={-0.55} y={-1.1} z={-0.42} />
    </group>
  );
}

function Gate({ m, beamRef }: { m: Materials; beamRef: RefObject<THREE.Mesh> }) {
  const height = 1.75;
  return (
    <group position={[GATE_X, 0, 0]}>
      {[-1, 1].map((side) => (
        <Part key={side} m={m.dark} geo={<boxGeometry args={[0.14, height, 0.14]} />} y={height / 2} z={side * 0.68} />
      ))}
      <Part m={m.dark} geo={<boxGeometry args={[0.22, 0.2, 1.5]} />} y={height} />
      {/* Placa INSPECTOR virada para a câmera */}
      <mesh position={[0.12, height + 0.32, 0]} rotation-y={Math.PI / 2} material={m.sign} castShadow>
        <planeGeometry args={[1.5, 0.375]} />
      </mesh>
      <mesh position={[0, height + 0.32, 0]} material={m.dark}>
        <boxGeometry args={[0.2, 0.4, 1.54]} />
        <Edges color={INK} threshold={25} />
      </mesh>
      {/* Sinaleiro */}
      <mesh position={[0, height + 0.62, 0.62]} material={m.light}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <Edges color={INK} threshold={40} />
      </mesh>
      {/* Feixe de leitura */}
      <mesh ref={beamRef} position={[0, 1.1, 0]} rotation-y={Math.PI / 2} material={m.beam}>
        <planeGeometry args={[1.22, 1]} />
      </mesh>
    </group>
  );
}

/** Frente da carcaça do pistão; a haste estica entre ela e a placa. */
const HOUSING_FRONT = PLATE_REST + 0.34;

function Pusher({
  m,
  plateRef,
  rodRef,
}: {
  m: Materials;
  plateRef: RefObject<THREE.Group>;
  rodRef: RefObject<THREE.Mesh>;
}) {
  return (
    <group position={[PUSH_X, BOX_Y, 0]}>
      <Part m={m.yellow} geo={<boxGeometry args={[0.5, 0.36, 0.42]} />} z={HOUSING_FRONT + 0.21} />
      <mesh ref={rodRef} rotation-x={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.06, 0.06, 1, 12]} />
      </mesh>
      <group ref={plateRef} position={[0, 0, PLATE_REST]}>
        <Part m={m.dark} geo={<boxGeometry args={[0.46, 0.36, 0.05]} />} />
      </group>
    </group>
  );
}

function Bin({ m }: { m: Materials }) {
  const w = 1.45;
  const d = 0.95;
  const h = 0.55;
  return (
    <group position={[BIN.x, 0, BIN.z]}>
      <Part m={m.red} geo={<boxGeometry args={[w, 0.08, d]} />} y={0.04} />
      <Part m={m.red} geo={<boxGeometry args={[w, h, 0.05]} />} y={h / 2} z={-d / 2} />
      <Part m={m.red} geo={<boxGeometry args={[0.05, h, d]} />} x={-w / 2} y={h / 2} />
      <Part m={m.red} geo={<boxGeometry args={[0.05, h, d]} />} x={w / 2} y={h / 2} />
      {/* Frente baixa com o rótulo, para ver os bugs lá dentro */}
      <mesh position={[0, 0.17, d / 2]} material={m.red} castShadow>
        <boxGeometry args={[w, 0.34, 0.05]} />
        <Edges color={INK} threshold={25} />
      </mesh>
      <mesh position={[0, 0.17, d / 2 + 0.027]} material={m.binFront}>
        <planeGeometry args={[0.66, 0.3]} />
      </mesh>
    </group>
  );
}

function Pallet({ m }: { m: Materials }) {
  return (
    <group position={[PALLET.x, 0, PALLET.z]}>
      {[-0.42, 0, 0.42].map((z) => (
        <Part key={`t${z}`} m={m.wood} geo={<boxGeometry args={[1.24, 0.05, 0.3]} />} y={PALLET.top - 0.025} z={z} />
      ))}
      {[-0.5, 0, 0.5].flatMap((x) =>
        [-0.45, 0.45].map((z) => (
          <Part key={`b${x}${z}`} m={m.wood} geo={<boxGeometry args={[0.16, 0.11, 0.16]} />} x={x} y={0.055} z={z} />
        )),
      )}
    </group>
  );
}

/** Faixa zebrada no chão marcando a área do braço. */
function HazardZone({ m }: { m: Materials }) {
  const cx = 3.35;
  const cz = 0.5;
  const size = 3.0;
  const band = 0.16;
  // [x, z, girar 90°]: todas as faixas usam a mesma geometria para a zebra não esticar.
  const strips: Array<[number, number, boolean]> = [
    [cx, cz - size / 2, false],
    [cx, cz + size / 2, false],
    [cx - size / 2, cz, true],
    [cx + size / 2, cz, true],
  ];
  return (
    <group>
      {strips.map(([x, z, turn]) => (
        <mesh
          key={`${x}${z}`}
          position={[x, 0.004, z]}
          rotation={[-Math.PI / 2, 0, turn ? Math.PI / 2 : 0]}
          material={m.hazard}
          receiveShadow
        >
          <planeGeometry args={[size + band, band]} />
        </mesh>
      ))}
    </group>
  );
}
