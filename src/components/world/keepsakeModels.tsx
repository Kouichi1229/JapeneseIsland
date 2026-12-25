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
import { disposeKeepsakeObject, keepsakeMaterial, type KeepsakeBuild } from './keepsakeMaterials';
import {
  buildKotohaOmamori,
  buildReinaHeadphones,
  buildShionBrooch,
} from './keepsakeAccessoryModels';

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

type BuiltKeepsake = KeepsakeBuild;

const DEFAULT_HEAD_CENTER: [number, number, number] = [0, 1.02, 0];
const DEFAULT_HEAD_RADIUS = 0.42;
const DEFAULT_BODY_HEIGHT = 1.45;

/** 🌼 洋甘菊花冠：十朵簡化雛菊繞藤圈，隨微風左右輕晃。 */
function buildHaruCrown(accent: string, headRadius: number): BuiltKeepsake {
  const root = new THREE.Group();
  const petalMat = keepsakeMaterial('#fffdf4', { roughness: 0.78 });
  const heartMat = keepsakeMaterial(accent, { roughness: 0.55, emissive: accent, emissiveIntensity: 0.22 });
  const vineMat = keepsakeMaterial('#8fbf74', { roughness: 0.82 });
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
  const starMat = keepsakeMaterial(accent, { roughness: 0.35, metalness: 0.15, emissive: accent, emissiveIntensity: 0.55 });
  const berryMat = keepsakeMaterial('#e94f6d', { roughness: 0.5, emissive: '#7a1226', emissiveIntensity: 0.18 });
  const leafMat = keepsakeMaterial('#6fae57', { roughness: 0.75 });
  const clipMat = keepsakeMaterial('#f4f0e6', { roughness: 0.45, metalness: 0.3 });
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
  const glassMat = keepsakeMaterial('#2f8fd6', {
    roughness: 0.08,
    metalness: 0.35,
    transparent: true,
    opacity: 0.68,
    emissive: '#1d5f9e',
    emissiveIntensity: 0.2,
  });
  const goldMat = keepsakeMaterial('#ffd76b', {
    roughness: 0.22,
    metalness: 0.78,
    emissive: '#d9a020',
    emissiveIntensity: 0.18,
  });
  const cordMat = keepsakeMaterial('#e6c46b', { roughness: 0.55, metalness: 0.35 });
  const stripMat = keepsakeMaterial('#fffdf7', { roughness: 0.85 });
  const redMat = keepsakeMaterial('#d84a5f', { roughness: 0.72, emissive: '#8f1f30', emissiveIntensity: 0.12 });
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
    // 三款外掛信物一律掛在衣料表面之外：X 往外側、Z 往前推，避免埋進外套與高領。
    case 'kotoha':
      return { position: [bodyHeight * 0.21, bodyHeight * 0.42, bodyHeight * 0.13], rotation: [0, 0.26, 0.06] };
    case 'reina':
      // 頸環半徑需留在下巴（headStartY≈0.812）以下才不會切進臉頰，因此抬高到 0.55
      // 後改由環徑放大與耳罩前推（模型內部 z=0.11）移出高領之外。
      return { position: [0, bodyHeight * 0.55, bodyHeight * 0.03], rotation: [0.16, 0, 0] };
    case 'shion':
    default:
      // 🪶 銀羽書籤胸針（古典精裝書＋白銀羽毛筆，見 keepsakeAccessoryModels）：
      // 略向外轉並右傾 8°，像真的別在左胸外套翻領上。
      return { position: [bodyHeight * 0.075, bodyHeight * 0.47, bodyHeight * 0.155], rotation: [0, 0.22, 0.14] };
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
    return () => disposeKeepsakeObject(model);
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
