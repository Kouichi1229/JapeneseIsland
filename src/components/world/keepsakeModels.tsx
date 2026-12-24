'use client';

/**
 * 戀愛心動島「定情信物」輕量程序化 3D 元件。
 *
 * 六款信物全部用 Three.js 基本幾何拼成，零外部貼圖、零額外 GLB 下載；
 * 卸載時在 useEffect 內對每個 mesh 執行 `geometry.dispose()` 與
 * `material.dispose()`，避免換裝或離開島嶼後殘留 GPU 資源。
 * 幾何與材質只在 useMemo 建立一次，useFrame 只改 transform 與 emissive 強度。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_KEEPSAKE_BY_ID } from '../../data/love/keepsakes';
import type { LoveNpcId } from '../../features/love/types';

export type KeepsakeId = LoveNpcId;

export type KeepsakeAttachmentProps = {
  keepsakeId: KeepsakeId | null | undefined;
  /** 由角色移動狀態驅動腰間信物的物理鐘擺。 */
  isMoving?: boolean;
  /** 高頻移動來源（角色 stateRef）優先於 isMoving，避免每幀重繪。 */
  movingRef?: { current: boolean | { moving: boolean } } | null;
  /** ChibiBody 量測到的頭部中心；未提供時用預設比例。 */
  headCenter?: [number, number, number];
  headRadius?: number;
  bodyHeight?: number;
  scale?: number;
};

type BuiltKeepsake = {
  root: THREE.Group;
  update: (time: number, moving: boolean) => void;
};

const DEFAULT_HEAD_CENTER: [number, number, number] = [0, 1.02, 0];
const DEFAULT_HEAD_RADIUS = 0.42;
const DEFAULT_BODY_HEIGHT = 1.45;

function standard(
  color: string,
  options: { roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; transparent?: boolean; opacity?: number } = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.62,
    metalness: options.metalness ?? 0.05,
    emissive: options.emissive ?? '#000000',
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/** 🌼 洋甘菊花冠：十朵簡化雛菊繞藤圈，隨微風左右輕晃。 */
function buildHaruCrown(accent: string, headRadius: number): BuiltKeepsake {
  const root = new THREE.Group();
  const petalMat = standard('#fffdf4', { roughness: 0.78 });
  const heartMat = standard(accent, { roughness: 0.55, emissive: accent, emissiveIntensity: 0.22 });
  const vineMat = standard('#8fbf74', { roughness: 0.82 });
  const ring = new THREE.Group();
  const vine = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 5, 22), vineMat);
  vine.rotation.x = Math.PI * 0.5;
  ring.add(vine);
  const flowers = 10;
  for (let index = 0; index < flowers; index += 1) {
    const angle = (index / flowers) * Math.PI * 2;
    const flower = new THREE.Group();
    flower.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.035, 5), petalMat));
    flower.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), heartMat));
    flower.position.set(Math.cos(angle) * 0.9, Math.sin(angle * 3) * 0.05, Math.sin(angle) * 0.9);
    flower.rotation.z = Math.cos(angle) * 0.25;
    ring.add(flower);
  }
  ring.scale.setScalar(headRadius);
  root.add(ring);
  return {
    root,
    update: (time) => {
      root.rotation.z = Math.sin(time * 1.35) * 0.06;
      root.rotation.x = Math.sin(time * 0.92) * 0.035;
    },
  };
}

