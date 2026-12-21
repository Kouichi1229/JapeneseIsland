'use client';

import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Html, OrbitControls } from '@react-three/drei';
import { GameIcon, EmojiIcon } from '../ui/GameIcons';
import { SPOT_LANDMARK_CLASS, WORLD_FLOAT_LABEL_CLASS, clampLabelPosition } from './WorldFloatLabel';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import { islandBridges, islands } from '../../data/islands';
import { canvasShadowMapSize } from '../../utils/canvasQuality';
import type { CharacterAppearance, IslandSpot } from '../../types';
import CharacterModel from './CharacterModel';
import NpcSpeechBubble from './NpcSpeechBubble';
import SpotLandmarkMesh from './SpotLandmarkMesh';
import { ShirakawaVillage } from './ShirakawaVillage';
import { IslandPathwork } from './spotDistricts';
import { GeographyHologramLandmark, ShrineLandmark } from './CultureLandmarks';
import { CraftWorkshopLandmark } from './craftWorkshopModels';
import { shopByIslandId, type IslandShop } from '../../data/islandShops';
import { playIslandTap, playPortalWarp } from '../../utils/soundEffects';
import { SceneResourceCleanup } from '../../utils/threeResources';
import {
  NATURAL_SPOT_IDS,
  NIGHT_AMBER,
  NIGHT_AMBER_INTENSITY,
  NIGHT_FOG,
  NightModeContext,
  isNaturalIsland,
  isNaturalSpot,
} from './nightLighting';
import {
  BEPPU_BRIDGE,
  BEPPU_BRIDGE_TREES,
  BEPPU_KINRIN_LAKE,
  BEPPU_KINRIN_MAPLES,
  BEPPU_KINRIN_SPOT,
  BEPPU_KINRIN_TORII,
  BEPPU_POOL,
  BEPPU_POOL_SPOT,
  BEPPU_STREAM,
  BEPPU_TORII,
  FUKUI_MUSEUM,
  FUKUI_TOJINBO_POSITION,
  FUKUI_TOJINBO_ROCKS,
  FUKUI_TREX_POSITION,
  FUKUI_TREX_SCALE,
  FUJI_ASAMA_SHRINE,
  FUJI_MIHO_MATSUBARA,
  FUJI_SHIRAITO_FALLS,
  FUJI_SUMMIT_OKUMIYA,
  FUJI_VOLCANO,
  ISLAND_SURFACE_Y,
  KANA_CENTER_PLAZA_RADIUS,
  KANA_CHERRY_TREES,
  KANA_FOX_STATUES,
  KANA_MACHIYA,
  KANA_PAGODA,
  KANA_PATHS,
  KANA_SHRINE_HALL,
  KANA_STONE_LANTERNS,
  KANA_TORII,
  KANA_TORII_FORECOURT_RADIUS,
  KANA_TORII_TUNNEL,
  KANAZAWA_21C,
  KANAZAWA_HIGASHI_CHAYA,
  KANAZAWA_KENROKUEN,
  KANAZAWA_TSUZUMI_GATE,
  KYOTO_SLOPE_PORTAL_OFFSET,
  MIYAJIMA_BASE_RADIUS,
  MIYAJIMA_LOOKOUT_RADIUS,
  MIYAJIMA_OFFSET,
  MIYAJIMA_STAIR_HALF_WIDTH,
  MIYAJIMA_STAIR_OUTSET,
  MIYAJIMA_STAIR_STEPS,
  MIYAJIMA_SUMMIT_RADIUS,
  MIYAJIMA_SUMMIT_Y,
  ODAIBA_BAY,
  ODAIBA_BOARDWALK,
  ODAIBA_BRIDGE,
  ODAIBA_LIBERTY,
  SEASON_STYLE,
  beppuBridgeDeckY,
  beppuBridgeHillHeight,
  fujiFallsPoint,
  fujiShrinePoint,
  getBeppuTerrainHeight,
  getMiyajimaTerrainHeight,
  islandGroundHeight,
  islandNpcPosition,
  islandShopPosition,
  islandSpawnPoint,
  kanaToriiPlacements,
  odaibaBridgeCableY,
  resolveIslandPosition,
  resolveIslandSpots,
  treeLayout,
} from './islandLayout';

export type WorldTheme = 'day' | 'sunset' | 'night';

const islandById = new Map(islands.map((island) => [island.id, island]));
const islandCenter = (id: string) => {
  const island = islandById.get(id);
  return island ? new THREE.Vector3(island.position[0], island.position[1] + 0.56, island.position[2]) : new THREE.Vector3();
};

/** 別府島的水域範圍：季節地面花草不長在湖面、泉池與溪流上。 */
const BEPPU_SEASONAL_AVOID = [
  { x: BEPPU_KINRIN_LAKE.x, z: BEPPU_KINRIN_LAKE.z, radius: BEPPU_KINRIN_LAKE.shoreRadius + 0.35 },
  { x: BEPPU_POOL.x, z: BEPPU_POOL.z, radius: BEPPU_POOL.radius + 0.45 },
  ...[-5.0, -3.0, -1.0, 1.0].map((z) => ({ x: BEPPU_STREAM.x, z, radius: 1.35 })),
];

function bridgePoint(a: THREE.Vector3, b: THREE.Vector3, t: number, side = 0) {
  const p = a.clone().lerp(b, t);
  p.y += Math.sin(Math.PI * t) * Math.min(1.65, 0.65 + a.distanceTo(b) * 0.045);
  const direction = new THREE.Vector2(b.x - a.x, b.z - a.z).normalize();
  p.x += -direction.y * side;
  p.z += direction.x * side;
  return p;
}

function nearestBridgeRoute(x: number, z: number, islandId: string) {
  let best: { from: string; to: string; point: THREE.Vector3; distance: number; tangent: THREE.Vector2 } | null = null;
  for (const [from, to] of islandBridges.filter(([left, right]) => left === islandId || right === islandId)) {
    const baseA = islandCenter(from);
    const baseB = islandCenter(to);
    const direction = baseB.clone().sub(baseA).setY(0).normalize();
    const a = baseA.clone().addScaledVector(direction, (islandById.get(from)?.radius ?? 3.5) * 0.86);
    const b = baseB.clone().addScaledVector(direction, -(islandById.get(to)?.radius ?? 3.5) * 0.86);
    let nearestT = 0;
    let localDistance = Infinity;
    for (let step = 0; step <= 16; step++) {
      const t = step / 16;
      const point = bridgePoint(a, b, t);
      const distance = Math.hypot(x - point.x, z - point.z);
      if (distance < localDistance) { nearestT = t; localDistance = distance; }
    }
    let low = Math.max(0, nearestT - 1 / 16);
    let high = Math.min(1, nearestT + 1 / 16);
    for (let iteration = 0; iteration < 9; iteration++) {
      const leftT = low + (high - low) / 3;
      const rightT = high - (high - low) / 3;
      const left = bridgePoint(a, b, leftT);
      const right = bridgePoint(a, b, rightT);
      if (Math.hypot(x - left.x, z - left.z) < Math.hypot(x - right.x, z - right.z)) high = rightT;
      else low = leftT;
    }
    const t = (low + high) / 2;
    const point = bridgePoint(a, b, t);
    const distance = Math.hypot(x - point.x, z - point.z);
    if (!best || distance < best.distance) {
      const before = bridgePoint(a, b, Math.max(0, t - 0.006));
      const after = bridgePoint(a, b, Math.min(1, t + 0.006));
      best = { from, to, point, distance, tangent: new THREE.Vector2(after.x - before.x, after.z - before.z).normalize() };
    }
  }
  return best;
}

function islandAt(x: number, z: number) {
  return islands.map((island) => ({ island, distance: Math.hypot(x - island.position[0], z - island.position[2]) }))
    .filter(({ island, distance }) => distance <= (island.radius ?? 3.5) * 0.94)
    .sort((a, b) => a.distance - b.distance)[0]?.island;
}

function IslandBridge({ from, to }: { from: string; to: string }) {
  const baseA = useMemo(() => islandCenter(from), [from]);
  const baseB = useMemo(() => islandCenter(to), [to]);
  const direction = useMemo(() => baseB.clone().sub(baseA).setY(0).normalize(), [baseA, baseB]);
  const a = useMemo(() => baseA.clone().addScaledVector(direction, (islandById.get(from)?.radius ?? 3.5) * 0.86), [baseA, direction, from]);
  const b = useMemo(() => baseB.clone().addScaledVector(direction, -(islandById.get(to)?.radius ?? 3.5) * 0.86), [baseB, direction, to]);
  const length = a.distanceTo(b);
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  const vermilion = from === 'adjective-island' && to === 'reason-island';
  const plankCount = Math.max(10, Math.min(30, Math.round(length / 1.4)));
  const railCurves = useMemo(() => [-0.66, 0.66].map((side) => {
    const points = Array.from({ length: 16 }, (_, i) => bridgePoint(a, b, i / 15, side).add(new THREE.Vector3(0, 0.58, 0)));
    return new THREE.CatmullRomCurve3(points);
  }), [a, b]);
  const rails = useMemo(() => railCurves.map((curve) => new THREE.TubeGeometry(curve, 24, 0.045, 4, false)), [railCurves]);
  return <group>
    {Array.from({ length: plankCount }, (_, index) => {
      const t = (index + 0.5) / plankCount;
      const p = bridgePoint(a, b, t);
      return <mesh key={`plank-${index}`} position={p} rotation={[0, yaw, 0]} receiveShadow>
        <boxGeometry args={[1.08, 0.13, length / plankCount + 0.06]} />
        <meshStandardMaterial color={vermilion ? (index % 2 ? '#9f4637' : '#bd5945') : (index % 2 ? '#9a6545' : '#ae7650')} flatShading roughness={0.9} />
      </mesh>;
    })}
    {rails.map((geometry, rail) => <mesh key={`rail-${rail}`} geometry={geometry}>
      <meshStandardMaterial color={vermilion ? (rail ? '#73372f' : '#a94335') : (rail ? '#6e4031' : '#854b35')} flatShading />
    </mesh>)}
    {Array.from({ length: 5 }, (_, index) => {
      const t = index / 4;
      const p = bridgePoint(a, b, t);
      return [-0.66, 0.66].map((side) => {
        const post = bridgePoint(a, b, t, side);
        return <mesh key={`post-${index}-${side}`} position={[post.x, p.y + 0.28, post.z]}>
          <boxGeometry args={[0.13, 0.58, 0.13]} />
          <meshStandardMaterial color={vermilion ? '#9f4637' : '#71432e'} flatShading />
        </mesh>;
      });
    })}
  </group>;
}

function Tree({ position, scale = 1, sakura = false, maple = false, snowy = false }: { position: [number, number, number]; scale?: number; sakura?: boolean; maple?: boolean; snowy?: boolean }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.08, 0.13, 0.5, 5]} /><meshStandardMaterial color="#76543d" /></mesh>
    {sakura || maple ? <><mesh position={[0, 0.7, 0]}><icosahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color={maple ? '#c64c32' : '#f0a8bd'} flatShading /></mesh><mesh position={[0.2, 1.02, 0.02]}><dodecahedronGeometry args={[0.31, 0]} /><meshStandardMaterial color={maple ? '#ee9b3e' : '#ffd0d8'} flatShading /></mesh></> : <>
      <mesh position={[0, 0.7, 0]}><coneGeometry args={[0.5, 0.8, 5]} /><meshStandardMaterial color={snowy ? '#dbe9eb' : '#477b52'} flatShading /></mesh>
      <mesh position={[0, 1.05, 0]}><coneGeometry args={[0.34, 0.6, 5]} /><meshStandardMaterial color={snowy ? '#f8fcff' : '#67965b'} flatShading /></mesh>
    </>}
  </group>;
}

function InstancedTrees({ trees, season }: { trees: { index: number; position: [number, number, number] }[]; season: (typeof islands)[number]['season'] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const lower = useRef<THREE.InstancedMesh>(null);
  const upper = useRef<THREE.InstancedMesh>(null);
  const broadleaf = season === 'spring' || season === 'autumn';
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach(({ index, position }, i) => {
      const scale = 0.52 + (index % 3) * 0.07;
      const place = (mesh: THREE.InstancedMesh | null, y: number) => {
        if (!mesh) return;
        dummy.position.set(position[0], position[1] + y * scale, position[2]);
        dummy.rotation.set(0, index * 0.7, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      };
      place(trunk.current, 0.25);
      place(lower.current, 0.7);
      place(upper.current, 1.02);
    });
    for (const mesh of [trunk.current, lower.current, upper.current]) {
      if (mesh) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
    }
  }, [trees]);
  const foliage = season === 'spring' ? '#f0a8bd' : season === 'autumn' ? '#c64c32' : season === 'winter' ? '#f8fcff' : '#477b52';
  const crown = season === 'spring' ? '#ffd0d8' : season === 'autumn' ? '#ee9b3e' : season === 'winter' ? '#e8f4f8' : '#67965b';
  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      <cylinderGeometry args={[0.08, 0.13, 0.5, 5]} /><meshStandardMaterial color="#76543d" />
    </instancedMesh>
    <instancedMesh ref={lower} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      {broadleaf ? <icosahedronGeometry args={[0.48, 0]} /> : <coneGeometry args={[0.5, 0.8, 5]} />}
      <meshStandardMaterial color={foliage} flatShading />
    </instancedMesh>
    <instancedMesh ref={upper} args={[undefined, undefined, trees.length]} frustumCulled={false}>
      {broadleaf ? <dodecahedronGeometry args={[0.31, 0]} /> : <coneGeometry args={[0.34, 0.6, 5]} />}
      <meshStandardMaterial color={crown} flatShading />
    </instancedMesh>
  </>;
}

function SeasonalLandscaping({ season, radius, spots, night = false, groundDetail = 14, avoid, treeAvoid }: { season: (typeof islands)[number]['season']; radius: number; spots: { offset: [number, number] }[]; night?: boolean; groundDetail?: number; avoid?: { x: number; z: number; radius: number }[]; treeAvoid?: { x: number; z: number; radius: number }[] }) {
  const style = SEASON_STYLE[season];
  const rim = useMemo(() => {
    const color = new THREE.Color(style.rim);
    return night ? `#${color.multiplyScalar(0.5).getHexString()}` : style.rim;
  }, [night, style.rim]);
  const trees = useMemo(() => treeLayout(radius, spots)
    .filter((tree) => !treeAvoid?.some((zone) => Math.hypot(tree.x - zone.x, tree.z - zone.z) < zone.radius))
    .map((tree) => ({ index: tree.index, position: [tree.x, 0.58, tree.z] as [number, number, number] })), [radius, spots, treeAvoid]);
  return <>
    {season === 'winter' && <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[radius * 0.92, radius * 0.92, 0.02, 12]} /><meshStandardMaterial color="#f4f9fb" roughness={0.98} flatShading /></mesh>}
    <InstancedTrees trees={trees} season={season} />
    {Array.from({ length: groundDetail }, (_, i) => {
      const angle = i * 2.3999632297;
      const spread = radius * (0.25 + (i % 5) * 0.1);
      const x = Math.cos(angle) * spread;
      const z = Math.sin(angle) * spread;
      if (spots.some((spot) => Math.hypot(x - spot.offset[0], z - spot.offset[1]) < 2.9)) return null;
      // 別府島的湖泊、泉池與溪流上方不長地面花草，避免花草浮在水面。
      if (avoid?.some((zone) => Math.hypot(x - zone.x, z - zone.z) < zone.radius)) return null;
      return (<mesh key={`season-ground-${i}`} position={[x, 0.57, z]} rotation={[Math.PI / 2, 0, angle]} scale={season === 'winter' ? 0.16 : 0.11}>
        <dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={season === 'winter' ? '#fff' : style.flower} roughness={0.88} flatShading />
      </mesh>);
    })}
    {season !== 'winter' && <mesh position={[0, 0.565, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius * 0.87, 0.12, 5, 40]} /><meshStandardMaterial color={rim} roughness={0.88} /></mesh>}
    {season === 'winter' && trees.slice(0, 4).map(({ index, position }) => <mesh key={`snow-${index}`} position={[position[0], 0.65, position[2]]}><coneGeometry args={[0.22, 0.25, 5]} /><meshStandardMaterial color="#fff" roughness={0.95} /></mesh>)}
  </>;
}

function SeasonalParticles({ season, radius, theme, mobile = false }: { season: (typeof islands)[number]['season']; radius: number; theme: WorldTheme; mobile?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = mobile ? (season === 'winter' ? 14 : 10) : season === 'winter' ? 34 : 24;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const phases = useMemo(() => Array.from({ length: count }, (_, i) => ({
    phase: (i * 0.61803398875) % 1,
    angle: i * 2.3999632297,
    drift: 0.35 + (i % 5) * 0.1,
    size: 0.045 + (i % 4) * 0.018,
  })), [count]);
  const instancedGeometry = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    phases.forEach(({ phase, angle, drift, size }, index) => {
      const fall = (phase + t * (season === 'winter' ? 0.075 : 0.11)) % 1;
      const theta = angle + Math.sin(t * 0.55 + phase * 9) * drift;
      const spread = radius * (0.35 + ((index * 7) % 13) / 20);
      dummy.position.set(Math.cos(theta) * spread, 0.75 + (1 - fall) * 4.25, Math.sin(theta) * spread);
      dummy.rotation.set(t * 0.65 + index, t * 0.4, t * 0.8 + phase * 3);
      dummy.scale.setScalar(season === 'winter' ? size * 0.75 : size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  const color = season === 'spring' ? '#f7a8bf' : season === 'autumn' ? '#e87532' : season === 'winter' ? '#faffff' : '#ffe98a';
  return <instancedMesh ref={mesh} visible={season !== 'summer' || theme === 'night'} args={[instancedGeometry, undefined, count]}>
    <meshStandardMaterial color={color} emissive={season === 'summer' ? '#b5ed69' : '#000000'} emissiveIntensity={season === 'summer' ? 0.9 : 0} transparent opacity={season === 'winter' ? 0.85 : 0.9} roughness={0.75} />
  </instancedMesh>;
}

function Lantern({ position, night }: { position: [number, number, number]; night: boolean }) {
  return <group position={position}>
    <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.045, 0.07, 0.8, 5]} /><meshStandardMaterial color="#604737" /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.36, 0.32, 0.36]} /><meshStandardMaterial color="#b34f46" flatShading /></mesh>
    <mesh position={[0, 0.92, 0]}><boxGeometry args={[0.27, 0.22, 0.27]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#ffe2a1'} emissive={night ? NIGHT_AMBER : '#ffcb67'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.25} flatShading /></mesh>
    <mesh position={[0, 1.13, 0]}><coneGeometry args={[0.26, 0.16, 4]} /><meshStandardMaterial color="#624333" flatShading /></mesh>
  </group>;
}

function Torii({ position = [0, 0.5, -1.4] as [number, number, number], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[-0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0.72, 0.75, 0]}><boxGeometry args={[0.16, 1.5, 0.16]} /><meshStandardMaterial color="#c24d3f" flatShading /></mesh>
    <mesh position={[0, 1.52, 0]}><boxGeometry args={[2, 0.17, 0.3]} /><meshStandardMaterial color="#8c3c32" flatShading /></mesh>
    <mesh position={[0, 1.31, 0]}><boxGeometry args={[1.48, 0.1, 0.22]} /><meshStandardMaterial color="#e26d51" flatShading /></mesh>
  </group>;
}

/* ------------------------------------------------------------------ *
 * 京都島（五十音初心島）：東北千本鳥居、西北八坂塔、西南町家老街
 * 所有座標來自 islandLayout 的 KANA_* 常數，與碰撞箱、打卡點共用同一份資料。
 * ------------------------------------------------------------------ */

/** 京都島共用材質：鳥居、町家、五重塔與石燈籠不重複建立 GPU 材質。 */
const KANA_MATERIALS = {
  vermilion: new THREE.MeshStandardMaterial({ color: '#b83f32', roughness: 0.82, flatShading: true }),
  vermilionDark: new THREE.MeshStandardMaterial({ color: '#8c3327', roughness: 0.84, flatShading: true }),
  path: new THREE.MeshStandardMaterial({ color: '#c3b9a5', roughness: 0.98, flatShading: true }),
  stone: new THREE.MeshStandardMaterial({ color: '#b3ac9b', roughness: 0.98, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#8a8578', roughness: 0.98, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#cdc6b6', roughness: 0.96, flatShading: true }),
  plaster: new THREE.MeshStandardMaterial({ color: '#f0e8d6', roughness: 0.94, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: '#6a472f', roughness: 0.92, flatShading: true }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#3d2a21', roughness: 0.94, flatShading: true }),
  tile: new THREE.MeshStandardMaterial({ color: '#3f4852', roughness: 0.9, flatShading: true }),
  tileDark: new THREE.MeshStandardMaterial({ color: '#2b323a', roughness: 0.9, flatShading: true }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.45, metalness: 0.4, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5b4033', roughness: 0.96, flatShading: true }),
  blossom: new THREE.MeshStandardMaterial({ color: '#f6b8c8', roughness: 0.9, flatShading: true }),
  blossomLight: new THREE.MeshStandardMaterial({ color: '#ffd6e2', roughness: 0.9, flatShading: true }),
  fox: new THREE.MeshStandardMaterial({ color: '#efe9dd', roughness: 0.94, flatShading: true }),
  foxBib: new THREE.MeshStandardMaterial({ color: '#c8453a', roughness: 0.9, flatShading: true }),
} as const;

const KANA_NOREN: Record<string, THREE.MeshStandardMaterial> = {
  cream: new THREE.MeshStandardMaterial({ color: '#e7dcc4', roughness: 0.94, flatShading: true }),
  indigo: new THREE.MeshStandardMaterial({ color: '#2e4a6a', roughness: 0.92, flatShading: true }),
  red: new THREE.MeshStandardMaterial({ color: '#b3453a', roughness: 0.92, flatShading: true }),
};

/** 跨場景共用的模組層級材質：切換場景時保留，避免重新編譯 shader 造成頓挫。 */
export const WORLD_SHARED_MATERIALS: ReadonlySet<THREE.Material> = new Set<THREE.Material>([
  ...Object.values(KANA_MATERIALS),
  ...Object.values(KANA_NOREN),
]);

type BlockTransform = {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
};

/** 大量重複的方塊（10 座鳥居的柱子與橫樑）以單一 InstancedMesh 繪製。 */
function InstancedBlocks({ blocks, material, castShadow = true }: { blocks: BlockTransform[]; material: THREE.Material; castShadow?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const dummy = new THREE.Object3D();
    blocks.forEach((block, index) => {
      dummy.position.set(block.position[0], block.position[1], block.position[2]);
      const rotation = block.rotation ?? [0, 0, 0];
      dummy.rotation.set(rotation[0], rotation[1], rotation[2], 'YXZ');
      dummy.scale.set(block.scale[0], block.scale[1], block.scale[2]);
      dummy.updateMatrix();
      target.setMatrixAt(index, dummy.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [blocks]);
  if (!blocks.length) return null;
  return <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} material={material} castShadow={castShadow} frustumCulled={false}>
    <boxGeometry args={[1, 1, 1]} />
  </instancedMesh>;
}

/** 中央圓環、三條放射步道與千本鳥居參道石板。 */
function KanaStonePaths() {
  const blocks = useMemo<BlockTransform[]>(() => {
    const items: BlockTransform[] = KANA_PATHS.map(({ from, to, width }) => {
      const dx = to[0] - from[0];
      const dz = to[1] - from[1];
      const length = Math.hypot(dx, dz);
      return {
        position: [(from[0] + to[0]) / 2, 0.02, (from[1] + to[1]) / 2],
        scale: [width, 0.04, length + width],
        rotation: [0, Math.atan2(dx, dz), 0],
      };
    });
    const [startX, startZ] = KANA_TORII_TUNNEL.start;
    const [endX, endZ] = KANA_TORII_TUNNEL.end;
    const length = Math.hypot(endX - startX, endZ - startZ);
    const dirX = (endX - startX) / length;
    const dirZ = (endZ - startZ) / length;
    const span = length + 1.6;
    items.push({
      position: [startX + (dirX * span) / 2, 0.02, startZ + (dirZ * span) / 2],
      scale: [KANA_TORII_TUNNEL.pathHalfWidth * 2, 0.04, span],
      rotation: [0, Math.atan2(dirX, dirZ), 0],
    });
    return items;
  }, []);
  return <>
    <InstancedBlocks blocks={blocks} material={KANA_MATERIALS.path} castShadow={false} />
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={KANA_MATERIALS.path} receiveShadow>
      <circleGeometry args={[KANA_CENTER_PLAZA_RADIUS, 28]} />
    </mesh>
    <mesh position={[KANA_TORII_TUNNEL.start[0], 0.02, KANA_TORII_TUNNEL.start[1]]} rotation={[-Math.PI / 2, 0, 0]} material={KANA_MATERIALS.path} receiveShadow>
      <circleGeometry args={[KANA_TORII_FORECOURT_RADIUS, 24]} />
    </mesh>
  </>;
}

/** 東北區：10 座放大後的朱紅鳥居連綿成可穿行的隧道，中央完全淨空。 */
function KanaToriiTunnel() {
  const { pillars, kasagi, nuki } = useMemo(() => {
    const pillarBlocks: BlockTransform[] = [];
    const kasagiBlocks: BlockTransform[] = [];
    const nukiBlocks: BlockTransform[] = [];
    const beamWidth = KANA_TORII.pillarOffset * 2 + KANA_TORII.pillarWidth + KANA_TORII.kasagiOverhang * 2;
    for (const torii of kanaToriiPlacements()) {
      const offsetX = Math.cos(torii.yaw) * KANA_TORII.pillarOffset;
      const offsetZ = -Math.sin(torii.yaw) * KANA_TORII.pillarOffset;
      for (const side of [-1, 1]) {
        pillarBlocks.push({
          position: [torii.x + offsetX * side, KANA_TORII.pillarHeight / 2, torii.z + offsetZ * side],
          scale: [KANA_TORII.pillarWidth, KANA_TORII.pillarHeight, KANA_TORII.pillarWidth],
          rotation: [0, torii.yaw, 0],
        });
      }
      kasagiBlocks.push({
        position: [torii.x, KANA_TORII.pillarHeight + KANA_TORII.kasagiHeight / 2, torii.z],
        scale: [beamWidth, KANA_TORII.kasagiHeight, KANA_TORII.kasagiDepth],
        rotation: [0, torii.yaw, 0],
      });
      nukiBlocks.push({
        position: [torii.x, KANA_TORII.nukiY, torii.z],
        scale: [beamWidth - 0.5, KANA_TORII.nukiHeight, KANA_TORII.kasagiDepth * 0.8],
        rotation: [0, torii.yaw, 0],
      });
    }
    return { pillars: pillarBlocks, kasagi: kasagiBlocks, nuki: nukiBlocks };
  }, []);
  return <>
    <InstancedBlocks blocks={pillars} material={KANA_MATERIALS.vermilion} />
    <InstancedBlocks blocks={kasagi} material={KANA_MATERIALS.vermilionDark} />
    <InstancedBlocks blocks={nuki} material={KANA_MATERIALS.vermilion} />
  </>;
}

/** 稻荷狐狸石像：白石材、紅圍兜，坐在小石座上。 */
function KanaFoxStatue({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.09, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow><boxGeometry args={[0.44, 0.18, 0.56]} /></mesh>
    <mesh position={[0, 0.4, 0]} material={KANA_MATERIALS.fox} castShadow><cylinderGeometry args={[0.15, 0.2, 0.46, 6]} /></mesh>
    <mesh position={[0, 0.72, 0.03]} material={KANA_MATERIALS.fox} castShadow><icosahedronGeometry args={[0.18, 0]} /></mesh>
    <mesh position={[0, 0.68, 0.17]} material={KANA_MATERIALS.foxBib}><boxGeometry args={[0.22, 0.18, 0.06]} /></mesh>
    <mesh position={[0, 0.72, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={KANA_MATERIALS.fox}><coneGeometry args={[0.07, 0.2, 5]} /></mesh>
    {[-1, 1].map((side) => <mesh key={`fox-ear-${side}`} position={[side * 0.1, 0.92, 0.02]} material={KANA_MATERIALS.fox}><coneGeometry args={[0.05, 0.16, 4]} /></mesh>)}
    <mesh position={[0, 0.52, -0.19]} rotation={[-0.7, 0, 0]} material={KANA_MATERIALS.fox} castShadow><coneGeometry args={[0.09, 0.4, 5]} /></mesh>
  </group>;
}

/** 東北區：參道終點的拜殿（本體不可穿越）。 */
function KanaShrineHall({ night }: { night: boolean }) {
  const { x, z, width, depth, yaw } = KANA_SHRINE_HALL;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  return <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.12, 0]} material={KANA_MATERIALS.stone} castShadow receiveShadow><boxGeometry args={[width + 0.44, 0.24, depth + 0.44]} /></mesh>
    <mesh position={[0, 0.27, 0]} material={KANA_MATERIALS.stoneLight} receiveShadow><boxGeometry args={[width + 0.2, 0.08, depth + 0.2]} /></mesh>
    <mesh position={[0, 0.84, 0]} material={KANA_MATERIALS.plaster} castShadow receiveShadow><boxGeometry args={[width, 1.02, depth]} /></mesh>
    {[-1, 1].map((side) => <mesh key={`hall-post-${side}`} position={[side * halfWidth, 0.84, halfDepth]} material={KANA_MATERIALS.vermilion} castShadow>
      <boxGeometry args={[0.1, 1.02, 0.1]} />
    </mesh>)}
    {[0.28, 0.62].map((ratio) => <mesh key={`hall-slat-${ratio}`} position={[-halfWidth + width * ratio, 0.7, halfDepth + 0.01]} material={KANA_MATERIALS.woodDark}>
      <boxGeometry args={[0.05, 0.72, 0.03]} />
    </mesh>)}
    <mesh position={[0, 1.48, depth * 0.22]} rotation={[0.4, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[width + 0.72, 0.1, depth * 0.62 + 0.52]} /></mesh>
    <mesh position={[0, 1.48, -depth * 0.22]} rotation={[-0.4, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[width + 0.72, 0.1, depth * 0.62 + 0.52]} /></mesh>
    <mesh position={[0, 1.74, 0]} material={KANA_MATERIALS.tileDark} castShadow><boxGeometry args={[width + 0.82, 0.12, 0.18]} /></mesh>
    <mesh position={[0, 1.16, halfDepth + 0.02]} material={KANA_MATERIALS.vermilion}><boxGeometry args={[width * 0.84, 0.1, 0.06]} /></mesh>
    <mesh position={[0, 1.02, halfDepth + 0.04]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[0.46, 0.2, 0.04]} /></mesh>
    <mesh position={[0, 0.4, halfDepth + 0.2]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[0.7, 0.26, 0.28]} /></mesh>
    {[-1, 1].map((side) => <group key={`hall-lantern-${side}`} position={[side * (halfWidth + 0.26), 0.5, halfDepth + 0.3]}>
      <mesh position={[0, 0.22, 0]} material={KANA_MATERIALS.stone}><cylinderGeometry args={[0.09, 0.12, 0.44, 5]} /></mesh>
      <mesh position={[0, 0.56, 0]}><boxGeometry args={[0.2, 0.2, 0.2]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading /></mesh>
      <mesh position={[0, 0.72, 0]} material={KANA_MATERIALS.stoneDark}><coneGeometry args={[0.16, 0.12, 4]} /></mesh>
    </group>)}
  </group>;
}

/** 西北區：八坂塔（法觀寺）五重塔。 */
function KanaYasakaPagoda({ night }: { night: boolean }) {
  const { x, z } = KANA_PAGODA;
  const tiers = useMemo(() => Array.from({ length: 5 }, (_, index) => ({
    width: 1.7 - index * 0.24,
    y: 0.3 + index * 0.5,
  })), []);
  const topY = 0.3 + 5 * 0.5;
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.15, 0]} material={KANA_MATERIALS.stoneDark} castShadow receiveShadow><boxGeometry args={[2.2, 0.3, 2.2]} /></mesh>
    <mesh position={[0, 0.3, 0]} material={KANA_MATERIALS.stone} receiveShadow><boxGeometry args={[2.0, 0.06, 2.0]} /></mesh>
    {tiers.map((tier, index) => <group key={`pagoda-tier-${index}`} position={[0, tier.y, 0]}>
      <mesh position={[0, 0.22, 0]} material={KANA_MATERIALS.woodDark} castShadow receiveShadow><boxGeometry args={[tier.width, 0.44, tier.width]} /></mesh>
      <mesh position={[0, 0.24, tier.width / 2 + 0.01]} material={KANA_MATERIALS.plaster}><boxGeometry args={[tier.width * 0.32, 0.22, 0.03]} /></mesh>
      <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]} material={KANA_MATERIALS.tile} castShadow>
        <coneGeometry args={[tier.width * 1.02, 0.26, 4]} />
      </mesh>
      <mesh position={[0, 0.64, 0]} material={KANA_MATERIALS.tileDark}><boxGeometry args={[0.24, 0.06, 0.24]} /></mesh>
    </group>)}
    <mesh position={[0, topY + 0.3, 0]} material={KANA_MATERIALS.gold} castShadow><cylinderGeometry args={[0.035, 0.035, 0.7, 5]} /></mesh>
    {[0.12, 0.28, 0.44].map((offset) => <mesh key={`sorin-${offset}`} position={[0, topY + offset, 0]} rotation={[Math.PI / 2, 0, 0]} material={KANA_MATERIALS.gold}>
      <torusGeometry args={[0.11, 0.022, 4, 12]} />
    </mesh>)}
    {night && <mesh position={[0, 0.9, 0]}><boxGeometry args={[0.24, 0.3, 0.03]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

/** 西南區：白牆黑瓦的町家老街，正面朝 +X 面向中央步道。 */
function KanaMachiya({ house, night }: { house: (typeof KANA_MACHIYA)[number]; night: boolean }) {
  const halfWidth = house.halfWidth;
  const halfDepth = house.halfDepth;
  const body = house.palette === 'cream' ? KANA_MATERIALS.plaster : KANA_MATERIALS.woodDark;
  return <group position={[house.x, 0, house.z]} rotation={[0, Math.PI / 2, 0]}>
    <mesh position={[0, 0.08, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow castShadow><boxGeometry args={[halfWidth * 2 + 0.12, 0.16, halfDepth * 2 + 0.12]} /></mesh>
    <mesh position={[0, 0.66, 0]} material={body} castShadow receiveShadow><boxGeometry args={[halfWidth * 2, 1, halfDepth * 2]} /></mesh>
    <mesh position={[0, 1.54, 0]} material={KANA_MATERIALS.plaster} castShadow receiveShadow><boxGeometry args={[halfWidth * 1.9, 0.76, halfDepth * 1.92]} /></mesh>
    <mesh position={[0, 1.54, halfDepth * 0.96 + 0.01]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[halfWidth * 1.1, 0.5, 0.03]} /></mesh>
    <mesh position={[0, 2.06, halfDepth * 0.5]} rotation={[0.42, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[halfWidth * 2 + 0.2, 0.08, halfDepth * 1.1 + 0.3]} /></mesh>
    <mesh position={[0, 2.06, -halfDepth * 0.5]} rotation={[-0.42, 0, 0]} material={KANA_MATERIALS.tile} castShadow><boxGeometry args={[halfWidth * 2 + 0.2, 0.08, halfDepth * 1.1 + 0.3]} /></mesh>
    <mesh position={[0, 2.26, 0]} material={KANA_MATERIALS.tileDark} castShadow><boxGeometry args={[halfWidth * 2 + 0.16, 0.1, 0.14]} /></mesh>
    <mesh position={[0, 0.62, halfDepth + 0.02]} material={KANA_MATERIALS.woodDark}><boxGeometry args={[halfWidth * 1.4, 0.72, 0.04]} /></mesh>
    {[-0.42, 0, 0.42].map((offset) => <mesh key={`noren-${offset}`} position={[offset, 0.66, halfDepth + 0.05]} material={KANA_NOREN[house.palette]}>
      <boxGeometry args={[0.3, 0.52, 0.02]} />
    </mesh>)}
    <mesh position={[0, 1.16, halfDepth + 0.06]} material={KANA_MATERIALS.wood}><boxGeometry args={[halfWidth * 1.6, 0.05, 0.05]} /></mesh>
    <mesh position={[halfWidth * 0.82, 1.02, halfDepth + 0.16]}>
      <cylinderGeometry args={[0.11, 0.11, 0.24, 8]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading />
    </mesh>
  </group>;
}

/** 八坂塔周圍的櫻花樹。 */
function KanaCherryTree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return <group position={[x, 0, z]} scale={scale}>
    <mesh position={[0, 0.7, 0]} material={KANA_MATERIALS.trunk} castShadow><cylinderGeometry args={[0.1, 0.16, 1.4, 5]} /></mesh>
    {[
      { position: [0, 1.6, 0] as [number, number, number], size: 0.62, light: false },
      { position: [0.38, 1.92, 0.1] as [number, number, number], size: 0.42, light: true },
      { position: [-0.32, 1.8, -0.22] as [number, number, number], size: 0.4, light: false },
      { position: [0.06, 2.2, -0.08] as [number, number, number], size: 0.34, light: true },
    ].map((blossom, index) => <mesh key={`blossom-${index}`} position={blossom.position} material={blossom.light ? KANA_MATERIALS.blossomLight : KANA_MATERIALS.blossom} castShadow={index === 0}>
      <icosahedronGeometry args={[blossom.size, 0]} />
    </mesh>)}
  </group>;
}

/** 石燈籠：步道與八坂塔前的點景，全部落在通行路線之外。 */
function KanaStoneLantern({ x, z, night }: { x: number; z: number; night: boolean }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.11, 0]} material={KANA_MATERIALS.stoneDark} receiveShadow><cylinderGeometry args={[0.17, 0.2, 0.22, 6]} /></mesh>
    <mesh position={[0, 0.42, 0]} material={KANA_MATERIALS.stone}><cylinderGeometry args={[0.08, 0.11, 0.4, 5] } /></mesh>
    <mesh position={[0, 0.68, 0]} material={KANA_MATERIALS.stoneLight}><boxGeometry args={[0.3, 0.18, 0.3]} /></mesh>
    <mesh position={[0, 0.69, 0]}><boxGeometry args={[0.19, 0.15, 0.19]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} flatShading /></mesh>
    <mesh position={[0, 0.84, 0]} material={KANA_MATERIALS.stoneDark}><coneGeometry args={[0.22, 0.14, 4]} /></mesh>
  </group>;
}

/** 京都島三大景點分區的完整場景（大世界與登島漫遊共用）。 */
function KanaIslandScenery({ night }: { night: boolean }) {
  return <group position={[0, ISLAND_SURFACE_Y, 0]}>
    <KanaStonePaths />
    <KanaToriiTunnel />
    <KanaShrineHall night={night} />
    {KANA_FOX_STATUES.map((fox, index) => <KanaFoxStatue key={`kana-fox-${index}`} x={fox.x} z={fox.z} yaw={fox.yaw} />)}
    <KanaYasakaPagoda night={night} />
    {KANA_MACHIYA.map((house, index) => <KanaMachiya key={`kana-machiya-${index}`} house={house} night={night} />)}
    {KANA_CHERRY_TREES.map((tree, index) => <KanaCherryTree key={`kana-cherry-${index}`} x={tree.x} z={tree.z} scale={tree.scale} />)}
    {KANA_STONE_LANTERNS.map((lantern, index) => <KanaStoneLantern key={`kana-lantern-${index}`} x={lantern.x} z={lantern.z} night={night} />)}
  </group>;
}

/** 京都島的打卡光圈：地面光環 + 浮空標記，比通用街區標記更貼近可步行的空地。 */
function KanaSpotMarker({ spot, visited, onVisit }: { spot: IslandSpot; visited: boolean; onVisit: () => void }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (marker.current) marker.current.position.y = 1.5 + Math.sin(clock.elapsedTime * 1.9 + spot.offset[0]) * 0.07; });
  const color = visited ? '#facc15' : '#38bdf8';
  return <group
    position={[spot.offset[0], ISLAND_SURFACE_Y, spot.offset[1]]}
    onClick={(event) => { event.stopPropagation(); onVisit(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 26]} />
      <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={marker}>
      <mesh><sphereGeometry args={[0.11, 12, 10]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.18, 0.024, 5, 16]} /><meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} /></mesh>
      <Html position={[0, 0.36, 0]} center distanceFactor={16} zIndexRange={[1, 10]} calculatePosition={clampLabelPosition} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}

function Roof({ position, width, color = '#263e59' }: { position: [number, number, number]; width: number; color?: string }) {
  return <mesh position={position} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[width * 0.78, 0.42, 4]} /><meshStandardMaterial color={color} roughness={0.78} flatShading /></mesh>;
}

function GlowingHalo({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.rotation.y = clock.elapsedTime * 0.12; ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.04; } });
  return <group ref={ref} position={position}><mesh rotation={[Math.PI / 2, 0.2, 0]}><torusGeometry args={[2.5, 0.055, 6, 56]} /><meshStandardMaterial color="#f6d66c" emissive="#e8b63d" emissiveIntensity={1.5} roughness={0.48} metalness={0.28} /></mesh></group>;
}

function GlowOrb({ position, color, size = 0.22 }: { position: [number, number, number]; color: string; size?: number }) {
  const orb = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!orb.current) return;
    const pulse = 0.85 + (Math.sin(clock.elapsedTime * 1.5) + 1) * 0.09;
    orb.current.scale.setScalar(pulse);
    (orb.current.material as THREE.MeshBasicMaterial).opacity = 0.5 + (pulse - 0.85) * 1.4;
  });
  return <mesh ref={orb} position={position}>
    <sphereGeometry args={[size, 10, 8]} />
    <meshBasicMaterial color={color} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>;
}

function FallingLeaves({ count = 6 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, new THREE.Color(i % 2 ? '#d65d34' : '#efaa48'));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [count]);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) {
      const t = (clock.elapsedTime * 0.11 + i * 0.17) % 1;
      dummy.position.set(Math.sin(t * 8 + i) * 2.4, 3.4 - t * 2.8, Math.cos(t * 5 + i) * 1.9);
      dummy.rotation.set(t * 5, t * 7, t * 4);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
    <icosahedronGeometry args={[0.075, 0]} />
    <meshStandardMaterial flatShading />
  </instancedMesh>;
}

function JaggedSnowCap() {
  const geometry = useMemo(() => {
    const shape = new THREE.ConeGeometry(1.16, 2.35, 12, 2);
    const positions = shape.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const radius = Math.hypot(x, z);
      if (radius > 0.8 && y < -0.45) {
        const angle = Math.atan2(z, x);
        positions.setY(i, y + (0.1 + 0.18 * Math.sin(angle * 5) + 0.08 * Math.cos(angle * 9)));
      }
    }
    positions.needsUpdate = true;
    shape.computeVertexNormals();
    return shape;
  }, []);
  return <mesh geometry={geometry} position={[0, 6.1, 0]} castShadow receiveShadow><meshStandardMaterial color="#fbfdff" roughness={0.94} flatShading /></mesh>;
}

