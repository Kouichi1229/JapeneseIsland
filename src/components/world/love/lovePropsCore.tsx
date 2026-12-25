'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { LOVE_GEO, LoveInstanced, GlowOrb, loveStandardMaterial, type LoveInstance } from './loveInstancing';

export { CircularFlowerBed, FlowerPatch, LoveStreetLamps, SakuraTree, ShrubCluster, WoodenFence } from './lovePropsGarden';

type Vec3 = [number, number, number];

const WOOD = '#a9744f';
const WOOD_DARK = '#7b4f35';
const VERMILION = '#c8464f';
/** 登島入口第一道紅色拱門匾額上的島名。 */
const WELCOME_PLAQUE_TEXT = 'ときめきじま';
/** 可愛日系娃娃圓體字堆疊：Google Fonts 的 Zen Maru Gothic 為主，Kiwi Maru／Yusei Magic 備援。 */
const WELCOME_PLAQUE_FONT = '900 100px "Zen Maru Gothic", "Kiwi Maru", "Yusei Magic", "Hiragino Maru Gothic ProN", sans-serif';
/** Canvas 只認得「已載入」的字型，預熱這一份規格，載入完成後重繪一次。 */
const WELCOME_PLAQUE_FONT_SPEC = '900 100px "Zen Maru Gothic"';
const WELCOME_PLAQUE_INK = '#6d2f42';
const WELCOME_PLAQUE_SAKURA = '#f4b3c7';
const WELCOME_PLAQUE_GOLD = '#f5d69a';

/** 在暖米木紋牌面上繪製圓潤娃娃體島名：櫻花粉外描邊＋暖金內描邊＋深玫瑰填色。 */
function paintWelcomePlaque(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#fdeede';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(160,118,74,0.18)';
  ctx.lineWidth = 3;
  for (let y = 14; y < canvas.height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y + (y % 44 === 0 ? 4 : -3));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(96,62,38,0.5)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = WELCOME_PLAQUE_FONT;
  // Chrome 99+ 支援 canvas letterSpacing，字距拉開後圓體字更圓潤；其他瀏覽器自動忽略。
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0.08em';
  ctx.lineJoin = 'round';
  const centerY = canvas.height / 2 + 6;
  ctx.strokeStyle = WELCOME_PLAQUE_SAKURA;
  ctx.lineWidth = 18;
  ctx.strokeText(text, canvas.width / 2, centerY);
  ctx.strokeStyle = WELCOME_PLAQUE_GOLD;
  ctx.lineWidth = 8;
  ctx.strokeText(text, canvas.width / 2, centerY);
  ctx.fillStyle = WELCOME_PLAQUE_INK;
  ctx.fillText(text, canvas.width / 2, centerY);
}

/**
 * 以 CanvasTexture 繪製和風木匾文字（正面與背面各一張，背面鏡像翻轉才不會左右顛倒）。
 * 兩張紋理都在元件卸載（或文字、字型版本變更）時 dispose()，不會殘留在 GPU 記憶體。
 */
function useWelcomePlaqueTextures(text: string) {
  const [fontRevision, setFontRevision] = useState(0);
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;
    let active = true;
    // 圓體字是非同步載入的：載入完成後換掉重畫一次，避免先用系統黑體定稿。
    document.fonts.load(WELCOME_PLAQUE_FONT_SPEC, text)
      .then(() => { if (active) setFontRevision((revision) => revision + 1); })
      .catch(() => {});
    return () => { active = false; };
  }, [text]);
  const textures = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 192;
    paintWelcomePlaque(canvas, text);
    const make = (mirrored: boolean) => {
      const canvasTexture = new THREE.CanvasTexture(canvas);
      canvasTexture.colorSpace = THREE.SRGBColorSpace;
      canvasTexture.anisotropy = 4;
      if (mirrored) {
        canvasTexture.wrapS = THREE.RepeatWrapping;
        canvasTexture.repeat.x = -1;
        canvasTexture.offset.x = 1;
      }
      canvasTexture.needsUpdate = true;
      return canvasTexture;
    };
    return { front: make(false), back: make(true) };
  }, [text, fontRevision]);
  useEffect(() => () => {
    textures?.front.dispose();
    textures?.back.dispose();
  }, [textures]);
  return textures;
}