/** 🍓 草莓雙星髮夾：兩顆微發光星星＋小草莓，瀏海側邊輕輕上下浮動。 */
function buildMomoClip(accent: string, headRadius: number): BuiltKeepsake {
  const root = new THREE.Group();
  const starMat = standard(accent, { roughness: 0.35, metalness: 0.15, emissive: accent, emissiveIntensity: 0.55 });
  const berryMat = standard('#e94f6d', { roughness: 0.5, emissive: '#7a1226', emissiveIntensity: 0.18 });
  const leafMat = standard('#6fae57', { roughness: 0.75 });
  const clipMat = standard('#f4f0e6', { roughness: 0.45, metalness: 0.3 });
  const stars = new THREE.Group();
  for (const [x, y, size] of [[0, 0.05, 1], [0.11, -0.02, 0.78]] as const) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.062 * size, 0), starMat);
    star.position.set(x, y, 0);
    star.rotation.z = Math.PI * 0.25;
    stars.add(star);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), berryMat);
  berry.position.set(-0.02, -0.1, 0.01);
  berry.scale.set(1, 1.15, 0.85);
  stars.add(berry);
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.04, 5), leafMat);
  leaf.position.set(-0.02, -0.045, 0.01);
  stars.add(leaf);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.026), clipMat);
  clip.position.set(0.03, -0.16, -0.01);
  stars.add(clip);
  stars.scale.setScalar(headRadius * 1.7);
  root.add(stars);
  return {
    root,
    update: (time) => {
      root.position.y = Math.sin(time * 2.1) * 0.006;
      root.rotation.y = Math.sin(time * 1.4) * 0.05;
      starMat.emissiveIntensity = 0.45 + Math.sin(time * 2.6) * 0.28;
    },
  };
}

/** 🎐 小太陽玻璃風鈴：琉璃海藍鐘體＋金色風舌＋紅白和風短冊，移動時短冊鐘擺搖晃。 */
function buildRenChime(accent: string, bodyHeight: number): BuiltKeepsake {
  const root = new THREE.Group();
  const glassMat = standard('#2f8fd6', {
    roughness: 0.08,
    metalness: 0.35,
    transparent: true,
    opacity: 0.68,
    emissive: '#1d5f9e',
    emissiveIntensity: 0.2,
  });
  const goldMat = standard('#ffd76b', {
    roughness: 0.22,
    metalness: 0.78,
    emissive: '#d9a020',
    emissiveIntensity: 0.18,
  });
  const cordMat = standard('#e6c46b', { roughness: 0.55, metalness: 0.35 });
  const stripMat = standard('#fffdf7', { roughness: 0.85 });
  const redMat = standard('#d84a5f', { roughness: 0.72, emissive: '#8f1f30', emissiveIntensity: 0.12 });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), glassMat);
  bell.scale.set(1, 1.12, 1);
  root.add(bell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.006, 5, 14), goldMat);
  rim.position.y = -0.036;
  rim.rotation.x = Math.PI * 0.5;
  root.add(rim);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.075, 4), cordMat);
  cord.position.y = 0.09;
  root.add(cord);
  const pivot = new THREE.Group();
  pivot.position.y = -0.05;
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 4), cordMat);
  thread.position.y = -0.025;
  pivot.add(thread);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.004), stripMat);
  strip.position.y = -0.107;
  pivot.add(strip);
  const redBand = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.034, 0.0044), redMat);
  redBand.position.y = -0.064;
  pivot.add(redBand);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), goldMat);
  clapper.position.y = -0.012;
  pivot.add(clapper);
  root.add(pivot);
  // 1.6 倍：腰際吊飾從「小配件」升級成背影也看得出的主要視覺焦點。
  root.scale.setScalar(bodyHeight * 0.62 * 1.6);
  root.rotation.y = -0.18;
  return {
    root,
    update: (time, moving) => {
      const swing = moving ? 0.42 : 0.1;
      pivot.rotation.z = Math.sin(time * 3.7) * swing;
      pivot.rotation.x = Math.sin(time * 2.3 + 1.1) * swing * 0.55;
      root.rotation.z = Math.sin(time * 1.6) * 0.03;
    },
  };
}