/** 巨蛋內部旋轉的舞台雷射光束（透過半透明防護罩隱約可見） */
function DomeLightBeams({ radius }: { radius: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * 0.22; });
  return <group ref={group} position={[0, 0.7, 0]}>
    {Array.from({ length: 6 }, (_, index) => {
      const angle = (index / 6) * Math.PI * 2;
      const color = ['#ff7ad0', '#7f8cff', '#ffd35c', '#6ef2d0'][index % 4];
      return <group key={index} rotation={[0, angle, 0]}>
        <mesh position={[0, radius * 0.32, radius * 0.3]} rotation={[Math.PI * 0.3, 0, 0]}>
          <coneGeometry args={[radius * 0.05, radius * 0.62, 7, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>;
    })}
  </group>;
}

/**
 * 兼六園徽軫燈籠：兩腳石燈籠，因形似琴柱「徽軫」而得名。
 * 總高約 1.45（與角色身高 1.41 相當），笠寬僅 0.7，維持真實燈籠的纖細比例。
 */
function KotojiLantern({ position, rotation = 0, night }: { position: [number, number, number]; rotation?: number; night: boolean }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.24, 0.47, 0]} rotation={[0, 0, side * 0.16]}>
      <cylinderGeometry args={[0.05, 0.075, 0.94, 6]} />
      <meshStandardMaterial color={side > 0 ? '#9a958a' : '#8f8a7e'} roughness={0.96} flatShading />
    </mesh>)}
    <mesh position={[0, 1.04, 0]}><cylinderGeometry args={[0.2, 0.23, 0.3, 6]} /><meshStandardMaterial color="#a7a196" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.04, 0]}><cylinderGeometry args={[0.13, 0.15, 0.2, 6]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.3} /></mesh>
    <mesh position={[0, 1.26, 0]} rotation={[0, Math.PI / 6, 0]}><cylinderGeometry args={[0.35, 0.28, 0.13, 6]} /><meshStandardMaterial color="#8f8a7e" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.38, 0]}><sphereGeometry args={[0.075, 6, 5]} /><meshStandardMaterial color="#8f8a7e" roughness={0.95} /></mesh>
  </group>;
}

/** 兼六園唐崎松雪吊：翠綠松樹上以放射狀木柱與金色草繩架起圓錐防雪結構。 */
function YukitsuriPine({ position, night }: { position: [number, number, number]; night: boolean }) {
  const topY = 2.55;
  const ringY = 1.05;
  const ringR = 0.92;
  const ropes = useMemo(() => Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2;
    return { angle, x: ringR / 2, y: (topY + ringY) / 2, tilt: Math.atan2(-ringR, ringY - topY), length: Math.hypot(ringR, topY - ringY) };
  }), []);
  return <group position={position}>
    <mesh position={[0, 0.02, 0]}><dodecahedronGeometry args={[0.48, 0]} /><meshStandardMaterial color="#8f8a7e" roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.08, 0.14, 0.5, 5]} /><meshStandardMaterial color="#6b4a32" roughness={0.95} /></mesh>
    {[[0.62, 0.62, 0.62], [0.98, 0.46, 0.5], [1.3, 0.3, 0.4]].map(([y, r, h], index) => <mesh key={index} position={[0, y, 0]}>
      <coneGeometry args={[r, h, 6]} />
      <meshStandardMaterial color={index % 2 ? '#4f7d4e' : '#5f8f58'} flatShading />
    </mesh>)}
    <mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.035, 0.05, 2.4, 5]} /><meshStandardMaterial color="#8a6a45" roughness={0.95} /></mesh>
    <mesh position={[0, 2.92, 0]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.35} roughness={0.5} /></mesh>
    {ropes.map(({ angle, x, y, tilt, length }, index) => <group key={index} rotation={[0, angle, 0]}>
      <mesh position={[x, y, 0]} rotation={[0, 0, tilt]}>
        <cylinderGeometry args={[0.013, 0.013, length, 4]} />
        <meshStandardMaterial color="#c9a85c" emissive={night ? '#3a2c10' : '#000000'} emissiveIntensity={night ? 0.35 : 0} roughness={0.9} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.8, 0]}><coneGeometry args={[0.94, 2.05, 10, 1, true]} /><meshStandardMaterial color="#d9b45a" transparent opacity={0.16} side={THREE.DoubleSide} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.02, 4, 28]} /><meshStandardMaterial color="#c9a85c" roughness={0.9} /></mesh>
  </group>;
}

/** 水平護欄：等距立柱＋上下橫桿，座落於指定高度；夜間沿扶手亮起暖光。 */
function RailRun({ from, to, y, height = 0.52, night = false }: { from: [number, number]; to: [number, number]; y: number; height?: number; night?: boolean }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.max(2, Math.round(length / 0.55) + 1);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    {Array.from({ length: count }, (_, index) => <mesh key={index} position={[0, height / 2, -length / 2 + (length / (count - 1)) * index]}>
      <boxGeometry args={[0.05, height, 0.05]} />
      <meshStandardMaterial color="#f2f6f8" roughness={0.55} metalness={0.25} />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[0.07, 0.06, length]} /><meshStandardMaterial color="#fbfdfe" roughness={0.45} metalness={0.3} /></mesh>
    <mesh position={[0, height * 0.55, 0]}><boxGeometry args={[0.035, 0.035, length]} /><meshStandardMaterial color="#e2e8ec" roughness={0.6} /></mesh>
    {night && <mesh position={[0, height + 0.045, 0]}>
      <boxGeometry args={[0.085, 0.03, length]} />
      <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={1.7} toneMapped={false} />
    </mesh>}
  </group>;
}

/* ------------------------------------------------------------------ *
 * 東京・台場（推測與傳聞島）
 * 左半區御台場海濱公園：東京灣沙灘、木棧道觀景台與自由女神像；
 * 右半區彩虹大橋：白色雙主塔懸索橋，橋面可直接走上展望端；
 * 正後方保留富士電視台鋼骨與球體展望室。座標與 islandLayout 共用。
 * ------------------------------------------------------------------ */

function OdaibaSeasidePark({ night }: { night: boolean }) {
  const deck = ODAIBA_BOARDWALK;
  const bay = ODAIBA_BAY;
  const left = deck.x - deck.halfWidth;
  const right = deck.x + deck.halfWidth;
  const back = deck.z - deck.halfDepth;
  const front = deck.z + deck.halfDepth;
  const plankCount = 8;
  return <group>
    {/* 東京灣沙灘與海水：沙環外緣銜接島面草地 */}
    <mesh position={[bay.x, 0.563, bay.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[bay.sandRadius, 30]} />
      <meshStandardMaterial color="#eadfc2" roughness={0.98} flatShading />
    </mesh>
    <mesh position={[bay.x, 0.572, bay.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[bay.waterRadius, 30]} />
      <meshStandardMaterial color="#4fb2cf" roughness={0.12} metalness={0.32} transparent opacity={0.94} />
    </mesh>
    {[0.62, 0.82].map((ratio) => <mesh key={ratio} position={[bay.x, 0.576, bay.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[bay.waterRadius * ratio, bay.waterRadius * ratio + 0.05, 30]} />
      <meshStandardMaterial color="#e6f8ff" transparent opacity={0.45} roughness={0.2} />
    </mesh>)}
    {/* 木棧道觀景台 */}
    <group position={[deck.x, deck.y, deck.z]}>
      <mesh position={[0, -0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[deck.halfWidth * 2, 0.14, deck.halfDepth * 2]} />
        <meshStandardMaterial color="#b5854f" roughness={0.94} flatShading />
      </mesh>
      {Array.from({ length: plankCount }, (_, index) => <mesh key={`plank-${index}`} position={[0, 0.005, -deck.halfDepth + 0.26 + (index * (deck.halfDepth * 2 - 0.52)) / (plankCount - 1)]}>
        <boxGeometry args={[deck.halfWidth * 2 - 0.08, 0.03, 0.36]} />
        <meshStandardMaterial color={index % 2 ? '#d3a267' : '#c4955c'} roughness={0.9} flatShading />
      </mesh>)}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`post-${sx}-${sz}`} position={[sx * (deck.halfWidth - 0.28), -0.35, sz * (deck.halfDepth - 0.28)]}>
        <cylinderGeometry args={[0.07, 0.09, 0.46, 6]} />
        <meshStandardMaterial color="#7d5a3c" roughness={0.95} />
      </mesh>))}
      <RailRun from={[-deck.halfWidth, -deck.halfDepth]} to={[-deck.halfWidth, deck.halfDepth]} y={0} night={night} />
      <RailRun from={[-deck.halfWidth, -deck.halfDepth]} to={[deck.halfWidth, -deck.halfDepth]} y={0} night={night} />
      <RailRun from={[-deck.halfWidth, deck.halfDepth]} to={[-deck.stairHalfWidth, deck.halfDepth]} y={0} night={night} />
      <RailRun from={[deck.stairHalfWidth, deck.halfDepth]} to={[deck.halfWidth, deck.halfDepth]} y={0} night={night} />
      {/* 觀景長椅與海濱燈柱 */}
      {[[-1.55, -0.55], [0.6, -0.55]].map(([bx, bz]) => <group key={`bench-${bx}`} position={[bx, 0.2, bz]}>
        <mesh castShadow><boxGeometry args={[0.9, 0.07, 0.3]} /><meshStandardMaterial color="#a9764a" roughness={0.92} /></mesh>
        <mesh position={[0, 0.24, -0.12]} rotation={[-0.18, 0, 0]}><boxGeometry args={[0.9, 0.24, 0.05]} /><meshStandardMaterial color="#a9764a" roughness={0.92} /></mesh>
        {[-0.32, 0.32].map((bx2) => <mesh key={bx2} position={[bx2, -0.1, 0]}><boxGeometry args={[0.06, 0.2, 0.24]} /><meshStandardMaterial color="#7d5a3c" /></mesh>)}
      </group>)}
      {[[-deck.halfWidth + 0.35, -deck.halfDepth + 0.35], [deck.halfWidth - 0.4, -deck.halfDepth + 0.35]].map(([lx, lz]) => <group key={`lamp-${lx}`} position={[lx, 0, lz]}>
        <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.035, 0.045, 1.24, 6]} /><meshStandardMaterial color="#5f6a70" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#fff6dd" emissive={night ? NIGHT_AMBER : '#ffe2a1'} emissiveIntensity={night ? 2.2 : 0.55} toneMapped={false} /></mesh>
      </group>)}
    </group>
    {/* 入口斜坡 */}
    <mesh
      position={[(deck.x), (deck.y + ISLAND_SURFACE_Y) / 2 - 0.05, (deck.stairStartZ + deck.stairEndZ) / 2]}
      rotation={[Math.atan2(deck.y - ISLAND_SURFACE_Y, deck.stairStartZ - deck.stairEndZ), 0, 0]}
      castShadow
    >
      <boxGeometry args={[deck.stairHalfWidth * 2, 0.1, Math.hypot(deck.stairStartZ - deck.stairEndZ, deck.y - ISLAND_SURFACE_Y)]} />
      <meshStandardMaterial color="#c4955c" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[deck.x, 0.565, front + 1.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4.6, 2.6]} />
      <meshStandardMaterial color="#d8d2c4" roughness={0.98} />
    </mesh>
    {left < right && <mesh position={[(left + right) / 2, 0.566, front + 2.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4.7, 0.8]} />
      <meshStandardMaterial color="#cfc8b8" roughness={0.98} />
    </mesh>}
  </group>;
}

/** 御台場自由女神像：薄荷綠長袍、七道光芒皇冠、高舉金色火炬與左手書板。 */
function OdaibaLibertyStatue({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const bronze = '#9ecbb8';
  const bronzeLight = '#b7dbca';
  const bronzeDark = '#7fae9d';
  return <group position={position} rotation={[0, rotation, 0]} scale={1.06}>
    {/* 花崗岩基座 */}
    <mesh position={[0, 0.13, 0]} castShadow receiveShadow><boxGeometry args={[1.04, 0.26, 1.04]} /><meshStandardMaterial color="#b9b3a4" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.29, 0]}><boxGeometry args={[1.18, 0.1, 1.18]} /><meshStandardMaterial color="#cfc9ba" roughness={0.94} flatShading /></mesh>
    <mesh position={[0, 0.44, 0]}><boxGeometry args={[0.84, 0.22, 0.84]} /><meshStandardMaterial color="#a8a293" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.96, 0.08, 0.96]} /><meshStandardMaterial color="#c3bdae" roughness={0.94} flatShading /></mesh>
    {/* 長袍：由下擺收束至肩部，外加一層衣褶 */}
    <mesh position={[0, 1.44, 0]} castShadow><cylinderGeometry args={[0.26, 0.46, 1.72, 9]} /><meshStandardMaterial color={bronze} roughness={0.72} flatShading /></mesh>
    <mesh position={[0, 1.38, 0.03]} scale={[0.66, 1, 0.66]}><cylinderGeometry args={[0.27, 0.47, 1.6, 9]} /><meshStandardMaterial color={bronzeDark} roughness={0.78} flatShading /></mesh>
    <mesh position={[0, 0.68, 0]} rotation={[0, Math.PI / 9, 0]}><cylinderGeometry args={[0.46, 0.5, 0.16, 9]} /><meshStandardMaterial color={bronzeDark} roughness={0.8} flatShading /></mesh>
    {/* 肩、胸與垂墜衣褶 */}
    <mesh position={[0, 2.3, 0]}><sphereGeometry args={[0.26, 10, 8]} /><meshStandardMaterial color={bronzeLight} roughness={0.7} flatShading /></mesh>
    <mesh position={[0, 2.2, 0.2]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.3, 0.5, 0.06]} /><meshStandardMaterial color={bronzeLight} roughness={0.7} /></mesh>
    <mesh position={[-0.2, 1.6, 0.2]} rotation={[0, 0, 0.08]}><boxGeometry args={[0.12, 1.2, 0.05]} /><meshStandardMaterial color={bronzeDark} roughness={0.78} /></mesh>
    {/* 頸與頭 */}
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.09, 0.11, 0.12, 8]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} /></mesh>
    <mesh position={[0, 2.7, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} flatShading /></mesh>
    {/* 七道光芒皇冠 */}
    <mesh position={[0, 2.84, 0]}><cylinderGeometry args={[0.18, 0.19, 0.09, 10]} /><meshStandardMaterial color={bronzeDark} roughness={0.65} /></mesh>
    {Array.from({ length: 7 }, (_, index) => {
      const angle = (index / 7) * Math.PI * 2;
      return <mesh key={`ray-${index}`} position={[Math.cos(angle) * 0.18, 2.98, Math.sin(angle) * 0.18]} rotation={[0, -angle, 0]}>
        <coneGeometry args={[0.032, 0.24, 4]} />
        <meshStandardMaterial color={bronzeLight} roughness={0.6} flatShading />
      </mesh>;
    })}
    {/* 右手高舉火炬 */}
    <group position={[0.22, 2.36, 0.02]} rotation={[0, 0, -0.26]}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.075, 0.085, 0.42, 6]} /><meshStandardMaterial color={bronze} roughness={0.72} flatShading /></mesh>
      <mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.05, 0.06, 0.14, 6]} /><meshStandardMaterial color="#d8b25c" metalness={0.65} roughness={0.3} /></mesh>
      <mesh position={[0, 0.62, 0]}><icosahedronGeometry args={[0.11, 0]} /><meshStandardMaterial color="#ffd45e" emissive="#ffab21" emissiveIntensity={2.4} toneMapped={false} /></mesh>
      <mesh position={[0, 0.62, 0]} scale={3.2}><sphereGeometry args={[0.11, 10, 8]} /><meshBasicMaterial color="#ffd27a" transparent opacity={0.26} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </group>
    {/* 左手書板 */}
    <group position={[-0.26, 2.12, 0.1]} rotation={[0, 0, 0.14]}>
      <mesh position={[0, 0.02, 0]} rotation={[0, 0.18, 0]}><boxGeometry args={[0.28, 0.42, 0.07]} /><meshStandardMaterial color={bronzeLight} roughness={0.68} flatShading /></mesh>
      <mesh position={[0.14, 0.12, 0.02]} rotation={[0, 0.18, 0]}><boxGeometry args={[0.06, 0.16, 0.08]} /><meshStandardMaterial color={bronze} roughness={0.7} /></mesh>
    </group>
  </group>;
}

function OdaibaRainbowBridge({ night }: { night: boolean }) {
  const bridge = ODAIBA_BRIDGE;
  const deckLength = bridge.modelEndX - bridge.rampStartX;
  const deckMidX = (bridge.rampStartX + bridge.modelEndX) / 2;
  const rampAngle = Math.atan2(bridge.deckY - ISLAND_SURFACE_Y, bridge.rampEndX - bridge.rampStartX);
  const cables = useMemo(() => {
    const samples = 30;
    return [-1, 1].map((side) => new THREE.CatmullRomCurve3(Array.from({ length: samples + 1 }, (_, index) => {
      const x = bridge.rampStartX + (deckLength * index) / samples;
      return new THREE.Vector3(x, odaibaBridgeCableY(x), bridge.z + side * (bridge.halfWidth - 0.12));
    })));
  }, [bridge, deckLength]);
  const hangers = useMemo(() => {
    const xs: number[] = [];
    for (let x = bridge.rampEndX + 0.3; x < bridge.modelEndX - 0.15; x += 0.5) {
      if (bridge.towers.some((tower) => Math.abs(tower - x) < 0.32)) continue;
      xs.push(x);
    }
    return xs;
  }, [bridge]);
  const rainbow = ['#e2554f', '#f0a13e', '#f2d24e', '#6fbf74', '#5b9bd5', '#9b7bc4'];
  return <group>
    {/* 橋面、護欄與引道 */}
    <mesh position={[deckMidX, bridge.deckY - 0.08, bridge.z]} castShadow receiveShadow>
      <boxGeometry args={[deckLength, 0.16, bridge.halfWidth * 2]} />
      <meshStandardMaterial color="#dde3e6" roughness={0.72} metalness={0.15} flatShading />
    </mesh>
    {Array.from({ length: 16 }, (_, index) => <mesh key={`deck-panel-${index}`} position={[bridge.rampStartX + (deckLength * (index + 0.5)) / 16, bridge.deckY + 0.005, bridge.z]}>
      <boxGeometry args={[deckLength / 16 - 0.06, 0.02, bridge.halfWidth * 2 - 0.08]} />
      <meshStandardMaterial color={index % 2 ? '#e8edef' : '#d7dee1'} roughness={0.66} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`girder-${side}`} position={[deckMidX, bridge.deckY - 0.2, bridge.z + side * (bridge.halfWidth - 0.05)]}>
      <boxGeometry args={[deckLength, 0.26, 0.12]} />
      <meshStandardMaterial color="#c9d2d6" roughness={0.6} metalness={0.25} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`light-strip-${side}`} position={[deckMidX, bridge.deckY + 0.03, bridge.z + side * (bridge.halfWidth - 0.02)]}>
      <boxGeometry args={[deckLength, 0.035, 0.05]} />
      <meshStandardMaterial color={night ? '#fff3cf' : '#f6f7f5'} emissive={night ? '#ffd98a' : '#c8d4da'} emissiveIntensity={night ? 1.6 : 0.25} toneMapped={false} />
    </mesh>)}
    {rainbow.map((color, index) => {
      const segment = deckLength / rainbow.length;
      const x = bridge.rampStartX + segment * (index + 0.5);
      return [-1, 1].map((side) => <mesh key={`rainbow-${index}-${side}`} position={[x, bridge.deckY - 0.3, bridge.z + side * (bridge.halfWidth + 0.02)]}>
        <boxGeometry args={[segment * 0.86, 0.05, 0.05]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={night ? 1.5 : 0.4} toneMapped={false} />
      </mesh>);
    })}
    <RailRun from={[bridge.rampStartX, bridge.z - bridge.halfWidth]} to={[bridge.modelEndX, bridge.z - bridge.halfWidth]} y={bridge.deckY} night={night} />
    <RailRun from={[bridge.rampStartX, bridge.z + bridge.halfWidth]} to={[bridge.modelEndX, bridge.z + bridge.halfWidth]} y={bridge.deckY} night={night} />
    {/* 引道兩側的斜護欄 */}
    {[-1, 1].map((side) => {
      const rampLength = Math.hypot(bridge.rampEndX - bridge.rampStartX, bridge.deckY - ISLAND_SURFACE_Y);
      return <group key={`ramp-rail-${side}`} position={[(bridge.rampStartX + bridge.rampEndX) / 2, (bridge.deckY + ISLAND_SURFACE_Y) / 2, bridge.z + side * bridge.halfWidth]} rotation={[0, 0, rampAngle]}>
        <RailRun from={[-rampLength / 2, 0]} to={[rampLength / 2, 0]} y={0} night={night} />
      </group>;
    })}
    <mesh position={[(bridge.rampStartX + bridge.rampEndX) / 2, (bridge.deckY + ISLAND_SURFACE_Y) / 2 - 0.06, bridge.z]} rotation={[0, 0, rampAngle]} castShadow>
      <boxGeometry args={[Math.hypot(bridge.rampEndX - bridge.rampStartX, bridge.deckY - ISLAND_SURFACE_Y), 0.12, bridge.halfWidth * 2]} />
      <meshStandardMaterial color="#d5dcdf" roughness={0.72} flatShading />
    </mesh>
    {/* 兩座 H 型白色主塔 */}
    {bridge.towers.map((towerX) => <group key={towerX} position={[towerX, 0, bridge.z]}>
      {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[0, bridge.towerTopY / 2, side * (bridge.halfWidth - 0.16)]} castShadow>
        <boxGeometry args={[0.26, bridge.towerTopY, 0.26]} />
        <meshStandardMaterial color="#f4f5f1" roughness={0.5} metalness={0.12} />
      </mesh>)}
      {[bridge.deckY + 0.52, bridge.deckY + 1.32, bridge.towerTopY - 0.34].map((y) => <mesh key={`beam-${y}`} position={[0, y, 0]} castShadow>
        <boxGeometry args={[0.22, 0.16, bridge.halfWidth * 2 - 0.32]} />
        <meshStandardMaterial color="#e9ece7" roughness={0.55} />
      </mesh>)}
      <mesh position={[0, bridge.towerTopY, 0]}><boxGeometry args={[0.3, 0.16, bridge.halfWidth * 2]} /><meshStandardMaterial color="#f7f8f4" roughness={0.45} /></mesh>
      {[-1, 1].map((side) => <mesh key={`beacon-${side}`} position={[0, bridge.towerTopY + 0.13, side * (bridge.halfWidth - 0.16)]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#ff6a5a" emissive="#ff2d22" emissiveIntensity={night ? 2.4 : 0.8} toneMapped={false} />
      </mesh>)}
    </group>)}
    {/* 主纜與吊索 */}
    {cables.map((curve, index) => <mesh key={`cable-${index}`}>
      <tubeGeometry args={[curve, 64, 0.027, 5, false]} />
      <meshStandardMaterial color="#f6f6f1" roughness={0.42} metalness={0.28} />
    </mesh>)}
    {hangers.flatMap((x) => [-1, 1].map((side) => {
      const top = odaibaBridgeCableY(x);
      const height = Math.max(0.06, top - bridge.deckY);
      return <mesh key={`hanger-${x}-${side}`} position={[x, bridge.deckY + height / 2, bridge.z + side * (bridge.halfWidth - 0.12)]}>
        <cylinderGeometry args={[0.014, 0.014, height, 4]} />
        <meshStandardMaterial color="#eef2f4" roughness={0.5} />
      </mesh>;
    }))}
    {/* 島緣錨碇端與灣岸水面 */}
    <mesh position={[bridge.modelEndX - 0.34, 0.96, bridge.z]} castShadow receiveShadow>
      <boxGeometry args={[1.0, 0.86, bridge.halfWidth * 2 + 0.36]} />
      <meshStandardMaterial color="#e6e8e3" roughness={0.7} flatShading />
    </mesh>
    <mesh position={[bridge.modelEndX - 0.34, 1.44, bridge.z]} castShadow>
      <boxGeometry args={[1.06, 0.14, bridge.halfWidth * 2 + 0.42]} />
      <meshStandardMaterial color="#f2f4ef" roughness={0.62} flatShading />
    </mesh>
    <mesh position={[7.9, 0.566, -4.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[2.15, 26]} />
      <meshStandardMaterial color="#4fb2cf" roughness={0.12} metalness={0.3} transparent opacity={0.94} />
    </mesh>
    <mesh position={[7.9, 0.562, -4.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.55, 26]} />
      <meshStandardMaterial color="#eadfc2" roughness={0.98} flatShading />
    </mesh>
    {/* 中央廣場銜接橋面與富士電視台的步道 */}
    <mesh position={[1.25, 0.566, bridge.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.4, 1.5]} />
      <meshStandardMaterial color="#d8d2c4" roughness={0.98} />
    </mesh>
  </group>;
}

