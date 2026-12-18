'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CRAFTS_PLATEAU_CENTER_Z,
  CRAFTS_PLATEAU_HALF_WIDTH,
  CRAFTS_PLATEAU_MAX_Z,
  CRAFTS_PLATEAU_MIN_Z,
  CRAFTS_PLATEAU_Y,
  CRAFTS_STAIR_END_Z,
  CRAFTS_STAIR_HALF_WIDTH,
  CRAFTS_STAIR_START_Z,
  CRAFTS_STAIR_STEPS,
  ISLAND_SURFACE_Y,
} from './islandLayout';

export const MATERIALS = {
  ground: new THREE.MeshStandardMaterial({ color: "#cfd8b6", roughness: 1, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: "#b9b2a0", roughness: 1 }),
  pathDark: new THREE.MeshStandardMaterial({ color: "#a29a87", roughness: 1 }),
  wood: new THREE.MeshStandardMaterial({ color: "#a9744b", roughness: 0.9, flatShading: true }),
  darkWood: new THREE.MeshStandardMaterial({ color: "#5c3f2b", roughness: 0.92, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: "#f1e7d5", roughness: 0.95 }),
  paper: new THREE.MeshStandardMaterial({ color: "#f8f0dc", roughness: 0.95 }),
  windowGlow: new THREE.MeshStandardMaterial({ color: "#ffe9bd", emissive: "#ffb347", emissiveIntensity: 0.9, roughness: 0.7 }),
  glass: new THREE.MeshStandardMaterial({ color: "#d7ebee", roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.42 }),
  thatch: new THREE.MeshStandardMaterial({ color: "#b99356", roughness: 1, flatShading: true }),
  tile: new THREE.MeshStandardMaterial({ color: "#48535f", roughness: 0.9, flatShading: true }),
  tileRidge: new THREE.MeshStandardMaterial({ color: "#333d47", roughness: 0.9, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: "#7fae63", roughness: 0.85, flatShading: true }),
  bambooLeaf: new THREE.MeshStandardMaterial({ color: "#a8cc86", roughness: 0.9, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: "#b4b0a3", roughness: 1, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: "#8e8a7c", roughness: 1, flatShading: true }),
  water: new THREE.MeshStandardMaterial({ color: "#8fb9c6", roughness: 0.25, metalness: 0.2 }),
  indigo: new THREE.MeshStandardMaterial({ color: "#2f5d8a", roughness: 0.85, flatShading: true }),
  indigoMid: new THREE.MeshStandardMaterial({ color: "#4b7fa6", roughness: 0.85, flatShading: true }),
  indigoLight: new THREE.MeshStandardMaterial({ color: "#7aa9c9", roughness: 0.85, flatShading: true }),
  indigoDeep: new THREE.MeshStandardMaterial({ color: "#1d3f63", roughness: 0.85, flatShading: true }),
  sakura: new THREE.MeshStandardMaterial({ color: "#f3b9c9", roughness: 0.95, flatShading: true }),
  matcha: new THREE.MeshStandardMaterial({ color: "#7fa05a", roughness: 0.8, flatShading: true }),
  wagashi: new THREE.MeshStandardMaterial({ color: "#f6c6d4", roughness: 0.85, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a94a", roughness: 0.35, metalness: 0.5 }),
  glow: new THREE.MeshStandardMaterial({ color: "#ffe9bd", emissive: "#ffb347", emissiveIntensity: 1, roughness: 0.6 }),
  lanternRed: new THREE.MeshStandardMaterial({ color: "#d4544a", emissive: "#8a2418", emissiveIntensity: 0.45, roughness: 0.8 }),
  lanternPink: new THREE.MeshStandardMaterial({ color: "#f0a9bd", emissive: "#c2627f", emissiveIntensity: 0.35, roughness: 0.85 }),
  lanternWhite: new THREE.MeshStandardMaterial({ color: "#f9f2e2", emissive: "#f0c98a", emissiveIntensity: 0.4, roughness: 0.9 }),
};


interface NorenDesign {
  bg: string;
  fg: string;
  text?: string;
  shibori?: boolean;
}

const TEA_NOREN: NorenDesign[] = [
  { bg: "#4f7d4a", fg: "#f6f1e0" },
  { bg: "#4f7d4a", fg: "#f6f1e0", text: "茶" },
  { bg: "#4f7d4a", fg: "#f6f1e0" },
];

const INDIGO_NOREN: NorenDesign[] = [
  { bg: "#22375f", fg: "#dbe9f8", shibori: true },
  { bg: "#22375f", fg: "#dbe9f8", shibori: true },
  { bg: "#22375f", fg: "#dbe9f8", shibori: true },
];

const WAGASHI_NOREN: NorenDesign[] = [
  { bg: "#c4705a", fg: "#fff6e6", text: "和" },
  { bg: "#c4705a", fg: "#fff6e6", text: "菓" },
  { bg: "#c4705a", fg: "#fff6e6", text: "子" },
];

const SHIBORI_MARKS: Array<[number, number, number]> = [
  [40, 34, 12], [104, 26, 9], [168, 38, 13], [66, 88, 11], [136, 96, 8], [186, 86, 7], [26, 78, 7],
];

const norenMaterialCache = new Map<string, THREE.MeshStandardMaterial>();

/** 暖簾材質（含文字／絞染紋樣）以模組層級快取共用，避免每次 render 重建貼圖。 */
function getNorenMaterial(design: NorenDesign): THREE.MeshStandardMaterial {
  const key = `${design.bg}|${design.fg}|${design.text ?? ""}|${design.shibori ? "s" : ""}`;
  const cached = norenMaterialCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") {
    return new THREE.MeshStandardMaterial({ color: design.bg, roughness: 0.95 });
  }
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 128;
  const material = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = design.bg;
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (design.shibori) {
      SHIBORI_MARKS.forEach(([x, y, radius], index) => {
        context.globalAlpha = index % 2 === 0 ? 0.5 : 0.34;
        context.fillStyle = "#dbe9f8";
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 0.7;
        context.strokeStyle = "#9fc3e6";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(x, y, radius + 4, 0, Math.PI * 2);
        context.stroke();
      });
      context.globalAlpha = 1;
    }
    if (design.text) {
      context.fillStyle = design.fg;
      context.font = `bold ${design.text.length > 1 ? 58 : 86}px "Noto Sans JP", "Hiragino Sans", sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(design.text, canvas.width / 2, canvas.height / 2 + 4);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    material.map = texture;
    material.needsUpdate = true;
  }
  norenMaterialCache.set(key, material);
  return material;
}

function NorenRow({
  position,
  designs,
  panelWidth = 0.54,
  height = 0.66,
  gap = 0.05,
}: {
  position: [number, number, number];
  designs: NorenDesign[];
  panelWidth?: number;
  height?: number;
  gap?: number;
}) {
  const materials = useMemo(() => designs.map((design) => getNorenMaterial(design)), [designs]);
  const totalWidth = designs.length * panelWidth + (designs.length - 1) * gap;
  return <group position={position}>
    <mesh position={[0, height / 2 + 0.05, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.045, 0.045, totalWidth + 0.4, 6]} />
    </mesh>
    {designs.map((_, index) => <mesh
      key={`noren-${index}`}
      position={[-totalWidth / 2 + panelWidth / 2 + index * (panelWidth + gap), 0, 0]}
      material={materials[index]}
    >
      <boxGeometry args={[panelWidth, height, 0.035]} />
    </mesh>)}
  </group>;
}

/** 切妻屋頂：兩片斜屋面板＋棟木，`position` 是屋簷高度中心點。 */
function GableRoof({
  position,
  length,
  span,
  rise,
  material,
  ridgeMaterial = MATERIALS.tileRidge,
  thickness = 0.16,
  overhang = 0.34,
}: {
  position: [number, number, number];
  length: number;
  span: number;
  rise: number;
  material: THREE.Material;
  ridgeMaterial?: THREE.Material;
  thickness?: number;
  overhang?: number;
}) {
  const slope = Math.atan2(rise, span / 2);
  const planeLength = Math.hypot(span / 2, rise) + overhang;
  return <group position={position}>
    {[1, -1].map((direction) => <mesh
      key={`roof-plane-${direction}`}
      position={[0, rise / 2, (span / 4) * direction]}
      rotation={[slope * direction, 0, 0]}
      material={material}
    >
      <boxGeometry args={[length, thickness, planeLength]} />
    </mesh>)}
    <mesh position={[0, rise + 0.06, 0]} material={ridgeMaterial}>
      <boxGeometry args={[length * 0.96, 0.16, 0.28]} />
    </mesh>
  </group>;
}

function Lattice({
  position,
  width,
  height,
  columns,
  rows,
  depth = 0.06,
  material,
}: {
  position: [number, number, number];
  width: number;
  height: number;
  columns: number;
  rows: number;
  depth?: number;
  material: THREE.Material;
}) {
  return <group position={position}>
    {Array.from({ length: columns }, (_, index) => <mesh
      key={`lattice-v-${index}`}
      position={[-width / 2 + (width / Math.max(columns - 1, 1)) * index, 0, 0]}
      material={material}
    >
      <boxGeometry args={[0.05, height, depth]} />
    </mesh>)}
    {Array.from({ length: rows }, (_, index) => <mesh
      key={`lattice-h-${index}`}
      position={[0, -height / 2 + (height / (rows + 1)) * (index + 1), 0]}
      material={material}
    >
      <boxGeometry args={[width, 0.05, depth]} />
    </mesh>)}
  </group>;
}

export function StoneLantern({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]} material={MATERIALS.stoneDark}>
      <cylinderGeometry args={[0.34, 0.4, 0.2, 6]} />
    </mesh>
    <mesh position={[0, 0.62, 0]} material={MATERIALS.stone}>
      <cylinderGeometry args={[0.12, 0.15, 0.84, 6]} />
    </mesh>
    <mesh position={[0, 1.14, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[0.5, 0.2, 0.5]} />
    </mesh>
    <mesh position={[0, 1.34, 0]} material={MATERIALS.glow}>
      <boxGeometry args={[0.32, 0.26, 0.32]} />
    </mesh>
    <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} material={MATERIALS.stoneDark}>
      <coneGeometry args={[0.46, 0.3, 4]} />
    </mesh>
    <mesh position={[0, 1.8, 0]} material={MATERIALS.stoneDark}>
      <sphereGeometry args={[0.09, 6, 5]} />
    </mesh>
  </group>;
}

function PaperLantern({
  position,
  body,
  band,
}: {
  position: [number, number, number];
  body: THREE.Material;
  band: THREE.Material;
}) {
  return <group position={position}>
    <mesh position={[0, 0.52, 0]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.012, 0.012, 1.04, 4]} />
    </mesh>
    <mesh scale={[1, 1.22, 1]} material={body}>
      <sphereGeometry args={[0.28, 10, 8]} />
    </mesh>
    <mesh material={band}>
      <cylinderGeometry args={[0.288, 0.288, 0.09, 10, 1, true]} />
    </mesh>
    <mesh position={[0, 0.34, 0]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.1, 0.1, 0.06, 8]} />
    </mesh>
    <mesh position={[0, -0.34, 0]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.1, 0.1, 0.06, 8]} />
    </mesh>
  </group>;
}

function SwayingCloth({
  position,
  material,
  width,
  height,
  phase,
}: {
  position: [number, number, number];
  material: THREE.Material;
  width: number;
  height: number;
  phase: number;
}) {
  const pivot = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!pivot.current) return;
    const time = clock.elapsedTime;
    pivot.current.rotation.x = Math.sin(time * 0.9 + phase) * 0.07;
    pivot.current.rotation.z = Math.sin(time * 0.6 + phase * 1.7) * 0.05;
  });
  return <group ref={pivot} position={position}>
    <mesh position={[0, -height / 2, 0]} material={material}>
      <boxGeometry args={[width, height, 0.05]} />
    </mesh>
  </group>;
}

/** 木造曬布架（物干し台）：橫樑上垂掛數條藍染漸層布匹。 */
function DryingRack({ position }: { position: [number, number, number] }) {
  const cloths = [
    { x: -0.78, material: MATERIALS.indigoLight, width: 0.5, height: 1.45 },
    { x: -0.26, material: MATERIALS.indigoMid, width: 0.56, height: 1.62 },
    { x: 0.3, material: MATERIALS.indigo, width: 0.5, height: 1.32 },
    { x: 0.82, material: MATERIALS.indigoDeep, width: 0.46, height: 1.56 },
  ];
  return <group position={position}>
    {[-1.05, 1.05].map((x) => <mesh key={`rack-post-${x}`} position={[x, 1.5, 0]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.08, 0.1, 3, 6]} />
    </mesh>)}
    <mesh position={[0, 2.92, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.07, 0.07, 2.32, 6]} />
    </mesh>
    <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} material={MATERIALS.darkWood}>
      <cylinderGeometry args={[0.05, 0.05, 2, 5]} />
    </mesh>
    {cloths.map((cloth, index) => <SwayingCloth
      key={`cloth-${index}`}
      position={[cloth.x, 2.86, 0]}
      material={cloth.material}
      width={cloth.width}
      height={cloth.height}
      phase={index * 0.9}
    />)}
  </group>;
}

const BAMBOO_STALKS: Array<{ x: number; z: number; height: number; lean: number }> = [
  { x: -0.7, z: 0.15, height: 3.4, lean: 0.06 },
  { x: -0.2, z: -0.5, height: 4.1, lean: -0.05 },
  { x: 0.35, z: 0.4, height: 3.0, lean: 0.08 },
  { x: 0.8, z: -0.2, height: 3.7, lean: -0.07 },
  { x: 0.1, z: 0.7, height: 2.7, lean: 0.04 },
  { x: -0.55, z: -0.8, height: 3.2, lean: -0.03 },
];

function BambooCluster({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {BAMBOO_STALKS.map((stalk, index) => <group
      key={`bamboo-${index}`}
      position={[stalk.x, 0, stalk.z]}
      rotation={[stalk.lean, 0, stalk.lean * 0.8]}
    >
      <mesh position={[0, stalk.height / 2, 0]} material={MATERIALS.bamboo}>
        <cylinderGeometry args={[0.07, 0.1, stalk.height, 6]} />
      </mesh>
      <mesh position={[0, stalk.height + 0.18, 0]} rotation={[0, index, 0.5]} material={MATERIALS.bambooLeaf}>
        <coneGeometry args={[0.42, 0.9, 5]} />
      </mesh>
      <mesh position={[0.24, stalk.height - 0.4, 0.1]} rotation={[0.5, index * 0.7, -0.9]} material={MATERIALS.bambooLeaf}>
        <coneGeometry args={[0.26, 0.7, 5]} />
      </mesh>
    </group>)}
  </group>;
}

/** 石造蹲踞（手水缽）：石缽、水面、竹製引水與礫石。 */
function Tsukubai({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.22, 0]} material={MATERIALS.stoneDark}>
      <cylinderGeometry args={[0.42, 0.48, 0.44, 8]} />
    </mesh>
    <mesh position={[0, 0.45, 0]} material={MATERIALS.water}>
      <cylinderGeometry args={[0.36, 0.36, 0.04, 8]} />
    </mesh>
    <mesh position={[0, 0.74, -0.34]} rotation={[0.22, 0, 0]} material={MATERIALS.bamboo}>
      <cylinderGeometry args={[0.05, 0.05, 0.82, 5]} />
    </mesh>
    <mesh position={[0.16, 0.56, 0.26]} material={MATERIALS.stone}>
      <icosahedronGeometry args={[0.14, 0]} />
    </mesh>
    <mesh position={[-0.2, 0.5, 0.3]} material={MATERIALS.stone}>
      <icosahedronGeometry args={[0.1, 0]} />
    </mesh>
  </group>;
}

export function BambooTeaHouse({ position, night = false }: { position: [number, number, number]; night?: boolean }) {
  return <group position={position}>
    {/* 石基壇 */}
    <mesh position={[0, 0.18, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[5.2, 0.36, 4.4]} />
    </mesh>

    {/* 四本柱 */}
    {[[-2.0, -1.7], [2.0, -1.7], [-2.0, 1.4], [2.0, 1.4]].map(([x, z]) => <mesh key={`tea-post-${x}-${z}`} position={[x, 1.6, z]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.12, 0.14, 2.6, 6]} />
    </mesh>)}

    {/* 土壁：後牆與兩側牆 */}
    <mesh position={[0, 1.5, -1.5]} material={MATERIALS.plaster}>
      <boxGeometry args={[4.0, 2.3, 0.6]} />
    </mesh>
    {[-1.75, 1.75].map((x) => <mesh key={`tea-side-${x}`} position={[x, 1.5, -0.3]} material={MATERIALS.plaster}>
      <boxGeometry args={[0.5, 2.3, 2.8]} />
    </mesh>)}

    {/* 木格柵拉門 */}
    {[-0.72, 0.72].map((x) => <group key={`shoji-${x}`} position={[x, 1.3, 0.62]}>
      <mesh material={night ? MATERIALS.windowGlow : MATERIALS.paper}>
        <boxGeometry args={[1.36, 1.94, 0.06]} />
      </mesh>
      <Lattice position={[0, 0, 0.05]} width={1.3} height={1.86} columns={4} rows={3} material={MATERIALS.wood} />
    </group>)}
    {[-1.44, 1.44].map((x) => <mesh key={`door-frame-${x}`} position={[x, 1.3, 0.66]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.1, 2.02, 0.1]} />
    </mesh>)}
    <mesh position={[0, 2.32, 0.66]} material={MATERIALS.darkWood}>
      <boxGeometry args={[3.0, 0.12, 0.12]} />
    </mesh>

    {/* 緣側 */}
    <mesh position={[0, 0.46, 1.05]} material={MATERIALS.wood}>
      <boxGeometry args={[4.2, 0.16, 0.9]} />
    </mesh>

    {/* 入母屋屋頂：下層歇山裙 + 上層山牆 */}
    <mesh position={[0, 3.05, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.8]} material={MATERIALS.thatch}>
      <coneGeometry args={[3.3, 0.4, 4]} />
    </mesh>
    <GableRoof position={[0, 3.12, 0]} length={3.9} span={2.9} rise={1.15} material={MATERIALS.thatch} ridgeMaterial={MATERIALS.darkWood} />

    {/* 綠色「茶」字暖簾 */}
    <NorenRow position={[0, 1.62, 0.8]} designs={TEA_NOREN} />

    {/* 緣側茶桌與抹茶碗 */}
    <mesh position={[0, 0.55, 1.05]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.4, 0.12, 0.7]} />
    </mesh>
    <mesh position={[0, 0.68, 1.05]} material={MATERIALS.matcha}>
      <cylinderGeometry args={[0.24, 0.19, 0.18, 10]} />
    </mesh>

    {/* 踏石與石造蹲踞 */}
    <mesh position={[0, 0.06, 1.78]} material={MATERIALS.stone}>
      <boxGeometry args={[1.6, 0.12, 0.5]} />
    </mesh>
    <Tsukubai position={[1.95, 0, 2.0]} />

    {/* 竹林造景 */}
    <BambooCluster position={[-3.2, 0.1, 1.0]} />
    <BambooCluster position={[-3.0, 0.1, -1.9]} scale={0.9} />
    <BambooCluster position={[3.2, 0.1, -1.2]} scale={0.85} />
    <BambooCluster position={[3.3, 0.1, 2.0]} scale={0.7} />
  </group>;
}

export function IndigoWorkshop({
  position,
  night = false,
  rackPosition = [4.3, 0, 1.2],
}: {
  position: [number, number, number];
  night?: boolean;
  /** 曬布架位置；主群島地標會把它挪到兩棟工坊之間以免被遮住。 */
  rackPosition?: [number, number, number];
}) {
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[6.2, 0.32, 4.6]} />
    </mesh>

    {/* 深色木造町家 */}
    <mesh position={[0, 1.55, -0.55]} material={MATERIALS.darkWood}>
      <boxGeometry args={[5.0, 2.5, 3.0]} />
    </mesh>
    <mesh position={[0, 2.55, -0.55]} material={MATERIALS.plaster}>
      <boxGeometry args={[5.04, 0.5, 3.04]} />
    </mesh>
    {night && <mesh position={[0, 1.3, 0.958]} material={MATERIALS.windowGlow}>
      <boxGeometry args={[4.3, 1.9, 0.02]} />
    </mesh>}
    <Lattice position={[0, 1.25, 0.98]} width={4.4} height={2.0} columns={9} rows={3} material={MATERIALS.wood} />

    {/* 瓦屋頂 */}
    <GableRoof position={[0, 2.82, -0.55]} length={5.8} span={3.9} rise={1.25} material={MATERIALS.tile} />

    {/* 深靛藍絞染暖簾 */}
    <NorenRow position={[0, 2.02, 1.06]} designs={INDIGO_NOREN} panelWidth={0.62} height={0.8} />

    {/* 藍染甕 */}
    {[[-1.8, 2.1], [-2.9, 2.5], [1.8, 2.4]].map(([x, z], index) => <group key={`vat-${x}`} position={[x, 0.32, z]}>
      <mesh material={MATERIALS.darkWood}>
        <cylinderGeometry args={[0.55, 0.5, 0.8, 10]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={index === 1 ? MATERIALS.indigoDeep : MATERIALS.indigo}>
        <cylinderGeometry args={[0.5, 0.5, 0.06, 10]} />
      </mesh>
    </group>)}

    {/* 木造曬布架：藍染漸層布匹隨風擺動 */}
    <DryingRack position={rackPosition} />
  </group>;
}

export function WagashiShop({ position, night = false }: { position: [number, number, number]; night?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.16, 0]} material={MATERIALS.stone}>
      <boxGeometry args={[5.4, 0.32, 4.4]} />
    </mesh>

    {/* 町家本體與二樓白壁 */}
    <mesh position={[0, 1.6, -0.4]} material={MATERIALS.darkWood}>
      <boxGeometry args={[4.4, 2.6, 3.0]} />
    </mesh>
    <mesh position={[0, 2.25, 1.12]} material={MATERIALS.plaster}>
      <boxGeometry args={[3.9, 1.1, 0.08]} />
    </mesh>
    {night && <mesh position={[0, 1.35, 1.105]} material={MATERIALS.windowGlow}>
      <boxGeometry args={[3.8, 1.8, 0.02]} />
    </mesh>}
    <Lattice position={[0, 1.35, 1.16]} width={3.9} height={1.8} columns={7} rows={2} material={MATERIALS.darkWood} />

    {/* 瓦屋頂 */}
    <GableRoof position={[0, 2.88, -0.4]} length={5.2} span={3.6} rise={1.15} material={MATERIALS.tile} />

    {/* 暖色系「和菓子」暖簾 */}
    <NorenRow position={[0, 2.02, 1.2]} designs={WAGASHI_NOREN} panelWidth={0.5} height={0.62} />

    {/* 紅白／粉白丸燈籠 */}
    <PaperLantern position={[-1.5, 2.6, 1.62]} body={MATERIALS.lanternRed} band={MATERIALS.lanternWhite} />
    <PaperLantern position={[1.5, 2.6, 1.62]} body={MATERIALS.lanternPink} band={MATERIALS.lanternWhite} />

    {/* 木製展示櫃檯 */}
    <mesh position={[0, 0.62, 1.62]} material={MATERIALS.wood}>
      <boxGeometry args={[2.9, 0.7, 0.8]} />
    </mesh>
    <mesh position={[0, 1.01, 1.62]} material={MATERIALS.darkWood}>
      <boxGeometry args={[3.0, 0.08, 0.9]} />
    </mesh>
    <mesh position={[0, 1.35, 1.62]} material={MATERIALS.wood}>
      <boxGeometry args={[2.7, 0.07, 0.6]} />
    </mesh>
    <mesh position={[0, 1.62, 1.33]} material={MATERIALS.glass}>
      <boxGeometry args={[2.7, 0.52, 0.04]} />
    </mesh>
    {[-1.32, 1.32].map((x) => <mesh key={`case-post-${x}`} position={[x, 1.6, 1.32]} material={MATERIALS.darkWood}>
      <boxGeometry args={[0.06, 0.62, 0.06]} />
    </mesh>)}
    <mesh position={[0, 1.92, 1.62]} material={MATERIALS.darkWood}>
      <boxGeometry args={[2.8, 0.08, 0.7]} />
    </mesh>
    {[[-0.9, MATERIALS.sakura], [-0.3, MATERIALS.wagashi], [0.3, MATERIALS.matcha], [0.9, MATERIALS.gold]].map(([x, material], index) => <mesh
      key={`sweets-${index}`}
      position={[x as number, 1.45, 1.62]}
      material={material as THREE.Material}
    >
      <sphereGeometry args={[0.15, 8, 6]} />
    </mesh>)}

    {/* 招牌 */}
    <mesh position={[0, 2.68, 1.18]} material={MATERIALS.darkWood}>
      <boxGeometry args={[1.9, 0.42, 0.1]} />
    </mesh>
    <mesh position={[0, 2.68, 1.24]} material={MATERIALS.gold}>
      <boxGeometry args={[0.7, 0.2, 0.03]} />
    </mesh>

    {/* 櫻花樹與石燈籠 */}
    <mesh position={[-2.5, 0.9, 1.9]} material={MATERIALS.sakura}>
      <icosahedronGeometry args={[0.7, 0]} />
    </mesh>
    <mesh position={[-2.5, 0.4, 1.9]} material={MATERIALS.wood}>
      <cylinderGeometry args={[0.1, 0.14, 0.8, 5]} />
    </mesh>
    <StoneLantern position={[2.5, 0, 2.3]} scale={0.85} />
  </group>;
}


/** 主群島地標用的石板小徑（中央參道＋左右工坊門前支道）。 */
const LANDMARK_SLABS: Array<{ x: number; z: number; width: number; depth: number; rot: number }> = [
  { x: 0, z: 2.45, width: 1.08, depth: 0.48, rot: 0.02 },
  { x: -0.05, z: 1.92, width: 1.04, depth: 0.48, rot: -0.03 },
  { x: 0.04, z: 1.39, width: 1.08, depth: 0.48, rot: 0.02 },
  { x: -0.03, z: 0.86, width: 1.0, depth: 0.48, rot: -0.02 },
  { x: 0.05, z: 0.33, width: 1.04, depth: 0.48, rot: 0.03 },
  { x: 0, z: -0.2, width: 1.0, depth: 0.48, rot: 0 },
  { x: -1.3, z: 2.32, width: 1.15, depth: 0.42, rot: 0.34 },
  { x: -2.1, z: 2.42, width: 1.1, depth: 0.42, rot: 0.14 },
  { x: 1.3, z: 2.32, width: 1.15, depth: 0.42, rot: -0.34 },
  { x: 2.1, z: 2.42, width: 1.1, depth: 0.42, rot: -0.14 },
];

/** 三棟工坊在石基壇上的縮放倍率（以角色身高為基準，維持可直接走到店門口的比例）。 */
const LANDMARK_WORKSHOP_SCALE = 0.5;

/**
 * 主群島（玩家實際行走）的「和風職人體驗島」地標：
 * 三棟工坊立於石基壇上，前方以石階步道銜接低處地面；
 * 平台高度與 islandLayout.getCraftsTerrainHeight 共用同一組常數，角色能真的走上石階。
 */
export function CraftWorkshopLandmark({ night = false }: { night?: boolean }) {
  const stairRef = useRef<THREE.InstancedMesh>(null);
  const stairDepth = (CRAFTS_STAIR_START_Z - CRAFTS_STAIR_END_Z) / CRAFTS_STAIR_STEPS;
  const stairRise = (CRAFTS_PLATEAU_Y - ISLAND_SURFACE_Y) / CRAFTS_STAIR_STEPS;

  useLayoutEffect(() => {
    const mesh = stairRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let index = 0; index < CRAFTS_STAIR_STEPS; index += 1) {
      // 踏板頂面對齊地形斜坡在該階中央的高度，讓角色鞋底只會誤差半階、不會穿進台階。
      const height = (index + 0.5) * stairRise;
      dummy.position.set(0, ISLAND_SURFACE_Y + height / 2, CRAFTS_STAIR_START_Z - (index + 0.5) * stairDepth);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, height, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [stairDepth, stairRise]);

  const stairAngle = Math.atan2(CRAFTS_PLATEAU_Y - ISLAND_SURFACE_Y, CRAFTS_STAIR_START_Z - CRAFTS_STAIR_END_Z);
  const stairLength = Math.hypot(CRAFTS_PLATEAU_Y - ISLAND_SURFACE_Y, CRAFTS_STAIR_START_Z - CRAFTS_STAIR_END_Z);
  const stairMidZ = (CRAFTS_STAIR_START_Z + CRAFTS_STAIR_END_Z) / 2;
  const baseBottom = ISLAND_SURFACE_Y - 0.06;
  const baseTop = CRAFTS_PLATEAU_Y - 0.03;

  return <group>
    {/* 石基壇：頂面與 getCraftsTerrainHeight 的平台高度一致 */}
    <mesh position={[0, (baseBottom + baseTop) / 2, CRAFTS_PLATEAU_CENTER_Z]} castShadow receiveShadow material={MATERIALS.stoneDark}>
      <boxGeometry args={[CRAFTS_PLATEAU_HALF_WIDTH * 2, baseTop - baseBottom, CRAFTS_PLATEAU_MAX_Z - CRAFTS_PLATEAU_MIN_Z]} />
    </mesh>

    <group position={[0, 0, CRAFTS_PLATEAU_CENTER_Z]}>
      <mesh position={[0, CRAFTS_PLATEAU_Y - 0.02, 0]} material={MATERIALS.stone}>
        <boxGeometry args={[CRAFTS_PLATEAU_HALF_WIDTH * 2 - 0.3, 0.03, CRAFTS_PLATEAU_MAX_Z - CRAFTS_PLATEAU_MIN_Z - 0.3]} />
      </mesh>

      {LANDMARK_SLABS.map((slab, index) => <mesh
        key={`craft-landmark-slab-${index}`}
        position={[slab.x, CRAFTS_PLATEAU_Y - 0.015, slab.z]}
        rotation={[0, slab.rot, 0]}
        material={index % 3 === 0 ? MATERIALS.pathDark : MATERIALS.path}
      >
        <boxGeometry args={[slab.width, 0.03, slab.depth]} />
      </mesh>)}

      <group position={[-1.9, CRAFTS_PLATEAU_Y + 0.01, 1.25]} scale={LANDMARK_WORKSHOP_SCALE}>
        <BambooTeaHouse position={[0, 0, 0]} night={night} />
      </group>
      <group position={[0, CRAFTS_PLATEAU_Y + 0.01, -1.5]} scale={LANDMARK_WORKSHOP_SCALE}>
        <IndigoWorkshop position={[0, 0, 0]} night={night} rackPosition={[2.9, 0, 3.3]} />
      </group>
      <group position={[1.9, CRAFTS_PLATEAU_Y + 0.01, 1.25]} scale={LANDMARK_WORKSHOP_SCALE}>
        <WagashiShop position={[0, 0, 0]} night={night} />
      </group>

      <StoneLantern position={[-2.9, CRAFTS_PLATEAU_Y, 2.35]} scale={0.5} />
    </group>

    {/* 石階步道：八階實體石階，與地形高度斜坡同步 */}
    <instancedMesh ref={stairRef} args={[undefined, undefined, CRAFTS_STAIR_STEPS]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry args={[CRAFTS_STAIR_HALF_WIDTH * 2, 1, stairDepth]} />
      <meshStandardMaterial color="#c9c1ae" roughness={0.98} flatShading />
    </instancedMesh>
    {[-1, 1].map((side) => <mesh
      key={`craft-stair-rail-${side}`}
      position={[side * (CRAFTS_STAIR_HALF_WIDTH + 0.14), ISLAND_SURFACE_Y + (CRAFTS_PLATEAU_Y - ISLAND_SURFACE_Y) / 2 + 0.12, stairMidZ]}
      rotation={[stairAngle, 0, 0]}
      castShadow
      material={MATERIALS.stoneDark}
    >
      <boxGeometry args={[0.2, 0.26, stairLength]} />
    </mesh>)}
  </group>;
}