export function ToriiGate({ position, rotation = 0, scale = 1, night = false }: {
  position: Vec3; rotation?: number; scale?: number; night?: boolean;
}) {
  const glow = night ? '#ffb27a' : '#e6c9a4';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 3.1, 10]} />
      <meshStandardMaterial color={VERMILION} roughness={0.7} />
    </mesh>)}
    <mesh position={[0, 3.16, 0]} castShadow>
      <boxGeometry args={[3.15, 0.18, 0.26]} />
      <meshStandardMaterial color={VERMILION} roughness={0.68} />
    </mesh>
    <mesh position={[0, 2.55, 0]} castShadow>
      <boxGeometry args={[2.35, 0.14, 0.2]} />
      <meshStandardMaterial color={VERMILION} roughness={0.68} />
    </mesh>
    <mesh position={[0, 2.82, 0]}>
      <boxGeometry args={[0.56, 0.4, 0.14]} />
      <meshStandardMaterial color={glow} emissive={night ? '#ff9d5c' : '#000000'} emissiveIntensity={night ? 0.5 : 0} roughness={0.6} />
    </mesh>
    {[-1.15, 1.15].map((x) => <mesh key={`base-${x}`} position={[x, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.3, 0.24, 10]} />
      <meshStandardMaterial color="#5f3a2c" roughness={0.9} />
    </mesh>)}
  </group>;
}

export function Lantern({ position, night = false, color = '#d9544f', scale = 1 }: {
  position: Vec3; night?: boolean; color?: string; scale?: number;
}) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.18, 0.5, 10]} />
      <meshStandardMaterial color={color} emissive={night ? '#ffb35c' : '#2a1010'} emissiveIntensity={night ? 1.5 : 0.08} roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.16, 0.22, 0.08, 10]} />
      <meshStandardMaterial color="#6b3b2a" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.14, 0]}>
      <cylinderGeometry args={[0.18, 0.16, 0.08, 10]} />
      <meshStandardMaterial color="#6b3b2a" roughness={0.8} />
    </mesh>
    {night && <GlowOrb position={[0, 0.44, 0]} color="#ffb35c" size={0.55} opacity={0.3} />}
  </group>;
}

export function StoneLantern({ position, night = false, scale = 1 }: {
  position: Vec3; night?: boolean; scale?: number;
}) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[0.52, 0.2, 0.52]} /><meshStandardMaterial color="#8d8a80" roughness={0.95} /></mesh>
    <mesh position={[0, 0.58, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 0.76, 8]} /><meshStandardMaterial color="#9a978c" roughness={0.95} /></mesh>
    <mesh position={[0, 1.04, 0]} castShadow><boxGeometry args={[0.46, 0.34, 0.46]} /><meshStandardMaterial color="#b9b3a4" emissive={night ? '#ffd79a' : '#000000'} emissiveIntensity={night ? 0.9 : 0} roughness={0.85} /></mesh>
    <mesh position={[0, 1.28, 0]} castShadow><coneGeometry args={[0.42, 0.26, 4]} /><meshStandardMaterial color="#8d8a80" roughness={0.95} /></mesh>
  </group>;
}

export function StringLights({ from, to, count = 9, night = false, sag = 0.8 }: {
  from: Vec3; to: Vec3; count?: number; night?: boolean; sag?: number;
}) {
  const points = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    return Array.from({ length: count }, (_, index) => {
      const t = (index + 0.5) / count;
      const point = start.clone().lerp(end, t);
      point.y -= Math.sin(Math.PI * t) * sag;
      return point;
    });
  }, [from, to, count, sag]);
  const wire = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...from), ...points, new THREE.Vector3(...to)]);
    return new THREE.TubeGeometry(curve, 20, 0.018, 4, false);
  }, [from, to, points]);
  const bulbs = useMemo((): LoveInstance[] => points.map((point) => ({
    position: [point.x, point.y, point.z],
    scale: 0.075,
    color: night ? '#ffe4a3' : '#f4e6cf',
  })), [points, night]);
  const bulbMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true,
    emissive: night ? '#ffcf72' : '#000000',
    emissiveIntensity: night ? 1.8 : 0,
    toneMapped: false,
  }), [night]);
  return <group>
    <mesh geometry={wire}><meshStandardMaterial color="#5a4a3a" roughness={0.9} /></mesh>
    <LoveInstanced geometry={LOVE_GEO.sphere} material={bulbMaterial} instances={bulbs} />
  </group>;
}