/** 富士電視台：銀灰鋼骨框架與懸掛其中的球體展望室（正後方地標）。 */
function FujiTvTower({ night, windowEmissive, windowIntensity }: { night: boolean; windowEmissive: string; windowIntensity: number }) {
  return <group position={[0, 0, -4.6]}>
    {[-1.25, 1.25].flatMap((x) => [-0.62, 0.62].map((z) => <mesh key={`frame-${x}-${z}`} position={[x, 2.28, z]}>
      <boxGeometry args={[0.13, 3.55, 0.13]} /><meshStandardMaterial color="#aeb9bf" metalness={0.62} roughness={0.34} />
    </mesh>))}
    {[0.68, 1.55, 2.42, 3.29].map((y) => <group key={y}>
      <mesh position={[0, y, -0.62]}><boxGeometry args={[2.7, 0.12, 0.12]} /><meshStandardMaterial color="#c0c8ca" metalness={0.58} roughness={0.36} /></mesh>
      <mesh position={[0, y, 0.62]}><boxGeometry args={[2.7, 0.12, 0.12]} /><meshStandardMaterial color="#c0c8ca" metalness={0.58} roughness={0.36} /></mesh>
      <mesh position={[-1.25, y, 0]}><boxGeometry args={[0.12, 0.12, 1.35]} /><meshStandardMaterial color="#aeb9bf" metalness={0.58} roughness={0.36} /></mesh>
      <mesh position={[1.25, y, 0]}><boxGeometry args={[0.12, 0.12, 1.35]} /><meshStandardMaterial color="#aeb9bf" metalness={0.58} roughness={0.36} /></mesh>
    </group>)}
    {[-1, 1].flatMap((side) => [0, 1, 2].map((level) => <mesh key={`brace-${side}-${level}`} position={[side * 0.62, 1.11 + level * 0.87, 0.69]} rotation={[0, 0, side * (level % 2 ? -0.68 : 0.68)]}>
      <boxGeometry args={[0.1, 1.02, 0.1]} /><meshStandardMaterial color="#96a5aa" metalness={0.62} roughness={0.34} />
    </mesh>))}
    <mesh position={[0, 4.2, 0]}><cylinderGeometry args={[0.76, 0.76, 0.18, 12]} /><meshStandardMaterial color="#9faeb4" metalness={0.65} roughness={0.32} /></mesh>
    <mesh position={[0, 4.82, 0]}><icosahedronGeometry args={[0.88, 2]} /><meshStandardMaterial color="#d8e0e1" metalness={0.82} roughness={0.2} emissive={night ? '#3f7f9c' : '#506474'} emissiveIntensity={night ? 0.7 : 0.16} /></mesh>
    {night && <><mesh position={[0, 3.3, 0.71]}><sphereGeometry args={[0.1, 6, 5]} /><meshStandardMaterial color="#ff5748" emissive="#ff2d22" emissiveIntensity={2.5} /></mesh><mesh position={[0, 2.42, 0.64]}><boxGeometry args={[2.4, 0.16, 0.02]} /><meshStandardMaterial color="#ffe9c4" emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh></>}
    <mesh position={[0, 4.82, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.035, 5, 32]} /><meshStandardMaterial color="#f8fbf8" metalness={0.8} roughness={0.22} emissive="#b7e7f4" emissiveIntensity={0.45} /></mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.1, 18]} /><meshStandardMaterial color="#d8d2c4" roughness={0.98} />
    </mesh>
  </group>;
}

/* ------------------------------------------------------------------ *
 * 福井・勝山恐龍王國（原因與理由島）
 * 銀色橢圓巨蛋、藍色玻璃入口長廊、立體暴龍與東尋坊柱狀節理岩場；三大地標拉開成三角形；座標與 islandLayout 的
 * FUKUI_MUSEUM／FUKUI_TREX_POSITION／FUKUI_TOJINBO_POSITION 共用。
 * ------------------------------------------------------------------ */

const TOJINBO_LOCAL_ROCKS = FUKUI_TOJINBO_ROCKS.map((rock) => ({
  x: rock.x - FUKUI_TOJINBO_POSITION[0],
  z: rock.z - FUKUI_TOJINBO_POSITION[1],
  radius: rock.radius,
}));

/** 低面數暴龍：綠色身體、長尾、大頭與小前肢，站在草地上面向入口。腳掌底面貼齊 y=0。 */
function Tyrannosaurus({ position, rotation = 0, scale = 1, night = false }: { position: [number, number, number]; rotation?: number; scale?: number; night?: boolean }) {
  const body = '#4f8f3f';
  const dark = '#356b2f';
  const belly = '#8dbb63';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1, 1].map((side) => <group key={`leg-${side}`} position={[side * 0.24, 0, 0.06]}>
      <mesh position={[0, 0.37, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 0.54, 5]} /><meshStandardMaterial color={dark} roughness={0.92} flatShading /></mesh>
      <mesh position={[0, 0.06, 0.1]} castShadow><boxGeometry args={[0.22, 0.12, 0.34]} /><meshStandardMaterial color={body} roughness={0.92} flatShading /></mesh>
    </group>)}
    <mesh position={[0, 0.82, -0.06]} scale={[0.42, 0.5, 0.62]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color={body} roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.72, 0.16]} scale={[0.3, 0.3, 0.4]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={belly} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 0.79, -0.9]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <coneGeometry args={[0.23, 1.15, 6]} />
      <meshStandardMaterial color={dark} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.16, 0.36]} rotation={[0.5, 0, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 0.56, 5]} />
      <meshStandardMaterial color={body} roughness={0.92} flatShading />
    </mesh>
    <group position={[0, 1.42, 0.62]}>
      <mesh castShadow><boxGeometry args={[0.34, 0.3, 0.52]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
      <mesh position={[0, -0.09, 0.3]} castShadow><boxGeometry args={[0.3, 0.16, 0.34]} /><meshStandardMaterial color={dark} roughness={0.92} flatShading /></mesh>
      {[-0.09, 0, 0.09].map((x) => <mesh key={`tooth-${x}`} position={[x, -0.15, 0.45]}>
        <coneGeometry args={[0.028, 0.09, 4]} />
        <meshStandardMaterial color="#f3ecd9" roughness={0.85} flatShading />
      </mesh>)}
      {[-0.16, 0.16].map((x) => <mesh key={`eye-${x}`} position={[x, 0.06, 0.18]}>
        <sphereGeometry args={[0.042, 6, 5]} />
        <meshStandardMaterial color="#f6d24a" emissive={night ? '#ffb020' : '#000000'} emissiveIntensity={night ? 1.6 : 0} roughness={0.5} />
      </mesh>)}
    </group>
    {[-1, 1].map((side) => <mesh key={`arm-${side}`} position={[side * 0.34, 0.96, 0.26]} rotation={[0.8, 0, side * 0.4]}>
      <cylinderGeometry args={[0.04, 0.055, 0.28, 4]} />
      <meshStandardMaterial color={dark} roughness={0.92} flatShading />
    </mesh>)}
    {[-0.28, -0.04, 0.2].map((z, index) => <mesh key={`spike-${z}`} position={[0, 1.28 - index * 0.04, z]} rotation={[-0.3, 0, 0]}>
      <coneGeometry args={[0.07, 0.2, 4]} />
      <meshStandardMaterial color={dark} roughness={0.9} flatShading />
    </mesh>)}
  </group>;
}

/** 東尋坊：日本海柱狀節理斷崖，以六角柱玄武岩與白色浪花組成。 */
function TojinboCliffs({ scale = 1, rotation = 0 }: { scale?: number; rotation?: number }) {
  const columns = useMemo(() => TOJINBO_LOCAL_ROCKS.flatMap((rock, index) => Array.from({ length: 3 }, (_, i) => {
    const angle = (i / 3) * Math.PI * 2 + index * 1.3;
    return {
      x: rock.x + Math.cos(angle) * rock.radius * 0.42,
      z: rock.z + Math.sin(angle) * rock.radius * 0.42,
      height: 0.55 + ((index + i) % 3) * 0.18,
      radius: 0.14 + (i % 2) * 0.035,
      rotation: angle,
    };
  })), []);
  return <group scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.65, 14]} />
      <meshStandardMaterial color="#1d4f66" roughness={0.2} metalness={0.28} />
    </mesh>
    {columns.map((column, index) => <mesh key={`basalt-${index}`} position={[column.x, column.height / 2, column.z]} rotation={[0, column.rotation, 0]} castShadow>
      <cylinderGeometry args={[column.radius, column.radius * 1.08, column.height, 6]} />
      <meshStandardMaterial color={index % 3 === 0 ? '#6d7274' : index % 3 === 1 ? '#7c8182' : '#5d6366'} roughness={0.98} flatShading />
    </mesh>)}
    {Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * Math.PI * 2;
      return <mesh key={`foam-${index}`} position={[Math.cos(angle) * 1.45, 0.04, Math.sin(angle) * 1.45]}>
        <icosahedronGeometry args={[0.075 + (index % 3) * 0.02, 0]} />
        <meshStandardMaterial color="#e9f8fc" transparent opacity={0.72} roughness={1} depthWrite={false} />
      </mesh>;
    })}
  </group>;
}

/** 「DINOSAUR MUSEUM」招牌貼圖：以 CanvasTexture 快取，整頁只建立一次。 */
let museumSignTexture: THREE.CanvasTexture | null = null;
function getMuseumSignTexture(): THREE.CanvasTexture | null {
  if (museumSignTexture) return museumSignTexture;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 132;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#0f2c44';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#8fd3f0';
  context.lineWidth = 5;
  context.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  context.fillStyle = '#f2fbff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold 48px "Helvetica Neue", Arial, sans-serif';
  context.fillText('DINOSAUR MUSEUM', canvas.width / 2, 62);
  context.fillStyle = '#8fd3f0';
  context.fillRect(canvas.width / 2 - 110, 100, 220, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  museumSignTexture = texture;
  return texture;
}

/** 銀色巨蛋：飽滿高大的半橢球穹頂、金屬環肋、頂部採光冠與藍色玻璃正門。 */
function DinosaurMuseumDome({ night }: { night: boolean }) {
  const { domeRadius: radius, domeHeight: height, domeDepthRatio: depth, drumHeight } = FUKUI_MUSEUM;
  const shellScale: [number, number, number] = [1, height / radius, depth];
  const rings = [0.3, 0.64].map((t) => ({
    y: drumHeight + height * t,
    radius: radius * Math.sqrt(1 - t * t) * 0.995,
  }));
  return <group>
    {/* 貼合金屬裙板：穹頂與平台之間的收邊 */}
    <mesh position={[0, drumHeight / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[radius * 1.045, radius * 1.075, drumHeight, 32]} />
      <meshStandardMaterial color="#9aa7ad" metalness={0.55} roughness={0.34} flatShading />
    </mesh>
    {/* 銀色半橢球穹頂本體 */}
    <mesh position={[0, drumHeight, 0]} scale={shellScale} castShadow receiveShadow>
      <sphereGeometry args={[radius, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#c7d2d8" metalness={0.58} roughness={0.26} flatShading emissive={night ? '#3f7f9c' : '#000000'} emissiveIntensity={night ? 0.45 : 0} />
    </mesh>
    {/* 板片接縫：夜間透出淡藍色網格 */}
    <mesh position={[0, drumHeight, 0]} scale={shellScale}>
      <sphereGeometry args={[radius * 1.002, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial color="#eaf7ff" wireframe transparent opacity={night ? 0.24 : 0.14} toneMapped={false} />
    </mesh>
    {/* 環繞穹頂的金屬環肋 */}
    {rings.map((ring) => <mesh key={ring.y} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, depth, 1]}>
      <torusGeometry args={[ring.radius, 0.045, 6, 40]} />
      <meshStandardMaterial color="#d7e1e5" metalness={0.62} roughness={0.28} />
    </mesh>)}
    {/* 頂部採光冠與夜間航空障礙燈 */}
    <mesh position={[0, drumHeight + height - 0.04, 0]}>
      <cylinderGeometry args={[0.2, 0.27, 0.14, 16]} />
      <meshStandardMaterial color="#e4edf0" metalness={0.6} roughness={0.3} flatShading />
    </mesh>
    <mesh position={[0, drumHeight + height + 0.08, 0]}>
      <sphereGeometry args={[0.12, 12, 9]} />
      <meshStandardMaterial color="#eef8ff" metalness={0.4} roughness={0.25} emissive={night ? '#6fd0f2' : '#000000'} emissiveIntensity={night ? 1.4 : 0} />
    </mesh>
    {/* 正門：藍色玻璃門與銀色門框 */}
    <group position={[0, 0, radius * depth * 0.985]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.62, 1, 0.12]} />
        <meshStandardMaterial color="#a9b6bd" metalness={0.55} roughness={0.34} flatShading />
      </mesh>
      <mesh position={[0, 0.48, 0.07]}>
        <boxGeometry args={[1.28, 0.8, 0.06]} />
        <meshStandardMaterial color="#2f6f9c" emissive={night ? '#5fb8d8' : '#123a52'} emissiveIntensity={night ? 0.95 : 0.25} metalness={0.2} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.48, 0.11]}>
        <boxGeometry args={[0.05, 0.8, 0.02]} />
        <meshStandardMaterial color="#dbe4e7" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  </group>;
}

/** 入口藍色玻璃採光長廊：與斜坡同坡度銜接巨蛋正門，並在廊道口立「DINOSAUR MUSEUM」招牌門面。 */
function MuseumEntranceCorridor({ night }: { night: boolean }) {
  const { x, z, platformY, stairHalfWidth, stairStartZ, stairEndZ, corridorHeight, signPostHeight, signBoardY } = FUKUI_MUSEUM;
  const { domeRadius, domeDepthRatio } = FUKUI_MUSEUM;
  const run = stairStartZ - stairEndZ;
  const rise = platformY - ISLAND_SURFACE_Y;
  const slope = Math.atan2(rise, run);
  const length = Math.hypot(run, rise);
  const domeFrontZ = z + domeRadius * domeDepthRatio * 0.985;
  const porchNear = domeFrontZ - 0.2;
  const porchFar = stairEndZ + 0.18;
  const signTexture = useMemo(() => getMuseumSignTexture(), []);
  const glassProps = {
    color: '#3f93c9',
    transparent: true,
    metalness: 0.2,
    roughness: 0.12,
    emissive: night ? '#3d9fd6' : '#0f3450',
    side: THREE.DoubleSide,
    depthWrite: false,
  } as const;
  return <group position={[x, 0, 0]}>
    {/* 斜坡上的玻璃廊道：金屬縱樑、橫肋、扶手與藍色玻璃採光頂 */}
    <group position={[0, ISLAND_SURFACE_Y + rise / 2, (stairStartZ + stairEndZ) / 2]} rotation={[slope, 0, 0]}>
      <mesh position={[0, corridorHeight, 0]}>
        <boxGeometry args={[stairHalfWidth * 2 + 0.14, 0.05, length]} />
        <meshStandardMaterial {...glassProps} opacity={0.55} emissiveIntensity={night ? 0.9 : 0.24} />
      </mesh>
      {[-1, 1].map((side) => <group key={`side-${side}`}>
        <mesh position={[side * stairHalfWidth, corridorHeight, 0]}>
          <boxGeometry args={[0.09, 0.1, length]} />
          <meshStandardMaterial color="#d7e1e5" metalness={0.6} roughness={0.28} flatShading />
        </mesh>
        <mesh position={[side * stairHalfWidth, 0.92, 0]}>
          <boxGeometry args={[0.05, 0.05, length]} />
          <meshStandardMaterial color="#cfd9dd" metalness={0.6} roughness={0.3} flatShading />
        </mesh>
      </group>)}
      {Array.from({ length: 5 }, (_, index) => <mesh key={`rib-${index}`} position={[0, corridorHeight, -length / 2 + (length / 4) * index]}>
        <boxGeometry args={[stairHalfWidth * 2 + 0.2, 0.09, 0.06]} />
        <meshStandardMaterial color="#c2ced3" metalness={0.55} roughness={0.32} flatShading />
      </mesh>)}
    </group>
    {/* 垂直鋼柱：柱腳沿斜坡落地，柱頂撐起玻璃頂 */}
    {[0, 0.25, 0.5, 0.75, 1].map((t) => {
      const z = stairStartZ + (stairEndZ - stairStartZ) * t;
      const base = ISLAND_SURFACE_Y + rise * t;
      return [-1, 1].map((side) => <mesh key={`post-${t}-${side}`} position={[side * stairHalfWidth, base + corridorHeight / 2, z]} castShadow>
        <boxGeometry args={[0.08, corridorHeight, 0.08]} />
        <meshStandardMaterial color="#cfd9dd" metalness={0.55} roughness={0.3} flatShading />
      </mesh>);
    })}
    {/* 巨蛋正門前的門廊採光罩：與斜坡玻璃頂銜接，後緣收進穹頂 */}
    <mesh position={[0, platformY + corridorHeight, (porchNear + porchFar) / 2]}>
      <boxGeometry args={[stairHalfWidth * 2 + 0.14, 0.05, porchFar - porchNear]} />
      <meshStandardMaterial {...glassProps} opacity={0.55} emissiveIntensity={night ? 0.9 : 0.24} />
    </mesh>
    {/* 「DINOSAUR MUSEUM」招牌門面 */}
    <group position={[0, 0, stairStartZ + 0.22]}>
      {[-1, 1].map((side) => <mesh key={`sign-post-${side}`} position={[side * (stairHalfWidth + 0.3), signPostHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.12, signPostHeight, 0.12]} />
        <meshStandardMaterial color="#b9c4c9" metalness={0.6} roughness={0.3} flatShading />
      </mesh>)}
      <mesh position={[0, signBoardY, 0]} castShadow>
        <boxGeometry args={[(stairHalfWidth + 0.42) * 2, 0.7, 0.1]} />
        <meshStandardMaterial color="#123a56" metalness={0.35} roughness={0.42} />
      </mesh>
      {signTexture && <mesh position={[0, signBoardY, 0.056]}>
        <planeGeometry args={[3, 0.62]} />
        <meshStandardMaterial map={signTexture} emissiveMap={signTexture} emissive={night ? '#ffffff' : '#000000'} emissiveIntensity={night ? 0.5 : 0} roughness={0.5} metalness={0.08} toneMapped={false} />
      </mesh>}
    </group>
  </group>;
}

/** 化石挖掘坑：砂地、白色骨骼與解說牌。 */
function FossilDig({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.95, 10]} />
      <meshStandardMaterial color="#cbbd9a" roughness={1} flatShading />
    </mesh>
    {[[-0.3, 0.1, 0.55], [0.26, -0.2, 0.4], [0.05, 0.35, 0.62]].map(([x, z, rot], index) => <mesh key={`bone-${index}`} position={[x, 0.06, z]} rotation={[0, rot, Math.PI / 2]}>
      <cylinderGeometry args={[0.045, 0.055, 0.34, 5]} />
      <meshStandardMaterial color="#efe9d8" roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0.7, 0.3, 0.4]}><boxGeometry args={[0.42, 0.5, 0.06]} /><meshStandardMaterial color="#f0e8d6" roughness={0.94} flatShading /></mesh>
    <mesh position={[0.7, 0.34, 0.435]}><boxGeometry args={[0.32, 0.16, 0.02]} /><meshStandardMaterial color="#7a5a3e" roughness={0.9} /></mesh>
  </group>;
}

/** 大本山永平寺：杉木環抱的木造伽藍與石階。 */
function EiheijiTemple({ scale = 1, night = false }: { scale?: number; night?: boolean }) {
  return <group scale={scale}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.15, 10]} />
      <meshStandardMaterial color="#c8c2b4" roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.32, -0.05]} castShadow>
      <boxGeometry args={[1.2, 0.62, 0.9]} />
      <meshStandardMaterial color="#7a5a3f" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 0.69, -0.05]} rotation={[0, Math.PI / 4, 0]} scale={[1.25, 1, 1]}>
      <coneGeometry args={[0.72, 0.32, 4]} />
      <meshStandardMaterial color="#2f3a3a" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.35, 0.42]}><boxGeometry args={[0.42, 0.44, 0.04]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#3d2f24'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} /></mesh>
    {[-1, 1].map((side) => <mesh key={`step-${side}`} position={[side * 0.3, 0.07, 0.65]}>
      <boxGeometry args={[0.5, 0.1, 0.3]} />
      <meshStandardMaterial color="#b3ac9b" roughness={0.98} flatShading />
    </mesh>)}
    {[-0.9, 0.9].map((x) => <group key={`cedar-${x}`} position={[x, 0, -0.2]}>
      <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.045, 0.065, 1.24, 5]} /><meshStandardMaterial color="#5b4033" roughness={0.96} /></mesh>
      <mesh position={[0, 1.28, 0]}><coneGeometry args={[0.38, 0.95, 6]} /><meshStandardMaterial color="#3f6b4a" roughness={0.95} flatShading /></mesh>
      <mesh position={[0, 1.65, 0]}><coneGeometry args={[0.26, 0.65, 6]} /><meshStandardMaterial color="#4d7d55" roughness={0.95} flatShading /></mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`lantern-${side}`} position={[side * 1.15, 0.18, 0.55]}>
      <boxGeometry args={[0.18, 0.36, 0.18]} />
      <meshStandardMaterial color="#a7a196" roughness={0.96} flatShading emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? 0.4 : 0} />
    </mesh>)}
  </group>;
}

/* ------------------------------------------------------------------ *
 * 大分・別府地獄溫泉島：湯布院金鱗湖、別府海地獄與九重夢大吊橋。
 * 三大景點的位置、水面高度與碰撞箱全部取自 islandLayout 的 BEPPU_* 常數，
 * 因此場景幾何、行走高度與打卡點永遠同源。
 * ------------------------------------------------------------------ */

const BEPPU_MATERIALS = {
  stone: new THREE.MeshStandardMaterial({ color: '#5d6466', roughness: 0.95, flatShading: true }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#414749', roughness: 0.97, flatShading: true }),
  stoneLight: new THREE.MeshStandardMaterial({ color: '#767e80', roughness: 0.93, flatShading: true }),
  rockBrown: new THREE.MeshStandardMaterial({ color: '#4a3b2e', roughness: 1, flatShading: true }),
  rockCharcoal: new THREE.MeshStandardMaterial({ color: '#35322f', roughness: 1, flatShading: true }),
  rockGrey: new THREE.MeshStandardMaterial({ color: '#565b58', roughness: 1, flatShading: true }),
  sand: new THREE.MeshStandardMaterial({ color: '#a89f88', roughness: 1, flatShading: true }),
  bamboo: new THREE.MeshStandardMaterial({ color: '#9aab52', roughness: 0.78, flatShading: true }),
  bambooDark: new THREE.MeshStandardMaterial({ color: '#7c8c3f', roughness: 0.8, flatShading: true }),
  rope: new THREE.MeshStandardMaterial({ color: '#cbb78e', roughness: 0.95, flatShading: true }),
  egg: new THREE.MeshStandardMaterial({ color: '#fbf7ec', roughness: 0.72, flatShading: true }),
  steel: new THREE.MeshStandardMaterial({ color: '#e2e9ee', metalness: 0.55, roughness: 0.3, flatShading: true }),
  steelDark: new THREE.MeshStandardMaterial({ color: '#b7c2c9', metalness: 0.5, roughness: 0.38, flatShading: true }),
  cable: new THREE.MeshStandardMaterial({ color: '#e8eef2', metalness: 0.5, roughness: 0.32 }),
  hill: new THREE.MeshStandardMaterial({ color: '#5f8a4f', roughness: 1, flatShading: true }),
  pine: new THREE.MeshStandardMaterial({ color: '#39694a', roughness: 0.95, flatShading: true }),
  pineLight: new THREE.MeshStandardMaterial({ color: '#4d7f55', roughness: 0.95, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#5d4533', roughness: 0.96, flatShading: true }),
  maple: [
    new THREE.MeshStandardMaterial({ color: '#d8402c', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#e8682a', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#efa231', roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#c22f28', roughness: 0.9, flatShading: true }),
  ],
} as const;

/** 低面數楓樹：紅、橙、黃三色樹冠層層堆疊。 */
function BeppuMaple({ position, scale = 1, tone = 0 }: { position: [number, number, number]; scale?: number; tone?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.3, 0]} material={BEPPU_MATERIALS.trunk}><cylinderGeometry args={[0.07, 0.11, 0.6, 5]} /></mesh>
    <mesh position={[0, 0.84, 0]} material={BEPPU_MATERIALS.maple[tone % 4]}><icosahedronGeometry args={[0.5, 0]} /></mesh>
    <mesh position={[0.27, 1.08, 0.08]} material={BEPPU_MATERIALS.maple[(tone + 1) % 4]}><dodecahedronGeometry args={[0.33, 0]} /></mesh>
    <mesh position={[-0.24, 1.02, -0.12]} material={BEPPU_MATERIALS.maple[(tone + 2) % 4]}><dodecahedronGeometry args={[0.29, 0]} /></mesh>
  </group>;
}

/** 低面數松樹：三層深綠錐體，與楓樹交錯點綴吊橋兩端。 */
function BeppuPine({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.34, 0]} material={BEPPU_MATERIALS.trunk}><cylinderGeometry args={[0.07, 0.1, 0.68, 5]} /></mesh>
    <mesh position={[0, 0.86, 0]} material={BEPPU_MATERIALS.pine}><coneGeometry args={[0.42, 0.72, 6]} /></mesh>
    <mesh position={[0, 1.16, 0]} material={BEPPU_MATERIALS.pineLight}><coneGeometry args={[0.31, 0.58, 6]} /></mesh>
    <mesh position={[0, 1.4, 0]} material={BEPPU_MATERIALS.pine}><coneGeometry args={[0.2, 0.42, 6]} /></mesh>
  </group>;
}

/** 水面波紋圈：由石鳥居柱腳與泉池水面持續向外擴散。 */
function WaterRipple({ position, radius = 0.45, phase = 0, color = '#dcfbff', speed = 0.28 }: { position: [number, number, number]; radius?: number; phase?: number; color?: string; speed?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = (clock.elapsedTime * speed + phase) % 1;
    mesh.current.scale.setScalar(0.55 + t * 1.7);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - t);
  });
  return <mesh ref={mesh} position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[radius * 0.84, radius, 26]} />
    <meshBasicMaterial color={color} transparent opacity={0.4} depthWrite={false} toneMapped={false} />
  </mesh>;
}

type MistPuff = { x: number; y: number; z: number; scale: number; phase: number };

/** 金鱗湖晨霧的雲團分佈（以湖心為原點）。 */
const KINRIN_MIST_PUFFS: MistPuff[] = [
  { x: -1.25, y: 0.74, z: -0.85, scale: 0.95, phase: 0.2 },
  { x: 0.85, y: 0.82, z: 0.45, scale: 0.82, phase: 1.1 },
  { x: -0.2, y: 0.9, z: 0.95, scale: 0.74, phase: 2.0 },
  { x: 1.35, y: 0.78, z: -0.6, scale: 0.88, phase: 2.7 },
  { x: -1.5, y: 0.86, z: 0.55, scale: 0.7, phase: 3.4 },
  { x: 0.4, y: 0.94, z: -1.2, scale: 0.78, phase: 4.1 },
  { x: 1.05, y: 0.8, z: 1.1, scale: 0.66, phase: 4.8 },
];

/** 晨霧：數團半透明白霧貼著湖面緩緩飄移。 */
function DriftingMist({ puffs, opacity = 0.15 }: { puffs: MistPuff[]; opacity?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      mesh.position.set(
        puff.x + Math.sin(t * 0.15 + puff.phase) * 0.55,
        puff.y + Math.sin(t * 0.24 + puff.phase * 1.7) * 0.07,
        puff.z + Math.cos(t * 0.12 + puff.phase * 1.3) * 0.45,
      );
      const breathe = puff.scale * (0.9 + Math.sin(t * 0.3 + puff.phase * 2.1) * 0.12);
      mesh.scale.set(breathe * 1.7, breathe * 0.42, breathe * 1.7);
    });
  });
  return <group>
    {puffs.map((puff, index) => <mesh key={`mist-${index}`} ref={(mesh) => { refs.current[index] = mesh; }} position={[puff.x, puff.y, puff.z]}>
      <sphereGeometry args={[0.5, 10, 7]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.18} transparent opacity={opacity} roughness={1} depthWrite={false} />
    </mesh>)}
  </group>;
}

/** 溫泉白煙：泉池上方持續升起、膨脹並淡出的飽滿白色蒸氣雲團。 */
function JigokuSteam({ radius = 2, count = 12, height = 2.7, speed = 0.16 }: { radius?: number; count?: number; height?: number; speed?: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const puffs = useMemo(() => Array.from({ length: count }, (_, index) => ({
    angle: index * 2.39996,
    distance: radius * (0.18 + ((index * 7) % 11) / 24),
    phase: (index * 0.37) % 1,
    scale: 0.34 + (index % 4) * 0.1,
    drift: 0.8 + (index % 3) * 0.25,
  })), [count, radius]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const mesh = refs.current[index];
      if (!mesh) return;
      const life = (puff.phase + t * speed) % 1;
      mesh.position.set(
        Math.cos(puff.angle + life * puff.drift) * puff.distance,
        0.12 + life * height,
        Math.sin(puff.angle + life * puff.drift) * puff.distance,
      );
      mesh.scale.setScalar(puff.scale * (0.6 + life * 1.7));
      (mesh.material as THREE.MeshStandardMaterial).opacity = 0.4 * Math.sin(Math.PI * Math.min(1, life * 1.12));
    });
  });
  return <group>
    {puffs.map((_, index) => <mesh key={`steam-${index}`} ref={(mesh) => { refs.current[index] = mesh; }}>
      <sphereGeometry args={[0.5, 10, 7]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.28} transparent opacity={0.32} roughness={1} depthWrite={false} />
    </mesh>)}
  </group>;
}

/** 金鱗湖湖面：以十二段半徑起伏的樣條曲線構成不規則圓弧形湖岸。 */
const KINRIN_LAKE_GEOMETRY = (() => {
  const { radius } = BEPPU_KINRIN_LAKE;
  const make = (scale: number) => {
    const wobble = [1, 0.93, 1.06, 0.88, 1.0, 1.07, 0.9, 1.02, 0.94, 1.08, 0.91, 1.03];
    const points = wobble.map((factor, index) => {
      const angle = (index / wobble.length) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(angle) * factor * radius * scale, Math.sin(angle) * factor * radius * scale);
    });
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    return new THREE.ShapeGeometry(shape);
  };
  return { shore: make(1.16), shallow: make(1.05), water: make(1), deep: make(0.7) };
})();

/** 海地獄泉池水面：以十四段半徑起伏的樣條構成不規則天然泉池。 */
const UMI_JIGOKU_GEOMETRY = (() => {
  const { radius } = BEPPU_POOL;
  const make = (scale: number) => {
    const wobble = [1, 0.95, 1.04, 0.93, 1.0, 1.06, 0.94, 1.02, 0.92, 1.05, 0.96, 1.01, 0.98, 1.03];
    const points = wobble.map((factor, index) => {
      const angle = (index / wobble.length) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(angle) * factor * radius * scale, Math.sin(angle) * factor * radius * scale);
    });
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    shape.splineThru([...points.slice(1), points[0]]);
    return new THREE.ShapeGeometry(shape);
  };
  return { foam: make(1.04), base: make(1), mid: make(0.86), inner: make(0.56), milk: make(0.94) };
})();