/** 🎀 紅結姻緣御守：紅布御守＋金紅結＋流蘇，走動時整體擺動。 */
function buildKotohaOmamori(accent: string, bodyHeight: number): BuiltKeepsake {
  const root = new THREE.Group();
  const fabricMat = standard(accent, { roughness: 0.72, emissive: '#3a0a10', emissiveIntensity: 0.12 });
  const knotMat = standard('#e8c46a', { roughness: 0.32, metalness: 0.55 });
  const cordMat = standard('#f4e7d2', { roughness: 0.8 });
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.108, 0.026), fabricMat);
  root.add(pouch);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.016, 0.03), knotMat);
  band.position.y = 0.024;
  root.add(band);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.019, 0.006, 32, 6), knotMat);
  knot.position.y = 0.052;
  knot.scale.set(1, 1, 0.6);
  root.add(knot);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.06, 4), cordMat);
  cord.position.y = 0.085;
  root.add(cord);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.05, 5), knotMat);
  tassel.position.y = -0.075;
  tassel.rotation.x = Math.PI;
  root.add(tassel);
  root.scale.setScalar(bodyHeight * 0.66);
  return {
    root,
    update: (time, moving) => {
      const swing = moving ? 0.32 : 0.09;
      root.rotation.z = Math.sin(time * 3.1) * swing;
      root.rotation.x = Math.sin(time * 2.05 + 0.6) * swing * 0.6;
    },
  };
}

/** 🎧 夜海星光頸掛耳機：頸環＋雙耳罩，耳罩外圈紫星光緩慢流轉。 */
function buildReinaHeadphones(accent: string, bodyHeight: number): BuiltKeepsake {
  const root = new THREE.Group();
  const bandMat = standard('#2b2a3d', { roughness: 0.38, metalness: 0.4 });
  const cupMat = standard('#3a3350', { roughness: 0.35, metalness: 0.35 });
  const starMat = standard(accent, { roughness: 0.22, metalness: 0.25, emissive: accent, emissiveIntensity: 0.85 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.011, 6, 20, Math.PI), bandMat);
  band.rotation.z = Math.PI;
  band.rotation.x = Math.PI * 0.5;
  root.add(band);
  for (const side of [-1, 1] as const) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.024, 12), cupMat);
    cup.position.set(side * 0.13, -0.01, 0);
    cup.rotation.z = Math.PI * 0.5;
    root.add(cup);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 5, 14), starMat);
    halo.position.set(side * 0.144, -0.01, 0);
    halo.rotation.y = Math.PI * 0.5;
    root.add(halo);
  }
  root.scale.setScalar(bodyHeight * 0.7);
  return {
    root,
    update: (time) => {
      root.rotation.z = Math.sin(time * 0.85) * 0.02;
      starMat.emissiveIntensity = 0.6 + Math.sin(time * 1.9) * 0.35;
    },
  };
}

/** 🪶 銀羽書籤領結胸針：高光澤銀羽＋書本徽章，光澤隨視角輕微流動。 */
function buildShionBrooch(accent: string, bodyHeight: number): BuiltKeepsake {
  const root = new THREE.Group();
  const featherMat = standard(accent, { roughness: 0.18, metalness: 0.92 });
  const shaftMat = standard('#f7f9fc', { roughness: 0.25, metalness: 0.8 });
  const bookMat = standard('#2f3d5c', { roughness: 0.45, metalness: 0.2 });
  const goldMat = standard('#d8b45c', { roughness: 0.3, metalness: 0.75, emissive: '#5a4310', emissiveIntensity: 0.2 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.004, 0.16, 5), shaftMat);
  shaft.rotation.z = 0.35;
  root.add(shaft);
  for (let index = 0; index < 5; index += 1) {
    const barb = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.075 - index * 0.008, 0.004), featherMat);
    const offset = index - 2;
    barb.position.set(0.018 + offset * 0.012, 0.038 - Math.abs(offset) * 0.018, 0);
    barb.rotation.z = 0.35 - offset * 0.16;
    root.add(barb);
  }
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.066, 0.014), bookMat);
  book.position.set(-0.048, -0.036, 0.004);
  book.rotation.z = -0.12;
  root.add(book);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.066, 0.016), goldMat);
  spine.position.set(-0.072, -0.036, 0.004);
  spine.rotation.z = -0.12;
  root.add(spine);
  root.scale.setScalar(bodyHeight * 0.6);
  return {
    root,
    update: (time) => {
      root.rotation.z = Math.sin(time * 1.05) * 0.035;
      featherMat.metalness = 0.85 + Math.sin(time * 1.6) * 0.08;
      goldMat.emissiveIntensity = 0.16 + Math.sin(time * 2.2) * 0.12;
    },
  };
}