export function Bench({ position, rotation = 0, color = WOOD }: {
  position: Vec3; rotation?: number; color?: string;
}) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.46, 0]} castShadow><boxGeometry args={[1.9, 0.12, 0.52]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
    <mesh position={[0, 0.82, -0.21]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[1.9, 0.42, 0.1]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
    {[-0.72, 0.72].map((x) => <mesh key={x} position={[x, 0.23, 0]} castShadow><boxGeometry args={[0.1, 0.46, 0.42]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>)}
  </group>;
}

export function Fountain({ position, night = false }: { position: Vec3; night?: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.22, 0]} receiveShadow><cylinderGeometry args={[3.1, 3.3, 0.44, 28]} /><meshStandardMaterial color="#d8c7ad" roughness={0.85} /></mesh>
    <mesh position={[0, 0.47, 0]}><cylinderGeometry args={[2.85, 2.85, 0.08, 28]} /><meshStandardMaterial color={night ? '#4c6f96' : '#8fc6d6'} emissive={night ? '#2e5b8a' : '#0b2a3a'} emissiveIntensity={night ? 0.5 : 0.08} roughness={0.25} metalness={0.15} /></mesh>
    <mesh position={[0, 0.95, 0]} castShadow><cylinderGeometry args={[0.32, 0.48, 1.0, 12]} /><meshStandardMaterial color="#e6d6bd" roughness={0.8} /></mesh>
    <mesh position={[0, 1.48, 0]}><cylinderGeometry args={[1.15, 1.25, 0.16, 20]} /><meshStandardMaterial color="#e6d6bd" roughness={0.8} /></mesh>
    <mesh position={[0, 1.58, 0]}><cylinderGeometry args={[1.02, 1.02, 0.05, 20]} /><meshStandardMaterial color={night ? '#5b82ad' : '#a6d8e4'} roughness={0.25} /></mesh>
    <mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color="#f2e6d2" emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.9 : 0} /></mesh>
    {[0, 1, 2, 3].map((index) => {
      const angle = (index / 4) * Math.PI * 2;
      return <mesh key={index} position={[Math.cos(angle) * 1.9, 1.0, Math.sin(angle) * 1.9]} rotation={[0, -angle, 0]}>
        <boxGeometry args={[0.12, 0.8, 0.12]} />
        <meshStandardMaterial color="#cfe7ec" transparent opacity={0.5} roughness={0.2} />
      </mesh>;
    })}
  </group>;
}

export function DockBoardwalk({ night = false }: { night?: boolean }) {
  const postsZ = [35.8, 39, 42.2, 45.4, 48.6, 51.6];
  const planks = useMemo((): LoveInstance[] => Array.from({ length: 18 }, (_, index) => ({
    position: [0, 0.06, 35.4 + index * 0.94],
    scale: [6, 0.14, 0.88],
    color: index % 2 ? '#b98559' : '#a9744f',
  })), []);
  const posts = useMemo((): LoveInstance[] => [-3, 3].flatMap((x) => postsZ.map((z) => ({
    position: [x, 0.65, z] as [number, number, number],
    scale: [0.1, 1.3, 0.1] as [number, number, number],
  }))), []);
  const caps = useMemo((): LoveInstance[] => [-3, 3].flatMap((x) => postsZ.map((z) => ({
    position: [x, 1.22, z] as [number, number, number],
    scale: 0.11,
    color: night ? '#ffc98a' : '#e8cba4',
  }))), [night]);
  const plankMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true, roughness: 0.92 }), []);
  const postMaterial = useMemo(() => loveStandardMaterial(WOOD_DARK, { roughness: 0.95 }), []);
  const capMaterial = useMemo(() => loveStandardMaterial('#ffffff', { vertexColors: true,
    emissive: night ? '#ffb066' : '#000000',
    emissiveIntensity: night ? 1.2 : 0,
  }), [night]);
  return <group>
    <LoveInstanced geometry={LOVE_GEO.box} material={plankMaterial} instances={planks} receiveShadow />
    <LoveInstanced geometry={LOVE_GEO.cylinder} material={postMaterial} instances={posts} castShadow />
    <LoveInstanced geometry={LOVE_GEO.sphere} material={capMaterial} instances={caps} />
    <group position={[0, 0, 51.2]}>
      {[-2.9, 2.9].map((x) => <mesh key={x} position={[x, 1.55, 0]} castShadow><cylinderGeometry args={[0.12, 0.14, 3.1, 8]} /><meshStandardMaterial color={VERMILION} roughness={0.75} /></mesh>)}
      <mesh position={[0, 3.0, 0]} castShadow><boxGeometry args={[6.5, 0.26, 0.3]} /><meshStandardMaterial color={VERMILION} roughness={0.7} /></mesh>
      {/* 登島第一道紅色拱門：頂梁正上方中央掛上「ときめきじま」和風木匾，正面朝登島入口。 */}
      <group position={[0, 3.68, 0]}>
        <WelcomePlaque night={night} />
      </group>
    </group>
  </group>;
}