/** 湖中石鳥居：深灰色花崗岩、柱腳浸在水中並泛起漣漪。 */
function KinrinStoneTorii({ position, scale = 1, rotation = 0 }: { position: [number, number, number]; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    {[-0.92, 0.92].map((x) => <group key={`pillar-${x}`} position={[x, 0, 0]}>
      <mesh position={[0, -0.08, 0]} material={BEPPU_MATERIALS.stoneDark}><cylinderGeometry args={[0.22, 0.26, 0.26, 6]} /></mesh>
      <mesh position={[0, 0.66, 0]} castShadow material={BEPPU_MATERIALS.stone}><cylinderGeometry args={[0.11, 0.15, 1.52, 6]} /></mesh>
      <WaterRipple position={[0, 0.05, 0]} radius={0.4} phase={x > 0 ? 0.15 : 0.6} speed={0.22} />
    </group>)}
    <mesh position={[0, 1.12, 0]} material={BEPPU_MATERIALS.stoneLight}><boxGeometry args={[1.94, 0.13, 0.22]} /></mesh>
    <mesh position={[0, 1.66, 0]} rotation={[0, 0, 0.03]} material={BEPPU_MATERIALS.stone}><boxGeometry args={[2.5, 0.17, 0.34]} /></mesh>
    <mesh position={[0, 1.54, 0]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[2.16, 0.08, 0.28]} /></mesh>
    <mesh position={[0, 1.33, 0.05]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[0.24, 0.3, 0.08]} /></mesh>
  </group>;
}

/** 湯布院・金鱗湖：寬闊的藍綠湖泊、湖中石鳥居、環湖楓林與晨霧。 */
function KinrinLake({ night = false }: { night?: boolean }) {
  return <group position={[BEPPU_KINRIN_LAKE.x, ISLAND_SURFACE_Y, BEPPU_KINRIN_LAKE.z]}>
    {/* 湖岸淺灘 */}
    <mesh geometry={KINRIN_LAKE_GEOMETRY.shore} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow material={BEPPU_MATERIALS.sand} />
    {/* 清澈藍綠湖水：外淺內深三層堆疊出透亮水色 */}
    <mesh geometry={KINRIN_LAKE_GEOMETRY.shallow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
      <meshStandardMaterial color="#79cfc0" emissive={night ? '#124c52' : '#0f3f42'} emissiveIntensity={night ? 0.5 : 0.18} roughness={0.14} metalness={0.25} />
    </mesh>
    <mesh geometry={KINRIN_LAKE_GEOMETRY.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <meshStandardMaterial color="#3f9e98" emissive={night ? '#155a63' : '#123f46'} emissiveIntensity={night ? 0.55 : 0.22} roughness={0.12} metalness={0.3} />
    </mesh>
    <mesh geometry={KINRIN_LAKE_GEOMETRY.deep} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
      <meshStandardMaterial color="#2f8a8c" emissive={night ? '#0e4650' : '#0d3238'} emissiveIntensity={night ? 0.5 : 0.18} roughness={0.1} metalness={0.32} transparent opacity={0.5} depthWrite={false} />
    </mesh>
    {/* 湖面波紋 */}
    <WaterRipple position={[0.65, 0.05, 0.2]} radius={0.7} phase={0.1} speed={0.16} />
    <WaterRipple position={[-0.9, 0.05, -0.45]} radius={0.55} phase={0.55} speed={0.13} />
    <WaterRipple position={[0.2, 0.05, -1.1]} radius={0.5} phase={0.8} speed={0.18} />
    {/* 湖中偏岸的深灰色石造鳥居 */}
    <KinrinStoneTorii
      position={[BEPPU_KINRIN_TORII.x - BEPPU_KINRIN_LAKE.x, 0, BEPPU_KINRIN_TORII.z - BEPPU_KINRIN_LAKE.z]}
      scale={BEPPU_KINRIN_TORII.scale}
      rotation={0.12}
    />
    {/* 岸邊岩石 */}
    {Array.from({ length: 14 }, (_, index) => {
      const angle = index * 2.39996;
      const distance = BEPPU_KINRIN_LAKE.radius * (1.02 + (index % 3) * 0.05);
      return <mesh
        key={`lake-rock-${index}`}
        position={[Math.cos(angle) * distance, 0.05, Math.sin(angle) * distance]}
        rotation={[index, index * 0.7, 0]}
        scale={[0.22 + (index % 3) * 0.06, 0.16 + (index % 2) * 0.05, 0.2 + (index % 4) * 0.04]}
        material={index % 3 === 0 ? BEPPU_MATERIALS.rockGrey : BEPPU_MATERIALS.stoneLight}
      >
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>;
    })}
    {/* 湖畔蘆葦 */}
    {Array.from({ length: 10 }, (_, index) => {
      const angle = index * 0.63 + 0.4;
      const distance = BEPPU_KINRIN_LAKE.radius * 1.08;
      const height = 0.34 + (index % 3) * 0.09;
      return <group key={`reed-${index}`} position={[Math.cos(angle) * distance, 0.02, Math.sin(angle) * distance]}>
        <mesh position={[0, height / 2, 0]} rotation={[0, 0, Math.sin(index) * 0.12]} material={BEPPU_MATERIALS.bambooDark}>
          <cylinderGeometry args={[0.012, 0.016, height, 4]} />
        </mesh>
        <mesh position={[0, height, 0]} material={BEPPU_MATERIALS.bamboo}><cylinderGeometry args={[0.02, 0.02, 0.1, 5]} /></mesh>
      </group>;
    })}
    {/* 晨霧 */}
    <DriftingMist puffs={KINRIN_MIST_PUFFS} />
  </group>;
}

/** 別府・海地獄：乳白蒂芬妮藍泉池、火山巨石池緣、竹竿溫泉蛋與濃密白煙。 */
function UmiJigokuPool({ night = false }: { night?: boolean }) {
  const radius = BEPPU_POOL.radius;
  const boulders = useMemo(() => Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2 + (index % 3) * 0.06;
    const distance = radius + 0.02 + ((index * 7) % 5) * 0.1;
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      size: 0.22 + ((index * 3) % 6) * 0.055,
      y: 0.1 + (index % 3) * 0.045,
      rotation: index * 1.17,
    };
  }), [radius]);
  // 竹竿架在池畔巨石上，竿身朝泉池中心斜伸，籃子剛好懸在泉池水面上方。
  const centerLength = Math.hypot(BEPPU_POOL.x, BEPPU_POOL.z);
  const shoreX = -BEPPU_POOL.x / centerLength;
  const shoreZ = -BEPPU_POOL.z / centerLength;
  const poleYaw = Math.atan2(-shoreX, -shoreZ);
  const baseDistance = radius + 0.32;
  return <group position={[BEPPU_POOL.x, ISLAND_SURFACE_Y, BEPPU_POOL.z]}>
    {/* 泉池：乳白泡沫池緣、亮藍外圈與蒂芬妮藍內圈 */}
    <mesh geometry={UMI_JIGOKU_GEOMETRY.foam} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
      <meshBasicMaterial color="#eafcff" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.base} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]} receiveShadow>
      <meshStandardMaterial color="#1d9fd6" emissive={night ? '#0e7490' : '#0369a1'} emissiveIntensity={night ? 0.9 : 0.26} roughness={0.12} metalness={0.2} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.mid} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
      <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={night ? 0.8 : 0.24} roughness={0.1} metalness={0.15} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.inner} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
      <meshStandardMaterial color="#4cc9e0" emissive="#22d3ee" emissiveIntensity={night ? 0.8 : 0.26} roughness={0.08} metalness={0.12} />
    </mesh>
    <mesh geometry={UMI_JIGOKU_GEOMETRY.milk} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <meshBasicMaterial color="#e6fbff" transparent opacity={0.1} depthWrite={false} toneMapped={false} />
    </mesh>
    {/* 乳白礦物泉的柔白漩渦 */}
    <mesh position={[0.5, 0.044, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius * 0.3, 20]} />
      <meshBasicMaterial color="#f2feff" transparent opacity={0.1} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[-0.6, 0.044, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius * 0.2, 18]} />
      <meshBasicMaterial color="#f2feff" transparent opacity={0.07} depthWrite={false} toneMapped={false} />
    </mesh>
    <WaterRipple position={[0.2, 0.05, 0.1]} radius={0.45} phase={0.2} speed={0.14} />
    <WaterRipple position={[-0.6, 0.05, -0.3]} radius={0.36} phase={0.7} speed={0.11} />
    {/* 深褐與黑灰色不規則火山巨石圍成天然池緣 */}
    {boulders.map((rock, index) => <mesh
      key={`pool-rock-${index}`}
      position={[rock.x, rock.y, rock.z]}
      rotation={[rock.rotation * 0.4, rock.rotation, rock.rotation * 0.2]}
      scale={[rock.size, rock.size * 0.78, rock.size * 0.92]}
      material={index % 3 === 0 ? BEPPU_MATERIALS.rockCharcoal : index % 3 === 1 ? BEPPU_MATERIALS.rockBrown : BEPPU_MATERIALS.rockGrey}
      castShadow
    >
      <dodecahedronGeometry args={[1, 0]} />
    </mesh>)}
    {/* 招牌竹竿溫泉蛋 */}
    <group position={[shoreX * baseDistance, 0, shoreZ * baseDistance]} rotation={[0, poleYaw, 0]}>
      <mesh position={[0, 0.24, -0.18]} rotation={[0.2, 0.4, 0.1]} scale={[0.62, 0.46, 0.56]} material={BEPPU_MATERIALS.rockBrown} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.4, 0.16, -0.45]} rotation={[0.1, 1.1, 0.2]} scale={[0.4, 0.3, 0.36]} material={BEPPU_MATERIALS.rockCharcoal}>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0, 0.92, 1.15]} rotation={[1.144, 0, 0]} material={BEPPU_MATERIALS.bamboo} castShadow>
        <cylinderGeometry args={[0.034, 0.052, 2.42, 6]} />
      </mesh>
      {[[0.72, 0.71], [1.02, 1.37], [1.27, 1.92]].map(([y, z], index) => <mesh key={`bamboo-node-${index}`} position={[0, y, z]} rotation={[1.144, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
        <cylinderGeometry args={[0.056, 0.056, 0.045, 6]} />
      </mesh>)}
      {/* 垂吊細繩與竹籃 */}
      <mesh position={[0, 1.145, 2.25]} material={BEPPU_MATERIALS.rope}>
        <cylinderGeometry args={[0.012, 0.012, 0.55, 4]} />
      </mesh>
      <group position={[0, 0.82, 2.25]}>
        <mesh material={BEPPU_MATERIALS.bamboo}>
          <cylinderGeometry args={[0.16, 0.13, 0.14, 8, 1, true]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
          <torusGeometry args={[0.16, 0.018, 4, 10]} />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={BEPPU_MATERIALS.bambooDark}>
          <circleGeometry args={[0.13, 8]} />
        </mesh>
        {[[0.06, 0.03], [-0.06, -0.03], [0, 0.02]].map(([x, z], index) => <mesh key={`egg-${index}`} position={[x, 0.07 + index * 0.02, z]} material={BEPPU_MATERIALS.egg}>
          <sphereGeometry args={[0.055, 8, 6]} />
        </mesh>)}
      </group>
    </group>
    {/* 濃密溫泉白煙 */}
    <JigokuSteam radius={radius * 0.85} count={12} height={2.7} />
  </group>;
}

/** 橋下深藍溪流帶：貫穿兩座橋頭山丘之間的溪谷。 */
function BeppuGorgeStream({ night = false }: { night?: boolean }) {
  const { x, halfWidth, startZ, endZ } = BEPPU_STREAM;
  const length = startZ - endZ;
  const centerZ = (startZ + endZ) / 2;
  return <group>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.006, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[halfWidth * 2.4, length]} />
      <meshStandardMaterial color="#5b5f52" roughness={1} flatShading />
    </mesh>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.014, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[halfWidth * 2, length]} />
      <meshStandardMaterial color="#1d3f63" emissive={night ? '#0b2a4a' : '#0a2340'} emissiveIntensity={night ? 0.8 : 0.3} roughness={0.12} metalness={0.35} />
    </mesh>
    <mesh position={[x, ISLAND_SURFACE_Y + 0.02, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[halfWidth * 0.7, length]} />
      <meshBasicMaterial color="#4d9bd6" transparent opacity={0.35} depthWrite={false} toneMapped={false} />
    </mesh>
    {Array.from({ length: 16 }, (_, index) => {
      const side = index % 2 ? 1 : -1;
      const z = startZ - (length * (Math.floor(index / 2) + 0.5)) / 8;
      return <mesh
        key={`stream-rock-${index}`}
        position={[x + side * (halfWidth + 0.16), ISLAND_SURFACE_Y + 0.05, z]}
        rotation={[index, index * 0.8, 0]}
        scale={[0.2, 0.14, 0.22]}
        material={index % 3 ? BEPPU_MATERIALS.rockGrey : BEPPU_MATERIALS.stoneLight}
      >
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>;
    })}
    {Array.from({ length: 6 }, (_, index) => <mesh key={`stream-glint-${index}`} position={[x + (index % 2 ? 0.24 : -0.24), ISLAND_SURFACE_Y + 0.024, startZ - 0.7 - index * 1.1]} rotation={[-Math.PI / 2, 0, index * 0.6]}>
      <planeGeometry args={[0.42, 0.1]} />
      <meshBasicMaterial color="#bfe8ff" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

/** 別府島的石板參道：由入口廣場放射到金鱗湖、海地獄與吊橋。 */
function BeppuStonePath({ from, to, width = 0.66 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const stones = Math.max(2, Math.round(length / 0.55));
  return <group position={[(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    {Array.from({ length: stones }, (_, index) => {
      const t = (index + 0.5) / stones;
      return <mesh key={`path-stone-${index}`} position={[0, ISLAND_SURFACE_Y + 0.012, (t - 0.5) * length]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length / stones - 0.05]} />
        <meshStandardMaterial color={index % 2 ? '#b3a894' : '#a89d88'} roughness={1} flatShading />
      </mesh>;
    })}
  </group>;
}

/** 吊橋的橋板、主纜、吊索與護欄：全部由 BEPPU_BRIDGE 常數推算，與行走高度同源。 */
const BEPPU_BRIDGE_PARTS = (() => {
  const { length, deckWidth, plankThickness, towerHeight } = BEPPU_BRIDGE;
  const halfLength = length / 2;
  const halfWidth = deckWidth / 2;
  const towerZ = halfWidth + 0.08;
  const deckY = (x: number) => beppuBridgeDeckY((x + halfLength) / length);
  const cableTopY = towerHeight - 0.2;
  const cableMidY = deckY(0) + 0.42;
  const cableY = (x: number) => cableMidY + (cableTopY - cableMidY) * (Math.abs(x) / halfLength) ** 2;
  const plankCount = 15;
  return {
    halfLength,
    halfWidth,
    towerZ,
    towerHeight,
    plankThickness,
    cableTopY,
    deckY,
    planks: Array.from({ length: plankCount }, (_, index) => {
      const x = -halfLength + (length / plankCount) * (index + 0.5);
      return { x, y: deckY(x) };
    }),
    plankWidth: length / plankCount - 0.03,
    cables: [-towerZ, towerZ].map((z) => new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, index) => {
        const x = -halfLength + (length * index) / 14;
        return new THREE.Vector3(x, cableY(x), z);
      })),
      40,
      0.024,
      4,
      false,
    )),
    hangers: Array.from({ length: 11 }, (_, index) => -halfLength + (length * (index + 0.5)) / 11).flatMap((x) => [-towerZ, towerZ].map((z) => {
      const top = cableY(x);
      const bottom = deckY(x) + 0.12;
      return { x, z, y: (top + bottom) / 2, height: Math.max(0.08, top - bottom) };
    })),
    handRails: [-1, 1].map((side) => new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, index) => {
        const x = -halfLength + (length * index) / 8;
        return new THREE.Vector3(x, deckY(x) + 0.42, side * (halfWidth - 0.04));
      })),
      24,
      0.014,
      4,
      false,
    )),
    railPosts: Array.from({ length: 7 }, (_, index) => -halfLength + (length * (index + 0.5)) / 7).flatMap((x) => [-1, 1].map((side) => ({
      x,
      z: side * (halfWidth - 0.04),
      bottom: deckY(x),
      height: 0.42,
    }))),
  };
})();

/** 橋頭緩坡山丘的旋轉體：剖面與 beppuBridgeHillHeight 完全一致，角色走在丘面上不會浮空。 */
const BEPPU_HILL_GEOMETRY = (() => {
  const { hillRadius } = BEPPU_BRIDGE;
  const steps = 7;
  const points: THREE.Vector2[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const distance = hillRadius * (1 - index / steps);
    points.push(new THREE.Vector2(distance, beppuBridgeHillHeight(distance) - ISLAND_SURFACE_Y));
  }
  return new THREE.LatheGeometry(points, 14);
})();

/** 九重夢大吊橋：銀白雙主塔、細緻垂直吊索、木質橋板與兩端楓林小山丘。 */
function SuspensionBridge({ night = false }: { night?: boolean }) {
  const { halfLength, towerZ, towerHeight, cableTopY, planks, plankWidth, cables, hangers, handRails, railPosts } = BEPPU_BRIDGE_PARTS;
  return <group position={[BEPPU_BRIDGE.x, ISLAND_SURFACE_Y, BEPPU_BRIDGE.z]}>
    {/* 橋頭緩坡山丘 */}
    {[-1, 1].map((side) => <mesh key={`hill-${side}`} geometry={BEPPU_HILL_GEOMETRY} material={BEPPU_MATERIALS.hill} position={[side * halfLength, 0, 0]} receiveShadow castShadow />)}
    {/* 木質橋板 */}
    {planks.map((plank, index) => <mesh key={`plank-${index}`} position={[plank.x, plank.y, 0]} castShadow receiveShadow>
      <boxGeometry args={[plankWidth, BEPPU_BRIDGE.plankThickness, BEPPU_BRIDGE.deckWidth]} />
      <meshStandardMaterial color={index % 2 ? '#a9773f' : '#b98652'} roughness={0.92} flatShading />
    </mesh>)}
    {/* 兩側細緻護欄 */}
    {handRails.map((geometry, index) => <mesh key={`handrail-${index}`} geometry={geometry} material={BEPPU_MATERIALS.steelDark} />)}
    {railPosts.map((post, index) => <mesh key={`railpost-${index}`} position={[post.x, post.bottom + post.height / 2, post.z]} material={BEPPU_MATERIALS.steelDark}>
      <cylinderGeometry args={[0.012, 0.012, post.height, 4]} />
    </mesh>)}
    {/* 雙主塔：淺灰色鋼柱、塔頂橫樑與斜撐 */}
    {[-1, 1].map((side) => {
      const towerX = side * halfLength;
      const baseMid = (getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z - towerZ) + getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z + towerZ)) / 2 - ISLAND_SURFACE_Y;
      return <group key={`tower-${side}`} position={[towerX, 0, 0]}>
        {[-towerZ, towerZ].map((z) => {
          const base = getBeppuTerrainHeight(BEPPU_BRIDGE.x + towerX, BEPPU_BRIDGE.z + z) - ISLAND_SURFACE_Y;
          const height = towerHeight - base;
          return <group key={`leg-${z}`} position={[0, base, z]}>
            <mesh position={[0, height / 2, 0]} material={BEPPU_MATERIALS.steel} castShadow>
              <boxGeometry args={[0.1, height, 0.1]} />
            </mesh>
            <mesh position={[0, 0.08, 0]} material={BEPPU_MATERIALS.stoneDark}><boxGeometry args={[0.26, 0.16, 0.26]} /></mesh>
            <mesh position={[0, height - 0.34, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.16, 0.68, 0.16]} /></mesh>
          </group>;
        })}
        <mesh position={[0, cableTopY, 0]} material={BEPPU_MATERIALS.steel} castShadow><boxGeometry args={[0.14, 0.11, towerZ * 2 + 0.24]} /></mesh>
        {/* 塔身中段橫樑，讓雙柱構成像日式鋼塔的 H 形 */}
        <mesh position={[0, (baseMid + cableTopY) / 2, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.08, 0.07, towerZ * 2 + 0.1]} /></mesh>
        <mesh position={[0, cableTopY + 0.1, 0]} material={BEPPU_MATERIALS.steelDark}><boxGeometry args={[0.18, 0.05, 0.18]} /></mesh>
      </group>;
    })}
    {/* 下垂主纜與垂直吊索 */}
    {cables.map((geometry, index) => <mesh key={`cable-${index}`} geometry={geometry} material={BEPPU_MATERIALS.cable} />)}
    {hangers.map((hanger, index) => <mesh key={`hanger-${index}`} position={[hanger.x, hanger.y, hanger.z]} material={BEPPU_MATERIALS.cable}>
      <cylinderGeometry args={[0.009, 0.009, hanger.height, 4]} />
    </mesh>)}
    {night && [-1, 1].map((side) => <mesh key={`bridge-lamp-${side}`} position={[side * halfLength, cableTopY + 0.26, 0]}>
      <sphereGeometry args={[0.08, 6, 5]} />
      <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} />
    </mesh>)}
  </group>;
}

/** 原因與理由島：銀色巨蛋博物館（正後方）、藍色玻璃長廊、右後方的巨獸暴龍與左前方的東尋坊。 */
function FukuiDinosaurLandmark({ night }: { night: boolean }) {
  const platformHeight = FUKUI_MUSEUM.platformY - ISLAND_SURFACE_Y;
  const rampRun = FUKUI_MUSEUM.stairStartZ - FUKUI_MUSEUM.stairEndZ;
  const rampLength = Math.hypot(rampRun, platformHeight);
  const rampAngle = Math.atan2(platformHeight, rampRun);
  return <group>
    <mesh position={[FUKUI_MUSEUM.x, ISLAND_SURFACE_Y + platformHeight / 2, FUKUI_MUSEUM.z]} receiveShadow castShadow>
      <cylinderGeometry args={[FUKUI_MUSEUM.radius, FUKUI_MUSEUM.radius, platformHeight, 32]} />
      <meshStandardMaterial color="#b7c0c4" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[FUKUI_MUSEUM.x, FUKUI_MUSEUM.platformY, FUKUI_MUSEUM.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[FUKUI_MUSEUM.radius, 0.035, 6, 40]} />
      <meshStandardMaterial color="#cfd8db" metalness={0.5} roughness={0.35} />
    </mesh>
    <mesh position={[FUKUI_MUSEUM.x, ISLAND_SURFACE_Y + platformHeight / 2, (FUKUI_MUSEUM.stairStartZ + FUKUI_MUSEUM.stairEndZ) / 2]} rotation={[rampAngle, 0, 0]} receiveShadow>
      <boxGeometry args={[FUKUI_MUSEUM.stairHalfWidth * 2, 0.06, rampLength]} />
      <meshStandardMaterial color="#c9d0d2" roughness={0.92} flatShading />
    </mesh>
    <group position={[FUKUI_MUSEUM.x, FUKUI_MUSEUM.platformY, FUKUI_MUSEUM.z]}>
      <DinosaurMuseumDome night={night} />
    </group>
    <MuseumEntranceCorridor night={night} />
    <Tyrannosaurus position={[FUKUI_TREX_POSITION[0], ISLAND_SURFACE_Y, FUKUI_TREX_POSITION[1]]} rotation={-0.25} scale={FUKUI_TREX_SCALE} night={night} />
  </group>;
}

/** 授受與使役被動島：入口紅鳥居（+Z）、海地獄（-Z）、金鱗湖（-X）與九重夢大吊橋（+X）分據四方。 */
/** 授受與使役被動島：金鱗湖（西）、海地獄（西北）、九重夢大吊橋（東北）與入口紅鳥居（+Z）。 */
function BeppuJigokuLandmark({ night }: { night: boolean }) {
  return <group>
    <Torii position={[BEPPU_TORII.x, ISLAND_SURFACE_Y, BEPPU_TORII.z]} scale={1.05} />
    <BeppuStonePath from={[0, 4.7]} to={[0.3, 1.4]} />
    <BeppuStonePath from={[0.3, 1.4]} to={BEPPU_KINRIN_SPOT} />
    <BeppuStonePath from={[0.3, 1.4]} to={BEPPU_POOL_SPOT} />
    <BeppuStonePath from={[0.3, 1.4]} to={[2.3, -0.6]} />
    <KinrinLake night={night} />
    <UmiJigokuPool night={night} />
    <BeppuGorgeStream night={night} />
    <SuspensionBridge night={night} />
    {/* 環湖楓林 */}
    {BEPPU_KINRIN_MAPLES.map((tree, index) => <BeppuMaple
      key={`kinrin-maple-${index}`}
      position={[tree.x, ISLAND_SURFACE_Y, tree.z]}
      scale={tree.scale}
      tone={index}
    />)}
    {/* 吊橋兩端的楓樹與松樹：樹根貼合橋頭山丘高度 */}
    {BEPPU_BRIDGE_TREES.map((tree, index) => tree.kind === 'maple'
      ? <BeppuMaple key={`bridge-maple-${index}`} position={[tree.x, getBeppuTerrainHeight(tree.x, tree.z), tree.z]} scale={tree.scale} tone={index + 1} />
      : <BeppuPine key={`bridge-pine-${index}`} position={[tree.x, getBeppuTerrainHeight(tree.x, tree.z), tree.z]} scale={tree.scale} />)}
  </group>;
}

/** 以島嶼主題小模型取代原本京都景點街區的打卡點。 */
function ThemedSpotMarker({ spot, visited, onVisit, groundY, children }: { spot: IslandSpot; visited: boolean; onVisit: () => void; groundY: number; children?: ReactNode }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (marker.current) marker.current.position.y = 2.9 + Math.sin(clock.elapsedTime * 1.9 + spot.offset[0]) * 0.08;
  });
  return <group position={[spot.offset[0], groundY, spot.offset[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    {children}
    <group ref={marker} position={[0, 2.9, 0]}>
      <mesh><sphereGeometry args={[0.12, 12, 10]} /><meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} toneMapped={false} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}><torusGeometry args={[0.19, 0.025, 5, 16]} /><meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} /></mesh>
      <Html position={[0, 0.38, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}

function FukuiSpotProp({ spotId, night }: { spotId: string; night: boolean }) {
  switch (spotId) {
    case 'reason-spot-1': return <FossilDig scale={0.92} />;
    case 'reason-spot-2': return <TojinboCliffs scale={1.05} rotation={0.4} />;
    case 'reason-spot-3': return <EiheijiTemple scale={0.76} night={night} />;
    default: return null;
  }
}

/* ------------------------------------------------------------------ *
 * 石川・金澤（敬語與正式書面島）
 * 入口正前方是金澤車站鼓門，左前方是兼六園，右後方是東茶屋街，
 * 左後方是 21 世紀美術館；四區之間以雪白石板步道串連。
 * ------------------------------------------------------------------ */

/** 雪白石板步道：由入口廣場放射到三大景區，讓中央不再是一片空白。 */
function KanazawaSnowPath({ from, to, width = 1.6 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, ISLAND_SURFACE_Y + 0.02, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial color="#cdd9de" roughness={0.97} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * width * 0.5, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.12, length]} />
      <meshStandardMaterial color="#b9c8ce" roughness={0.98} />
    </mesh>)}
  </group>;
}

function KanazawaSnowPaths() {
  const paths: { from: [number, number]; to: [number, number]; width: number }[] = [
    { from: [0, 6.6], to: [0, 1.3], width: 2.2 },
    { from: [0, 1.3], to: [-3.3, 1.5], width: 1.7 },
    { from: [0, 1.3], to: [3.6, 2.6], width: 1.7 },
    { from: [0, 1.3], to: [-0.8, -0.6], width: 1.7 },
  ];
  return <>{paths.map((path, index) => <KanazawaSnowPath key={`kanazawa-path-${index}`} {...path} />)}</>;
}

/**
 * 金澤車站鼓門（つづみもん）：兩側由交織木柱撐起的巨型朱紅木門，
 * 屋頂為寬大微彎的木格柵，中央通道淨空，是玩家登島後第一個穿過的迎賓大門。
 */
function KanazawaTsuzumiGate({ night }: { night: boolean }) {
  const { x, z, halfWidth, columnRadius, height, roofHalfWidth, roofHalfDepth } = KANAZAWA_TSUZUMI_GATE;
  const vermilion = '#b5402f';
  const vermilionDeep = '#8d2f22';
  const lattice = '#a13a2a';
  const roofY = height;
  const arch = 0.3;
  const curve = (px: number) => roofY + arch * (1 - (px / roofHalfWidth) ** 2);
  const slope = (px: number) => Math.atan((-2 * arch * px) / roofHalfWidth ** 2);
  const rafters = Array.from({ length: 11 }, (_, i) => -roofHalfWidth + (i * roofHalfWidth * 2) / 10);
  const beams = [-roofHalfDepth * 0.85, 0, roofHalfDepth * 0.85];
  const beamSegments = 6;
  const segmentWidth = (roofHalfWidth * 2) / beamSegments;
  return <group position={[x, 0, z]}>
    {/* 兩側基座石壇 */}
    {[-1, 1].map((side) => <mesh key={`plinth-${side}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 0.06, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[columnRadius + 0.42, columnRadius + 0.5, 0.12, 8]} />
      <meshStandardMaterial color="#b9b3a6" roughness={0.97} flatShading />
    </mesh>)}
    {/* 交織木柱：每側四根微微傾斜的朱紅柱，內外錯開成螺旋狀 */}
    {[-1, 1].flatMap((side) => [[0.36, 0.36], [-0.36, 0.36], [0.36, -0.36], [-0.36, -0.36]].map(([dx, dz], index) => (
      <mesh key={`column-${side}-${index}`}
        position={[side * halfWidth + dx, ISLAND_SURFACE_Y + height / 2, dz]}
        rotation={[dz * 0.16, 0, side * dx * 0.22]}
        castShadow>
        <cylinderGeometry args={[columnRadius * 0.62, columnRadius * 0.78, height, 7]} />
        <meshStandardMaterial color={index % 2 ? vermilion : vermilionDeep} roughness={0.86} flatShading />
      </mesh>
    )))}
    {/* 柱身金屬箍環 */}
    {[-1, 1].flatMap((side) => [0.95, 1.85, 2.75].map((y) => (
      <mesh key={`band-${side}-${y}`} position={[side * halfWidth, ISLAND_SURFACE_Y + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.44, 0.045, 5, 14]} />
        <meshStandardMaterial color="#6d6a63" metalness={0.55} roughness={0.42} flatShading />
      </mesh>
    )))}
    {/* 螺旋斜撐：四向斜木繞著柱群盤旋而上，形成鼓門招牌的交織柱身 */}
    {[-1, 1].flatMap((side) => [0, 1].flatMap((tier) => [0, 1, 2, 3].map((index) => (
      <group key={`spiral-${side}-${tier}-${index}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 0.95 + tier * 1.35, 0]} rotation={[0, (index * Math.PI) / 2 + tier * 0.6, 0]}>
        <mesh position={[0.34, 0, 0]} rotation={[0, 0, tier ? -0.62 : 0.62]} castShadow>
          <boxGeometry args={[0.09, 1.5, 0.09]} />
          <meshStandardMaterial color={index % 2 ? vermilion : vermilionDeep} roughness={0.87} flatShading />
        </mesh>
      </group>
    ))))}
    {/* 貫（ぬき）：橫向大樑 */}
    <mesh position={[0, ISLAND_SURFACE_Y + height - 0.42, 0]} castShadow>
      <boxGeometry args={[halfWidth * 2 + 0.5, 0.24, 0.3]} />
      <meshStandardMaterial color={vermilionDeep} roughness={0.84} flatShading />
    </mesh>
    {/* 門額（島名看板） */}
    <mesh position={[0, ISLAND_SURFACE_Y + height - 0.82, 0]}>
      <boxGeometry args={[1.35, 0.5, 0.09]} />
      <meshStandardMaterial color={night ? '#f5e3b8' : '#efe0c0'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>
    {/* 微彎木格柵屋頂：橫向椽木沿拋物線排列 */}
    {rafters.map((rx) => <mesh key={`rafter-${rx}`} position={[rx, curve(rx), 0]} rotation={[0, 0, slope(rx)]} castShadow>
      <boxGeometry args={[0.12, 0.1, roofHalfDepth * 2 + 0.5]} />
      <meshStandardMaterial color={lattice} roughness={0.88} flatShading />
    </mesh>)}
    {/* 屋頂縱樑：以六段折線近似拋物線 */}
    {beams.map((bz) => Array.from({ length: beamSegments }, (_, i) => {
      const start = -roofHalfWidth + segmentWidth * i;
      const mid = start + segmentWidth / 2;
      return <mesh key={`beam-${bz}-${i}`} position={[mid, curve(mid) + 0.09, bz]} rotation={[0, 0, slope(mid)]} castShadow>
        <boxGeometry args={[segmentWidth + 0.02, 0.1, 0.13]} />
        <meshStandardMaterial color={vermilion} roughness={0.86} flatShading />
      </mesh>;
    }))}
    {/* 屋頂積雪：格柵上緣覆上一層薄雪 */}
    {rafters.filter((_, index) => index % 2 === 0).map((rx) => <mesh key={`snow-${rx}`} position={[rx, curve(rx) + 0.07, 0]} rotation={[0, 0, slope(rx)]}>
      <boxGeometry args={[0.11, 0.035, roofHalfDepth * 1.7]} />
      <meshStandardMaterial color="#f7fbfd" roughness={0.98} flatShading />
    </mesh>)}
    {/* 夜間照明：門柱上的兩盞燈籠 */}
    {[-1, 1].map((side) => <mesh key={`gate-lamp-${side}`} position={[side * halfWidth, ISLAND_SURFACE_Y + 2.15, 0.42]}>
      <boxGeometry args={[0.22, 0.3, 0.22]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#e8d8b8'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.35} />
    </mesh>)}
  </group>;
}

/** 兼六園：霞ヶ池、内橋亭、徽軫燈籠與唐崎松雪吊，整體推進到左前方並略微放大池面。 */
function KenrokuenGarden({ night }: { night: boolean }) {
  const { x, z, pondRadius, lantern, pine } = KANAZAWA_KENROKUEN;
  return <group>
    <group position={[x, 0, z]}>
      <mesh position={[0, ISLAND_SURFACE_Y + 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[pondRadius, 32]} />
        <meshStandardMaterial color="#6fb7c4" roughness={0.16} metalness={0.18} transparent opacity={0.94} />
      </mesh>
      <mesh position={[0, ISLAND_SURFACE_Y + 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[pondRadius - 0.05, pondRadius + 0.15, 32]} />
        <meshStandardMaterial color="#9b958a" roughness={0.96} flatShading />
      </mesh>
      {/* 池畔點景石：草地上不再散落碎石 */}
      {[[1.92, 1.58], [-1.62, 1.9], [-2.08, -0.92]].map(([rx, rz], index) => <mesh key={`pond-rock-${index}`} position={[rx, ISLAND_SURFACE_Y + 0.04, rz]}>
        <dodecahedronGeometry args={[0.17 + (index % 2) * 0.05, 0]} />
        <meshStandardMaterial color={index % 2 ? '#8f8a7e' : '#a7a196'} roughness={0.98} flatShading />
      </mesh>)}
      {/* 内橋亭：霞ヶ池上唯一的木造水榭 */}
      <group position={[0, ISLAND_SURFACE_Y + 0.04, -0.55]}>
        <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.5, 0.12, 1.26]} /><meshStandardMaterial color="#9a6a45" roughness={0.92} flatShading /></mesh>
        {[-0.62, 0.62].flatMap((px) => [-0.5, 0.5].map((pz) => <mesh key={`tei-post-${px}-${pz}`} position={[px, 0.62, pz]}>
          <cylinderGeometry args={[0.055, 0.065, 1.0, 6]} />
          <meshStandardMaterial color="#7a5236" roughness={0.94} flatShading />
        </mesh>))}
        <mesh position={[0, 1.16, 0]} castShadow><boxGeometry args={[1.7, 0.09, 1.44]} /><meshStandardMaterial color="#3f4f4a" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, 1.28, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.24, 0.5, 4]} /><meshStandardMaterial color="#33433f" roughness={0.82} flatShading /></mesh>
        <mesh position={[0, 1.6, 0]}><sphereGeometry args={[0.09, 6, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.45} /></mesh>
        <mesh position={[0, 0.68, 0.62]}><boxGeometry args={[1.5, 0.06, 0.1]} /><meshStandardMaterial color="#a9744b" roughness={0.92} /></mesh>
        {[-1, 1].map((side) => <mesh key={`tei-side-rail-${side}`} position={[side * 0.72, 0.86, 0]}><boxGeometry args={[0.05, 0.05, 1.3]} /><meshStandardMaterial color="#8a5a3a" roughness={0.92} /></mesh>)}
        <mesh position={[0, 0.88, 0.7]}><boxGeometry args={[0.36, 0.24, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
      </group>
      {/* 木橋：從水榭通往霞ヶ池畔 */}
      {Array.from({ length: 5 }, (_, index) => <mesh key={`tei-bridge-${index}`} position={[0, ISLAND_SURFACE_Y + 0.055, 0.32 + index * 0.24]}>
        <boxGeometry args={[0.66, 0.06, 0.22]} />
        <meshStandardMaterial color={index % 2 ? '#a9744b' : '#bd8759'} roughness={0.94} flatShading />
      </mesh>)}
      {[-0.38, 0.38].map((px) => <mesh key={`tei-rail-${px}`} position={[px, ISLAND_SURFACE_Y + 0.16, 0.86]}>
        <boxGeometry args={[0.045, 0.05, 1.1]} />
        <meshStandardMaterial color="#8a5a3a" roughness={0.92} />
      </mesh>)}
      {[-0.38, 0.38].flatMap((px) => [0.32, 0.86, 1.4].map((pz) => <mesh key={`tei-railpost-${px}-${pz}`} position={[px, ISLAND_SURFACE_Y + 0.11, pz]}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#7a4f34" roughness={0.92} />
      </mesh>))}
    </group>
    {/* 全島唯一的徽軫燈籠：立於霞ヶ池東側池畔 */}
    <KotojiLantern position={[lantern[0], ISLAND_SURFACE_Y, lantern[1]]} rotation={-0.62} night={night} />
    {/* 唐崎松雪吊：退到池畔西南側，與燈籠之間留出池岸步道 */}
    <YukitsuriPine position={[pine[0], ISLAND_SURFACE_Y, pine[1]]} night={night} />
  </group>;
}

/** 垂枝櫻：粉色枝條由樹冠垂落，點綴東茶屋街門前。 */
function WeepingCherry({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.07, 0.13, 0.9, 5]} /><meshStandardMaterial color="#6f4f38" roughness={0.95} /></mesh>
    <mesh position={[0, 1.18, 0]}><icosahedronGeometry args={[0.46, 0]} /><meshStandardMaterial color="#f7b8c9" flatShading /></mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      const radius = 0.42 + (index % 3) * 0.11;
      return <mesh key={`weep-${index}`} position={[Math.cos(angle) * radius, 0.74, Math.sin(angle) * radius]}>
        <cylinderGeometry args={[0.055, 0.1, 0.92, 4]} />
        <meshStandardMaterial color={index % 2 ? '#f4aac0' : '#ffd3de'} flatShading />
      </mesh>;
    })}
  </group>;
}