export function buildKeepsakeModel(id: KeepsakeId, headRadius: number, bodyHeight: number): BuiltKeepsake {
  const accent = LOVE_KEEPSAKE_BY_ID.get(id)?.accent ?? '#f4d6bd';
  switch (id) {
    case 'haru': return buildHaruCrown(accent, headRadius);
    case 'momo': return buildMomoClip(accent, headRadius);
    case 'ren': return buildRenChime(accent, bodyHeight);
    case 'kotoha': return buildKotohaOmamori(accent, bodyHeight);
    case 'reina': return buildReinaHeadphones(accent, bodyHeight);
    case 'shion': return buildShionBrooch(accent, bodyHeight);
    default: return buildHaruCrown(accent, headRadius);
  }
}

/** 各信物在角色身上的掛載位置（相對於角色原點，單位與 chibi 身高比例一致）。 */
export function keepsakeSlotPosition(
  id: KeepsakeId,
  headCenter: [number, number, number],
  headRadius: number,
  bodyHeight: number,
): { position: [number, number, number]; rotation: [number, number, number] } {
  const [hx, hy, hz] = headCenter;
  switch (id) {
    case 'haru':
      return { position: [hx, hy + headRadius * 0.5, hz], rotation: [0, 0, 0] };
    case 'momo':
      return { position: [hx + headRadius * 0.65, hy + headRadius * 0.38, hz + headRadius * 0.72], rotation: [0, 0.6, -0.22] };
    case 'ren':
      return { position: [bodyHeight * 0.27, bodyHeight * 0.43, bodyHeight * 0.02], rotation: [0, -0.18, 0.08] };
    case 'kotoha':
      return { position: [-bodyHeight * 0.12, bodyHeight * 0.43, bodyHeight * 0.035], rotation: [0, 0, 0] };
    case 'reina':
      return { position: [0, bodyHeight * 0.545, bodyHeight * 0.05], rotation: [0.12, 0, 0] };
    case 'shion':
    default:
      return { position: [-bodyHeight * 0.055, bodyHeight * 0.47, bodyHeight * 0.082], rotation: [0, -0.25, 0.12] };
  }
}

/**
 * 掛載於玩家 3D 角色的定情信物。`keepsakeId` 為 null 時完全不建立幾何，
 * 因此沒取得信物的玩家零額外開銷。
 */
export function KeepsakeAttachment({
  keepsakeId = null,
  isMoving = false,
  movingRef = null,
  headCenter = DEFAULT_HEAD_CENTER,
  headRadius = DEFAULT_HEAD_RADIUS,
  bodyHeight = DEFAULT_BODY_HEIGHT,
  scale = 1,
}: KeepsakeAttachmentProps) {
  const movingState = useRef(isMoving);
  movingState.current = isMoving;

  const built = useMemo(
    () => (keepsakeId ? buildKeepsakeModel(keepsakeId, headRadius, bodyHeight) : null),
    [keepsakeId, headRadius, bodyHeight],
  );

  const slot = useMemo(
    () => (keepsakeId ? keepsakeSlotPosition(keepsakeId, headCenter, headRadius, bodyHeight) : null),
    // headCenter 為常數陣列，拆成三個數字比較避免每幀重建。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [keepsakeId, headCenter[0], headCenter[1], headCenter[2], headRadius, bodyHeight],
  );

  useEffect(() => {
    const model = built?.root;
    if (!model) return;
    return () => {
      model.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        child.geometry.dispose();
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => material.dispose());
      });
    };
  }, [built]);

  useFrame(({ clock }) => {
    if (!built) return;
    const fromRef = movingRef?.current;
    const moving = typeof fromRef === 'boolean'
      ? fromRef
      : fromRef?.moving ?? movingState.current;
    built.update(clock.elapsedTime, moving);
  });

  if (!built || !slot) return null;

  return <group position={slot.position} rotation={slot.rotation} scale={scale}>
    <primitive object={built.root} />
  </group>;
}

export default KeepsakeAttachment;