export function BulletinBoard({ position, rotation = 0, onOpen, night = false }: {
  position: Vec3; rotation?: number; onOpen: () => void; night?: boolean;
}) {
  return <group position={position} rotation={[0, rotation, 0]} onClick={(event) => { event.stopPropagation(); onOpen(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.8, 0]} castShadow><cylinderGeometry args={[0.09, 0.11, 1.6, 8]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.95} /></mesh>)}
    <mesh position={[0, 1.75, 0]} castShadow><boxGeometry args={[2.5, 1.5, 0.16]} /><meshStandardMaterial color="#c99a6a" roughness={0.9} /></mesh>
    <mesh position={[0, 1.75, 0.1]}><boxGeometry args={[2.25, 1.26, 0.03]} /><meshStandardMaterial color={night ? '#3b3550' : '#f4e6cf'} emissive={night ? '#ffcf8a' : '#000000'} emissiveIntensity={night ? 0.25 : 0} roughness={0.9} /></mesh>
    {[[-0.65, 1.98, '#f7b9c8'], [0.15, 2.08, '#ffe6a8'], [0.65, 1.82, '#bfe3ef'], [-0.25, 1.55, '#f9d7b0']].map(([x, y, color], index) => <mesh key={index} position={[Number(x), Number(y), 0.13]} rotation={[0, 0, index % 2 ? 0.1 : -0.08]}>
      <planeGeometry args={[0.62, 0.44]} />
      <meshStandardMaterial color={String(color)} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 2.62, 0]} castShadow><boxGeometry args={[2.85, 0.3, 0.24]} /><meshStandardMaterial color={VERMILION} roughness={0.8} /></mesh>
  </group>;
}

export function ArcBench({ position, rotation = 0 }: { position: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {/* 椅座（三條實木橫板） */}
    {[-0.16, 0, 0.16].map((z) => (
      <mesh key={`seat-${z}`} position={[0, 0.44, z]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.06, 0.13]} />
        <meshStandardMaterial color={WOOD} roughness={0.88} />
      </mesh>
    ))}
    {/* 椅背（兩條實木橫板 + 兩根椅背立柱） */}
    {[0.68, 0.88].map((y) => (
      <mesh key={`back-${y}`} position={[0, y, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.12, 0.06]} />
        <meshStandardMaterial color={WOOD} roughness={0.88} />
      </mesh>
    ))}
    {[-0.78, 0.78].map((x) => (
      <group key={`leg-${x}`}>
        <mesh position={[x, 0.21, 0.16]} castShadow>
          <boxGeometry args={[0.1, 0.42, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.92} />
        </mesh>
        <mesh position={[x, 0.48, -0.2]} castShadow>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.92} />
        </mesh>
      </group>
    ))}
  </group>;
}

/**
 * 登島第一道紅色拱門正上方的和風木匾：深木外框＋暖米牌面，
 * 正反兩面都以 CanvasTexture 呈現圓體字「ときめきじま」，背面鏡像翻轉仍可清楚辨識。
 */
export function WelcomePlaque({ night = false }: { night?: boolean }) {
  const plaqueTextures = useWelcomePlaqueTextures(WELCOME_PLAQUE_TEXT);
  const plaqueMaterials = useMemo(() => {
    const build = (map: THREE.Texture | null) => new THREE.MeshStandardMaterial({
      map,
      color: map ? '#ffffff' : '#fdeede',
      roughness: 0.82,
      metalness: 0,
      emissive: night ? '#ffcf9a' : '#000000',
      emissiveIntensity: night ? 0.22 : 0,
    });
    return { front: build(plaqueTextures?.front ?? null), back: build(plaqueTextures?.back ?? null) };
  }, [night, plaqueTextures]);
  useEffect(() => () => {
    plaqueMaterials.front.dispose();
    plaqueMaterials.back.dispose();
  }, [plaqueMaterials]);
  const frameMaterial = useMemo(() => loveStandardMaterial('#5c3a24', { roughness: 0.9 }), []);
  return <group>
    <mesh material={frameMaterial} dispose={null} castShadow>
      <boxGeometry args={[3.62, 1.12, 0.18]} />
    </mesh>
    <mesh position={[0, 0, 0.095]} material={plaqueMaterials.front}>
      <planeGeometry args={[3.32, 0.82]} />
    </mesh>
    <mesh position={[0, 0, -0.095]} rotation={[0, Math.PI, 0]} material={plaqueMaterials.back}>
      <planeGeometry args={[3.32, 0.82]} />
    </mesh>
  </group>;
}

export function WelcomeArch({ position, rotation = 0, night = false }: { position: Vec3; rotation?: number; night?: boolean }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 1.4, 0]} castShadow><cylinderGeometry args={[0.14, 0.18, 2.8, 8]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} /></mesh>)}
    <mesh position={[0, 2.75, 0]} castShadow><boxGeometry args={[5.8, 0.22, 0.3]} /><meshStandardMaterial color={WOOD} roughness={0.9} /></mesh>
    {/* 紅色拱門後方的第二道木拱門：只保留拱身與紅燈籠，匾額統一掛在第一道紅色拱門上。 */}
    {[-1.8, 1.8].map((x) => <mesh key={`lantern-${x}`} position={[x, 2.5, 0.2]}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color="#e05a58" emissive={night ? '#ff9d5c' : '#2a1010'} emissiveIntensity={night ? 1.4 : 0.1} /></mesh>)}
  </group>;
}