/** 東茶屋街的雙層木格柵町家：一樓千本格子、二樓蟲籠格子與黑瓦屋頂。 */
function HigashiChayaMachiya({ x, z, rotation, night }: { x: number; z: number; rotation: number; night: boolean }) {
  const { halfWidth: width, halfDepth: depth, height } = KANAZAWA_HIGASHI_CHAYA;
  return <group position={[x, ISLAND_SURFACE_Y, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, height * 0.26, 0]} castShadow receiveShadow>
      <boxGeometry args={[width * 2, height * 0.52, depth * 2]} />
      <meshStandardMaterial color="#6b4a33" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, height * 0.72, 0]} castShadow>
      <boxGeometry args={[width * 2, height * 0.42, depth * 2]} />
      <meshStandardMaterial color="#efe6d4" roughness={0.94} flatShading />
    </mesh>
    {/* 一樓千本格子（木虫籠） */}
    {Array.from({ length: 7 }, (_, index) => <mesh key={`lattice-low-${index}`} position={[-width + (width * 2 / 7) * (index + 0.5), height * 0.27, depth + 0.012]}>
      <boxGeometry args={[0.05, height * 0.4, 0.03]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#4b3524'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>)}
    {/* 二樓蟲籠格子窗 */}
    {Array.from({ length: 5 }, (_, index) => <mesh key={`lattice-high-${index}`} position={[-width * 0.6 + (width * 1.2 / 5) * (index + 0.5), height * 0.74, depth + 0.012]}>
      <boxGeometry args={[0.06, height * 0.24, 0.03]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#6d5136'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} />
    </mesh>)}
    {/* 暖簾與木門 */}
    <mesh position={[0, height * 0.22, depth + 0.02]}>
      <boxGeometry args={[0.52, height * 0.26, 0.02]} />
      <meshStandardMaterial color="#8c3a33" roughness={0.9} />
    </mesh>
    {/* 黑瓦屋頂（兩坡）與積雪 */}
    {[-1, 1].map((side) => <mesh key={`roof-${side}`} position={[0, height * 1.08, side * depth * 0.5]} rotation={[side * 0.3, 0, 0]} castShadow>
      <boxGeometry args={[width * 2.24, 0.07, depth * 1.3]} />
      <meshStandardMaterial color="#39424b" roughness={0.9} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`roof-snow-${side}`} position={[0, height * 1.08 + 0.05, side * depth * 0.5]} rotation={[side * 0.3, 0, 0]}>
      <boxGeometry args={[width * 2.1, 0.03, depth * 1.15]} />
      <meshStandardMaterial color="#f4f9fb" roughness={0.98} flatShading />
    </mesh>)}
    {/* 一樓挑出的庇簷 */}
    <mesh position={[0, height * 0.53, depth + 0.16]} rotation={[0.28, 0, 0]}>
      <boxGeometry args={[width * 2.1, 0.05, 0.42]} />
      <meshStandardMaterial color="#4a3b2c" roughness={0.92} flatShading />
    </mesh>
  </group>;
}

/** 東茶屋街：三棟町家排成一列，門前垂枝櫻與紅白和風燈籠步道。 */
function HigashiChayaStreet({ night }: { night: boolean }) {
  const { houses, cherries, lanterns } = KANAZAWA_HIGASHI_CHAYA;
  return <group>
    {houses.map((house, index) => <HigashiChayaMachiya key={`chaya-${index}`} x={house.x} z={house.z} rotation={-0.06 + index * 0.03} night={night} />)}
    {cherries.map((cherry, index) => <WeepingCherry key={`chaya-cherry-${index}`} position={[cherry.x, ISLAND_SURFACE_Y, cherry.z]} scale={cherry.scale} />)}
    {lanterns.map((lantern, index) => <group key={`chaya-lantern-${index}`} position={[lantern.x, ISLAND_SURFACE_Y, lantern.z]}>
      <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.035, 0.05, 0.84, 5]} /><meshStandardMaterial color="#5f4634" /></mesh>
      <mesh position={[0, 0.94, 0]}><cylinderGeometry args={[0.15, 0.15, 0.34, 10]} /><meshStandardMaterial color={index % 2 ? '#f4f2ea' : '#c8412f'} emissive={night ? NIGHT_AMBER : '#ff8a5c'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.35} roughness={0.8} /></mesh>
      <mesh position={[0, 1.14, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 10]} /><meshStandardMaterial color="#3f342a" flatShading /></mesh>
    </group>)}
  </group>;
}

/** 金澤 21 世紀美術館《Colour Activity House》：黃、青藍、洋紅三段半透明玻璃弧牆迷宮。 */
function ColourActivityHouse({ night }: { night: boolean }) {
  const { height, rings } = KANAZAWA_21C.colourHouse;
  return <group>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[2.05, 36]} />
      <meshStandardMaterial color="#f2f5f4" roughness={0.95} />
    </mesh>
    {rings.map((ring) => <group key={`ring-${ring.radius}`}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[ring.radius, ring.radius, height, 36, 1, true, ring.start, ring.span]} />
        <meshPhysicalMaterial
          color={ring.color}
          transparent
          opacity={0.42}
          roughness={0.08}
          metalness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
          emissive={ring.color}
          emissiveIntensity={night ? 0.8 : 0.14}
          toneMapped={false}
        />
      </mesh>
      {[0.03, height - 0.03].map((y) => <mesh key={`frame-${ring.radius}-${y}`} position={[0, y, 0]}>
        <cylinderGeometry args={[ring.radius, ring.radius, 0.06, 36, 1, true, ring.start, ring.span]} />
        <meshStandardMaterial color="#f8fbfc" metalness={0.4} roughness={0.32} side={THREE.DoubleSide} flatShading />
      </mesh>)}
    </group>)}
  </group>;
}

/** 金澤 21 世紀美術館：純白低矮幾何方塊、玻璃入口與彩色玻璃環。 */
function Kanazawa21CMuseum({ night }: { night: boolean }) {
  const museum = KANAZAWA_21C;
  const { x, z, halfWidth, halfDepth, height, wing, colourHouse } = museum;
  return <group>
    <group position={[x, ISLAND_SURFACE_Y, z]}>
      {/* 淺灰石基座：讓純白方塊在雪地上仍有清楚的水平收邊 */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[halfWidth * 2 + 0.24, 0.08, halfDepth * 2 + 0.24]} />
        <meshStandardMaterial color="#d3dade" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[halfWidth * 2, height, halfDepth * 2]} />
        <meshStandardMaterial color="#f7f8f6" roughness={0.86} flatShading />
      </mesh>
      {/* 深色水平窗帶：白色量體的主要立面語彙 */}
      <mesh position={[0, height * 0.52, halfDepth + 0.006]}>
        <boxGeometry args={[halfWidth * 1.86, height * 0.2, 0.02]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#31505c'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.6} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`band-side-${side}`} position={[side * (halfWidth + 0.006), height * 0.52, 0]}>
        <boxGeometry args={[0.02, height * 0.2, halfDepth * 1.5]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#31505c'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.6} />
      </mesh>)}
      {/* 屋頂採光帶 */}
      <mesh position={[0, height + 0.02, 0]}>
        <boxGeometry args={[halfWidth * 1.2, 0.06, halfDepth * 1.15]} />
        <meshStandardMaterial color="#cfe3ea" transparent opacity={0.85} roughness={0.3} metalness={0.2} emissive={night ? '#8fd6ee' : '#000000'} emissiveIntensity={night ? 0.6 : 0} />
      </mesh>
      {/* 玻璃入口：面向中央廣場 */}
      <mesh position={[-halfWidth * 0.5, height * 0.45, halfDepth + 0.012]}>
        <boxGeometry args={[1.1, height * 0.78, 0.06]} />
        <meshStandardMaterial color="#9fd7e8" transparent opacity={0.62} roughness={0.15} metalness={0.2} emissive={night ? '#6fc6e6' : '#1d4a5c'} emissiveIntensity={night ? 0.7 : 0.15} />
      </mesh>
      {/* 圓形展廳凸塊 */}
      <mesh position={[halfWidth * 0.62, height * 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, height * 1.24, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} flatShading />
      </mesh>
    </group>
    {/* 側翼方塊 */}
    <mesh position={[wing.x, ISLAND_SURFACE_Y + wing.height / 2, wing.z]} castShadow receiveShadow>
      <boxGeometry args={[wing.halfWidth * 2, wing.height, wing.halfDepth * 2]} />
      <meshStandardMaterial color="#f2f4f2" roughness={0.88} flatShading />
    </mesh>
    <group position={[colourHouse.x, ISLAND_SURFACE_Y, colourHouse.z]}>
      <ColourActivityHouse night={night} />
    </group>
  </group>;
}

/* ------------------------------------------------------------------ *
 * 靜岡・富士山島（N1～N5 綜合試煉神殿）
 * 中央是雲霧環繞的富士山，左前方是富士山本宮淺間大社（朱紅本殿、明神大鳥居、
 * 石燈籠參道與湧玉池），右前方是白絲瀑布的弧形熔岩峭壁與翡翠碧潭，
 * 左後方是三保松原的松林與駿河灣海岸線。座標全部來自 islandLayout 的 FUJI_* 常數。
 * ------------------------------------------------------------------ */

const FUJI_COLORS = {
  vermilion: '#bf3a2b',
  vermilionDark: '#8d2a20',
  vermilionLight: '#d9573f',
  plaster: '#f4ecdb',
  roof: '#3c4a44',
  roofDark: '#2a332f',
  stone: '#c8c2b2',
  stoneMid: '#b3ac9b',
  stoneDark: '#8d8778',
  lava: '#3b3a3c',
  lavaWarm: '#4a423b',
  moss: '#4f7a3c',
  pine: '#2f6b3f',
  pineLight: '#3f7f4c',
} as const;

/** 石燈籠：淺間大社參道兩側成對排列，夜間透出琥珀燈火。 */
function FujiStoneLantern({ position, night, scale = 1 }: { position: [number, number, number]; night: boolean; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow><cylinderGeometry args={[0.19, 0.23, 0.12, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.075, 0.1, 0.4, 6]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.14, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.71, 0]}><cylinderGeometry args={[0.15, 0.15, 0.2, 6]} /><meshStandardMaterial color={night ? '#ffe2a8' : '#f7f1de'} emissive={night ? NIGHT_AMBER : '#ffd79a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.22} roughness={0.72} flatShading /></mesh>
    <mesh position={[0, 0.87, 0]} castShadow><coneGeometry args={[0.28, 0.17, 6]} /><meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.99, 0]}><sphereGeometry args={[0.055, 6, 5]} /><meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.9} flatShading /></mesh>
  </group>;
}

/**
 * 朱紅明神大鳥居：笠木反翹、貫與額束俱全，總高 3.55（約角色身高的 2.4 倍），
 * 淺間大社參道與富士山登山口共用同一座模型。
 */
function FujiGrandTorii({ position, rotation = 0, scale = 1, night = false }: { position: [number, number, number]; rotation?: number; scale?: number; night?: boolean }) {
  const { halfWidth } = FUJI_ASAMA_SHRINE.torii;
  const plaqueColor = night ? '#ffe9c4' : '#e6c877';
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1, 1].map((side) => <group key={`torii-pillar-${side}`} position={[side * halfWidth, 0, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.34, 0.24, 8]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 1.86, 0]} castShadow><cylinderGeometry args={[0.155, 0.205, 3.28, 8]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.8} flatShading /></mesh>
    </group>)}
    {/* 貫（第二道橫樑） */}
    <mesh position={[0, 2.94, 0]} castShadow><boxGeometry args={[halfWidth * 2.3, 0.22, 0.3]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.82} flatShading /></mesh>
    {/* 額束與金框匾額 */}
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[0.34, 0.38, 0.22]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.8} flatShading /></mesh>
    <mesh position={[0, 3.2, 0.14]}><boxGeometry args={[0.5, 0.46, 0.05]} /><meshStandardMaterial color="#2f2a26" roughness={0.55} metalness={0.2} /></mesh>
    <mesh position={[0, 3.2, 0.175]}><boxGeometry args={[0.36, 0.32, 0.02]} /><meshStandardMaterial color={plaqueColor} metalness={0.55} roughness={0.34} emissive={night ? '#8a6a1e' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    {/* 島木與笠木：兩端微微上揚的明神鳥居曲線 */}
    <mesh position={[0, 3.48, 0]} castShadow><boxGeometry args={[halfWidth * 2.68, 0.26, 0.44]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.78} flatShading /></mesh>
    <mesh position={[0, 3.68, 0]} castShadow><boxGeometry args={[halfWidth * 2.87, 0.16, 0.5]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.76} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`torii-lift-${side}`} position={[side * halfWidth * 1.45, 3.77, 0]} rotation={[0, 0, side * -0.26]} castShadow><boxGeometry args={[0.52, 0.14, 0.5]} /><meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.76} flatShading /></mesh>)}
  </group>;
}

/** 屋頂：四角錐台（斜面朝四方），下層廡殿與上層千鳥破風共用。 */
function FujiRoof({ position, bottomRadius, topRadius, height, depthRatio = 1 }: { position: [number, number, number]; bottomRadius: number; topRadius: number; height: number; depthRatio?: number }) {
  return <mesh position={position} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, depthRatio]} castShadow receiveShadow>
    <cylinderGeometry args={[topRadius, bottomRadius, height, 4, 1]} />
    <meshStandardMaterial color={FUJI_COLORS.roof} roughness={0.82} flatShading />
  </mesh>;
}

/** 千鳥破風：白色三角形山牆與兩側斜向破風板。 */
function ChidoriHafu({ position, width, height }: { position: [number, number, number]; width: number; height: number }) {
  const radius = width / Math.sqrt(3);
  const boardAngle = Math.atan2(width / 2, height);
  const boardLength = Math.hypot(width / 2, height);
  return <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, height / (radius * 1.5), 1]}>
      <circleGeometry args={[radius, 3]} />
      <meshStandardMaterial color={FUJI_COLORS.plaster} side={THREE.DoubleSide} roughness={0.92} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`hafu-board-${side}`} position={[side * width * 0.25, height * 0.5, 0.03]} rotation={[0, 0, side * boardAngle]} castShadow>
      <boxGeometry args={[0.07, boardLength, 0.11]} />
      <meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.8} flatShading />
    </mesh>)}
  </group>;
}

/**
 * 富士山本宮淺間大社本殿：朱紅木造社殿、雙層千鳥破風屋頂、
 * 巨大白色注連繩、紙垂、鈴緒與賽錢箱，前方為石造基壇與石階。
 */
function AsamaShrineHall({ night }: { night: boolean }) {
  const { halfWidth, halfDepth } = FUJI_ASAMA_SHRINE.hall;
  return <group>
    {/* 石造基壇與正面石階 */}
    <mesh position={[0, 0.11, 0]} castShadow receiveShadow><boxGeometry args={[halfWidth * 2 + 0.5, 0.22, halfDepth * 2 + 0.5]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.96} flatShading /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`hall-step-${index}`} position={[0, 0.15 - index * 0.05, halfDepth + 0.42 + index * 0.17]} receiveShadow>
      <boxGeometry args={[1.7, 0.09, 0.2]} />
      <meshStandardMaterial color={index % 2 ? FUJI_COLORS.stoneMid : FUJI_COLORS.stone} roughness={0.97} flatShading />
    </mesh>)}
    {/* 屋身：朱紅壁面與白色壁板 */}
    <mesh position={[0, 0.87, 0]} castShadow receiveShadow><boxGeometry args={[halfWidth * 2, 1.3, halfDepth * 2]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.86} flatShading /></mesh>
    <mesh position={[0, 0.96, halfDepth + 0.015]}><boxGeometry args={[halfWidth * 1.55, 0.52, 0.05]} /><meshStandardMaterial color={FUJI_COLORS.plaster} roughness={0.92} /></mesh>
    {/* 正面格子門與兩側窗 */}
    <mesh position={[0, 0.82, halfDepth + 0.04]}><boxGeometry args={[1.02, 0.86, 0.05]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.14} roughness={0.86} /></mesh>
    {[-1, 1].map((side) => <mesh key={`hall-window-${side}`} position={[side * halfWidth * 0.72, 0.98, halfDepth + 0.03]}>
      <boxGeometry args={[0.42, 0.4, 0.04]} />
      <meshStandardMaterial color={night ? '#ffdfa6' : '#efe6d2'} emissive={night ? NIGHT_AMBER : '#ffe0a8'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY * 0.8 : 0.1} roughness={0.9} />
    </mesh>)}
    {[-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => <mesh key={`hall-post-${sideX}-${sideZ}`} position={[sideX * halfWidth, 0.87, sideZ * halfDepth]} castShadow>
      <boxGeometry args={[0.15, 1.32, 0.15]} />
      <meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.82} flatShading />
    </mesh>))}
    {/* 下層屋頂 */}
    <FujiRoof position={[0, 1.69, 0]} bottomRadius={2.35} topRadius={1.45} height={0.34} depthRatio={0.72} />
    <ChidoriHafu position={[0, 1.7, halfDepth * 1.02]} width={1.2} height={0.44} />
    {/* 上層社殿與千鳥破風屋頂 */}
    <mesh position={[0, 2.14, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.56, 1.3]} /><meshStandardMaterial color={FUJI_COLORS.plaster} roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`upper-post-${side}`} position={[side * 0.92, 2.14, 0.63]}><boxGeometry args={[0.1, 0.58, 0.1]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.84} flatShading /></mesh>)}
    <mesh position={[0, 2.14, 0.66]}><boxGeometry args={[1.0, 0.34, 0.04]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.12} roughness={0.88} /></mesh>
    <FujiRoof position={[0, 2.56, 0]} bottomRadius={1.72} topRadius={0.56} height={0.3} depthRatio={0.78} />
    <ChidoriHafu position={[0, 2.58, 0.7]} width={1.0} height={0.38} />
    {/* 大棟與金色鬼瓦 */}
    <mesh position={[0, 2.74, 0]} castShadow><boxGeometry args={[1.05, 0.12, 0.22]} /><meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.78} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`ridge-cap-${side}`} position={[side * 0.54, 2.78, 0]}><boxGeometry args={[0.14, 0.2, 0.26]} /><meshStandardMaterial color="#d9b45a" metalness={0.6} roughness={0.32} emissive={night ? '#6f5216' : '#000000'} emissiveIntensity={night ? 0.4 : 0} /></mesh>)}
    {/* 巨大白色注連繩、紙垂與鈴緒 */}
    <mesh position={[0, 1.44, halfDepth + 0.12]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.115, 0.115, halfWidth * 1.85, 10]} /><meshStandardMaterial color="#f8f3e5" roughness={0.95} flatShading /></mesh>
    {[-0.66, 0, 0.66].map((x) => <mesh key={`shimenawa-coil-${x}`} position={[x, 1.44, halfDepth + 0.12]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.135, 0.028, 5, 12]} /><meshStandardMaterial color="#e6dcc2" roughness={0.94} flatShading /></mesh>)}
    {[-0.78, -0.26, 0.26, 0.78].map((x, index) => <group key={`shide-${x}`} position={[x, 1.24 - (index % 2) * 0.04, halfDepth + 0.16]}>
      {[0, 1, 2].map((step) => <mesh key={`shide-step-${step}`} position={[(step % 2 ? 0.05 : -0.05), -step * 0.11, 0]} rotation={[0, 0, (step % 2 ? -0.32 : 0.32)]}>
        <boxGeometry args={[0.11, 0.11, 0.014]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>)}
    </group>)}
    <mesh position={[0, 1.16, halfDepth + 0.34]}><cylinderGeometry args={[0.032, 0.032, 0.58, 6]} /><meshStandardMaterial color="#efe7d2" roughness={0.9} /></mesh>
    <mesh position={[0, 0.9, halfDepth + 0.34]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#e0b64f" metalness={0.6} roughness={0.3} emissive={night ? '#7a5a17' : '#000000'} emissiveIntensity={night ? 0.5 : 0} /></mesh>
    {/* 賽錢箱 */}
    <mesh position={[0, 0.35, halfDepth + 0.92]} castShadow receiveShadow><boxGeometry args={[1.15, 0.44, 0.52]} /><meshStandardMaterial color="#5a3a28" roughness={0.92} flatShading /></mesh>
    {Array.from({ length: 6 }, (_, index) => <mesh key={`saisen-slat-${index}`} position={[-0.42 + index * 0.168, 0.58, halfDepth + 0.92]}>
      <boxGeometry args={[0.07, 0.03, 0.44]} />
      <meshStandardMaterial color="#7a5236" roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, 0.13, halfDepth + 0.92]}><boxGeometry args={[1.2, 0.06, 0.56]} /><meshStandardMaterial color={FUJI_COLORS.stoneMid} roughness={0.97} flatShading /></mesh>
  </group>;
}

/** 湧玉池：清澈湛藍的富士雪融靈泉，池上橫跨紅色和風小拱橋。 */
function WakutamaPond({ radius, night }: { radius: number; night: boolean }) {
  const planks = 9;
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
      <circleGeometry args={[radius, 36]} />
      <meshStandardMaterial color="#2f9fd0" roughness={0.12} metalness={0.22} transparent opacity={0.95} emissive={night ? '#1c6d94' : '#1f7fae'} emissiveIntensity={night ? 0.42 : 0.16} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
      <circleGeometry args={[radius * 0.7, 30]} />
      <meshStandardMaterial color="#8adcf0" transparent opacity={0.45} roughness={0.1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
      <ringGeometry args={[radius, radius + 0.2, 36]} />
      <meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.98} flatShading />
    </mesh>
    {/* 紅色和風小拱橋：九片橋板沿正弦曲線拱起，兩側朱紅欄杆 */}
    {Array.from({ length: planks }, (_, index) => {
      const t = index / (planks - 1);
      const z = -radius * 1.18 + t * radius * 2.36;
      const lift = Math.sin(Math.PI * t) * 0.34;
      return <mesh key={`bridge-plank-${index}`} position={[0, 0.14 + lift, z]} rotation={[Math.cos(Math.PI * t) * 0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 0.07, radius * 0.3]} />
        <meshStandardMaterial color={index % 2 ? FUJI_COLORS.vermilionLight : FUJI_COLORS.vermilion} roughness={0.86} flatShading />
      </mesh>;
    })}
    {[-1, 1].map((side) => <group key={`bridge-rail-${side}`}>
      {Array.from({ length: 5 }, (_, index) => {
        const t = index / 4;
        const z = -radius * 1.12 + t * radius * 2.24;
        return <mesh key={`bridge-post-${index}`} position={[side * 0.36, 0.34 + Math.sin(Math.PI * t) * 0.34, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.34, 6]} />
          <meshStandardMaterial color={FUJI_COLORS.vermilionDark} roughness={0.84} flatShading />
        </mesh>;
      })}
      <mesh position={[side * 0.36, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, radius * 2.2, 6]} />
        <meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.84} flatShading />
      </mesh>
    </group>)}
  </group>;
}

/** 富士山本宮淺間大社：境內廣場、石燈籠參道、朱紅本殿、湧玉池與明神大鳥居。 */
function AsamaTaishaShrine({ night }: { night: boolean }) {
  const shrine = FUJI_ASAMA_SHRINE;
  return <group position={[shrine.x, ISLAND_SURFACE_Y, shrine.z]} rotation={[0, shrine.yaw, 0]}>
    {/* 境內白砂石廣場與參道 */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0.35]} receiveShadow>
      <circleGeometry args={[3.15, 34]} />
      <meshStandardMaterial color="#ded7c6" roughness={0.97} />
    </mesh>
    {[0.5, 1.3, 2.1, 2.9].map((z) => <mesh key={`approach-slab-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, z]} receiveShadow>
      <circleGeometry args={[0.62, 8]} />
      <meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.98} flatShading />
    </mesh>)}
    <group position={[0, 0, shrine.hall.localZ]}><AsamaShrineHall night={night} /></group>
    {shrine.lanternZ.flatMap((z) => [-1, 1].map((side) => <FujiStoneLantern key={`shrine-lantern-${side}-${z}`} position={[side * shrine.lanternX, 0, z]} night={night} />))}
    <FujiGrandTorii position={[0, 0, shrine.torii.localZ]} night={night} />
    <group position={[shrine.pond.localX, 0, shrine.pond.localZ]}><WakutamaPond radius={shrine.pond.radius} night={night} /></group>
    <Tree position={[-2.9, 0, -1.9]} scale={1.05} sakura />
    <Tree position={[2.85, 0, -1.7]} scale={0.92} sakura />
  </group>;
}

/**
 * 白絲瀑布：寬闊半圓弧的深灰熔岩峭壁，崖頂覆蓋翠綠樹林與苔蘚，
 * 十餘道銀白絲絹水簾垂落入翡翠碧潭。
 */
function ShiraitoFalls({ night }: { night: boolean }) {
  const falls = FUJI_SHIRAITO_FALLS;
  const cliffGeometry = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(
      falls.cliffTopRadius, falls.cliffRadius, falls.cliffHeight, 34, 5, true,
      -falls.cliffSpan / 2, falls.cliffSpan,
    );
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const y = positions.getY(index);
      const z = positions.getZ(index);
      const radius = Math.hypot(x, z);
      if (radius < 0.01) continue;
      const angle = Math.atan2(x, z);
      // 沿弧面與高度加入低頻起伏，讓熔岩崖壁不再是一圈平滑的圓筒。
      const wobble = 1 + Math.sin(angle * 7 + y * 1.6) * 0.055 + Math.sin(angle * 3.3 - y * 2.2) * 0.035;
      positions.setX(index, x * wobble);
      positions.setZ(index, z * wobble);
      if (y > 0) positions.setY(index, y + Math.sin(angle * 6) * 0.13);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }, [falls]);
  const streams = useMemo(() => Array.from({ length: falls.streams }, (_, index) => {
    const t = index / (falls.streams - 1);
    const theta = -falls.cliffSpan * 0.4 + falls.cliffSpan * 0.8 * t;
    return {
      theta,
      radius: falls.streamRadius + Math.sin(index * 1.9) * 0.06,
      width: 0.05 + (index % 3) * 0.024,
      height: 1.72 + ((index * 3) % 5) * 0.1,
      bright: index % 4 === 0,
    };
  }), [falls]);
  const mossPatches = useMemo(() => Array.from({ length: 16 }, (_, index) => {
    const theta = -falls.cliffSpan * 0.46 + falls.cliffSpan * 0.92 * (((index * 7) % 16) / 15);
    const ratio = 0.2 + ((index * 5) % 10) * 0.078;
    return {
      theta,
      radius: falls.cliffRadius + (falls.cliffTopRadius - falls.cliffRadius) * ratio + 0.02,
      y: falls.cliffHeight * ratio,
      scale: 0.26 + ((index * 3) % 4) * 0.07,
    };
  }), [falls]);
  const rimTrees = useMemo(() => Array.from({ length: 12 }, (_, index) => {
    const theta = -falls.cliffSpan / 2 + (falls.cliffSpan * index) / 11;
    return { theta, radius: falls.cliffRadius - 0.12 + Math.sin(index * 1.4) * 0.24, scale: 0.82 + ((index * 3) % 4) * 0.11 };
  }), [falls]);
  const boulders = useMemo(() => Array.from({ length: 16 }, (_, index) => {
    const theta = -falls.cliffSpan * 0.52 + falls.cliffSpan * index / 15;
    return { theta, radius: falls.cliffRadius + 0.05 + Math.sin(index * 2.3) * 0.16, scale: 0.3 + ((index * 5) % 4) * 0.09 };
  }), [falls]);
  const ellipse = [falls.cliffScaleX, 1, falls.cliffScaleZ] as [number, number, number];
  return <group position={[falls.x, ISLAND_SURFACE_Y, falls.z]} rotation={[0, falls.yaw, 0]}>
    <group scale={ellipse}>
      {/* 半圓弧熔岩峭壁：上窄下寬、岩面起伏的開口弧牆，開口迎向入口廣場 */}
      <mesh position={[0, falls.cliffHeight / 2, 0]} geometry={cliffGeometry} castShadow receiveShadow>
        <meshStandardMaterial color={FUJI_COLORS.lava} roughness={0.99} flatShading side={THREE.DoubleSide} />
      </mesh>
      {/* 崖壁斑駁的岩層：沿弧線疊上不規則岩塊 */}
      {boulders.map((rock, index) => <mesh key={`falls-rock-${index}`} position={[Math.sin(rock.theta) * rock.radius, 0.18 + ((index * 3) % 5) * 0.16, Math.cos(rock.theta) * rock.radius]} rotation={[index * 0.4, index * 0.7, index * 0.3]} scale={[rock.scale, rock.scale * 0.8, rock.scale]} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 3 === 0 ? FUJI_COLORS.lavaWarm : FUJI_COLORS.lava} roughness={0.99} flatShading />
      </mesh>)}
      {/* 苔蘚：貼著崖面的翠綠斑塊 */}
      {mossPatches.map((patch, index) => <mesh key={`falls-moss-${index}`} position={[Math.sin(patch.theta) * patch.radius, patch.y, Math.cos(patch.theta) * patch.radius]} rotation={[0, patch.theta, 0]} scale={[patch.scale, patch.scale * 0.55, 0.07]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 2 ? FUJI_COLORS.moss : '#3f6b34'} roughness={0.98} flatShading />
      </mesh>)}
      {/* 崖頂茂密的翠綠樹林 */}
      {rimTrees.map((tree, index) => <group key={`falls-tree-${index}`} position={[Math.sin(tree.theta) * tree.radius, falls.cliffHeight - 0.04, Math.cos(tree.theta) * tree.radius]} scale={tree.scale}>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.045, 0.065, 0.34, 5]} /><meshStandardMaterial color="#4a3a2c" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.5, 0]} castShadow><coneGeometry args={[0.32, 0.64, 6]} /><meshStandardMaterial color={FUJI_COLORS.pine} roughness={0.96} flatShading /></mesh>
        <mesh position={[0, 0.82, 0]}><coneGeometry args={[0.21, 0.44, 6]} /><meshStandardMaterial color={FUJI_COLORS.pineLight} roughness={0.96} flatShading /></mesh>
      </group>)}
      {/* 絲絹水簾：十餘道銀白細流沿岩壁內側垂落，底部濺起白色水花 */}
      {streams.map((stream, index) => <group key={`falls-stream-${index}`} position={[Math.sin(stream.theta) * stream.radius, 0.72 + stream.height / 2, Math.cos(stream.theta) * stream.radius]} rotation={[0, stream.theta, 0]}>
        <mesh>
          <boxGeometry args={[stream.width, stream.height, 0.035]} />
          <meshStandardMaterial color={stream.bright ? '#ffffff' : '#dff7ff'} transparent opacity={stream.bright ? 0.92 : 0.76} roughness={0.16} metalness={0.1} emissive={night ? '#bfe9ff' : '#e6f8ff'} emissiveIntensity={night ? 0.75 : 0.28} toneMapped={false} />
        </mesh>
        <mesh position={[0, -stream.height / 2 + 0.06, 0.01]}>
          <sphereGeometry args={[stream.width * 1.9, 6, 5]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.4} depthWrite={false} />
        </mesh>
      </group>)}
      {/* 翡翠碧潭與潭面白沫 */}
      <group position={[0, 0, falls.pool.localZ]} scale={[1, 1, 0.9]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} receiveShadow>
          <circleGeometry args={[falls.pool.radius, 44]} />
          <meshStandardMaterial color="#0a7f6c" roughness={0.08} metalness={0.34} transparent opacity={0.97} emissive={night ? '#0a5c52' : '#0f9683'} emissiveIntensity={night ? 0.45 : 0.24} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <circleGeometry args={[falls.pool.radius * 0.66, 34]} />
          <meshStandardMaterial color="#33c9ad" transparent opacity={0.34} roughness={0.06} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[falls.pool.radius * 0.9, falls.pool.radius, 40]} />
          <meshStandardMaterial color="#eafcff" transparent opacity={0.4} roughness={0.5} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[falls.pool.radius - 0.05, falls.pool.radius + 0.16, 44]} />
          <meshStandardMaterial color={FUJI_COLORS.stoneDark} roughness={0.98} flatShading />
        </mesh>
      </group>
      {[-1.5, -0.85, -0.2, 0.45, 1.1].map((theta, index) => <mesh key={`foam-${theta}`} position={[Math.sin(theta) * (falls.streamRadius - 0.35), 0.06, Math.cos(theta) * (falls.streamRadius - 0.35) + falls.pool.localZ * 0.5]} scale={[0.3, 0.06, 0.22]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.5 - index * 0.04} roughness={0.7} depthWrite={false} />
      </mesh>)}
    </group>
  </group>;
}


/** 富士山山腰雲帶：多團輕柔半透明的白色浮雲緩緩環繞，取代原本的實體圓環。 */
function FujiCloudBelt() {
  const belt = useRef<THREE.Group>(null);
  const puffs = useMemo(() => Array.from({ length: FUJI_VOLCANO.cloudCount }, (_, index) => {
    const angle = (index / FUJI_VOLCANO.cloudCount) * Math.PI * 2 + (index % 2) * 0.24;
    const radius = FUJI_VOLCANO.cloudRadius + Math.sin(index * 1.7) * 0.32;
    return {
      x: Math.sin(angle) * radius,
      z: Math.cos(angle) * radius,
      y: FUJI_VOLCANO.cloudY + Math.sin(index * 2.3) * 0.32,
      scale: 0.72 + (index % 4) * 0.12,
    };
  }), []);
  useFrame(({ clock }) => { if (belt.current) belt.current.rotation.y = clock.elapsedTime * 0.035; });
  return <group ref={belt}>
    {puffs.map((puff, index) => <group key={`fuji-cloud-${index}`} position={[puff.x, puff.y, puff.z]}>
      {[[0, 0, 0, 1], [0.34, 0.12, 0.1, 0.72], [-0.3, -0.06, -0.12, 0.66]].map(([dx, dy, dz, size], sub) => <mesh key={`puff-${sub}`} position={[dx * puff.scale, dy * puff.scale, dz * puff.scale]} scale={[size * puff.scale * 1.5, size * puff.scale * 0.6, size * puff.scale * 1.15]}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={sub === 0 ? 0.4 : 0.28} roughness={1} depthWrite={false} />
      </mesh>)}
    </group>)}
  </group>;
}

/** 三保松原的黑松：微傾的樹幹與層層平展的松針。 */
function FujiBlackPine({ position, scale = 1, lean = 0 }: { position: [number, number, number]; scale?: number; lean?: number }) {
  return <group position={position} rotation={[0, 0, lean]} scale={scale}>
    <mesh position={[0, 0.5, 0]} rotation={[0, 0, lean * 0.6]} castShadow><cylinderGeometry args={[0.055, 0.09, 1.0, 6]} /><meshStandardMaterial color="#5a4636" roughness={0.95} flatShading /></mesh>
    {[0, 1, 2].map((index) => <mesh key={`pine-foliage-${index}`} position={[Math.sin(index * 1.9) * 0.14, 0.98 + index * 0.24, Math.cos(index * 2.4) * 0.1]} scale={[0.62 - index * 0.1, 0.2, 0.56 - index * 0.09]} castShadow>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color={index % 2 ? FUJI_COLORS.pine : FUJI_COLORS.pineLight} roughness={0.95} flatShading />
    </mesh>)}
  </group>;
}

/** 三保松原：左後方的砂濱、黑松林與駿河灣海岸線，與富士山遠景對望。 */
function MihoMatsubara() {
  const matsubara = FUJI_MIHO_MATSUBARA;
  const surfWidth = matsubara.surf.outerRadius - matsubara.surf.innerRadius;
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
      <ringGeometry args={[matsubara.beach.innerRadius, matsubara.beach.outerRadius, 34, 1, matsubara.beach.thetaStart, matsubara.beach.thetaLength]} />
      <meshStandardMaterial color="#e8d8b4" roughness={1} flatShading />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
      <ringGeometry args={[matsubara.surf.innerRadius, matsubara.surf.outerRadius, 34, 1, matsubara.beach.thetaStart, matsubara.beach.thetaLength]} />
      <meshStandardMaterial color="#2f8fb0" roughness={0.22} metalness={0.24} transparent opacity={0.9} />
    </mesh>
    {[0.32, 0.62, 0.9].map((ratio) => <mesh key={`surf-${ratio}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.034, 0]}>
      <ringGeometry args={[matsubara.surf.innerRadius + surfWidth * ratio - 0.05, matsubara.surf.innerRadius + surfWidth * ratio, 34, 1, matsubara.beach.thetaStart + 0.08, matsubara.beach.thetaLength - 0.16]} />
      <meshStandardMaterial color="#f2fbff" transparent opacity={0.42} roughness={0.6} depthWrite={false} />
    </mesh>)}
    {matsubara.pines.map((pine, index) => <FujiBlackPine key={`miho-pine-${index}`} position={[pine.x, ISLAND_SURFACE_Y, pine.z]} scale={pine.scale} lean={pine.lean} />)}
  </group>;
}

/** 富士山山頂奧宮：山體後方的岩丘與小社殿，與山頂打卡點共用座標。 */
function FujiSummitOkuMiya({ night }: { night: boolean }) {
  return <group position={[FUJI_SUMMIT_OKUMIYA.x, ISLAND_SURFACE_Y, FUJI_SUMMIT_OKUMIYA.z]}>
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow><coneGeometry args={[1.55, 0.7, 9]} /><meshStandardMaterial color="#4a6a94" roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.72, 0.82, 0.14, 8]} /><meshStandardMaterial color={FUJI_COLORS.stone} roughness={0.97} flatShading /></mesh>
    <mesh position={[0, 1.0, -0.1]} castShadow receiveShadow><boxGeometry args={[1.16, 0.62, 0.9]} /><meshStandardMaterial color={FUJI_COLORS.vermilion} roughness={0.86} flatShading /></mesh>
    <mesh position={[0, 1.02, 0.36]}><boxGeometry args={[0.56, 0.34, 0.04]} /><meshStandardMaterial color={night ? '#ffe6b8' : '#f8f2e2'} emissive={night ? NIGHT_AMBER : '#ffe4ad'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.12} roughness={0.88} /></mesh>
    <FujiRoof position={[0, 1.42, -0.1]} bottomRadius={1.15} topRadius={0.36} height={0.26} depthRatio={0.84} />
    <mesh position={[0, 1.58, -0.1]}><boxGeometry args={[0.7, 0.09, 0.16]} /><meshStandardMaterial color={FUJI_COLORS.roofDark} roughness={0.8} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`okumiya-cap-${side}`} position={[side * 0.36, 1.61, -0.1]}><boxGeometry args={[0.1, 0.15, 0.2]} /><meshStandardMaterial color="#d9b45a" metalness={0.6} roughness={0.32} /></mesh>)}
    {[-1, 1].map((side) => <FujiStoneLantern key={`okumiya-lantern-${side}`} position={[side * 1.0, 0.55, 0.55]} night={night} scale={0.72} />)}
  </group>;
}

/** 石板參道：由入口廣場放射到淺間大社與白絲瀑布。 */
function FujiStonePath({ from, to, width = 1.1 }: { from: [number, number]; to: [number, number]; width?: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return <group position={[(from[0] + to[0]) / 2, ISLAND_SURFACE_Y + 0.012, (from[1] + to[1]) / 2]} rotation={[0, yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial color="#cfc6b2" roughness={0.98} />
    </mesh>
  </group>;
}

/** 富士山本體：山麓石階、登山口明神大鳥居、山頂奧宮與山腰雲帶。 */
function FujiVolcano({ night }: { night: boolean }) {
  return <group>
    <mesh position={[0, 3.85, 0]} castShadow><coneGeometry args={[FUJI_VOLCANO.radius, FUJI_VOLCANO.height, 12, 5]} /><meshStandardMaterial color="#405a83" roughness={0.95} flatShading /></mesh>
    <JaggedSnowCap />
    <FujiCloudBelt />
    {/* 山麓參道石階：沿圓錐表面高度配置，不再埋入山體 */}
    {Array.from({ length: 7 }, (_, index) => {
      const y = 0.66 + index * 0.18;
      const surfaceZ = FUJI_VOLCANO.radius * (7.4 - y) / FUJI_VOLCANO.height;
      return <mesh key={`fuji-step-${index}`} position={[0, y, surfaceZ + 0.12]} castShadow>
        <boxGeometry args={[0.56, 0.12, 0.35]} />
        <meshStandardMaterial color="#c4b99e" roughness={0.94} />
      </mesh>;
    })}
    {/* 登山口明神大鳥居：全島僅存的第二座大鳥居 */}
    <FujiGrandTorii position={[0, ISLAND_SURFACE_Y, 3.8]} scale={0.86} night={night} />
    {/* 山頂奧宮與雲端神光 */}
    <group position={[0, 7.15, -0.1]} scale={0.58}>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[1, 0.6, 0.9]} /><meshStandardMaterial color="#f6ecd6" roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 0.74, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.15, 1, 0.95]}><coneGeometry args={[0.5, 0.28, 4]} /><meshStandardMaterial color="#b83f32" roughness={0.85} flatShading /></mesh>
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.03, 0.04, 0.18, 5]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.38, 0.46]}><boxGeometry args={[0.28, 0.34, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#5a4032'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    </group>
    <GlowingHalo position={[0, 8.75, 0]} />
    <GlowOrb position={[0, 7.4, 0]} color="#ffdf8a" size={0.46} />
  </group>;
}

/** 富士山島全景：中央富士山、左前方淺間大社、右前方白絲瀑布、左後方三保松原。 */
function ShizuokaFujiLandmark({ night }: { night: boolean }) {
  const toriiPoint = fujiShrinePoint(0, FUJI_ASAMA_SHRINE.torii.localZ);
  const poolFront = fujiFallsPoint(0, FUJI_SHIRAITO_FALLS.pool.localZ - FUJI_SHIRAITO_FALLS.pool.radius);
  return <group>
    <FujiVolcano night={night} />
    <AsamaTaishaShrine night={night} />
    <ShiraitoFalls night={night} />
    <FujiSummitOkuMiya night={night} />
    <MihoMatsubara />
    <FujiStonePath from={[-1.8, 9.3]} to={[toriiPoint.x + 0.2, toriiPoint.z - 0.2]} width={1.25} />
    <FujiStonePath from={[0.9, 9.1]} to={[poolFront.x + 0.3, poolFront.z + 0.3]} width={1.15} />
  </group>;
}

function Landmark({ item, theme, walkMode = false }: { item: (typeof islands)[number]; theme: WorldTheme; walkMode?: boolean }) {
  const radius = item.radius ?? 3.5;
  const night = theme === 'night';
  const windowEmissive = night ? NIGHT_AMBER : '#000000';
  const windowIntensity = night ? NIGHT_AMBER_INTENSITY : 0;
  const vermilion = '#b83f32';
  switch (item.landmarkType) {
    case 'fuji-shrine': return <ShizuokaFujiLandmark night={night} />;
    case 'fushimi-torii': return <KanaIslandScenery night={night} />;
    case 'itsukushima': return <group>
      <mesh position={[0, 0.7, -0.4]}><cylinderGeometry args={[2.4, 2.4, 0.12, 24]} /><meshStandardMaterial color="#77c9c5" transparent opacity={0.68} roughness={0.22} metalness={0.12} /></mesh>
      <Torii position={[0, 0.58, -0.4]} scale={1.68} />
      <group position={[2.45, 0.58, -1]}><mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.35, 0.55, 1.8, 8]} /><meshStandardMaterial color="#eee7d6" roughness={0.88} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.42 + i * 0.48, 0]}><torusGeometry args={[0.4 - i * 0.035, 0.12, 5, 10]} /><meshStandardMaterial color={i % 2 ? '#f5f0e7' : vermilion} /></mesh>)}<mesh position={[0, 1.9, 0]}><coneGeometry args={[0.39, 0.28, 6]} /><meshStandardMaterial color={vermilion} /></mesh></group>
      {[0.9, 1.35].map((r) => <mesh key={r} position={[0, 0.79, -0.4]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.025, 4, 30]} /><meshStandardMaterial color="#d8ffff" transparent opacity={0.7} /></mesh>)}
      <mesh position={[2.45, 1.32, -0.68]}><boxGeometry args={[0.22, 0.28, 0.22]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#e8dcc4'} emissive={windowEmissive} emissiveIntensity={windowIntensity} flatShading /></mesh>
    </group>;
    case 'himeji-castle': return <group>
      {[0, 1, 2].map((i) => <group key={i} position={[0, 0.58 + i * 0.72, 0]}><mesh position={[0, 0.36, 0]} castShadow><boxGeometry args={[2.45 - i * 0.55, 0.72, 2.1 - i * 0.5]} /><meshStandardMaterial color={i === 0 ? '#eee9dc' : '#fffaf0'} roughness={0.83} flatShading /></mesh><Roof position={[0, 0.91, 0]} width={1.62 - i * 0.32} /><mesh position={[0, 1.16, 0]}><coneGeometry args={[0.1, 0.28, 5]} /><meshStandardMaterial color="#d1a84e" metalness={0.32} roughness={0.5} /></mesh></group>)}
      {[0, 1, 2].flatMap((tier) => [-1, 1].map((side) => <mesh key={`castle-win-${tier}-${side}`} position={[side * (0.52 - tier * 0.1), 0.94 + tier * 0.72, 1.06 - tier * 0.25]}><boxGeometry args={[0.26, 0.3, 0.03]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#3d4652'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>))}
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.5, 0.82, 0.25]}><boxGeometry args={[0.58, 0.68, 0.72]} /><meshStandardMaterial color="#f7f2e8" roughness={0.9} /></mesh>)}
    </group>;
    case 'furano-flower': return <group>
      {['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'].map((color, row) => <group key={color} position={[-1.8 + row * 0.83, 0.63, 0]}><mesh scale={[0.22, 0.07, 2.55]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 0.14, -1.05 + i * 0.3]}><dodecahedronGeometry args={[0.13, 0]} /><meshStandardMaterial color={color} flatShading /></mesh>)}</group>)}
      <group position={[1.3, 0.58, -1.45]}><mesh position={[0, 0.46, 0]}><boxGeometry args={[1.35, 0.92, 1.1]} /><meshStandardMaterial color="#d9a77b" roughness={0.94} /></mesh><mesh position={[0, 0.5, 0.57]}><boxGeometry args={[0.34, 0.3, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#5b4a3a'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh><Roof position={[0, 1.12, 0]} width={1.08} color="#674b4b" /></group>
      <Windmill />
    </group>;
    case 'kinkakuji': return <FukuiDinosaurLandmark night={night} />;
    case 'nara-pagoda': return <group>
      {[0, 1, 2, 3, 4].map((i) => <group key={i} position={[0, 0.62 + i * 0.61, 0]}><mesh position={[0, 0.27, 0]}><boxGeometry args={[0.55 - i * 0.055, 0.56, 0.55 - i * 0.055]} /><meshStandardMaterial color="#8c493b" roughness={0.9} flatShading /></mesh><mesh position={[0, 0.56, 0]}><cylinderGeometry args={[1.18 - i * 0.17, 0.84 - i * 0.13, 0.13, 4]} /><meshStandardMaterial color="#3d3433" roughness={0.82} flatShading /></mesh></group>)}
      {[0, 1, 2, 3, 4].map((tier) => <mesh key={`pagoda-win-${tier}`} position={[0, 0.9 + tier * 0.61, (0.55 - tier * 0.055) / 2 + 0.02]}><boxGeometry args={[0.22, 0.26, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#4a2f26'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>)}
      {[-1, 1].map((side, i) => <Tree key={side} position={[side * 2.15, 0.58, i ? 1.3 : -1.1]} scale={1.12} maple />)}
      {[-1, 1].map((side) => <Tree key={`maple-${side}`} position={[side * 2.15, 0.58, side * 1.15]} scale={0.95} maple />)}
    </group>;
    case 'kawagoe-clock': return <group>
      <mesh position={[0, 1.15, 0]}><boxGeometry args={[1.3, 2.15, 1.1]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 2.37, 0]}><coneGeometry args={[1.12, 0.62, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 2.95, 0]}><coneGeometry args={[0.12, 0.65, 5]} /><meshStandardMaterial color="#51443b" /></mesh>
      <mesh position={[0, 1.25, 0.57]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1, 16]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#bc9b5f'} metalness={0.5} roughness={0.48} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.3, 0.58, -0.8]}><mesh position={[0, 0.45, 0]}><boxGeometry args={[1.25, 0.9, 1]} /><meshStandardMaterial color="#403837" roughness={1} /></mesh><mesh position={[0, 0.46, 0.51]}><boxGeometry args={[0.72, 0.34, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#2f2828'} emissive={windowEmissive} emissiveIntensity={windowIntensity} /></mesh><Roof position={[0, 1.05, 0]} width={0.95} color="#242d35" /></group>)}
    </group>;
    case 'shirakawa-house': return <ShirakawaVillage night={night} snowy={item.season === 'winter'} />;
    case 'fuji-tv': return <group>
      {/* 正後方：富士電視台鋼骨與銀色球體展望室 */}
      <FujiTvTower night={night} windowEmissive={windowEmissive} windowIntensity={windowIntensity} />
      {/* 左半區：御台場海濱公園木棧道、東京灣沙灘與海水 */}
      <OdaibaSeasidePark night={night} />
      <OdaibaLibertyStatue position={[ODAIBA_LIBERTY.x, ODAIBA_BOARDWALK.y, ODAIBA_LIBERTY.z]} rotation={ODAIBA_LIBERTY.rotation} />
      {/* 右半區：跨海彩虹大橋（橋面可直接走上展望端） */}
      <OdaibaRainbowBridge night={night} />
    </group>;
    case 'snow-corridor': return <group>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 1.75, 1.55, 0]} rotation={[0, 0, side * -0.035]}><boxGeometry args={[1.05, 2.25, 4.3]} /><meshStandardMaterial color="#f2f5f4" roughness={0.98} flatShading /></mesh>)}
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[1.9, 0.12, 4.1]} /><meshStandardMaterial color="#87939b" roughness={0.92} /></mesh>
      <mesh position={[0, 1.05, -2]}><boxGeometry args={[0.15, 1.4, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      <mesh position={[0, 1.84, -2]}><boxGeometry args={[0.85, 0.15, 0.15]} /><meshStandardMaterial color="#555c61" /></mesh>
      {/* 立山黑部沒有神社，入口不再擺放紅色鳥居 */}
      {item.hasShrine && <Torii position={[0, 0.62, 2.3]} scale={0.58} />}
    </group>;
    case 'arashiyama-bridge': return <BeppuJigokuLandmark night={night} />;
    case 'hakone-onsen': return <group>
      <mesh position={[0, 0.72, 0]} scale={[1.45, 0.19, 1.08]}><dodecahedronGeometry args={[1.25, 1]} /><meshStandardMaterial color="#73b8bd" roughness={0.28} metalness={0.12} /></mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return <mesh key={i} position={[Math.cos(a) * 1.72, 0.69, Math.sin(a) * 1.25]}><dodecahedronGeometry args={[0.35 + (i % 2) * 0.08, 0]} /><meshStandardMaterial color="#817d72" roughness={0.98} flatShading /></mesh>; })}
      <Steam position={[-0.35, 1.35, 0]} /><Steam position={[0.46, 1.42, 0.1]} />
      <group position={[1.85, 0.58, -1.35]} scale={0.66}>
        <mesh position={[0, 0.38, 0]}><boxGeometry args={[1.15, 0.76, 0.9]} /><meshStandardMaterial color="#8a6246" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.86, 0]}><boxGeometry args={[1.4, 0.12, 1.08]} /><meshStandardMaterial color="#3f4a4c" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.44, 0.47]}><boxGeometry args={[0.3, 0.5, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.9} /></mesh>
        {[-0.42, 0.42].map((x) => <mesh key={`onsen-win-${x}`} position={[x, 0.52, 0.47]}><boxGeometry args={[0.16, 0.3, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#f6efe0'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.4} /></mesh>)}
      </group>
      <Lantern position={[-2.1, 0.58, -1.2]} night={theme === 'night'} />
    </group>;
    case 'kenrokuen': return <group>
      {/* 入口正前方：金澤車站鼓門（つづみもん） */}
      <KanazawaTsuzumiGate night={night} />
      {/* 左前方：兼六園的霞ヶ池、内橋亭、徽軫燈籠與唐崎松雪吊 */}
      <KenrokuenGarden night={night} />
      {/* 右後方：東茶屋街的雙層木格柵町家、垂枝櫻與紅白燈籠 */}
      <HigashiChayaStreet night={night} />
      {/* 左後方：21 世紀美術館與彩色玻璃環 */}
      <Kanazawa21CMuseum night={night} />
      {/* 串連四大景區的雪白石板步道 */}
      <KanazawaSnowPaths />
    </group>;
    case 'energy-dome': return <group>
      {/* 高空能量防護罩巨蛋：半透明玻璃穹頂＋淡紫粉金霓虹經緯線 */}
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.88, 0.11, 6, 64]} />
        <meshStandardMaterial color="#ff9ad8" emissive="#ff3fa8" emissiveIntensity={2.1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.82, 0.045, 5, 56]} />
        <meshStandardMaterial color="#c9b6ff" emissive="#7f6bff" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <sphereGeometry args={[radius * 0.82, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#e9d4ff"
          transparent
          opacity={0.17}
          roughness={0.08}
          metalness={0.24}
          side={THREE.DoubleSide}
          emissive="#8f5cff"
          emissiveIntensity={0.3}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <sphereGeometry args={[radius * 0.825, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#e6b8ff" wireframe transparent opacity={0.24} toneMapped={false} depthWrite={false} />
      </mesh>
      {[0.28, 0.5, 0.7].map((ratio, index) => <mesh key={`dome-ring-${ratio}`} position={[0, 0.64 + radius * 0.82 * ratio, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.82 * Math.sqrt(1 - ratio * ratio), 0.035, 5, 48]} />
        <meshBasicMaterial color={['#ff9ad8', '#b9a5ff', '#ffd8a6'][index]} transparent opacity={0.6} toneMapped={false} />
      </mesh>)}
      {/* 防護罩內隱約可見的主舞台與巨型金色麥克風 */}
      <mesh position={[0, 0.78, -radius * 0.12]} castShadow>
        <boxGeometry args={[radius * 0.52, 0.36, radius * 0.28]} />
        <meshStandardMaterial color="#2c1c4c" roughness={0.6} metalness={0.35} />
      </mesh>
      <group position={[0, 0.9, -radius * 0.12]}>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.14, 0.2, 2.1, 10]} />
          <meshStandardMaterial color="#f6d06a" metalness={0.9} roughness={0.2} emissive="#a97a17" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[0.44, 16, 12]} />
          <meshStandardMaterial color="#ffe08a" metalness={0.95} roughness={0.15} emissive="#c8952a" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[0.48, 12, 8]} />
          <meshBasicMaterial color="#ffe9b0" wireframe transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      <DomeLightBeams radius={radius} />
      <GlowOrb position={[0, radius * 0.5, 0]} color="#ff9ad8" size={0.5} />
    </group>;
    case 'japan-map': return <GeographyHologramLandmark walkMode={walkMode} />;
    case 'shrine-goshuin': return <ShrineLandmark walkMode={walkMode} night={night} />;
    case 'craft-workshops':
      // 石基壇與石階高度由 islandLayout.getCraftsTerrainHeight 決定，地標不再額外縮放，
      // 讓角色走上去的 Y 座標與實際幾何完全一致。
      return <CraftWorkshopLandmark night={night} />;
    case 'canal': return <group scale={Math.max(1, radius / 6)}>
      {/* 四季彩運河島：狹長藍色水道、和風小木橋與四季樹影 */}
      <mesh position={[0, 0.63, 0]}><boxGeometry args={[1.7, 0.08, 8.6]} /><meshStandardMaterial color="#5fb7cd" roughness={0.2} metalness={0.35} /></mesh>
      {[-3.5, -1.3, 1.1, 3.4].map((z) => <group key={`canal-bridge-${z}`} position={[0, 0.68, z]}>
        <mesh><boxGeometry args={[3.1, 0.1, 0.4]} /><meshStandardMaterial color="#a9734b" roughness={0.9} flatShading /></mesh>
        {[-1.45, 1.45].map((x) => <mesh key={x} position={[x, 0.18, 0]}><boxGeometry args={[0.06, 0.36, 0.06]} /><meshStandardMaterial color="#8c3c32" /></mesh>)}
      </group>)}
      {[-1, 1].map((side) => <group key={`canal-bank-${side}`}>
        {[-3.6, -1.8, 0.2, 2.0, 3.7].map((z, index) => <group key={z} position={[side * 2.05, 0.62, z]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.07, 0.1, 0.9, 5]} /><meshStandardMaterial color="#7a5540" /></mesh>
          <mesh position={[0, 1.05, 0]}><icosahedronGeometry args={[0.52, 0]} /><meshStandardMaterial color={index % 2 ? '#f0a8bd' : side > 0 ? '#e8c23c' : '#c64c32'} flatShading /></mesh>
        </group>)}
      </group>)}
      {[-3.6, 3.7].map((z) => <mesh key={`canal-lantern-${z}`} position={[0, 0.9, z]}>
        <sphereGeometry args={[0.14, 8, 6]} />
        <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={1.2} />
      </mesh>)}
    </group>;
    default: return null;
  }
}

/**
 * 廣島宮島・彌山：放大約 2 倍的山體、正面石階、環山斜坡與山頂木造瞭望台。
 * 山體半徑、階高與平台高度全部取自 islandLayout 的 MIYAJIMA_* 常數，
 * 角色與 NPC 的站立高度則由 getMiyajimaTerrainHeight 回傳，兩者同源不穿模。
 */
function MiyajimaMountain({ night, onVisit }: { night: boolean; onVisit: () => void }) {
  const [cx, cz] = MIYAJIMA_OFFSET;
  const rise = MIYAJIMA_SUMMIT_Y - ISLAND_SURFACE_Y;
  const stairSpan = MIYAJIMA_BASE_RADIUS - MIYAJIMA_SUMMIT_RADIUS;
  const stepDepth = stairSpan / MIYAJIMA_STAIR_STEPS;
  const stepRise = rise / MIYAJIMA_STAIR_STEPS;
  const stairOuter = MIYAJIMA_BASE_RADIUS + MIYAJIMA_STAIR_OUTSET;
  const stairInner = MIYAJIMA_SUMMIT_RADIUS + MIYAJIMA_STAIR_OUTSET;
  const trees = useMemo(() => {
    const items: { x: number; z: number; y: number; scale: number }[] = [];
    for (let index = 0; index < 10; index += 1) {
      const angle = 0.9 + index * 0.6283;
      const distance = MIYAJIMA_BASE_RADIUS * (0.46 + (index % 3) * 0.14);
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      // 石階走廊與山頂平台一律不種樹，避免松樹從階梯中間或瞭望台長出來。
      if (z > -0.35 && Math.abs(x) < MIYAJIMA_STAIR_HALF_WIDTH + 0.9) continue;
      if (Math.hypot(x, z) < MIYAJIMA_SUMMIT_RADIUS + 0.3) continue;
      items.push({ x, z, y: getMiyajimaTerrainHeight(cx + x, cz + z) - ISLAND_SURFACE_Y, scale: 0.5 + (index % 3) * 0.07 });
    }
    return items;
  }, [cx, cz]);
  return <group position={[cx, ISLAND_SURFACE_Y, cz]} onClick={(event) => { event.stopPropagation(); onVisit(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    {/* 山體：截頭圓錐的側面斜率與 getMiyajimaTerrainHeight 完全一致，山腳貼齊地面 */}
    <mesh position={[0, rise / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[MIYAJIMA_SUMMIT_RADIUS - 0.04, MIYAJIMA_BASE_RADIUS - 0.04, rise, 9, 1]} />
      <meshStandardMaterial color="#4f7a4f" roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[MIYAJIMA_BASE_RADIUS + 0.2, 20]} />
      <meshStandardMaterial color="#6a9459" roughness={0.98} flatShading />
    </mesh>
    {trees.map((tree, index) => <Tree key={`miyajima-tree-${index}`} position={[tree.x, tree.y, tree.z]} scale={tree.scale} />)}
    {/*
      正面石階：整條走廊沿 +Z 外推 MIYAJIMA_STAIR_OUTSET，
      每一階的踏面都完整落在山體多邊形之外，山壁不會從階梯中間穿出來。
    */}
    {Array.from({ length: MIYAJIMA_STAIR_STEPS }, (_, index) => {
      const outer = stairOuter - index * stepDepth;
      const inner = outer - stepDepth;
      const topY = (index + 1) * stepRise;
      const height = stepRise + 0.55;
      return <group key={`miyajima-step-${index}`}>
        <mesh position={[0, topY - height / 2, (outer + inner) / 2]} castShadow receiveShadow>
          <boxGeometry args={[MIYAJIMA_STAIR_HALF_WIDTH * 2 + 0.12, height, stepDepth + 0.02]} />
          <meshStandardMaterial color={index % 2 ? '#d5cebd' : '#c7c0ae'} roughness={0.96} flatShading />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`miyajima-step-wall-${side}`} position={[side * (MIYAJIMA_STAIR_HALF_WIDTH + 0.1), topY - 0.12, (outer + inner) / 2]} castShadow>
          <boxGeometry args={[0.12, 0.26, stepDepth + 0.02]} />
          <meshStandardMaterial color="#8d8779" roughness={0.98} flatShading />
        </mesh>)}
      </group>;
    })}
    {/* 石階口與山頂平台之間的頂部平台，避免最後一階與山頂之間出現缺口 */}
    <mesh position={[0, rise - 0.3, (stairInner + MIYAJIMA_SUMMIT_RADIUS) / 2]} castShadow receiveShadow>
      <boxGeometry args={[MIYAJIMA_STAIR_HALF_WIDTH * 2 + 0.12, 0.6, stairInner - MIYAJIMA_SUMMIT_RADIUS + 0.3]} />
      <meshStandardMaterial color="#c7c0ae" roughness={0.96} flatShading />
    </mesh>
    {/* 山頂平台與木造瞭望台 */}
    <mesh position={[0, rise + 0.02, 0]} receiveShadow>
      <cylinderGeometry args={[MIYAJIMA_LOOKOUT_RADIUS, MIYAJIMA_LOOKOUT_RADIUS, 0.1, 14]} />
      <meshStandardMaterial color="#b3854f" roughness={0.92} flatShading />
    </mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      return <mesh key={`lookout-post-${index}`} position={[Math.cos(angle) * (MIYAJIMA_LOOKOUT_RADIUS - 0.08), rise + 0.28, Math.sin(angle) * (MIYAJIMA_LOOKOUT_RADIUS - 0.08)]} castShadow>
        <boxGeometry args={[0.06, 0.44, 0.06]} />
        <meshStandardMaterial color="#7d5a38" roughness={0.94} flatShading />
      </mesh>;
    })}
    {[rise + 0.5, rise + 0.34].map((y) => <mesh key={`lookout-rail-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[MIYAJIMA_LOOKOUT_RADIUS - 0.08, 0.035, 5, 26]} />
      <meshStandardMaterial color="#8f6a44" roughness={0.9} flatShading />
    </mesh>)}
    <group position={[0, rise + 0.06, -0.5]}>
      {[-0.3, 0.3].map((x) => [-0.22, 0.22].map((z) => <mesh key={`hut-post-${x}-${z}`} position={[x, 0.42, z]} castShadow>
        <boxGeometry args={[0.07, 0.84, 0.07]} />
        <meshStandardMaterial color="#6d4d31" roughness={0.94} flatShading />
      </mesh>))}
      <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.66, 0.34, 4]} />
        <meshStandardMaterial color="#4b3a2c" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.56, 0.4, 0.02]} />
        <meshStandardMaterial color={night ? '#ffe9c4' : '#e9dcc2'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} />
      </mesh>
    </group>
    {[-0.56, 0.56].map((x) => <Lantern key={`miyajima-lantern-${x}`} position={[x, rise + 0.06, 0.56]} night={night} />)}
    {night && <pointLight position={[0, rise + 1.2, 0]} color={NIGHT_AMBER} intensity={1.8} distance={6} decay={1.8} />}
  </group>;
}

/** 彌山山頂展望台的景點光球與打卡標籤（位於瞭望台上方）。 */
function MiyajimaSummitMarker({ spot, visited, onVisit }: { spot: IslandSpot; visited: boolean; onVisit: () => void }) {
  const marker = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (marker.current) marker.current.position.y = MIYAJIMA_SUMMIT_Y + 1.95 + Math.sin(clock.elapsedTime * 1.9) * 0.08; });
  return <group position={[MIYAJIMA_OFFSET[0], 0, MIYAJIMA_OFFSET[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    <group ref={marker} position={[0, MIYAJIMA_SUMMIT_Y + 1.95, 0]}>
      <mesh>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} toneMapped={false} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.19, 0.025, 5, 16]} />
        <meshBasicMaterial color={visited ? '#fde68a' : '#bae6fd'} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.38, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}>
        <span className={`${SPOT_LANDMARK_CLASS} ${visited ? 'visited' : ''}`} title={spot.name}>
          <GameIcon name="camera" size={12} />
          {visited ? <GameIcon name="check" size={11} /> : null}
          <span className="spot-name-text">{spot.name}</span>
        </span>
      </Html>
    </group>
  </group>;
}

function Steam({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = position[1] + (clock.elapsedTime % 3) * 0.2; ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.7 + position[0]) * 0.12; } });
  return <group ref={ref} position={position}>{[0, 1, 2].map((i) => <mesh key={i} position={[i * 0.16, i * 0.16, 0]} scale={0.25 + i * 0.04}><icosahedronGeometry args={[0.45, 1]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.23 - i * 0.04} roughness={1} depthWrite={false} /></mesh>)}</group>;
}

function KyotoSlopePortal({ modalOpen, onEnter }: { modalOpen: boolean; onEnter: () => void }) {
  const halo = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!halo.current) return;
    halo.current.rotation.y += delta * 0.6;
    halo.current.position.y = 1.15 + Math.sin(clock.elapsedTime * 1.6) * 0.06;
  });
  return <group position={[KYOTO_SLOPE_PORTAL_OFFSET[0], 0.58, KYOTO_SLOPE_PORTAL_OFFSET[1]]}
    onClick={(event) => { event.stopPropagation(); playPortalWarp(); onEnter(); }}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.72, 0.95, 36]} />
      <meshBasicMaterial color="#ffd9a0" transparent opacity={0.62} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.72, 32]} />
      <meshBasicMaterial color="#ffb35c" transparent opacity={0.22} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={halo} position={[0, 1.15, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.055, 6, 40]} /><meshStandardMaterial color="#ffe6b0" emissive="#ffab3d" emissiveIntensity={2.2} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.03, 5, 32]} /><meshStandardMaterial color="#fff6d8" emissive="#ffd27a" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    <GlowOrb position={[0, 1.15, 0]} color="#ffc46b" size={0.46} />
    <Html position={[0, 2.45, 0]} center distanceFactor={17} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); playPortalWarp(); onEnter(); }}><GameIcon name="torii" size={14} /> 進入二年坂・三年坂老街</button>
    </Html>
  </group>;
}

function TransferGate({ modalOpen, onOpenPortal }: { modalOpen: boolean; onOpenPortal: () => void }) {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (ring.current) ring.current.rotation.y += delta * 0.35; });
  return <group position={[-40, 0.7, 11]} onClick={(e) => { e.stopPropagation(); playPortalWarp(); onOpenPortal(); }}>
    <mesh position={[0, -0.44, 0]}><boxGeometry args={[3.8, 0.45, 2.4]} /><meshStandardMaterial color="#80573c" flatShading /></mesh>
    {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 0.45, -0.6]}><cylinderGeometry args={[0.12, 0.15, 1.8, 5]} /><meshStandardMaterial color="#9a6448" flatShading /></mesh>)}
    <group ref={ring} position={[0, 2.15, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.85, 0.1, 6, 32]} /><meshStandardMaterial color="#66e3ef" emissive="#24cde4" emissiveIntensity={1.6} /></mesh><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.3, 0.04, 5, 28]} /><meshStandardMaterial color="#9ceeff" emissive="#43d5ff" emissiveIntensity={2} /></mesh></group>
    <GlowOrb position={[0, 1.8, 0]} color="#56d8f2" size={0.62} />
    <Html position={[0, 4.5, 0]} center distanceFactor={22} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button type="button" className={`portal-label portal-trigger ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(e) => { e.stopPropagation(); playPortalWarp(); onOpenPortal(); }}><GameIcon name="bolt" size={14} /> 港口 · 群島傳送陣</button>
    </Html>
  </group>;
}

function Windmill() {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (rotor.current) rotor.current.rotation.z += delta * 0.65; });
  return <group position={[-0.5, 0.5, -0.45]}>
    <mesh position={[0, 0.42, 0]}><coneGeometry args={[0.2, 0.85, 5]} /><meshStandardMaterial color="#eee4d0" /></mesh>
    <group ref={rotor} position={[0, 0.85, 0]}>{[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) =>
      <mesh key={angle} position={[Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0]} rotation={[0, 0, angle]}>
        <boxGeometry args={[0.56, 0.09, 0.06]} /><meshStandardMaterial color="#fff3dd" />
      </mesh>)}</group>
  </group>;
}

function Lighthouse({ theme }: { theme: WorldTheme }) {
  const spin = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame((_, delta) => { if (spin.current) spin.current.rotation.y += delta * 0.6; });
  return <group position={[0.5, 0.5, 0]}>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.13, 0.2, 0.68, 6]} /><meshStandardMaterial color="#f3ead8" emissive={night ? '#ffb847' : '#000'} emissiveIntensity={night ? 1.4 : 0} /></mesh>
    <mesh position={[0, 0.72, 0]}><coneGeometry args={[0.2, 0.18, 6]} /><meshStandardMaterial color="#d46d55" /></mesh>
    {night && <GlowOrb position={[0, 0.7, 0]} color="#ffd46b" size={0.26} />}
    <group ref={spin} position={[0, 0.63, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.82, 0, 0]}>
        <coneGeometry args={[0.45, 1.7, 7, 1, true]} />
        <meshBasicMaterial color="#ffe28a" transparent opacity={night ? 0.32 : 0.06} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  </group>;
}

function Bunny({ phase, onInteract, tapEnabled = true }: { phase: number; onInteract: () => void; tapEnabled?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.45 + phase;
    ref.current.position.x = -0.15 + Math.sin(t) * 0.48;
    ref.current.position.y = 0.55 + Math.abs(Math.sin(t * 2)) * 0.06;
    ref.current.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
  });
  return <group ref={ref} scale={0.38} onClick={tapEnabled ? (event) => { event.stopPropagation(); onInteract(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.25, 0]}><dodecahedronGeometry args={[0.34, 0]} /><meshStandardMaterial color="#f4eee4" flatShading /></mesh>
    <mesh position={[0.23, 0.51, 0]}><icosahedronGeometry args={[0.22, 0]} /><meshStandardMaterial color="#fff8ee" /></mesh>
    <mesh position={[0.12, 0.8, -0.08]}><capsuleGeometry args={[0.05, 0.32, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
    <mesh position={[0.29, 0.78, 0.08]}><capsuleGeometry args={[0.05, 0.28, 3, 4]} /><meshStandardMaterial color="#f5efe4" /></mesh>
  </group>;
}

export const NPC_LINES: Record<string, string[]> = {
  'kana-island': ['こんにちは！五十音は「行」より一音ずつ声に出すと覚えやすいよ。', '「は・へ・を」は助詞のときと読み方が変わるから要注意！'],
  'particle-island': ['いらっしゃい！場所の動作なら「で」、到着点なら「に」が基本だよ。', '助詞は文の主役や視点を決める小さな道しるべです。'],
  'reason-island': ['いらっしゃい！「から」は主觀、「ので」は較委婉的理由表達。', '「ゆえに」は書面語；「ばかりに」常帶有後悔的語氣喔。'],
  'keigo-island': ['ようこそ！對方的動作用尊敬語，自己的動作用謙讓語。', '商務場合先確認動作主體，再選擇敬語形式。'],
};

const TOWN_NPC_LOOKS: Record<'miko' | 'villager', CharacterAppearance> = {
  miko: {
    headwear: 'none',
    hairStyle: 'bob',
    hairColor: 'charcoal',
    skinTone: 'porcelain',
    eyeStyle: 2,
    eyebrowStyle: 2,
    mouthStyle: 1,
    eyeColor: 'deep-brown',
    outfit: 'miko',
    shirtColor: '#b9433c',
    pet: 'none',
  },
  villager: {
    headwear: 'headband',
    hairStyle: 'short',
    hairColor: 'chestnut',
    skinTone: 'warm',
    eyeStyle: 1,
    eyebrowStyle: 3,
    mouthStyle: 2,
    eyeColor: 'deep-brown',
    outfit: 'indigo-haori',
    shirtColor: '#334b78',
    pet: 'none',
  },
};

function TownNpc({ position, kind, onSpeak, tapEnabled = true }: { position: [number, number, number]; kind: 'miko' | 'villager'; onSpeak: () => void; tapEnabled?: boolean }) {
  return <group position={position} onClick={tapEnabled ? (event) => { event.stopPropagation(); onSpeak(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <CharacterModel appearance={TOWN_NPC_LOOKS[kind]} scale={0.82} />
  </group>;
}

function DailyBottle({ position, onOpen, modalOpen, tapEnabled = true }: { position: [number, number, number]; onOpen: () => void; modalOpen: boolean; tapEnabled?: boolean }) {
  const glow = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (glow.current) { glow.current.rotation.y += 0.008; glow.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * 0.09; } });
  return <group ref={glow} position={position} onClick={tapEnabled ? (event) => { event.stopPropagation(); onOpen(); } : undefined} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
    <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI]}><cylinderGeometry args={[0.16, 0.23, 0.55, 7]} /><meshStandardMaterial color="#4cb6c5" roughness={0.34} metalness={0.16} emissive="#23a9bc" emissiveIntensity={0.55} /></mesh>
    <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.09, 0.09, 0.17, 6]} /><meshStandardMaterial color="#c58d49" roughness={0.7} /></mesh>
    <mesh position={[0, 0.03, 0]}><torusGeometry args={[0.45, 0.045, 5, 20]} /><meshStandardMaterial color="#ffe27a" emissive="#ffcf42" emissiveIntensity={1.8} /></mesh>
    <Html position={[0, 1.05, 0]} center distanceFactor={12} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}><span className={`daily-bottle-label ${WORLD_FLOAT_LABEL_CLASS}`}><GameIcon name="bottle" size={12} /> 今日漂流瓶</span></Html>
  </group>;
}

function MasteryCrown({ y }: { y: number }) {
  return <group position={[0, y, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.045, 5, 24]} /><meshStandardMaterial color="#ffd868" emissive="#eab938" emissiveIntensity={1.45} metalness={0.35} roughness={0.34} /></mesh>
    {[-0.45, 0, 0.45].map((x, i) => <mesh key={x} position={[x, 0.22 + (i === 1 ? 0.1 : 0), 0]}><coneGeometry args={[0.17, 0.42, 5]} /><meshStandardMaterial color="#f8ce58" emissive="#d89923" emissiveIntensity={0.65} metalness={0.35} /></mesh>)}
  </group>;
}


/** 海外秘境的雲霧光環 */
function SecretCloudHalo({ radius, unlocked }: { radius: number; unlocked: boolean }) {
  const ring = useRef<THREE.Group>(null);
  const puffs = useMemo(() => Array.from({ length: 12 }, (_, index) => ({
    angle: (index / 12) * Math.PI * 2,
    distance: radius * (1.02 + (index % 3) * 0.05),
    y: 0.35 + (index % 4) * 0.22,
    size: 0.7 + (index % 3) * 0.18,
  })), [radius]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.y = clock.elapsedTime * 0.1;
    ring.current.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.12;
  });
  return <group ref={ring}>
    {puffs.map((puff, index) => <mesh key={index} position={[Math.cos(puff.angle) * puff.distance, puff.y, Math.sin(puff.angle) * puff.distance]} scale={puff.size}>
      <dodecahedronGeometry args={[1.05, 0]} />
      <meshStandardMaterial color={unlocked ? '#ffeaf3' : '#e6edf7'} transparent opacity={0.5} roughness={1} depthWrite={false} flatShading />
    </mesh>)}
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.8, 0]}>
      <torusGeometry args={[radius * 1.14, 0.1, 6, 48]} />
      <meshStandardMaterial color={unlocked ? '#ffd6e7' : '#c9d8ea'} emissive={unlocked ? '#ffb3d1' : '#9fb8d4'} emissiveIntensity={0.9} transparent opacity={0.75} />
    </mesh>
  </group>;
}

export type IslandViewProps = {
  item: (typeof islands)[number];
  index?: number;
  onTravel: (id: string) => void;
  theme: WorldTheme;
  completion?: number;
  dailyBottleVisible?: boolean;
  onOpenBottle?: () => void;
  npcConversation?: { islandId: string; line: string } | null;
  onNpcSpeak?: (id: string) => void;
  onPetInteract?: () => void;
  visitedSpotIds?: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  modalOpen?: boolean;
  shop?: IslandShop;
  onOpenShop?: (id: string) => void;
  mobile?: boolean;
  /** 觀光模式：把整座島搬到原點、關閉漂浮動畫 */
  positionOverride?: [number, number, number];
  float?: boolean;
  showLabel?: boolean;
  onGroundClick?: (x: number, z: number) => void;
  onEnterWalk?: (id: string) => void;
  /** 走入京都島的傳送光圈時，切換到二年坂・三年坂獨立沙盒場景 */
  onEnterKyotoSlope?: () => void;
  /** 觀光模式：在特產店與主建築旁保留 2 盞柔和暖光點光源 */
  nightGlow?: boolean;
  /** 無橋秘境尚未取得通行證 */
  locked?: boolean;
  /** 單島觀光模式：文化島地標使用可步行的戶外場景版本 */
  walkMode?: boolean;
};

export function IslandView({ item, index = 0, onTravel, theme, completion = 0, dailyBottleVisible = false, onOpenBottle, npcConversation = null, onNpcSpeak, onPetInteract, visitedSpotIds = [], onVisitSpot, modalOpen = false, shop, onOpenShop, mobile = false, positionOverride, float = true, showLabel = true, onGroundClick, onEnterWalk, onEnterKyotoSlope, nightGlow = false, locked = false, walkMode = false }: IslandViewProps) {
  const root = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [x, y, z] = positionOverride ?? item.position;
  const radius = item.radius ?? 3.5;
  const foundation = item.region === 'foundation';
  const seasonStyle = SEASON_STYLE[item.season];
  const mastered = completion >= 100;
  const dimmed = completion === 0;
  const hasGuide = Object.prototype.hasOwnProperty.call(NPC_LINES, item.id);
  const night = theme === 'night';
  const natural = isNaturalIsland(item.id);
  const shopSpot = shop ? islandShopPosition(radius, item) : null;
  // 京都島的打卡點改用島上三大景點分區的實際座標，與碰撞箱、步道共用同一份資料。
  const spots = useMemo(() => resolveIslandSpots(item), [item]);
  const [guideX, guideZ] = islandNpcPosition(radius, item);
  const naturalSpotSet = useMemo(() => new Set(item.spots.map((spot) => spot.id)), [item.spots]);
  // 手機觸控模式：關閉 3D 建築／景點的遠距離點擊，只保留頭頂 2D 浮動標籤與右下角情境大按鈕。
  const tapVisit = (spot: IslandSpot) => { if (!mobile) onVisitSpot(spot); };
  const groundTint = useMemo(() => {
    if (!night) return seasonStyle.grass;
    return `#${new THREE.Color(seasonStyle.grass).multiplyScalar(0.46).lerp(new THREE.Color('#2c4a6b'), 0.3).getHexString()}`;
  }, [night, seasonStyle.grass]);
  useFrame(({ clock }) => { if (root.current) root.current.position.y = y + (float ? Math.sin(clock.elapsedTime * 0.8 + index) * 0.13 : 0); });
  const grand = item.id === 'n1-challenge-island';
  // 只有真的有神社地標的島嶼才會在入口廣場旁立紅色鳥居；
  // 地標本身已自帶鳥居的島嶼（京都千本鳥居、宮島海上大鳥居、富士淺間、神社島、別府入口鳥居）不重複擺放。
  const entranceTorii = Boolean(item.hasShrine) && !['fushimi-torii', 'itsukushima', 'fuji-shrine', 'shrine-goshuin', 'arashiyama-bridge'].includes(item.landmarkType);
  return <NightModeContext.Provider value={night && !natural}>
  <group ref={root} position={[x, y, z]} scale={float ? [1, 0.94 + (index % 3) * 0.07, 1] : [1, 1, 1]}
    onClick={(event) => {
      event.stopPropagation();
      if (mobile) return;
      if (onGroundClick) { onGroundClick(event.point.x, event.point.z); return; }
      playIslandTap();
      onTravel(item.id);
    }}
    onDoubleClick={mobile ? undefined : (event) => { event.stopPropagation(); onEnterWalk?.(item.id); }}
    onPointerOver={(event) => { event.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto'; }}>
    {/* 島體基座：草地直接鋪在岩層圓柱上，中央不再有多餘的低面數錐體山丘 */}
    <mesh position={[0, 0.02, 0]} castShadow receiveShadow><cylinderGeometry args={[radius * 0.91, radius * 1.07, 0.72, 10, 2]} /><meshStandardMaterial color={item.season === 'winter' ? '#a8c1cc' : item.season === 'autumn' ? '#a38354' : foundation ? '#92785d' : '#77718f'} flatShading roughness={0.94} /></mesh>
    <mesh position={[0, 0.43, 0]} castShadow receiveShadow><cylinderGeometry args={[radius, radius, 0.24, 12]} /><meshStandardMaterial color={dimmed ? '#64716f' : groundTint} flatShading roughness={0.94} emissive={mastered ? '#b48c32' : natural && night ? '#3d5a86' : '#000000'} emissiveIntensity={mastered ? 0.16 : natural && night ? 0.24 : 0} /></mesh>
    {item.hidden && item.landmarkType !== 'energy-dome' && <SecretCloudHalo radius={radius} unlocked={!locked} />}
    {item.landmarkType !== 'energy-dome' && <SeasonalLandscaping season={item.season} radius={radius} spots={spots} night={night} groundDetail={item.id === 'keigo-island' ? 4 : 14} avoid={item.id === 'voice-island' ? BEPPU_SEASONAL_AVOID : undefined} treeAvoid={item.landmarkType === 'fuji-shrine' ? FUJI_MIHO_MATSUBARA.treeAvoid : undefined} />}
    {/* 別府島的步道、池畔與溪谷全部由地標自繪，不再疊加通用造景水池。 */}
    {item.landmarkType !== 'shrine-goshuin' && item.landmarkType !== 'japan-map' && item.landmarkType !== 'fuji-shrine' && !['kana-island', 'keigo-island', 'conjecture-island', 'voice-island'].includes(item.id) && <IslandPathwork radius={radius} spots={spots} naturalSpotIds={natural ? naturalSpotSet : NATURAL_SPOT_IDS} />}
    {spots.map((spot) => {
      if (spot.id === 'particle-spot-2') {
        return <group key={spot.id}>
          <MiyajimaMountain night={night} onVisit={() => tapVisit(spot)} />
          <MiyajimaSummitMarker spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} />
        </group>;
      }
      if (item.id === 'kana-island') {
        return <KanaSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} />;
      }
      if (item.id === 'reason-island') {
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])}>
          <FukuiSpotProp spotId={spot.id} night={night} />
        </ThemedSpotMarker>;
      }
      if (item.id === 'voice-island') {
        // 海地獄、金鱗湖與九重夢大吊橋各只有一座，實體模型由島嶼地標提供，打卡點僅標示位置。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      if (item.id === 'keigo-island' || item.id === 'conjecture-island') {
        // 兼六園與台場的實景（霞ヶ池、雪吊松、自由女神、彩虹大橋）全部由地標提供，
        // 打卡點只標示位置，避免同一座水池／燈籠／雕像在島上重複出現。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      if (item.landmarkType === 'craft-workshops') {
        // 職人島的打卡點貼齊島嶼草地地表：石階／基壇高度只給角色站立使用，
        // 若跟著 getCraftsTerrainHeight 抬高，直徑 4.8 單位的圓形石板地會浮在半空。
        return <SpotLandmarkMesh key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={ISLAND_SURFACE_Y} districtRadius={1.35} />;
      }
      if (item.landmarkType === 'fuji-shrine') {
        // 淺間大社、白絲瀑布與山頂奧宮的實景全部由富士山島地標提供，
        // 打卡點只標示位置，島上不再出現重複的迷你紅鳥居與黑色方塊碑。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      return <SpotLandmarkMesh key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
    })}
    {!natural && item.landmarkType !== 'energy-dome' && !['keigo-island', 'conjecture-island'].includes(item.id) && [[-radius * 0.78, 0.58, -radius * 0.04], [radius * 0.78, 0.58, -radius * 0.04]].map((position, i) => <Lantern key={`season-lantern-${i}`} position={position as [number, number, number]} night={night || mastered} />)}
    {natural && night && <Fireflies position={[0, 0.62, 0]} radius={radius * 0.7} count={mobile ? 12 : 22} />}
    {night && item.spots.filter((spot) => isNaturalSpot(spot.id)).map((spot) => <Fireflies key={`firefly-${spot.id}`} position={[spot.offset[0], 0.6, spot.offset[1]]} radius={2.1} count={10} />)}
    {night && nightGlow && <>
      <pointLight position={[0, 2.4, radius * 0.32]} color={NIGHT_AMBER} intensity={2.6} distance={radius * 1.6} decay={1.7} />
      {shopSpot && <pointLight position={[shopSpot[0], 1.35, shopSpot[1]]} color={NIGHT_AMBER} intensity={1.8} distance={radius * 0.9} decay={1.7} />}
    </>}
    <Landmark item={item} theme={theme} walkMode={walkMode} />
    {!walkMode && entranceTorii && <Torii position={[0, 0.58, radius * 0.72]} scale={1.05} />}
    {/* 傳送光圈只在「登島觀光漫遊」的京都島內出現：先逛千本鳥居與十石舟，再走進光圈進入二年坂沙盒 */}
    {walkMode && item.id === 'kana-island' && onEnterKyotoSlope && <KyotoSlopePortal modalOpen={modalOpen} onEnter={onEnterKyotoSlope} />}
    {item.landmarkType !== 'energy-dome' && <SeasonalParticles season={item.season} radius={radius} theme={theme} mobile={mobile} />}
    {item.landmarkType === 'nara-pagoda' && <FallingLeaves />}
    {['kana-island', 'reason-island', 'adjective-island', 'onomatopoeia-island'].includes(item.id) && <Bunny phase={index} onInteract={() => onPetInteract?.()} tapEnabled={!mobile} />}
    {hasGuide && <>
      <TownNpc position={[guideX, 0.58, guideZ]} kind={['kana-island', 'particle-island', 'keigo-island'].includes(item.id) ? 'miko' : 'villager'} onSpeak={() => onNpcSpeak?.(item.id)} tapEnabled={!mobile} />
      {npcConversation?.islandId === item.id && <NpcSpeechBubble position={[guideX + 0.6, 2.6, guideZ]} distanceFactor={13}>{npcConversation.line}</NpcSpeechBubble>}
    </>}
    {dailyBottleVisible && item.id === 'particle-island' && <DailyBottle position={[radius * 0.16, 0.68, radius * 0.52]} onOpen={() => onOpenBottle?.()} modalOpen={modalOpen} tapEnabled={!mobile} />}
    {shop && shopSpot && <SouvenirShopBooth shop={shop} position={shopSpot} theme={theme} modalOpen={modalOpen} onOpen={() => onOpenShop?.(item.id)} tapEnabled={!mobile} />}
    {completion > 0 && completion < 100 && <group position={[radius * 0.66, 0.58, -radius * 0.12]}><mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.035, 0.045, 1.25, 5]} /><meshStandardMaterial color="#68462d" /></mesh><mesh position={[0.23, 0.96, 0]}><coneGeometry args={[0.27, 0.48, 3]} /><meshStandardMaterial color={seasonStyle.flower} roughness={0.8} flatShading /></mesh></group>}
    {mastered && <><MasteryCrown y={item.id === 'n1-challenge-island' ? 9.3 : 3.65} /><GlowOrb position={[0, 2.6, 0]} color="#ffda72" size={0.5} />
      <mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
      <mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
    </>}
    {!mastered && theme === 'night' && <><mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh><mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh></>}
    {showLabel && <Html position={[0, grand ? 12.2 : item.landmarkType === 'energy-dome' ? 13.4 : item.landmarkType === 'fuji-tv' ? 7.2 : item.landmarkType === 'shrine-goshuin' ? 6.6 : item.landmarkType === 'japan-map' ? 5.1 : item.landmarkType === 'craft-workshops' ? 4.4 : 4.2, 0]} center distanceFactor={grand ? 24 : 18} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button className={`island-float-label ${WORLD_FLOAT_LABEL_CLASS} ${grand ? 'challenge-island-label' : ''} ${hover ? 'island-float-label-active' : ''}`} onClick={(event) => { event.stopPropagation(); onTravel(item.id); }}>
        <span className="island-label-title">{mastered ? <GameIcon name="crown" size={12} /> : null}{item.hidden ? (locked ? <GameIcon name="lock" size={12} /> : <GameIcon name="sparkle" size={12} />) : null}{grand ? 'N1～N5 綜合試煉神殿' : item.name}<i className={`season-badge season-${item.season}`} title={`${seasonStyle.label}季`}><EmojiIcon emoji={seasonStyle.icon} size={12} /></i></span><small>{item.prefecture} · {item.landmarkName}{completion > 0 ? ` · ${completion}%` : ''}</small>
      </button>
    </Html>}
  </group>
  </NightModeContext.Provider>;
}

function Boat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const paths = [[0, 0, 142, 132], [0, 0, 158, 150], [0, 0, 128, 140]][index];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.12 + index * 2;
    ref.current.position.set(paths[0] + Math.cos(t) * paths[2], -2.82 + Math.sin(t * 2) * 0.045, paths[1] + Math.sin(t) * paths[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2) * 0.04;
  });
  return <group ref={ref}>
    <mesh><boxGeometry args={[0.95, 0.18, 0.4]} /><meshStandardMaterial color={index === 1 ? '#b65345' : '#765340'} /></mesh>
    <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.025, 0.03, 0.95, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[-0.16, 0.5, 0]}><coneGeometry args={[0.27, 0.62, 3]} /><meshStandardMaterial color="#fff4dc" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.19, 0.36, 0.02]}><coneGeometry args={[0.21, 0.44, 3]} /><meshStandardMaterial color="#df8067" side={THREE.DoubleSide} /></mesh>
    {theme === 'night' && <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

const SKY_GRADIENT: Record<WorldTheme, { top: string; bottom: string }> = {
  day: { top: '#8fd0ec', bottom: '#d8eef5' },
  sunset: { top: '#7d6b93', bottom: '#ed9a9d' },
  night: { top: '#04070f', bottom: NIGHT_FOG },
};

/**
 * 夜空／天穹：半徑遠大於海面與遠山，且球心在地面，
 * 底部一路延伸到海平面以下，任何鏡頭角度都不會露出頁面底色。
 */
export function SkyDome({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => {
    const dome = new THREE.SphereGeometry(560, 24, 18);
    const position = dome.attributes.position;
    const colors = new Float32Array(position.count * 3);
    const top = new THREE.Color(SKY_GRADIENT[theme].top);
    const bottom = new THREE.Color(SKY_GRADIENT[theme].bottom);
    const mixed = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const height = THREE.MathUtils.clamp((position.getY(i) / 560 + 0.42) / 1.42, 0, 1);
      mixed.copy(bottom).lerp(top, Math.pow(height, 0.85));
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }
    dome.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return dome;
  }, [theme]);
  return <mesh geometry={geometry} renderOrder={-2} frustumCulled={false}>
    <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
  </mesh>;
}

/** 純自然景點的螢火蟲：單一 Points 批次，零 draw call 成長 */
export function Fireflies({ position, radius = 1.9, height = 1.7, count = 16 }: { position?: [number, number, number]; radius?: number; height?: number; count?: number }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.3999632297;
      const spread = radius * (0.35 + ((i * 7) % 11) / 14);
      positions[i * 3] = Math.cos(angle) * spread;
      positions[i * 3 + 1] = 0.35 + ((i * 5) % 9) / 9 * height;
      positions[i * 3 + 2] = Math.sin(angle) * spread;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count, height, radius]);
  useFrame(({ clock }) => {
    if (!points.current) return;
    points.current.rotation.y = clock.elapsedTime * 0.11;
    (points.current.material as THREE.PointsMaterial).opacity = 0.4 + Math.sin(clock.elapsedTime * 1.5) * 0.22;
  });
  return <points ref={points} position={position} geometry={geometry} frustumCulled={false}>
    <pointsMaterial color="#d9ff9e" size={0.1} sizeAttenuation transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </points>;
}

const BALLOON_PALETTES = [
  { body: '#d9554a', accent: '#f8e7c6' },
  { body: '#3f7fbf', accent: '#ffd873' },
  { body: '#5f9a4e', accent: '#f6c9d6' },
];

function TourBalloon({ index, theme, spread, height, scale }: { index: number; theme: WorldTheme; spread: number; height: number; scale: number }) {
  const ref = useRef<THREE.Group>(null);
  const palette = BALLOON_PALETTES[index % BALLOON_PALETTES.length];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.052 + index * 2.3;
    ref.current.position.set(
      Math.cos(t) * (46 + index * 13) * spread,
      height + Math.sin(t * 0.8 + index) * 1.7 + Math.sin(clock.elapsedTime * 0.27 + index) * 0.5,
      Math.sin(t) * (30 + index * 8) * spread,
    );
    ref.current.rotation.y = -t * 0.5;
    ref.current.rotation.z = Math.sin(t * 1.3) * 0.035;
  });
  return <group ref={ref} scale={scale}>
    <mesh><sphereGeometry args={[2.2, 12, 9]} /><meshStandardMaterial color={palette.body} flatShading roughness={0.78} /></mesh>
    <mesh position={[0, -0.72, 0]} scale={[1.004, 0.74, 1.004]}><sphereGeometry args={[1.98, 12, 8]} /><meshStandardMaterial color={palette.accent} flatShading roughness={0.78} /></mesh>
    <mesh position={[0, -2.02, 0]}><cylinderGeometry args={[1.02, 0.5, 0.5, 12, 1, true]} /><meshStandardMaterial color={palette.accent} flatShading side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 2.16, 0]}><coneGeometry args={[0.28, 0.5, 8]} /><meshStandardMaterial color={palette.body} flatShading /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={`rope-${i}`} position={[Math.cos(i * Math.PI / 2) * 0.52, -2.68, Math.sin(i * Math.PI / 2) * 0.52]}>
      <boxGeometry args={[0.03, 0.92, 0.03]} /><meshStandardMaterial color="#6b5a45" />
    </mesh>)}
    <mesh position={[0, -3.24, 0]}><boxGeometry args={[0.8, 0.55, 0.8]} /><meshStandardMaterial color="#a5794c" flatShading roughness={0.92} /></mesh>
    <mesh position={[0, -3.02, 0]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#f4cba7" flatShading /></mesh>
    <mesh position={[0, -3.12, 0]}><sphereGeometry args={[0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#2b2733" flatShading /></mesh>
    {theme === 'night' && <>
      <mesh position={[0, -2.6, 0]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#ffd08a" emissive="#ff9a3c" emissiveIntensity={2.4} /></mesh>
      <GlowOrb position={[0, -2.6, 0]} color="#ffab52" size={0.6} />
    </>}
  </group>;
}

/** 天空觀光熱氣球：橢圓航線緩慢飄行，夜晚燃燒器亮起暖橘光 */
export function TourBalloons({ theme, mobile = false, spread = 1, height = 30, scale = 1.6 }: { theme: WorldTheme; mobile?: boolean; spread?: number; height?: number; scale?: number }) {
  const count = mobile ? 2 : 3;
  return <>{Array.from({ length: count }, (_, index) => <TourBalloon key={index} index={index} theme={theme} spread={spread} height={height} scale={scale} />)}</>;
}

export function Clouds({ theme }: { theme: WorldTheme }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => refs.current.forEach((group, index) => {
    if (group) {
      group.position.x = ((index * 29 + clock.elapsedTime * 0.24) % 142) - 71;
      group.position.y = 13 + Math.sin(clock.elapsedTime * 0.35 + index) * 0.22;
    }
  }));
  return <>{Array.from({ length: 6 }, (_, index) => <group key={index} ref={(node) => { refs.current[index] = node; }} position={[index * 23 - 58, 13, (index % 2) * 34 - 17]}>
    {[-0.65, 0, 0.65].map((x, part) => <mesh key={part} position={[x, 0.1 * (part % 2), 0]}>
      <dodecahedronGeometry args={[0.62, 0]} /><meshStandardMaterial color={theme === 'night' ? '#aab9d5' : '#fffdf7'} flatShading opacity={theme === 'night' ? 0.65 : 1} transparent />
    </mesh>)}
  </group>)}</>;
}

function TwinkleStars({ mobile = false }: { mobile?: boolean }) {
  const points = useRef<THREE.Points>(null);
  const count = mobile ? 280 : 620;
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 127.1) * 43758.5453;
      const b = Math.sin(i * 311.7 + 1.2) * 24634.6345;
      const u = (a - Math.floor(a)) * 2 - 1;
      const v = (b - Math.floor(b)) * Math.PI * 2;
      const radius = 105 + ((i * 17) % 35);
      const ring = Math.sqrt(1 - u * u);
      positions[i * 3] = Math.cos(v) * ring * radius;
      positions[i * 3 + 1] = Math.abs(u) * radius * 0.9 + 14;
      positions[i * 3 + 2] = Math.sin(v) * ring * radius;
    }
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return result;
  }, [count]);
  useFrame(({ clock }) => { if (points.current) (points.current.material as THREE.PointsMaterial).opacity = 0.66 + (Math.sin(clock.elapsedTime * 1.7) + 1) * 0.14; });
  return <points ref={points} geometry={geometry}><pointsMaterial color="#e8f4ff" size={0.68} sizeAttenuation transparent opacity={0.78} depthWrite={false} /></points>;
}

function CelestialBody({ theme }: { theme: WorldTheme }) {
  if (theme === 'day') return null;
  const isNight = theme === 'night';
  return <group position={[-38, isNight ? 48 : 24, -62]}>
    <mesh><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#fff3d0' : '#ffb36d'} toneMapped={false} /></mesh>
    <mesh scale={isNight ? 1.22 : 1.28}><sphereGeometry args={[isNight ? 4.2 : 7, 20, 14]} /><meshBasicMaterial color={isNight ? '#d4e5ff' : '#ff9c76'} transparent opacity={0.12} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

export function Birds() {
  const flocks = useRef<(THREE.Group | null)[]>([]);
  const wings = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flocks.current.forEach((flock, index) => {
      if (flock) {
        const angle = t * 0.11 + index * 2.1;
        flock.position.set(Math.cos(angle) * (34 + index * 4), 20 + Math.sin(t * 0.45 + index) * 0.75, Math.sin(angle) * (25 + index * 3));
        flock.rotation.y = -angle;
      }
    });
    wings.current.forEach((wing, index) => { if (wing) wing.rotation.z = Math.sin(t * 8 + index) * 0.45; });
  });
  return <>{[0, 1, 2].map((i) => <group key={i} ref={(node) => { flocks.current[i] = node; }}>
    {[0, 1, 2].map((j) => <group key={j} position={[(j - 1) * 0.55, (j % 2) * 0.12, 0]}>
      <mesh rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.08, 0.34, 4]} /><meshStandardMaterial color="#586771" /></mesh>
      <group ref={(node) => { wings.current[i * 3 + j] = node; }}><mesh position={[0, 0.05, 0]}><boxGeometry args={[0.62, 0.04, 0.12]} /><meshStandardMaterial color="#586771" /></mesh></group>
    </group>)}
  </group>)}</>;
}

export function Ocean({ theme, mobile = false, y = -3.2 }: { theme: WorldTheme; mobile?: boolean; y?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const frame = useRef(0);
  useFrame(({ clock }) => {
    const geometry = ref.current?.geometry as THREE.PlaneGeometry | undefined;
    if (!geometry) return;
    if (mobile) {
      // 手機端每 2 幀才重算海面頂點（約 30 FPS），大幅降低長時間漫遊的發熱
      frame.current = (frame.current + 1) % 2;
      if (frame.current !== 0) return;
    }
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      positions.setZ(i, Math.sin(x * 0.2 + clock.elapsedTime * 0.4) * 0.07 + Math.cos(y * 0.24 + clock.elapsedTime * 0.3) * 0.05);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <circleGeometry args={[260, mobile ? 48 : 128]} />
    <meshStandardMaterial color={theme === 'night' ? '#1e355a' : theme === 'sunset' ? '#d98c8b' : '#78c8d5'} metalness={theme === 'sunset' ? 0.24 : 0.16} roughness={theme === 'sunset' ? 0.25 : 0.3} />
  </mesh>;
}

function SunsetReflection({ theme }: { theme: WorldTheme }) {
  if (theme !== 'sunset') return null;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, -3.11, 3]}><planeGeometry args={[8, 45]} /><meshBasicMaterial color="#ffd17a" transparent opacity={0.2} toneMapped={false} depthWrite={false} /></mesh>;
}

function TeleportEffect({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - started.current;
    group.current.visible = elapsed < 0.9;
    const progress = Math.min(1, elapsed / 0.9);
    group.current.scale.setScalar(0.45 + Math.sin(progress * Math.PI) * 1.25);
    group.current.position.y = position[1] + progress * 2.2;
  });
  return <group ref={group} position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.85, 0.075, 6, 24]} /><meshStandardMaterial color="#a5f3ff" emissive="#31c7f3" emissiveIntensity={2.3} /></mesh>
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 5) * 0.85, (i % 3) * 0.12, Math.sin(i * Math.PI / 5) * 0.85]}>
      <icosahedronGeometry args={[0.09, 0]} /><meshStandardMaterial color="#fff1a8" emissive="#f6c85f" emissiveIntensity={1.5} />
    </mesh>)}
  </group>;
}

function SouvenirShopBooth({ shop, position, theme, modalOpen, onOpen, tapEnabled = true }: { shop: IslandShop; position: [number, number]; theme: WorldTheme; modalOpen: boolean; onOpen: () => void; tapEnabled?: boolean }) {
  const sign = useRef<THREE.Group>(null);
  const night = theme === 'night';
  useFrame(({ clock }) => { if (sign.current) sign.current.position.y = 1.66 + Math.sin(clock.elapsedTime * 1.8) * 0.045; });
  const [bx, bz] = position;
  const shrine = shop.boothStyle === 'shrine';
  const snow = shop.boothStyle === 'snow';
  return <group
    position={[bx, 0.58, bz]}
    onClick={tapEnabled ? (event) => { event.stopPropagation(); onOpen(); } : undefined}
    onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <mesh position={[0, 0.05, 0]} castShadow receiveShadow><boxGeometry args={[1, 0.1, 0.86]} /><meshStandardMaterial color={snow ? '#e6eef3' : '#a98a63'} flatShading roughness={0.95} /></mesh>
    <mesh position={[0, 0.5, -0.34]} castShadow><boxGeometry args={[0.95, 0.9, 0.1]} /><meshStandardMaterial color={snow ? '#f2f7fa' : shrine ? '#f4ead9' : '#d8c19b'} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.44, 0.5, 0.24]} castShadow>
      <cylinderGeometry args={[0.045, 0.05, 0.95, 5]} />
      <meshStandardMaterial color={shrine ? '#b8433a' : snow ? '#7c8a92' : '#8a6440'} flatShading />
    </mesh>)}
    <mesh position={[0, 0.34, 0.22]} castShadow><boxGeometry args={[0.95, 0.16, 0.3]} /><meshStandardMaterial color={shrine ? '#9c4a3d' : snow ? '#b9a888' : '#a87a4c'} flatShading /></mesh>
    {[-0.28, 0, 0.28].map((x, index) => <mesh key={`goods-${index}`} position={[x, 0.46, 0.22]}>
      <boxGeometry args={[0.16, 0.1, 0.14]} />
      <meshStandardMaterial color={['#e8c26a', '#d96f5f', '#7fa9c9'][index]} roughness={0.8} flatShading />
    </mesh>)}
    {shrine && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.2, 0.02]} /><meshStandardMaterial color="#2f4a6b" roughness={0.9} /></mesh>}
    {snow && <mesh position={[0, 0.84, 0.33]}><boxGeometry args={[0.9, 0.18, 0.02]} /><meshStandardMaterial color="#7a4a3f" roughness={0.92} /></mesh>}
    <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[1.12, 0.1, 0.98]} /><meshStandardMaterial color={snow ? '#f7fbfe' : shrine ? '#38424f' : '#5b4a3a'} flatShading /></mesh>
    <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.78, 0.32, 4]} /><meshStandardMaterial color={snow ? '#ffffff' : shrine ? '#2b3440' : '#4a3c2f'} flatShading /></mesh>
    {snow && <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.3, 0.36, 0.06, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.98} /></mesh>}
    <mesh position={[0.5, 0.78, 0.3]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#ffe0a0'} emissive={night ? NIGHT_AMBER : '#ffbe55'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.5} /></mesh>
    <mesh position={[0, 0.52, 0.06]}><boxGeometry args={[0.72, 0.4, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#efe2c6'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    <group ref={sign} position={[0, 1.66, 0]}>
      <Html center distanceFactor={11} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
        <button type="button" className={`shop-booth-sign ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); onOpen(); }}>
          <GameIcon name="shop" size={14} /> 特產店<small>{shop.shopName}</small>
        </button>
      </Html>
    </group>
  </group>;
}

export function Adventurer({ actor, moving, direction, appearance }: { actor: React.MutableRefObject<THREE.Vector3>; moving: React.MutableRefObject<boolean>; direction: React.MutableRefObject<number>; appearance: CharacterAppearance }) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.x += 0.34;
    root.current.position.z += 0.34;
    root.current.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.045 : 0;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.14;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} />
  </group>;
}

function Sailboat({ index, theme }: { index: number; theme: WorldTheme }) {
  const ref = useRef<THREE.Group>(null);
  const routes = [[0, 0, 168, 152], [0, 0, 148, 166], [0, 0, 176, 144], [0, 0, 136, 158], [0, 0, 186, 172]][index % 5];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.075 + index * 1.9;
    ref.current.position.set(routes[0] + Math.cos(t) * routes[2], -2.86 + Math.sin(t * 2.2) * 0.07, routes[1] + Math.sin(t) * routes[3]);
    ref.current.rotation.y = -t;
    ref.current.rotation.z = Math.sin(t * 2.2) * 0.05;
  });
  return <group ref={ref} scale={1.1}>
    <mesh><boxGeometry args={[1.1, 0.22, 0.44]} /><meshStandardMaterial color="#e9e2d2" roughness={0.8} /></mesh>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.96, 0.12, 0.3]} /><meshStandardMaterial color={index % 2 ? '#b65345' : '#4a6f92'} roughness={0.8} /></mesh>
    <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.03, 0.035, 1.5, 5]} /><meshStandardMaterial color="#f4eee2" /></mesh>
    <mesh position={[0.02, 0.92, 0.26]} rotation={[0, 0, 0.1]}><coneGeometry args={[0.34, 1.1, 3]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} flatShading /></mesh>
    <mesh position={[0.02, 0.8, -0.24]} rotation={[0, 0, -0.08]}><coneGeometry args={[0.26, 0.8, 3]} /><meshStandardMaterial color="#f2e6d0" side={THREE.DoubleSide} flatShading /></mesh>
    {theme === 'night' && <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={NIGHT_AMBER_INTENSITY} /></mesh>}
  </group>;
}

function ReefWaves({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const foam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!foam.current) return;
    const p = (clock.elapsedTime * 0.4) % 1;
    foam.current.scale.setScalar(0.6 + p * 1.5);
    foam.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.55 * (1 - p);
    });
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.35, 0]} castShadow><dodecahedronGeometry args={[0.75, 0]} /><meshStandardMaterial color="#6b6a63" roughness={0.98} flatShading /></mesh>
    <mesh position={[0.4, 0.15, 0.25]}><dodecahedronGeometry args={[0.4, 0]} /><meshStandardMaterial color="#57564f" roughness={0.98} flatShading /></mesh>
    <group ref={foam} position={[0, 0.06, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.8, 1.05, 20]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.5} depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[1.1, 1.25, 20]} /><meshBasicMaterial color="#e8f7ff" transparent opacity={0.35} depthWrite={false} /></mesh>
    </group>
  </group>;
}

function IsletLighthouse({ position, scale = 1, theme }: { position: [number, number, number]; scale?: number; theme: WorldTheme }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} castShadow><coneGeometry args={[2.6, 3.6, 7]} /><meshStandardMaterial color="#6b7d74" roughness={0.98} flatShading /></mesh>
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.42, 0.62, 2.2, 8]} /><meshStandardMaterial color="#f3ead8" roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 3.75, 0]}><cylinderGeometry args={[0.46, 0.46, 0.55, 8]} /><meshStandardMaterial color="#ffe9a6" emissive="#ffbf52" emissiveIntensity={theme === 'night' ? 2 : 0.7} /></mesh>
    <mesh position={[0, 4.15, 0]}><coneGeometry args={[0.62, 0.5, 8]} /><meshStandardMaterial color="#d46d55" roughness={0.9} flatShading /></mesh>
    {theme === 'night' && <GlowOrb position={[0, 3.8, 0]} color="#ffd46b" size={0.7} />}
  </group>;
}

function DistantRidge({ theme }: { theme: WorldTheme }) {
  const ridges: [number, number, number, number][] = [
    [-150, -170, 26, 16], [-60, -210, 34, 22], [40, -200, 30, 18],
    [150, -160, 24, 14], [210, -40, 22, 12], [-210, 60, 20, 11],
  ];
  return <>
    {ridges.map(([x, z, height, radius], i) => <mesh key={`ridge-${i}`} position={[x, -3.2 + height * 0.5, z]}>
      <coneGeometry args={[radius, height, 6]} />
      <meshStandardMaterial color={theme === 'night' ? '#2c3f63' : '#8fb3c4'} roughness={0.98} flatShading />
    </mesh>)}
    <group position={[0, -3.2, -228]}>
      <mesh position={[0, 18, 0]}><coneGeometry args={[58, 40, 9]} /><meshStandardMaterial color={theme === 'night' ? '#31476d' : '#88a9bd'} roughness={0.98} flatShading /></mesh>
      <mesh position={[0, 33.5, 0]}><coneGeometry args={[17, 13, 9]} /><meshStandardMaterial color="#f4f9fc" roughness={0.96} flatShading /></mesh>
    </group>
  </>;
}

export default function WorldScene({ pick, focus, selectedIslandId, theme, autoCruise, onManualControl, onCruiseChange, completionByIsland, dailyBottleVisible, onOpenBottle, onOpenPortal, onOpenShop, visitedSpotIds, onVisitSpot, onNpcMessage, appearance, modalOpen, followTraveler, mobile = false, virtualDirection = null, virtualMoveRef, actionSignal = 0, onContextActionChange, onEnterWalk, onEnterKyotoSlope, secretUnlocked = false }: {
  pick: (id: string) => void;
  focus: [number, number, number] | null;
  selectedIslandId: string;
  theme: WorldTheme;
  autoCruise: boolean;
  onManualControl: () => void;
  onCruiseChange: (value: boolean) => void;
  completionByIsland: Record<string, number>;
  dailyBottleVisible: boolean;
  onOpenBottle: () => void;
  onOpenPortal: () => void;
  onOpenShop: (islandId: string) => void;
  visitedSpotIds: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  appearance: CharacterAppearance;
  modalOpen: boolean;
  followTraveler: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  /** 手機虛擬搖桿的類比推力（x／y 皆為 -1～1，y 向下為正）；以 ref 傳入避免每幀 re-render。 */
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  /** 回報目前最近可互動目標的按鈕文字；null 代表附近沒有目標。 */
  onContextActionChange?: (label: string | null) => void;
  onEnterWalk?: (id: string) => void;
  /** 京都島傳送光圈：進入二年坂・三年坂獨立沙盒 */
  onEnterKyotoSlope?: () => void;
  secretUnlocked?: boolean;
}) {
  const controls = useRef<Controls>(null);
  const destination = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const cruiseIndex = useRef(0);
  const cruiseElapsed = useRef(0);
  const currentIsland = useRef(islands[0].id);
  const actor = useRef((() => {
    const first = islands[0];
    const [spawnX, spawnZ] = islandSpawnPoint(first.radius ?? 3.5);
    return new THREE.Vector3(first.position[0] + spawnX, first.position[1] + 0.56, first.position[2] + spawnZ);
  })());
  const moving = useRef(false);
  const direction = useRef(0);
  const keys = useRef(new Set<string>());
  const landmarkStatus = useRef(true);
  const guideStatus = useRef(false);
  const bottleStatus = useRef(false);
  const portalStatus = useRef(false);
  const spotStatus = useRef<Record<string, boolean>>({});
  const shopStatus = useRef(false);
  const [teleport, setTeleport] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [nearLandmark, setNearLandmark] = useState(true);
  const [npcConversation, setNpcConversation] = useState<{ islandId: string; line: string } | null>(null);
  const [locatedIslandId, setLocatedIslandId] = useState(islands[0].id);
  const teleportKey = useRef(0);
  const nightLight = useRef<THREE.PointLight>(null);
  const { size } = useThree();
  const portrait = size.height > size.width;
  const handledAction = useRef(0);
  const contextLabel = useRef<string | null>(null);

  const reportContextLabel = useCallback((label: string | null) => {
    if (contextLabel.current === label) return;
    contextLabel.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);

  useEffect(() => () => { onContextActionChange?.(null); }, [onContextActionChange]);

  /** 群島層級最近可互動目標：傳送門、名產店、導遊 NPC、目前所在島嶼地標。 */
  const findContextTarget = useCallback(() => {
    type ContextTarget = { distance: number; label: string; run: () => void };
    const island = islandById.get(currentIsland.current);
    if (!island) return null;
    const base = islandCenter(currentIsland.current);
    const radius = island.radius ?? 3.5;
    const candidates: ContextTarget[] = [];

    const portalDistance = Math.hypot(actor.current.x - (-40), actor.current.z - 11);
    if (portalDistance < 4.5) candidates.push({ distance: portalDistance, label: '群島傳送門', run: onOpenPortal });

    const shop = shopByIslandId[currentIsland.current];
    if (shop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const distance = Math.hypot(actor.current.x - (base.x + shopX), actor.current.z - (base.z + shopZ));
      if (distance < 2.4) candidates.push({ distance, label: '逛特產店', run: () => onOpenShop(currentIsland.current) });
    }

    const npcLines = NPC_LINES[currentIsland.current];
    if (npcLines?.length) {
      const [guideX, guideZ] = islandNpcPosition(radius, island);
      const distance = Math.hypot(actor.current.x - (base.x + guideX), actor.current.z - (base.z + guideZ));
      // 島民招呼改由走近自動觸發，手機不再顯示右下角情境按鈕。
      if (distance < 2.6) {
        candidates.push({
          distance,
          label: '與島民聊聊',
          run: () => {
            const line = npcLines[Math.floor(Math.random() * npcLines.length)];
            setNpcConversation({ islandId: currentIsland.current, line });
            onNpcMessage(line);
          },
        });
      }
    }

    const landmarkDistance = Math.hypot(actor.current.x - base.x, actor.current.z - (base.z - radius * 0.3));
    if (landmarkDistance < radius * 0.6) {
      candidates.push({
        distance: landmarkDistance,
        label: `進入 ${island.name}`,
        run: () => (onEnterWalk ? onEnterWalk(currentIsland.current) : pick(currentIsland.current)),
      });
    }

    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] ?? null;
  }, [onEnterWalk, onNpcMessage, onOpenPortal, onOpenShop, pick]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    findContextTarget()?.run();
  }, [actionSignal, findContextTarget]);

  const moveToIsland = useCallback((targetId: string, notify = true) => {
    onCruiseChange(false);
    const island = islandById.get(targetId);
    if (!island) return;
    if (island.hidden) {
      // 無橋秘境只能透過港口傳送陣前往，地圖點擊僅聚焦鏡頭
      if (notify) pick(targetId);
      return;
    }
    const center = islandCenter(targetId);
    const [spawnX, spawnZ] = islandSpawnPoint(island.radius ?? 3.5);
    actor.current.set(center.x + spawnX, island.position[1] + 0.56, center.z + spawnZ);
    currentIsland.current = targetId;
    setLocatedIslandId(targetId);
    keys.current.clear();
    moving.current = false;
    guideStatus.current = false;
    bottleStatus.current = false;
    setNpcConversation(null);
    onNpcMessage('');
    setTeleport({ key: ++teleportKey.current, position: [center.x, island.position[1] + 0.52, center.z] });
    setNearLandmark(true);
    if (notify) pick(targetId);
  }, [onCruiseChange, onNpcMessage, pick]);

  useEffect(() => {
    if (selectedIslandId && selectedIslandId !== currentIsland.current) moveToIsland(selectedIslandId, false);
  }, [moveToIsland, selectedIslandId]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'Enter') {
        if (nearLandmark) { event.preventDefault(); pick(currentIsland.current); }
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? ({ ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' } as Record<string, string>)[key] : key;
      if (normalized) keys.current.delete(normalized);
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [modalOpen, nearLandmark, pick]);

  useEffect(() => { cruiseIndex.current = 0; cruiseElapsed.current = 0; }, [autoCruise]);
  const colors = theme === 'night'
    ? { sky: '#8da4e0', ground: '#2d365c', ambient: 0.2, directional: 0.9 }
    : theme === 'sunset'
      ? { sky: '#ffe0b4', ground: '#a37972', ambient: 0.4, directional: 1.6 }
      : { sky: '#e5faff', ground: '#a4b990', ambient: 0.5, directional: 2.8 };

  useFrame(({ camera, clock }, delta) => {
    const island = islandById.get(currentIsland.current)!;
    const base = islandCenter(currentIsland.current);
    const radius = island.radius ?? 3.5;
    if (nightLight.current) nightLight.current.position.set(base.x, base.y + 2.2, base.z);
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    // 類比搖桿已提供 360° 推力時，不再疊加八方向字串，避免方向被扭曲或推力被正規化。
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    if (input.lengthSq()) {
      const analogThrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      if (analogActive) {
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        const nextX = forward.x * -input.y + -forward.z * input.x;
        const nextY = forward.z * -input.y + forward.x * input.x;
        const magnitude = Math.hypot(nextX, nextY);
        input.set(magnitude > 1 ? nextX / magnitude : nextX, magnitude > 1 ? nextY / magnitude : nextY);
        input.multiplyScalar(analogThrust);
      }
      moving.current = true;
      direction.current = Math.atan2(input.x, input.y);
      const previousX = actor.current.x;
      const previousZ = actor.current.z;
      const nextX = previousX + input.x * delta * 4.2;
      const nextZ = previousZ + input.y * delta * 4.2;
      const targetIsland = islandAt(nextX, nextZ);
      if (targetIsland) {
        const resolved = resolveIslandPosition(
          targetIsland,
          nextX - targetIsland.position[0],
          nextZ - targetIsland.position[2],
          { clampToShore: false, move: { x: input.x, z: input.y } },
        );
        actor.current.set(targetIsland.position[0] + resolved.x, targetIsland.position[1] + 0.56, targetIsland.position[2] + resolved.z);
        if (targetIsland.id !== currentIsland.current) {
          currentIsland.current = targetIsland.id;
          setLocatedIslandId(targetIsland.id);
          setNpcConversation(null);
          guideStatus.current = false;
          bottleStatus.current = false;
          onCruiseChange(false);
          pick(targetIsland.id);
        }
      } else {
        const route = nearestBridgeRoute(nextX, nextZ, currentIsland.current);
        if (route && route.distance <= 0.76) {
          const perpendicular = new THREE.Vector2(-route.tangent.y, route.tangent.x);
          const lateral = THREE.MathUtils.clamp((nextX - route.point.x) * perpendicular.x + (nextZ - route.point.z) * perpendicular.y, -0.43, 0.43);
          actor.current.set(route.point.x + perpendicular.x * lateral, route.point.y + 0.06, route.point.z + perpendicular.y * lateral);
        } else {
          actor.current.x = previousX;
          actor.current.z = previousZ;
        }
      }
    } else {
      moving.current = false;
      const [homeX, homeZ] = islandSpawnPoint(radius);
      const strollX = base.x + homeX + Math.sin(clock.elapsedTime * 0.22) * 0.5;
      const strollZ = base.z + homeZ + Math.cos(clock.elapsedTime * 0.22) * 0.5;
      const nextX = THREE.MathUtils.damp(actor.current.x, strollX, 0.45, delta);
      const nextZ = THREE.MathUtils.damp(actor.current.z, strollZ, 0.45, delta);
      const strollIsland = islandAt(nextX, nextZ);
      if (strollIsland?.id === currentIsland.current) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      } else if (strollIsland) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      }
    }
    const landmarkX = base.x;
    const landmarkZ = base.z - radius * 0.3;
    const atLandmark = Math.hypot(actor.current.x - landmarkX, actor.current.z - landmarkZ) < radius * 0.34;
    if (landmarkStatus.current !== atLandmark) {
      landmarkStatus.current = atLandmark;
      setNearLandmark(atLandmark);
    }
    const npcLines = NPC_LINES[currentIsland.current];
    const [guideOffsetX, guideOffsetZ] = islandNpcPosition(radius, island);
    const npcX = base.x + guideOffsetX;
    const npcZ = base.z + guideOffsetZ;
    const nearGuide = !!npcLines && Math.hypot(actor.current.x - npcX, actor.current.z - npcZ) < 1.85;
    if (nearGuide !== guideStatus.current) {
      guideStatus.current = nearGuide;
      if (nearGuide && npcLines) {
        const line = npcLines[Math.floor(Math.random() * npcLines.length)];
        setNpcConversation({ islandId: currentIsland.current, line });
        onNpcMessage(line);
      } else {
        setNpcConversation(null);
        onNpcMessage('');
      }
    }
    if (dailyBottleVisible && currentIsland.current === 'particle-island') {
      const bottleX = base.x + radius * 0.56;
      const bottleZ = base.z + radius * 0.55;
      const touchingBottle = Math.hypot(actor.current.x - bottleX, actor.current.z - bottleZ) < 1.05;
      if (touchingBottle && !bottleStatus.current) onOpenBottle();
      bottleStatus.current = touchingBottle;
    } else bottleStatus.current = false;
    const islandShop = shopByIslandId[currentIsland.current];
    if (islandShop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const nearShop = Math.hypot(actor.current.x - (base.x + shopX), actor.current.z - (base.z + shopZ)) < 1.35;
      if (nearShop && !shopStatus.current && !modalOpen) onOpenShop(currentIsland.current);
      shopStatus.current = nearShop;
    } else shopStatus.current = false;
    const nearPortal = Math.hypot(actor.current.x - (-40), actor.current.z - 11) < 3.0;
    if (nearPortal && !portalStatus.current && !modalOpen) onOpenPortal();
    portalStatus.current = nearPortal;
    for (const spot of resolveIslandSpots(island)) {
      const sx = base.x + spot.offset[0];
      const sz = base.z + spot.offset[1];
      const nearSpot = Math.hypot(actor.current.x - sx, actor.current.z - sz) < 2.7;
      if (nearSpot && !spotStatus.current[spot.id]) onVisitSpot(spot);
      spotStatus.current[spot.id] = nearSpot;
    }
    reportContextLabel(modalOpen ? null : findContextTarget()?.label ?? null);

    if (!controls.current) return;
    let destinationIsland = focus;
    if (autoCruise) {
      cruiseElapsed.current += delta;
      if (cruiseElapsed.current > 5.3) {
        cruiseElapsed.current = 0;
        cruiseIndex.current = (cruiseIndex.current + 1) % islands.length;
      }
      destinationIsland = islands[cruiseIndex.current].position;
    }
    if (!destinationIsland && !followTraveler) return;
    if (followTraveler && !autoCruise) {
      destination.current.set(actor.current.x, actor.current.y + (portrait ? 24 : 18), actor.current.z + (portrait ? 42 : 30));
      target.current.copy(actor.current);
      const alpha = 1 - Math.exp(-delta * 1.8);
      camera.position.lerp(destination.current, alpha);
      controls.current.target.lerp(target.current, alpha);
      controls.current.update();
      return;
    }
    if (!destinationIsland) return;
    const challenge = destinationIsland === islands.find((entry) => entry.id === 'n1-challenge-island')?.position;
    destination.current.set(destinationIsland[0], destinationIsland[1] + (autoCruise ? 26 : portrait ? 32 : challenge ? 30 : 24), destinationIsland[2] + (autoCruise ? 64 : portrait ? 72 : challenge ? 42 : 52));
    target.current.set(...destinationIsland);
    const alpha = 1 - Math.exp(-delta * (autoCruise ? 0.65 : 2.2));
    camera.position.lerp(destination.current, alpha);
    controls.current.target.lerp(target.current, alpha);
    controls.current.update();
  });

  return <>
    <SceneResourceCleanup keepMaterials={WORLD_SHARED_MATERIALS} />
    <fog attach="fog" args={[theme === 'night' ? NIGHT_FOG : theme === 'sunset' ? '#ed9a9d' : '#d8eef5', 110, 260]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[colors.sky, colors.ground, 1.35]} />
    <ambientLight intensity={colors.ambient} />
    {/* 全場景唯一的投影光源：太陽／月亮 */}
    <directionalLight castShadow position={[-10, 20, 10]} intensity={colors.directional} color={theme === 'night' ? '#cfe0ff' : theme === 'sunset' ? '#ffc08b' : '#fff4dc'} shadow-mapSize-width={canvasShadowMapSize(mobile)} shadow-mapSize-height={canvasShadowMapSize(mobile)} />
    {theme === 'night' && <pointLight ref={nightLight} color={NIGHT_AMBER} intensity={1.7} distance={17} decay={1.9} />}
    <OrbitControls ref={controls} enableDamping minDistance={10} maxDistance={260} onStart={() => { onCruiseChange(false); onManualControl(); }} />
    <Ocean theme={theme} mobile={mobile} />
    {islandBridges.map(([from, to]) => <IslandBridge key={`${from}-${to}`} from={from} to={to} />)}
    <TransferGate modalOpen={modalOpen} onOpenPortal={onOpenPortal} />
    <Clouds theme={theme} /><Birds />
    <TourBalloons theme={theme} mobile={mobile} height={34} spread={1.15} scale={1.9} />
    {[0, 1, 2].map((index) => <Boat key={index} index={index} theme={theme} />)}
    {[0, 1, 2, 3, 4].map((index) => <Sailboat key={`sail-${index}`} index={index} theme={theme} />)}
    {[[-58, -2.9, -46, 1.1], [64, -2.95, 34, 0.9], [-88, -2.9, 40, 1.3], [36, -2.95, -72, 1.0], [-20, -2.9, 78, 0.85]].map(([x, y, z, s], i) => <ReefWaves key={`reef-${i}`} position={[x, y, z]} scale={s} />)}
    {[[-96, -3.1, 66, 1.2], [88, -3.1, -74, 1.0], [128, -3.1, 24, 1.4], [-134, -3.1, -10, 1.1]].map(([x, y, z, s], i) => <IsletLighthouse key={`islet-${i}`} position={[x, y, z]} scale={s} theme={theme} />)}
    <DistantRidge theme={theme} />
    <CelestialBody theme={theme} />
    {theme === 'night' && <TwinkleStars mobile={mobile} />}
    <SunsetReflection theme={theme} />
    {islands.map((item, index) => <IslandView key={item.id} item={item} index={index} theme={theme} onTravel={moveToIsland} onEnterWalk={onEnterWalk} onEnterKyotoSlope={onEnterKyotoSlope} completion={completionByIsland[item.id] ?? 0} dailyBottleVisible={dailyBottleVisible} onOpenBottle={onOpenBottle} npcConversation={npcConversation} onNpcSpeak={(id) => { const lines = NPC_LINES[id] ?? []; if (!lines.length) return; const line = lines[Math.floor(Math.random() * lines.length)]; setNpcConversation({ islandId: id, line }); onNpcMessage(line); }} onPetInteract={() => { const line = ['わん！今日も一緒にがんばろう！', 'ぴょん！この島の句型カードをチェックしてね。', 'くんくん…今日の勉強、楽しんでいってね！'][Math.floor(Math.random() * 3)]; onNpcMessage(line); }} visitedSpotIds={visitedSpotIds} onVisitSpot={onVisitSpot} modalOpen={modalOpen} shop={shopByIslandId[item.id]} onOpenShop={onOpenShop} mobile={mobile} locked={Boolean(item.hidden) && !item.alwaysUnlocked && !secretUnlocked} />)}
    <Adventurer actor={actor} moving={moving} direction={direction} appearance={appearance} />
    {teleport && <TeleportEffect key={teleport.key} position={teleport.position} />}
    <Html fullscreen zIndexRange={[1, 10]} style={{ pointerEvents: 'none' }}><div className="world-controls-hint" aria-live="polite">WASD／方向鍵：島間漫遊 · {islandById.get(locatedIslandId)?.name ?? '群島'} · {islandById.get(locatedIslandId)?.landmarkName ?? '探索中'}{nearLandmark && <b> · 按 Enter 或點擊開始學習</b>}</div></Html>
  </>;
}
