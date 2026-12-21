'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Html, OrbitControls } from '@react-three/drei';
import { GameIcon, EmojiIcon } from '../ui/GameIcons';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance, CharacterPose, Island, IslandSpot } from '../../types';
import CharacterModel, { type CheerHandAnchors } from './CharacterModel';
import EasterEggCast from './EasterEggNpc';
import NpcSpeechBubble from './NpcSpeechBubble';
import TreasureField, { type TreasureBurstMark } from './TreasureField';
import { buildDailyTreasureSpots, type DailyTreasureSpot } from '../../utils/dailyTreasure';
import { canvasShadowMapSize } from '../../utils/canvasQuality';
import { Birds, Clouds, Ocean, type WorldTheme } from './WorldScene';
import { NIGHT_AMBER, NIGHT_FOG } from './nightLighting';
import { createRandomAppearance } from '../../data/cosmetics';
import { playDangoChime } from '../../utils/soundEffects';
import {
  YATAI_FOOD_INFO,
  YATAI_SHOPKEEPER_APPEARANCE,
  YataiFoodDisplay,
  YataiLantern,
  YataiNoren,
  type YataiFoodId,
} from './CanalYataiArt';
import {
  CANAL_BRIDGES,
  CANAL_CORNER_RADIUS,
  CANAL_HALF_LENGTH,
  CANAL_HALF_WIDTH,
  CANAL_KAWADOKO,
  CANAL_LOWER_OUTER,
  CANAL_LOWER_Y,
  CANAL_SLOPE_OUTER,
  CANAL_STAIRS,
  CANAL_STAIR_STEPS,
  CANAL_UPPER_OUTER,
  CANAL_UPPER_Y,
  CANAL_WATER_HALF,
  CANAL_WATER_EDGE,
  CANAL_WATER_Y,
  canalBridgeDeckY,
  getCanalTerrainHeight,
  resolveCanalWalkPosition,
} from './islandLayout';
import { WORLD_FLOAT_LABEL_CLASS } from './WorldFloatLabel';

/** 狹長運河島尺寸（寬 36、長 120） */
const HALF_WIDTH = CANAL_HALF_WIDTH;
const HALF_LENGTH = CANAL_HALF_LENGTH;
/** 上層四季樹林大道高度 */
const WALK_Y = CANAL_UPPER_Y;
/** 下層親水石砌步道高度 */
const LOWER_Y = CANAL_LOWER_Y;
/** 運河水面高度 */
const WATER_Y = CANAL_WATER_Y;
/** 河面半寬、下層步道外緣與草坡堤防外緣 */
const CANAL_HALF = CANAL_WATER_HALF;
const LOWER_OUTER = CANAL_LOWER_OUTER;
const SLOPE_OUTER = CANAL_SLOPE_OUTER;
const UPPER_OUTER = CANAL_UPPER_OUTER;
const CORNER_RADIUS = CANAL_CORNER_RADIUS;
const SPAWN = { x: 14.2, z: 44 };
/** 上層大道的四季樹列中心線 */
const TREE_LINE_X = 15.2;
/** 隨機彩蛋角色的候選站位：沿上層大道與下層親水步道 */
const CANAL_EGG_SLOTS = [
  { x: 14.4, z: 44.2 },
  { x: -8.1, z: 16.4 },
  { x: 14.4, z: -9.4 },
  { x: -8.1, z: -33.5 },
];

export type CanalPose = CharacterPose;

export type CanalFireworkShape = 'chrysanthemum' | 'willow' | 'heart';
export type CanalFirework = {
  id: number;
  position: [number, number, number];
  palette: string[];
  shape: CanalFireworkShape;
};

type YataiStall = {
  id: YataiFoodId;
  x: number;
  z: number;
  side: number;
  color: string;
  name: string;
  emoji: string;
  line: string;
};

const YATAI: YataiStall[] = [
  {
    id: 'dango',
    x: 13.9,
    z: 47,
    side: 1,
    color: '#e8849a',
    name: '糰子',
    emoji: '🍡',
    line: '三色花見糰子（醬油・紅豆・抹茶）一串 300 円，今天免費請你吃！',
  },
  {
    id: 'takoyaki',
    x: -13.9,
    z: 37,
    side: -1,
    color: '#c94f3f',
    name: '章魚燒',
    emoji: '🐙',
    line: '現烤明石章魚燒！小心燙，熱騰騰最好吃～',
  },
  {
    id: 'apple',
    x: 13.9,
    z: 31,
    side: 1,
    color: '#b8362f',
    name: '蘋果糖',
    emoji: '🍎',
    line: '亮晶晶祭典蘋果糖，咬下去卡滋一聲！',
  },
  {
    id: 'yakisoba',
    x: -13.9,
    z: 27.5,
    side: -1,
    color: '#b06a2c',
    name: '炒麵',
    emoji: '🍜',
    line: '鐵板醬汁日式炒麵，加紅薑與海苔超對味！',
  },
];

const SPOT_POINTS = [
  { id: 'canal-spot-1', x: 14.2, z: 36 },
  { id: 'canal-spot-2', x: -8.1, z: 8 },
  { id: 'canal-spot-3', x: 14.2, z: -40 },
];

const SEASON_STRIPS = [
  { key: 'spring', from: 26, to: 52, grass: '#9bbf83', nightGrass: '#3f5a4d' },
  { key: 'summer', from: 0, to: 26, grass: '#69a95d', nightGrass: '#2f5044' },
  { key: 'autumn', from: -26, to: 0, grass: '#c6a75c', nightGrass: '#5a4c37' },
  { key: 'winter', from: -52, to: -26, grass: '#e8f2f5', nightGrass: '#556a78' },
] as const;

const THEME_COLORS: Record<WorldTheme, { sky: string; ground: string; ambient: number; directional: number; fog: string }> = {
  day: { sky: '#e5faff', ground: '#a4b990', ambient: 0.7, directional: 2.4, fog: '#d8eef5' },
  sunset: { sky: '#ffe0b4', ground: '#a37972', ambient: 0.52, directional: 1.5, fog: '#ed9a9d' },
  night: { sky: '#8da4e0', ground: '#2d365c', ambient: 0.56, directional: 0.9, fog: NIGHT_FOG },
};

const CANAL_SKY_GRADIENT: Record<WorldTheme, { top: string; bottom: string }> = {
  day: { top: '#8fd0ec', bottom: '#d8eef5' },
  sunset: { top: '#7d6b93', bottom: '#ed9a9d' },
  night: { top: '#04070f', bottom: NIGHT_FOG },
};

const CANAL_SUN_COLOR: Record<WorldTheme, string> = {
  day: '#fff4dc',
  sunset: '#ffc08b',
  night: '#cfe0ff',
};

/**
 * 運河島專用的平滑天候層：切換白天／黃昏／黑夜時，
 * 天空盒漸層、霧色與環境光色溫會在約一秒內過渡，不會瞬間跳色。
 */
function SmoothCanalAtmosphere({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
  const fog = useRef<THREE.Fog>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const dir = useRef<THREE.DirectionalLight>(null);
  const sky = useMemo(() => {
    const geometry = new THREE.SphereGeometry(560, 24, 18);
    const position = geometry.attributes.position;
    const heights = new Float32Array(position.count);
    const colors = new Float32Array(position.count * 3);
    const dayTop = new THREE.Color(CANAL_SKY_GRADIENT.day.top);
    const dayBottom = new THREE.Color(CANAL_SKY_GRADIENT.day.bottom);
    const mixed = new THREE.Color();
    for (let index = 0; index < position.count; index += 1) {
      const height = THREE.MathUtils.clamp((position.getY(index) / 560 + 0.42) / 1.42, 0, 1);
      heights[index] = Math.pow(height, 0.85);
      mixed.copy(dayBottom).lerp(dayTop, heights[index]);
      colors[index * 3] = mixed.r;
      colors[index * 3 + 1] = mixed.g;
      colors[index * 3 + 2] = mixed.b;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry, heights };
  }, []);
  const current = useRef({
    top: new THREE.Color(CANAL_SKY_GRADIENT.day.top),
    bottom: new THREE.Color(CANAL_SKY_GRADIENT.day.bottom),
  });
  const target = useMemo(() => ({
    top: new THREE.Color(CANAL_SKY_GRADIENT[theme].top),
    bottom: new THREE.Color(CANAL_SKY_GRADIENT[theme].bottom),
    fog: new THREE.Color(THEME_COLORS[theme].fog),
    sky: new THREE.Color(THEME_COLORS[theme].sky),
    ground: new THREE.Color(THEME_COLORS[theme].ground),
    sun: new THREE.Color(CANAL_SUN_COLOR[theme]),
    ambient: THEME_COLORS[theme].ambient,
    directional: THEME_COLORS[theme].directional,
  }), [theme]);
  const initialized = useRef(false);

  useFrame((_, delta) => {
    const k = initialized.current ? 1 - Math.exp(-delta * 2.8) : 1;
    initialized.current = true;
    current.current.top.lerp(target.top, k);
    current.current.bottom.lerp(target.bottom, k);
    const colors = sky.geometry.getAttribute('color') as THREE.BufferAttribute;
    const mixed = new THREE.Color();
    for (let index = 0; index < sky.heights.length; index += 1) {
      mixed.copy(current.current.bottom).lerp(current.current.top, sky.heights[index]);
      colors.setXYZ(index, mixed.r, mixed.g, mixed.b);
    }
    colors.needsUpdate = true;
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, target.ambient, k);
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(hemi.current.intensity, 1.75, k);
      hemi.current.color.lerp(target.sky, k);
      hemi.current.groundColor.lerp(target.ground, k);
    }
    if (dir.current) {
      dir.current.intensity = THREE.MathUtils.lerp(dir.current.intensity, target.directional, k);
      dir.current.color.lerp(target.sun, k);
    }
    if (fog.current) fog.current.color.lerp(target.fog, k);
  });

  return <>
    <fog ref={fog} attach="fog" args={[THEME_COLORS.day.fog, 70, 260]} />
    <mesh geometry={sky.geometry} renderOrder={-2} frustumCulled={false}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
    <hemisphereLight ref={hemi} args={[THEME_COLORS.day.sky, THEME_COLORS.day.ground, 1.75]} />
    <ambientLight ref={ambient} intensity={THEME_COLORS.day.ambient} />
    <directionalLight
      ref={dir}
      castShadow
      position={[-26, 44, 20]}
      intensity={THEME_COLORS.day.directional}
      color={CANAL_SUN_COLOR.day}
      shadow-mapSize-width={canvasShadowMapSize(mobile)}
      shadow-mapSize-height={canvasShadowMapSize(mobile)}
      shadow-camera-left={-34}
      shadow-camera-right={34}
      shadow-camera-top={60}
      shadow-camera-bottom={-60}
      shadow-bias={-0.0004}
    />
  </>;
}

/** 把座標限制在雙層河堤、石階梯、親水步道與木橋上（運河中央不可涉水） */
function resolveCanalPosition(x: number, z: number, previous?: { x: number; z: number }) {
  return resolveCanalWalkPosition(x, z, previous);
}

type Blob = { x: number; y: number; z: number; s: number; sy?: number; color: string; rot?: number };
type Trunk = { x: number; z: number; h: number; s: number };

function grove(from: number, to: number, count: number, seed: number) {
  return Array.from({ length: count }, (_, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const t = (index + 0.5) / count;
    return {
      side,
      x: side * (TREE_LINE_X + ((index * 7 + seed) % 4) * 0.7),
      z: from + (to - from) * t,
    };
  });
}

function InstancedBlobs({ blobs, geometry = 'icosa', roughness = 0.86 }: { blobs: Blob[]; geometry?: 'icosa' | 'dodeca'; roughness?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    blobs.forEach((blob, index) => {
      dummy.position.set(blob.x, blob.y, blob.z);
      dummy.rotation.set(0, blob.rot ?? index * 0.7, 0);
      dummy.scale.set(blob.s, blob.s * (blob.sy ?? 1), blob.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(blob.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [blobs]);
  if (!blobs.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, blobs.length]} frustumCulled={false}>
    {geometry === 'icosa' ? <icosahedronGeometry args={[1, 0]} /> : <dodecahedronGeometry args={[1, 0]} />}
    <meshStandardMaterial roughness={roughness} flatShading />
  </instancedMesh>;
}

function InstancedTrunks({ trunks }: { trunks: Trunk[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    trunks.forEach((trunk, index) => {
      dummy.position.set(trunk.x, WALK_Y + trunk.h / 2, trunk.z);
      dummy.rotation.set(0, index * 0.9, 0);
      dummy.scale.set(trunk.s, trunk.h, trunk.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [trunks]);
  if (!trunks.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, trunks.length]} frustumCulled={false}>
    <cylinderGeometry args={[0.16, 0.24, 1, 6]} />
    <meshStandardMaterial color="#75543c" roughness={0.94} flatShading />
  </instancedMesh>;
}

function IslandBase({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const w = HALF_WIDTH;
    const l = HALF_LENGTH;
    const r = CORNER_RADIUS;
    shape.moveTo(-w + r, -l);
    shape.lineTo(w - r, -l);
    shape.quadraticCurveTo(w, -l, w, -l + r);
    shape.lineTo(w, l - r);
    shape.quadraticCurveTo(w, l, w - r, l);
    shape.lineTo(-w + r, l);
    shape.quadraticCurveTo(-w, l, -w, l - r);
    shape.lineTo(-w, -l + r);
    shape.quadraticCurveTo(-w, -l, -w + r, -l);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 4.2, bevelEnabled: false, curveSegments: 6 });
    slab.rotateX(-Math.PI / 2);
    return slab;
  }, []);
  const earth = theme === 'night' ? '#3b4257' : theme === 'sunset' ? '#8a655a' : '#8d7154';
  return <mesh geometry={geometry} position={[0, -2.9, 0]} castShadow receiveShadow>
    <meshStandardMaterial color={earth} roughness={0.97} flatShading />
  </mesh>;
}

/** 石階梯：由上層大道沿草坡下降到下層親水步道，踏面高度與 getCanalTerrainHeight 一致。 */
function CanalStairs({ theme }: { theme: WorldTheme }) {
  const rise = WALK_Y - LOWER_Y;
  const run = SLOPE_OUTER - LOWER_OUTER;
  const stepRun = run / CANAL_STAIR_STEPS;
  const stepRise = rise / CANAL_STAIR_STEPS;
  const slopeAngle = Math.atan2(rise, run);
  const stone = theme === 'night' ? '#7f8798' : '#d3c9b6';
  const stoneDark = theme === 'night' ? '#697184' : '#b9ad96';
  return <>
    {CANAL_STAIRS.map((stair) => <group key={`stair-${stair.side}-${stair.z}`} position={[0, 0, stair.z]}>
      {Array.from({ length: CANAL_STAIR_STEPS }, (_, index) => {
        const top = LOWER_Y + stepRise * (index + 1);
        const base = LOWER_Y - 0.28;
        const x = LOWER_OUTER + stepRun * (index + 0.5);
        return <mesh key={index} position={[stair.side * x, (top + base) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[stepRun + 0.05, top - base, stair.halfWidth * 2]} />
          <meshStandardMaterial color={index % 2 ? stone : stoneDark} roughness={0.95} flatShading />
        </mesh>;
      })}
      {[1, -1].map((edge) => <mesh
        key={`rail-${edge}`}
        position={[stair.side * (LOWER_OUTER + run / 2), (LOWER_Y + WALK_Y) / 2 + 0.3, edge * (stair.halfWidth + 0.14)]}
        rotation={[0, 0, stair.side * slopeAngle]}
        castShadow
      >
        <boxGeometry args={[Math.hypot(run, rise) + 0.4, 0.52, 0.24]} />
        <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
      </mesh>)}
      <mesh position={[stair.side * (LOWER_OUTER - 0.35), LOWER_Y - 0.12, 0]} receiveShadow>
        <boxGeometry args={[0.9, 0.24, stair.halfWidth * 2 + 0.3]} />
        <meshStandardMaterial color={stone} roughness={0.94} flatShading />
      </mesh>
    </group>)}
  </>;
}

function Embankments({ theme }: { theme: WorldTheme }) {
  const rise = WALK_Y - LOWER_Y;
  const slopeRun = SLOPE_OUTER - LOWER_OUTER;
  const slopeAngle = Math.atan2(rise, slopeRun);
  const slopeWidth = Math.hypot(slopeRun, rise) + 0.12;
  const lowerWidth = LOWER_OUTER - CANAL_HALF;
  const upperWidth = UPPER_OUTER - SLOPE_OUTER;
  const stone = theme === 'night' ? '#6f7789' : '#d5cbb8';
  const stoneDark = theme === 'night' ? '#5d6577' : '#c2b7a1';
  const sand = theme === 'night' ? '#777263' : '#e5d3a9';
  return <>
    {SEASON_STRIPS.map((strip) => {
      const length = strip.to - strip.from;
      const centerZ = (strip.from + strip.to) / 2;
      const grass = theme === 'night' ? strip.nightGrass : strip.grass;
      return <group key={strip.key}>
        {[1, -1].map((side) => <group key={side}>
          {/* 下層親水石砌步道 */}
          <mesh position={[side * (CANAL_HALF + lowerWidth / 2), LOWER_Y - 0.4, centerZ]} receiveShadow>
            <boxGeometry args={[lowerWidth, 0.8, length]} />
            <meshStandardMaterial color={stone} roughness={0.94} flatShading />
          </mesh>
          {/* 緊鄰水面的親水砂岸 */}
          <mesh position={[side * (CANAL_HALF + 0.45), LOWER_Y - 0.02, centerZ]} receiveShadow>
            <boxGeometry args={[0.9, 0.08, length]} />
            <meshStandardMaterial color={sand} roughness={0.98} flatShading />
          </mesh>
          {/* 高起的綠草斜坡堤防 */}
          <mesh position={[side * (LOWER_OUTER + slopeRun / 2), (LOWER_Y + WALK_Y) / 2 - 0.15, centerZ]} rotation={[0, 0, side * slopeAngle]} receiveShadow>
            <boxGeometry args={[slopeWidth, 0.3, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
          {/* 上層四季樹林大道 */}
          <mesh position={[side * (SLOPE_OUTER + upperWidth / 2), WALK_Y - 0.6, centerZ]} receiveShadow>
            <boxGeometry args={[upperWidth, 1.2, length]} />
            <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
          </mesh>
          {/* 島緣草地 */}
          <mesh position={[side * ((UPPER_OUTER + HALF_WIDTH) / 2), WALK_Y - 0.6, centerZ]} receiveShadow>
            <boxGeometry args={[HALF_WIDTH - UPPER_OUTER, 1.2, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
          {/* 親水步道的石砌接縫 */}
          {Array.from({ length: 11 }, (_, index) => <mesh key={`joint-${index}`} position={[side * (CANAL_HALF + lowerWidth / 2), LOWER_Y + 0.006, -HALF_LENGTH + 6 + index * 9]}>
            <boxGeometry args={[lowerWidth, 0.02, 0.09]} />
            <meshStandardMaterial color={stoneDark} roughness={0.95} />
          </mesh>)}
        </group>)}
      </group>;
    })}
    {/* 水岸石砌擋土牆（牆頂與下層步道齊平） */}
    {[1, -1].map((side) => <mesh key={`wall-${side}`} position={[side * (CANAL_HALF + 0.14), (WATER_Y + LOWER_Y) / 2 - 0.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.28, LOWER_Y - WATER_Y + 0.44, HALF_LENGTH * 2 - 1.6]} />
      <meshStandardMaterial color={stoneDark} roughness={0.95} flatShading />
    </mesh>)}
    {/* 河兩端的水閘石堰 */}
    {[-1, 1].map((side) => <mesh key={`weir-${side}`} position={[0, (WATER_Y + LOWER_Y) / 2 - 0.1, side * (HALF_LENGTH - 1.2)]} receiveShadow>
      <boxGeometry args={[CANAL_HALF * 2 + 1.6, LOWER_Y - WATER_Y + 0.7, 0.9]} />
      <meshStandardMaterial color="#9a9186" roughness={0.96} flatShading />
    </mesh>)}
    <CanalStairs theme={theme} />
  </>;
}

function CanalWater({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(CANAL_HALF * 2, HALF_LENGTH * 2 - 2, 8, 64), []);
  useFrame(({ clock }) => {
    const position = geometry.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index);
      const y = position.getY(index);
      position.setZ(index, Math.sin(y * 0.32 + clock.elapsedTime * 1.1) * 0.03 + Math.cos(x * 1.6 + clock.elapsedTime * 0.7) * 0.018);
    }
    position.needsUpdate = true;
  });
  const color = theme === 'night' ? '#1b3b63' : theme === 'sunset' ? '#c9908f' : '#5fb7cd';
  return <group>
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y, 0]} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.18} metalness={0.4} transparent opacity={0.95} />
    </mesh>
    {[-0.7, -0.3, 0.14, 0.52].map((offset, index) => <mesh key={index} position={[offset * CANAL_HALF, WATER_Y + 0.01, index * 17 - 30]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.7, 15]} />
      <meshBasicMaterial color="#eafcff" transparent opacity={theme === 'night' ? 0.12 : 0.24} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

function CanalBridges({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const segments = 14;
  return <>{CANAL_BRIDGES.map((bridge) => {
    const deck = theme === 'night' ? '#7d5b46' : '#a9734b';
    const rail = theme === 'night' ? '#7a352d' : '#8c3c32';
    const span = bridge.span;
    const segmentLength = (span * 2) / segments;
    return <group key={bridge.z} position={[0, 0, bridge.z]}>
      {Array.from({ length: segments }, (_, index) => {
        const x0 = -span + segmentLength * index;
        const x1 = x0 + segmentLength;
        const y0 = canalBridgeDeckY(x0, bridge);
        const y1 = canalBridgeDeckY(x1, bridge);
        const yc = canalBridgeDeckY((x0 + x1) / 2, bridge);
        const length = Math.hypot(x1 - x0, y1 - y0);
        const angle = Math.atan2(y1 - y0, x1 - x0);
        return <group key={index}>
          <mesh position={[(x0 + x1) / 2, yc - 0.06, 0]} rotation={[0, 0, angle]} castShadow receiveShadow>
            <boxGeometry args={[length * 0.94, 0.12, bridge.halfWidth * 2]} />
            <meshStandardMaterial color={deck} roughness={0.9} flatShading />
          </mesh>
          {[1, -1].map((edge) => <group key={edge}>
            <mesh position={[(x0 + x1) / 2, yc + 0.5, edge * bridge.halfWidth]} rotation={[0, 0, angle]} castShadow>
              <boxGeometry args={[length, 0.08, 0.09]} />
              <meshStandardMaterial color={rail} roughness={0.85} />
            </mesh>
            <mesh position={[(x0 + x1) / 2, yc + 0.26, edge * bridge.halfWidth]}>
              <boxGeometry args={[length, 0.05, 0.05]} />
              <meshStandardMaterial color={rail} roughness={0.85} />
            </mesh>
          </group>)}
        </group>;
      })}
      {Array.from({ length: 9 }, (_, index) => {
        const x = -span + (span * 2 / 8) * index;
        const y = canalBridgeDeckY(x, bridge);
        return [1, -1].map((edge) => <mesh key={`post-${index}-${edge}`} position={[x, y + 0.26, edge * bridge.halfWidth]} castShadow>
          <boxGeometry args={[0.1, 0.56, 0.1]} />
          <meshStandardMaterial color="#7d4b34" roughness={0.9} flatShading />
        </mesh>);
      })}
      {[-1, 1].map((edge) => [-1, 1].map((zEdge) => <mesh key={`pier-${edge}-${zEdge}`} position={[edge * (CANAL_HALF - 1.1), (WATER_Y + LOWER_Y) / 2 + 0.12, zEdge * (bridge.halfWidth - 0.3)]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, LOWER_Y - WATER_Y + 0.6, 6]} />
        <meshStandardMaterial color="#6f4c33" roughness={0.94} flatShading />
      </mesh>))}
      {[-1, 1].map((edge) => <group key={`bridge-lamp-${edge}`} position={[edge * (span - 0.2), canalBridgeDeckY(span - 0.2, bridge) + 0.72, bridge.halfWidth + 0.16]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 0.9, 5]} />
          <meshStandardMaterial color="#6f4c33" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.24, 0.26, 0.24]} />
          <meshStandardMaterial color={night ? '#ffe4b0' : '#f6ecd6'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 2.1 : 0.12} roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.22, 0.16, 4]} />
          <meshStandardMaterial color="#2f2b2c" roughness={0.9} flatShading />
        </mesh>
        {night && <pointLight position={[0, 0.32, 0]} color={NIGHT_AMBER} intensity={0.7} distance={4.5} decay={2} />}
      </group>)}
    </group>;
  })}</>;
}


function SpringGrove({ theme }: { theme: WorldTheme }) {
  const data = useMemo(() => {
    const trees = grove(27.5, 51, 16, 3);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const flowers: Blob[] = [];
    const palette = ['#f3a9bf', '#f9c6d4', '#eda2b8', '#ffd7e2'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 2.2 + (index % 3) * 0.25, s: 0.9 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.5, z: tree.z, s: 1.55, sy: 0.85, color: palette[index % 4] });
      blobs.push({ x: tree.x - tree.side * 0.9, y: WALK_Y + 1.9, z: tree.z + 0.5, s: 1.0, sy: 0.75, color: palette[(index + 1) % 4] });
      blobs.push({ x: tree.x + tree.side * 0.35, y: WALK_Y + 3.2, z: tree.z - 0.35, s: 0.92, color: palette[(index + 2) % 4] });
    });
    for (let index = 0; index < 40; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      flowers.push({
        x: side * (16.9 + ((index * 5) % 4) * 0.28),
        y: WALK_Y + 0.2,
        z: 27 + ((index * 13) % 23),
        s: 0.15,
        sy: 0.7,
        color: index % 3 ? '#f6d34a' : '#fbe38b',
      });
    }
    return { trunks, blobs, flowers };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.flowers} geometry="dodeca" />
    {theme === 'night' && <pointLight position={[13.9, WALK_Y + 2.4, 38]} color={NIGHT_AMBER} intensity={1.6} distance={16} decay={1.9} />}
  </>;
}

function SummerGrove({ theme }: { theme: WorldTheme }) {
  const data = useMemo(() => {
    const trees = grove(1, 25, 10, 5);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const hydrangeas: Blob[] = [];
    const palette = ['#4f8f4a', '#66a45a', '#7cb46a'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 3.1, s: 1.05 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.6, z: tree.z, s: 1.05, sy: 2.0, color: palette[index % 3] });
      blobs.push({ x: tree.x - tree.side * 1.15, y: WALK_Y + 2.1, z: tree.z + 0.4, s: 0.62, sy: 1.9, color: palette[(index + 1) % 3] });
      blobs.push({ x: tree.x + tree.side * 0.6, y: WALK_Y + 2.0, z: tree.z - 0.5, s: 0.55, sy: 1.7, color: palette[(index + 2) % 3] });
    });
    const hydrangeaColors = ['#8f9ede', '#b18bd8', '#e39ac4', '#93c3e8', '#a3d8c6'];
    for (let index = 0; index < 30; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      hydrangeas.push({
        x: side * (16.9 + ((index * 3) % 4) * 0.28),
        y: WALK_Y + 0.34,
        z: 1 + ((index * 11) % 23),
        s: 0.4,
        color: hydrangeaColors[index % hydrangeaColors.length],
      });
    }
    return { trunks, blobs, hydrangeas };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.hydrangeas} geometry="dodeca" />
    {theme === 'night' && <pointLight position={[-13.9, WALK_Y + 2.2, 10]} color={NIGHT_AMBER} intensity={1.8} distance={20} decay={1.9} />}
  </>;
}

function AutumnGrove() {
  const data = useMemo(() => {
    const trees = grove(-25, -1, 18, 7);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const leaves: Blob[] = [];
    const tufts: Blob[] = [];
    const maple = ['#c8482f', '#d9632f', '#e08a35'];
    const ginkgo = ['#e8c23c', '#f0d35c', '#d9b333'];
    trees.forEach((tree, index) => {
      const palette = index % 2 === 0 ? maple : ginkgo;
      trunks.push({ x: tree.x, z: tree.z, h: 2.3 + (index % 3) * 0.2, s: 0.95 });
      blobs.push({ x: tree.x, y: WALK_Y + 2.5, z: tree.z, s: 1.5, sy: 0.9, color: palette[index % 3] });
      blobs.push({ x: tree.x - tree.side * 0.8, y: WALK_Y + 1.85, z: tree.z + 0.45, s: 1.0, color: palette[(index + 1) % 3] });
      blobs.push({ x: tree.x + tree.side * 0.45, y: WALK_Y + 3.15, z: tree.z - 0.3, s: 0.85, color: palette[(index + 2) % 3] });
    });
    for (let index = 0; index < 26; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      tufts.push({
        x: side * (16.9 + ((index * 5) % 4) * 0.28),
        y: WALK_Y + 0.18,
        z: -25 + ((index * 7) % 22),
        s: 0.2,
        sy: 1.5,
        color: index % 3 ? '#d9b96a' : '#e6cf8c',
      });
    }
    for (let index = 0; index < 18; index++) {
      leaves.push({
        x: ((index * 13) % 60) / 10 - 3,
        y: WATER_Y + 0.03,
        z: -25 + ((index * 17) % 23),
        s: 0.14,
        color: index % 2 ? '#d9602f' : '#e8a33a',
      });
    }
    return { trunks, blobs, tufts, leaves };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    <InstancedBlobs blobs={data.tufts} geometry="dodeca" />
    <InstancedBlobs blobs={data.leaves} geometry="dodeca" />
  </>;
}

function WinterGrove() {
  const data = useMemo(() => {
    const trees = grove(-50, -28, 12, 9);
    const trunks: Trunk[] = [];
    const blobs: Blob[] = [];
    const palette = ['#e6f2f6', '#f7fdff', '#cfe4ea'];
    trees.forEach((tree, index) => {
      trunks.push({ x: tree.x, z: tree.z, h: 1.4, s: 0.8 });
      blobs.push({ x: tree.x, y: WALK_Y + 1.9, z: tree.z, s: 0.95, sy: 1.9, color: palette[index % 3] });
      blobs.push({ x: tree.x, y: WALK_Y + 2.7, z: tree.z, s: 0.6, sy: 1.3, color: palette[(index + 1) % 3] });
    });
    return { trunks, blobs };
  }, []);
  return <>
    <InstancedTrunks trunks={data.trunks} />
    <InstancedBlobs blobs={data.blobs} />
    {[1, -1].map((side) => <group key={side}>
      {/* 上層大道積雪 */}
      <mesh position={[side * (SLOPE_OUTER + (UPPER_OUTER - SLOPE_OUTER) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[UPPER_OUTER - SLOPE_OUTER, 25]} />
        <meshStandardMaterial color="#f2fafe" roughness={0.96} />
      </mesh>
      {/* 島緣草地積雪 */}
      <mesh position={[side * ((UPPER_OUTER + HALF_WIDTH) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[HALF_WIDTH - UPPER_OUTER, 25]} />
        <meshStandardMaterial color="#f8fdff" roughness={0.96} />
      </mesh>
      {/* 下層親水步道積雪 */}
      <mesh position={[side * (CANAL_HALF + (LOWER_OUTER - CANAL_HALF) / 2), LOWER_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[LOWER_OUTER - CANAL_HALF, 25]} />
        <meshStandardMaterial color="#eef8fc" roughness={0.97} />
      </mesh>
      {/* 大道內側的雪堆 */}
      <mesh position={[side * (SLOPE_OUTER + 0.55), WALK_Y + 0.16, -39]} castShadow>
        <boxGeometry args={[1.15, 0.34, 25]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.98} flatShading />
      </mesh>
    </group>)}
  </>;
}

function Kawadoko() {
  const { x, z, halfWidth, halfDepth, deckY } = CANAL_KAWADOKO;
  return <group position={[x, 0, z]}>
    <mesh position={[0, deckY - 0.06, 0]} castShadow receiveShadow>
      <boxGeometry args={[halfWidth * 2, 0.12, halfDepth * 2]} />
      <meshStandardMaterial color="#a9784c" roughness={0.9} flatShading />
    </mesh>
    {[-1, 1].map((dx) => [-1, 1].map((dz) => <mesh key={`leg-${dx}-${dz}`} position={[dx * (halfWidth - 0.3), (LOWER_Y + deckY) / 2, dz * (halfDepth - 0.35)]} castShadow>
      <cylinderGeometry args={[0.1, 0.12, deckY - LOWER_Y + 0.14, 5]} />
      <meshStandardMaterial color="#7d5236" roughness={0.94} />
    </mesh>))}
    <mesh position={[0, deckY + 0.02, 0]}>
      <boxGeometry args={[halfWidth * 1.7, 0.06, halfDepth * 1.6]} />
      <meshStandardMaterial color="#d9c48c" roughness={0.95} />
    </mesh>
    {[[-1.2, 0.5], [1.1, -0.6], [0.1, 0.9]].map(([dx, dz], index) => <mesh key={index} position={[dx, deckY + 0.13, dz]}>
      <boxGeometry args={[0.8, 0.18, 0.8]} />
      <meshStandardMaterial color={index === 1 ? '#b34f46' : index === 2 ? '#3f6fa8' : '#6f9a68'} roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, deckY + 0.3, -1.45]}>
      <cylinderGeometry args={[0.24, 0.2, 0.12, 10]} />
      <meshStandardMaterial color="#5f8f6b" roughness={0.85} />
    </mesh>
    <mesh position={[halfWidth - 0.3, deckY + 0.62, -halfDepth + 0.3]}>
      <cylinderGeometry args={[0.05, 0.07, 1.1, 5]} />
      <meshStandardMaterial color="#6f4c33" roughness={0.92} />
    </mesh>
    <mesh position={[halfWidth - 0.3, deckY + 1.2, -halfDepth + 0.3]}>
      <boxGeometry args={[0.22, 0.24, 0.22]} />
      <meshStandardMaterial color="#f6ecd6" emissive={NIGHT_AMBER} emissiveIntensity={0.12} roughness={0.86} flatShading />
    </mesh>
  </group>;
}

function TeaSeats({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  return <>{[[14.9, -8], [-14.9, -16]].map(([x, z], index) => <group key={index} position={[x, WALK_Y, z]}>
    <mesh position={[0, 0.16, 0]} castShadow>
      <cylinderGeometry args={[0.9, 0.9, 0.32, 10]} />
      <meshStandardMaterial color="#a8764c" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 1.9, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 3.0, 5]} />
      <meshStandardMaterial color="#7d5236" />
    </mesh>
    <mesh position={[0, 2.62, 0]} rotation={[0, 0.3, 0]} castShadow>
      <coneGeometry args={[1.9, 0.7, 12]} />
      <meshStandardMaterial color="#c33f39" roughness={0.8} flatShading side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 2.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.55, 0.04, 5, 20]} />
      <meshStandardMaterial color="#9c2f2b" />
    </mesh>
    <mesh position={[0.2, 0.44, 0.1]}>
      <cylinderGeometry args={[0.16, 0.13, 0.16, 8]} />
      <meshStandardMaterial color="#6c9c74" roughness={0.8} />
    </mesh>
    <mesh position={[-0.32, 0.4, -0.2]}>
      <cylinderGeometry args={[0.1, 0.09, 0.12, 8]} />
      <meshStandardMaterial color="#f4f0e6" roughness={0.8} />
    </mesh>
    {night && <mesh position={[0.36, 0.48, 0.32]}>
      <sphereGeometry args={[0.09, 8, 6]} />
      <meshStandardMaterial color="#ffe9c4" emissive={NIGHT_AMBER} emissiveIntensity={1.8} />
    </mesh>}
  </group>)}</>;
}

function SnowLanterns({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  return <>{[[-14.6, -34], [14.6, -42], [-14.6, -48], [14.6, -31]].map(([x, z], index) => <group key={index} position={[x, WALK_Y, z]}>
    <mesh position={[0, 0.3, 0]} castShadow>
      <cylinderGeometry args={[0.62, 0.78, 0.6, 10]} />
      <meshStandardMaterial color="#f3fbff" roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <sphereGeometry args={[0.56, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#ffffff" roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.44, 0.44]}>
      <boxGeometry args={[0.26, 0.26, 0.08]} />
      <meshStandardMaterial color={night ? '#ffe1a6' : '#dfefff'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 2.2 : 0.12} />
    </mesh>
    {night && index < 2 && <pointLight position={[0, 0.58, 0]} color={NIGHT_AMBER} intensity={1.1} distance={5.5} decay={2} />}
  </group>)}</>;
}

/** 春天河段：朱紅春日燈籠（石座＋朱紅木柱＋六角和紙燈箱＋黑瓦頂蓋） */
function KasugaLanterns({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const rows = [29, 34.5, 39.5, 44.5, 49];
  return <>{[-1, 1].map((side) => rows.map((z, index) => <group key={`kasuga-${side}-${z}`} position={[side * 13.3, WALK_Y, z]}>
    <mesh position={[0, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.36, 0.24, 6]} />
      <meshStandardMaterial color="#b6b0a2" roughness={0.96} flatShading />
    </mesh>
    <mesh position={[0, 0.72, 0]} castShadow>
      <boxGeometry args={[0.16, 1.02, 0.16]} />
      <meshStandardMaterial color="#b8402f" roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0, 1.25, 0]}>
      <boxGeometry args={[0.46, 0.08, 0.46]} />
      <meshStandardMaterial color="#8f3025" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 1.54, 0]}>
      <cylinderGeometry args={[0.29, 0.29, 0.52, 6]} />
      <meshStandardMaterial color={night ? '#ffe4b0' : '#f6ecd6'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 2.3 : 0.12} roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0, 1.88, 0]} rotation={[0, Math.PI / 6, 0]}>
      <coneGeometry args={[0.44, 0.26, 6]} />
      <meshStandardMaterial color="#2f2b2c" roughness={0.9} flatShading />
    </mesh>
    {night && side === 1 && index === 0 && <pointLight position={[0, 1.58, 0]} color={NIGHT_AMBER} intensity={0.9} distance={5} decay={2} />}
  </group>))}</>;
}

/** 夏・秋・冬三河段：黑色鑄鐵燈柱＋暖白玻璃燈罩的一般復古和風路燈 */
function RetroStreetLamps({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  const rows = [22, 14, 6, -2, -10, -18, -26, -34, -42, -50];
  return <>{[-1, 1].map((side) => rows.map((z, index) => <group key={`lamp-${side}-${z}`} position={[side * 13.3, WALK_Y, z]}>
    <mesh position={[0, 0.12, 0]}>
      <cylinderGeometry args={[0.2, 0.26, 0.24, 8]} />
      <meshStandardMaterial color="#2b2b2e" roughness={0.7} metalness={0.35} />
    </mesh>
    <mesh position={[0, 1.36, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.075, 2.5, 6]} />
      <meshStandardMaterial color="#26262a" roughness={0.6} metalness={0.42} />
    </mesh>
    <mesh position={[0, 2.66, 0]}>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#f4efe0'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 2.1 : 0.1} roughness={0.5} />
    </mesh>
    <mesh position={[0, 2.9, 0]}>
      <coneGeometry args={[0.17, 0.18, 8]} />
      <meshStandardMaterial color="#26262a" roughness={0.7} metalness={0.4} />
    </mesh>
    {night && index % 5 === 0 && <pointLight position={[0, 2.6, 0]} color={NIGHT_AMBER} intensity={0.55} distance={4.6} decay={2} />}
  </group>))}</>;
}

type Roamer = {
  x: number;
  z0: number;
  amp: number;
  speed: number;
  phase: number;
  line: string;
};

const ROAMERS: Roamer[] = [
  { x: -8.2, z0: 20, amp: 9, speed: 0.1, phase: 0.4, line: 'こんにちは！この運河、どこを撮っても絵になるね！' },
  { x: 14.4, z0: -6, amp: 11, speed: 0.08, phase: 1.7, line: '写真を撮りながら、のんびり歩くのが最高！' },
  { x: -8.4, z0: -30, amp: 7, speed: 0.12, phase: 3.1, line: '冬の雪灯籠、とってもきれいだよ！' },
  { x: 14.4, z0: 36, amp: 6, speed: 0.09, phase: 2.2, line: '屋台の匂いにつられちゃった…何を買おうかな？' },
  { x: -8.2, z0: 2, amp: 12, speed: 0.07, phase: 4.4, line: '桜も紅葉も雪も、同じ川で見られるなんて不思議！' },
];

function roamerPose(index: number, time: number) {
  const roamer = ROAMERS[index];
  return { x: roamer.x, z: roamer.z0 + Math.sin(time * roamer.speed + roamer.phase) * roamer.amp };
}

function TouristNpc({ index, near }: { index: number; near: boolean }) {
  const roamer = ROAMERS[index];
  const group = useRef<THREE.Group>(null);
  const look = useMemo(() => createRandomAppearance(), [index]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    const pose = roamerPose(index, time);
    const groundY = getCanalTerrainHeight(pose.x, pose.z);
    group.current.position.set(pose.x, groundY + Math.abs(Math.sin(time * 6 + index)) * 0.03, pose.z);
    const heading = Math.cos(time * roamer.speed + roamer.phase) >= 0 ? 0 : Math.PI;
    group.current.rotation.y = heading;
  });
  return <group ref={group}>
    <CharacterModel appearance={look} wave={near} showPet={false} />
    {near && <NpcSpeechBubble tone="light" distanceFactor={13}>{roamer.line}</NpcSpeechBubble>}
  </group>;
}

function Yatai({ stall, theme, active, onBuy, showLabel }: {
  stall: YataiStall;
  theme: WorldTheme;
  active: boolean;
  onBuy: () => void;
  showLabel: boolean;
}) {
  const night = theme === 'night';
  const { x, z, side, color } = stall;
  return <group position={[x, WALK_Y, z]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <boxGeometry args={[2.4, 1.1, 1.0]} />
      <meshStandardMaterial color="#b98b58" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 1.16, 0]} castShadow>
      <boxGeometry args={[2.7, 0.12, 1.3]} />
      <meshStandardMaterial color="#8d4a38" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 2.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.55, 0.55, 4]} />
      <meshStandardMaterial color={color} roughness={0.85} flatShading />
    </mesh>
    {[-1.15, 1.15].map((px) => <mesh key={px} position={[px, 1.62, 0]}>
      <cylinderGeometry args={[0.06, 0.07, 2.1, 5]} />
      <meshStandardMaterial color="#7c5236" roughness={0.92} />
    </mesh>)}
    {/* 三片式日式暖簾：奶油和紙、紅藍染邊、毛筆字與朱紅落款。 */}
    <group position={[0, 1.55, 1.45]}>
      <YataiNoren id={stall.id} />
    </group>
    <mesh position={[0, 2.17, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.9, 5]} />
      <meshStandardMaterial color="#5c4027" roughness={0.9} />
    </mesh>
    {/* 屋簷兩側暖黃提燈，黑夜模式會亮起暖光。 */}
    {[-1, 1].map((side) => <mesh key={`lamp-rod-${side}`} position={[side * 1.22, 2.1, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 0.36, 5]} />
      <meshStandardMaterial color="#5c4027" roughness={0.9} />
    </mesh>)}
    <YataiLantern x={-1.38} night={night} />
    <YataiLantern x={1.38} night={night} />
    {/* 攤位檯面的 Low-Poly 實體美食展示盤。 */}
    <YataiFoodDisplay id={stall.id} />
    {/* 站在攤位後方的頭巾屋台老闆。 */}
    <group position={[0, 0, -0.76]} scale={0.92}>
      <CharacterModel appearance={YATAI_SHOPKEEPER_APPEARANCE[stall.id]} showPet={false} />
    </group>
    {showLabel && <Html position={[0, 2.72, 0]} center distanceFactor={16} zIndexRange={[10, 0]} style={{ pointerEvents: 'auto' }}>
      <button type="button" className={`canal-yatai-sign ${active ? 'active' : ''}`} onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        <EmojiIcon emoji={stall.emoji} size={13} /> {stall.name}屋台
      </button>
    </Html>}
    {active && showLabel && <Html position={[0, 3.3, 0]} center distanceFactor={13} zIndexRange={[11, 0]}>
      <button type="button" className={`canal-yatai-prompt ${WORLD_FLOAT_LABEL_CLASS}`} onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        <EmojiIcon emoji={stall.emoji} size={13} /> {YATAI_FOOD_INFO[stall.id].tasteLabel}（免費試吃）
      </button>
    </Html>}
  </group>;
}

function FloatingLanterns({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
  const frames = useRef<THREE.InstancedMesh>(null);
  const papers = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = mobile ? 15 : 20;
  const seeds = useMemo(() => Array.from({ length: count }, (_, index) => ({
    offset: index / count,
    x: (((index * 37) % 97) / 97) * 10.4 - 5.2,
    phase: index * 1.7,
  })), [count]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    seeds.forEach((seed, index) => {
      const progress = (time * 0.014 + seed.offset) % 1;
      const z = 25 - progress * 33;
      const fade = Math.min(1, Math.min(progress, 1 - progress) * 6);
      dummy.position.set(seed.x + Math.sin(time * 0.5 + seed.phase) * 0.22, WATER_Y + 0.1 + Math.sin(time * 1.6 + seed.phase) * 0.03, z);
      dummy.rotation.set(0, Math.sin(time * 0.3 + seed.phase) * 0.5, Math.sin(time * 0.9 + seed.phase) * 0.04);
      dummy.scale.setScalar(fade);
      dummy.updateMatrix();
      frames.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.y += 0.26;
      dummy.updateMatrix();
      papers.current?.setMatrixAt(index, dummy.matrix);
    });
    if (frames.current) frames.current.instanceMatrix.needsUpdate = true;
    if (papers.current) papers.current.instanceMatrix.needsUpdate = true;
  });
  const night = theme === 'night';
  return <>
    <instancedMesh ref={frames} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.66, 0.12, 0.66]} />
      <meshStandardMaterial color="#8a5a36" roughness={0.9} flatShading />
    </instancedMesh>
    <instancedMesh ref={papers} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.5, 0.44, 0.5]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#fff4d8'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 1.9 : 0.14} roughness={0.82} flatShading />
    </instancedMesh>
  </>;
}

function Duck({ index, mother }: { index: number; mother: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    const cycle = (time * 0.02) % 2;
    const forward = cycle < 1;
    const progress = forward ? cycle : 2 - cycle;
    const headZ = 42 - progress * 62;
    const dir = forward ? -1 : 1;
    const z = headZ - dir * index * 0.9;
    group.current.position.set(Math.sin(time * 0.6 + index * 0.9) * 4.6, WATER_Y + 0.06 + Math.sin(time * 1.6 + index) * 0.02, z);
    group.current.rotation.y = forward ? Math.PI : 0;
    group.current.rotation.z = Math.sin(time * 1.4 + index) * 0.05;
    group.current.scale.setScalar(mother ? 1 : 0.58);
  });
  return <group ref={group}>
    <mesh position={[0, 0.13, 0]} scale={[0.36, 0.26, 0.5]} castShadow>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color={mother ? '#f7f3e8' : '#f5d15c'} roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0, 0.35, 0.3]}>
      <sphereGeometry args={[0.2, 10, 8]} />
      <meshStandardMaterial color={mother ? '#fbf8ef' : '#f7d968'} roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0, 0.33, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
      <coneGeometry args={[0.07, 0.17, 5]} />
      <meshStandardMaterial color="#e8952f" roughness={0.8} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.1, 0.41, 0.41]}>
      <sphereGeometry args={[0.028, 6, 5]} />
      <meshStandardMaterial color="#2b2b2b" />
    </mesh>)}
    {mother && <group position={[0, 0.02, 0.78]}>
      <mesh position={[-0.3, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <planeGeometry args={[0.09, 1.3]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh position={[0.3, 0, 0.2]} rotation={[-Math.PI / 2, 0, -0.4]}>
        <planeGeometry args={[0.09, 1.3]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </group>}
  </group>;
}

function DuckFamily() {
  return <>
    <Duck index={0} mother />
    <Duck index={1} mother={false} />
    <Duck index={2} mother={false} />
    <Duck index={3} mother={false} />
  </>;
}

function SeasonParticles({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
  const petals = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const snow = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const petalCount = mobile ? 16 : 30;
  const leafCount = mobile ? 14 : 26;
  const snowCount = mobile ? 18 : 36;
  const seeds = useMemo(() => ({
    petals: Array.from({ length: petalCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 37) % 100) / 100, z: 27 + ((index * 17) % 24) })),
    leaves: Array.from({ length: leafCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 53) % 100) / 100, z: -25 + ((index * 19) % 23) })),
    snow: Array.from({ length: snowCount }, (_, index) => ({ phase: (index * 0.618) % 1, x: ((index * 41) % 100) / 100, z: -50 + ((index * 13) % 22) })),
  }), [leafCount, petalCount, snowCount]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (petals.current) {
      seeds.petals.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.055) % 1;
        dummy.position.set((seed.x * 2 - 1) * 16 + Math.sin(time * 0.8 + index) * 1.4, WALK_Y + 7 - fall * 6.4, seed.z + Math.cos(time * 0.5 + index) * 0.7);
        dummy.rotation.set(time * 1.2 + index, time * 1.5, time * 0.9);
        dummy.scale.setScalar(0.16);
        dummy.updateMatrix();
        petals.current!.setMatrixAt(index, dummy.matrix);
      });
      petals.current.instanceMatrix.needsUpdate = true;
    }
    if (leaves.current) {
      seeds.leaves.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.045) % 1;
        dummy.position.set((seed.x * 2 - 1) * 16 + Math.sin(time * 0.6 + index) * 1.8, WALK_Y + 6.5 - fall * 5.6, seed.z + Math.cos(time * 0.4 + index) * 0.9);
        dummy.rotation.set(time * 1.6 + index, time * 1.1, time * 1.9);
        dummy.scale.setScalar(0.15);
        dummy.updateMatrix();
        leaves.current!.setMatrixAt(index, dummy.matrix);
      });
      leaves.current.instanceMatrix.needsUpdate = true;
    }
    if (snow.current) {
      seeds.snow.forEach((seed, index) => {
        const fall = (seed.phase + time * 0.03) % 1;
        dummy.position.set((seed.x * 2 - 1) * 17 + Math.sin(time * 0.5 + index) * 0.8, WALK_Y + 9 - fall * 8, seed.z + Math.cos(time * 0.3 + index) * 0.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.1 + (index % 3) * 0.025);
        dummy.updateMatrix();
        snow.current!.setMatrixAt(index, dummy.matrix);
      });
      snow.current.instanceMatrix.needsUpdate = true;
    }
  });
  return <>
    <instancedMesh ref={petals} args={[undefined, undefined, petalCount]} frustumCulled={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffc2d3" roughness={0.8} transparent opacity={0.95} />
    </instancedMesh>
    <instancedMesh ref={leaves} args={[undefined, undefined, leafCount]} frustumCulled={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={theme === 'night' ? '#a86438' : '#e0712f'} roughness={0.85} />
    </instancedMesh>
    <instancedMesh ref={snow} args={[undefined, undefined, snowCount]} frustumCulled={false}>
      <sphereGeometry args={[1, 5, 4]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} transparent opacity={0.9} />
    </instancedMesh>
  </>;
}

function FireworkBurst({ data, onDone }: { data: CanalFirework; onDone: (id: number) => void }) {
  const points = useRef<THREE.Points>(null);
  const reflection = useRef<THREE.Mesh>(null);
  const started = useRef<number | null>(null);
  const finished = useRef(false);
  const { geometry, velocities } = useMemo(() => {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let index = 0; index < count; index++) {
      color.set(data.palette[index % data.palette.length]);
      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
      if (data.shape === 'heart') {
        const angle = (index / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(angle), 3);
        const hy = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
        velocity[index * 3] = hx * 0.06;
        velocity[index * 3 + 1] = hy * 0.06;
        velocity[index * 3 + 2] = (Math.random() - 0.5) * 0.5;
      } else if (data.shape === 'willow') {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 0.85);
        const speed = 0.6 + Math.random() * 0.9;
        velocity[index * 3] = Math.cos(theta) * Math.sin(phi) * speed;
        velocity[index * 3 + 1] = Math.cos(phi) * speed * 0.9 + 0.25;
        velocity[index * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.5 + Math.random() * 1.3;
        velocity[index * 3] = Math.cos(theta) * Math.sin(phi) * speed;
        velocity[index * 3 + 1] = Math.cos(phi) * speed;
        velocity[index * 3 + 2] = Math.sin(theta) * Math.sin(phi) * speed;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, velocities: velocity };
  }, [data]);
  useFrame(({ clock }) => {
    if (!points.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const elapsed = clock.elapsedTime - started.current;
    if (elapsed > 2.5) {
      points.current.visible = false;
      if (reflection.current) reflection.current.visible = false;
      if (!finished.current) {
        finished.current = true;
        onDone(data.id);
      }
      return;
    }
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const spread = 1 - Math.exp(-elapsed * 1.9);
    const gravity = data.shape === 'willow' ? -3.4 : -1.1;
    for (let index = 0; index < position.count; index++) {
      const vx = velocities[index * 3];
      const vy = velocities[index * 3 + 1];
      const vz = velocities[index * 3 + 2];
      position.setXYZ(
        index,
        vx * spread * 9,
        vy * spread * 9 + gravity * elapsed * elapsed,
        vz * spread * 9,
      );
    }
    position.needsUpdate = true;
    (points.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - elapsed / 2.5);
    if (reflection.current) {
      (reflection.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.32 * (1 - elapsed / 2.5));
    }
  });
  return <group position={data.position}>
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial vertexColors size={0.4} sizeAttenuation transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
    <mesh ref={reflection} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y + 0.03 - data.position[1], 0]}>
      <circleGeometry args={[4.6, 24]} />
      <meshBasicMaterial color={data.palette[0]} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>;
}

function NightStars({ mobile }: { mobile: boolean }) {
  const geometry = useMemo(() => {
    const count = mobile ? 180 : 380;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      const a = Math.sin(index * 127.1) * 43758.5453;
      const b = Math.sin(index * 311.7 + 1.2) * 24634.6345;
      const u = (a - Math.floor(a)) * 2 - 1;
      const v = (b - Math.floor(b)) * Math.PI * 2;
      const radius = 180 + ((index * 17) % 50);
      const ring = Math.sqrt(1 - u * u);
      positions[index * 3] = Math.cos(v) * ring * radius;
      positions[index * 3 + 1] = Math.abs(u) * radius * 0.9 + 30;
      positions[index * 3 + 2] = Math.sin(v) * ring * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [mobile]);
  return <points geometry={geometry} frustumCulled={false}>
    <pointsMaterial color="#e8f4ff" size={0.9} sizeAttenuation transparent opacity={0.8} depthWrite={false} />
  </points>;
}

function SpotHalo({ spot, position, visited }: { spot: IslandSpot; position: [number, number, number]; visited: boolean }) {
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.z = clock.elapsedTime * 0.6;
    ring.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.05;
  });
  return <group position={position}>
    <group ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[1.05, 1.3, 32]} />
        <meshBasicMaterial color={visited ? '#8ee6b0' : '#ffe08a'} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <ringGeometry args={[0.55, 0.68, 24]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    <Html position={[0, 1.7, 0]} center distanceFactor={18} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`canal-spot-label ${visited ? 'visited' : ''}`}>{visited ? <GameIcon name="check" size={12} /> : <GameIcon name="camera" size={12} />} {spot.name}</span>
    </Html>
  </group>;
}

function ClickRipple({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const started = useRef<number | null>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    if (started.current === null) started.current = clock.elapsedTime;
    const progress = Math.min(1, (clock.elapsedTime - started.current) / 0.8);
    group.current.visible = progress < 1;
    group.current.scale.setScalar(0.45 + progress * 2.4);
    group.current.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      material.opacity = 0.75 * (1 - progress);
    });
  });
  return <group ref={group} position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.34, 0.46, 30]} /><meshBasicMaterial color="#8ceaff" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.14, 0.2, 22]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
  </group>;
}

function GroundClickCatcher({ onClick }: { onClick: (x: number, z: number) => void }) {
  return <mesh
    position={[0, WALK_Y + 0.04, 0]}
    rotation={[-Math.PI / 2, 0, 0]}
    onClick={(event) => { event.stopPropagation(); onClick(event.point.x, event.point.z); }}
    onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
    onPointerOut={() => { document.body.style.cursor = 'auto'; }}
  >
    <planeGeometry args={[HALF_WIDTH * 2, HALF_LENGTH * 2]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
  </mesh>;
}

/** 手繪 Q 版歡呼線條：從掌心頂端往上呈 \ | / 放射的短直線。 */
const CHEER_TICKS = [
  { angle: -0.62, length: 0.13 },
  { angle: -0.2, length: 0.18 },
  { angle: 0.2, length: 0.18 },
  { angle: 0.62, length: 0.13 },
] as const;

/**
 * 「萬歲」姿勢的漫畫風歡呼線條：貼合實際手部錨點，在雙手掌心正上方各畫
 * 四條短直線，隨節奏輕微伸縮閃爍，不再像兩側放拉炮的長弧線。
 */
function CheerMotionArcs({ handsRef }: { handsRef: React.MutableRefObject<CheerHandAnchors | null> }) {
  const sideRefs = useRef<Array<THREE.Group | null>>([null, null]);
  const materials = useMemo(() => [0, 1].map((index) => new THREE.MeshBasicMaterial({
    color: index === 0 ? '#fffdf2' : '#ffe6a3',
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    toneMapped: false,
  })), []);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const hands = handsRef.current;
    sideRefs.current.forEach((side, sideIndex) => {
      if (!side) return;
      const anchor = hands ? (sideIndex === 0 ? hands.right : hands.left) : null;
      side.position.set(
        anchor ? anchor.x : (sideIndex === 0 ? -0.52 : 0.52),
        anchor ? anchor.y + 0.03 : 1.16,
        anchor ? anchor.z + 0.03 : 0.2,
      );
      side.children.forEach((child, index) => {
        const wobble = Math.sin(time * 6.2 + index * 1.15 + sideIndex * 1.8);
        const mesh = child as THREE.Mesh;
        mesh.scale.set(1, 0.92 + wobble * 0.12, 1);
        const material = mesh.material as THREE.MeshBasicMaterial;
        material.opacity = 0.58 + Math.abs(wobble) * 0.38;
      });
    });
  });

  return <group>
    {[0, 1].map((sideIndex) => <group key={`cheer-ticks-${sideIndex}`} ref={(node) => { sideRefs.current[sideIndex] = node; }}>
      {CHEER_TICKS.map((tick, index) => <mesh
        key={`cheer-tick-${index}`}
        position={[0, tick.length / 2, 0]}
        rotation={[0, 0, tick.angle]}
        material={materials[index % materials.length]}
      >
        <boxGeometry args={[0.016, tick.length, 0.016]} />
      </mesh>)}
    </group>)}
  </group>;
}

function PicnicMat() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#fffaf2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(205,60,65,.55)';
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 32, 256);
    for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 32);
    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture?.dispose(), [texture]);
  return <mesh rotation={[-Math.PI / 2, 0, 0.08]} position={[0.34, 0.018, 0.22]} receiveShadow>
    <planeGeometry args={[1.75, 1.2]} />
    <meshStandardMaterial map={texture ?? undefined} color={texture ? '#ffffff' : '#f3cfc9'} roughness={0.95} side={THREE.DoubleSide} />
  </mesh>;
}

function PicnicBento() {
  return <group position={[0.62, 0.03, 0.34]} rotation={[0, -0.24, 0]}>
    {/* 雙層漆器便當盒 */}
    <mesh position={[0, 0.055, 0]} castShadow>
      <boxGeometry args={[0.4, 0.11, 0.3]} />
      <meshStandardMaterial color="#8f2f2f" roughness={0.42} />
    </mesh>
    <mesh position={[0, 0.165, 0]} castShadow>
      <boxGeometry args={[0.36, 0.11, 0.27]} />
      <meshStandardMaterial color="#b23a3a" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.225, 0]}>
      <boxGeometry args={[0.37, 0.014, 0.28]} />
      <meshStandardMaterial color="#f4d58a" roughness={0.35} metalness={0.25} />
    </mesh>
    {/* 上層：白飯、鮭魚、玉子燒與綠葉 */}
    <mesh position={[-0.09, 0.245, 0.02]} scale={[1, 0.3, 0.9]}>
      <sphereGeometry args={[0.085, 10, 8]} />
      <meshStandardMaterial color="#fff8ea" roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0.08, 0.25, 0.01]} rotation={[0, 0.3, 0]} scale={[1.25, 0.35, 0.8]}>
      <sphereGeometry args={[0.075, 10, 8]} />
      <meshStandardMaterial color="#ef8a6a" roughness={0.6} flatShading />
    </mesh>
    <mesh position={[-0.09, 0.255, -0.08]}>
      <boxGeometry args={[0.1, 0.035, 0.06]} />
      <meshStandardMaterial color="#f2cf62" roughness={0.6} flatShading />
    </mesh>
    <mesh position={[0.11, 0.255, -0.09]} rotation={[0, 0.4, 0]}>
      <boxGeometry args={[0.06, 0.02, 0.05]} />
      <meshStandardMaterial color="#6aa34f" roughness={0.7} flatShading />
    </mesh>
    {/* 下層露出的和菓子與竹籤 */}
    <mesh position={[0.2, 0.07, 0.08]} scale={[1, 0.5, 1]}>
      <sphereGeometry args={[0.045, 8, 6]} />
      <meshStandardMaterial color="#f4b6c2" roughness={0.6} flatShading />
    </mesh>
  </group>;
}

function PicnicTea() {
  return <group position={[0.26, 0.03, 0.08]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.065, 0.055, 0.09, 12]} />
      <meshStandardMaterial color="#6f9e57" roughness={0.58} flatShading />
    </mesh>
    <mesh position={[0, 0.046, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.052, 0.052, 0.008, 12]} />
      <meshStandardMaterial color="#b6d38f" roughness={0.24} metalness={0.05} />
    </mesh>
    <mesh position={[0.075, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[0.032, 0.008, 5, 12]} />
      <meshStandardMaterial color="#5f8f4b" roughness={0.6} />
    </mesh>
  </group>;
}

function TastingHearts({ tasteKey }: { tasteKey: number }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.18);
    shape.bezierCurveTo(0.16, 0.4, 0.46, 0.24, 0.24, 0.02);
    shape.bezierCurveTo(0.14, -0.08, 0, -0.18, 0, -0.28);
    shape.bezierCurveTo(0, -0.18, -0.14, -0.08, -0.24, 0.02);
    shape.bezierCurveTo(-0.46, 0.24, -0.16, 0.4, 0, 0.18);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 1, steps: 1 });
  }, []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ff7d9c',
    emissive: '#ff4d79',
    emissiveIntensity: 1.8,
    roughness: 0.36,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    toneMapped: false,
  }), []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  const start = useRef(-1);
  const lastKey = useRef(-1);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (tasteKey !== lastKey.current) {
      lastKey.current = tasteKey;
      start.current = time;
    }
    const elapsed = start.current >= 0 ? time - start.current : 99;
    const active = elapsed >= 0 && elapsed < 1.9;
    if (!group.current) return;
    group.current.visible = active;
    if (!active) return;
    group.current.children.forEach((child, index) => {
      const life = Math.min(1, Math.max(0, (elapsed - index * 0.07) / 1.25));
      child.position.set(
        Math.sin(index * 2.3 + elapsed * 3.1) * (0.16 + life * 0.14),
        0.1 + life * 0.8,
        Math.cos(index * 1.7 + elapsed * 2.6) * 0.16,
      );
      child.scale.setScalar(0.02 + Math.sin(life * Math.PI) * 0.15);
      child.rotation.z = Math.sin(elapsed * 2.2 + index) * 0.45;
    });
  });
  return <group ref={group} position={[0, 1.28, 0.1]} visible={false}>
    {[0, 1, 2, 3, 4].map((index) => <mesh key={index} geometry={geometry} material={material} />)}
  </group>;
}

function CanalAdventurer({ actor, moving, direction, appearance, pose, celebrate, heldFood, tasting, photoMode }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  pose: CanalPose;
  celebrate: number;
  heldFood: YataiFoodId | null;
  tasting: { id: YataiFoodId; key: number } | null;
  photoMode: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const cheerHands = useRef<CheerHandAnchors | null>(null);
  const state = useRef({ moving: false });
  const { camera } = useThree();
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(time * 11)) * 0.04 : 0;
    if (pose === 'cheer' && !moving.current) root.current.position.y += Math.abs(Math.sin(time * 4.4)) * 0.1;
    const faceFront = Boolean(tasting) || photoMode || pose !== 'none' || (Boolean(heldFood) && !moving.current);
    if (faceFront) {
      // 試吃與拍照時面向鏡頭，方便拍下正臉與手上的美食。
      const target = Math.atan2(camera.position.x - actor.current.x, camera.position.z - actor.current.z);
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, target, 7, delta);
    } else {
      root.current.rotation.y = moving.current ? direction.current : Math.sin(time * 0.3) * 0.2;
    }
  });
  return <group ref={root}>
    <group rotation={[0, 0, pose === 'peace' ? 0.07 : 0]}>
      <CharacterModel
        appearance={appearance}
        stateRef={state}
        pose={pose}
        celebrate={celebrate}
        heldFood={heldFood}
        tasteKey={tasting?.key ?? 0}
        cheerHandsRef={cheerHands}
      />
    </group>
    {pose === 'cheer' && <CheerMotionArcs handsRef={cheerHands} />}
    {pose === 'sit' && <>
      <PicnicMat />
      <PicnicBento />
      <PicnicTea />
    </>}
    {tasting && <>
      <TastingHearts tasteKey={tasting.key} />
      <Html position={[0, 1.95, 0.28]} center distanceFactor={10} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <span className={`${WORLD_FLOAT_LABEL_CLASS} rounded-full border-2 border-white bg-rose-50/95 text-sm font-black text-rose-500 shadow-[0_8px_24px_rgba(255,120,150,.45)]`}>
          {YATAI_FOOD_INFO[tasting.id].onomatopoeia}
        </span>
      </Html>
    </>}
  </group>;
}

type SpotPoint = { id: string; x: number; z: number; spot: IslandSpot };

export default function CanalIslandWalkScene({
  island,
  theme,
  appearance,
  visitedSpotIds = [],
  onVisitSpot,
  onNpcMessage,
  modalOpen = false,
  mobile = false,
  virtualDirection = null,
  virtualMoveRef,
  actionSignal = 0,
  pose = 'none',
  fireworks = [],
  onFireworkDone,
  onDango,
  onBack,
  showLabels = true,
  photoMode = false,
  heldFood = null,
  tasting = null,
  treasureDate = '',
  collectedTreasureIds = [],
  onCollectTreasure,
  onTreasureNearChange,
  restoreViewSignal = 0,
  onSkyViewChange,
}: {
  island: Island;
  theme: WorldTheme;
  appearance: CharacterAppearance;
  visitedSpotIds?: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen?: boolean;
  mobile?: boolean;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  pose?: CanalPose;
  fireworks?: CanalFirework[];
  onFireworkDone?: (id: number) => void;
  onDango?: (id: YataiFoodId) => void;
  onBack: () => void;
  showLabels?: boolean;
  photoMode?: boolean;
  heldFood?: YataiFoodId | null;
  tasting?: { id: YataiFoodId; key: number } | null;
  treasureDate?: string;
  collectedTreasureIds?: string[];
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
  onTreasureNearChange?: (near: boolean) => void;
  restoreViewSignal?: number;
  onSkyViewChange?: (active: boolean) => void;
}) {
  const actor = useRef(new THREE.Vector3(SPAWN.x, WALK_Y, SPAWN.z));
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const spotStatus = useRef<Record<string, boolean>>({});
  const handledActionSignal = useRef(0);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(SPAWN.x, WALK_Y + 1.1, SPAWN.z));
  const skyView = useRef<{ until: number; offset: THREE.Vector3 | null; focus: THREE.Vector3 | null }>({ until: 0, offset: null, focus: null });
  const skyViewActiveRef = useRef(false);
  const rippleKey = useRef(0);
  const nearYataiRef = useRef<number | null>(null);
  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const [activeStall, setActiveStall] = useState<number | null>(null);
  const [nearNpc, setNearNpc] = useState<string | null>(null);
  const nearNpcRef = useRef<string | null>(null);
  const [treasureBursts, setTreasureBursts] = useState<TreasureBurstMark[]>([]);
  const treasureBurstKey = useRef(0);
  const treasureNearRef = useRef(false);
  const { camera } = useThree();

  const spotPoints = useMemo<SpotPoint[]>(() => SPOT_POINTS.flatMap((point) => {
    const spot = island.spots.find((entry) => entry.id === point.id);
    return spot ? [{ ...point, spot }] : [];
  }), [island.spots]);

  const treasureSpots = useMemo<DailyTreasureSpot[]>(() => {
    if (!treasureDate || !onCollectTreasure) return [];
    const candidates: { x: number; z: number }[] = [];
    for (const x of [-14.6, -14.0, 14.0, 14.6, -8.2, 8.2]) {
      for (let z = -46; z <= 46; z += 4) candidates.push({ x, z });
    }
    for (const bridge of CANAL_BRIDGES) candidates.push({ x: 0, z: bridge.z });
    const blocked = (x: number, z: number) => {
      const resolved = resolveCanalPosition(x, z);
      if (Math.hypot(resolved.x - x, resolved.z - z) > 0.05) return true;
      if (Math.abs(x) < CANAL_WATER_EDGE && !resolved.onBridge) return true;
      if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 4) return true;
      if (SPOT_POINTS.some((point) => Math.hypot(x - point.x, z - point.z) < 2.4)) return true;
      return YATAI.some((stall) => Math.hypot(x - stall.x, z - stall.z) < 2.2);
    };
    return buildDailyTreasureSpots({
      islandId: island.id,
      date: treasureDate,
      candidates,
      blocked,
      minGap: 3.6,
    });
  }, [island.id, onCollectTreasure, treasureDate]);

  const visibleTreasureSpots = useMemo(
    () => treasureSpots.filter((spot) => !collectedTreasureIds.includes(spot.id)),
    [collectedTreasureIds, treasureSpots],
  );

  const collectTreasure = useCallback((spot: DailyTreasureSpot) => {
    setTreasureBursts((current) => [
      ...current.slice(-2),
      { key: ++treasureBurstKey.current, position: [spot.x, resolveCanalPosition(spot.x, spot.z).y + 0.9, spot.z] },
    ]);
    onCollectTreasure?.(spot);
  }, [onCollectTreasure]);

  const buyYatai = useCallback((stall: YataiStall) => {
    setCelebrate((value) => value + 1);
    playDangoChime();
    onNpcMessage(stall.line);
    onDango?.(stall.id);
  }, [onDango, onNpcMessage]);

  const walkTo = useCallback((x: number, z: number) => {
    const resolved = resolveCanalPosition(x, z, { x: actor.current.x, z: actor.current.z });
    walkTarget.current = new THREE.Vector3(resolved.x, resolved.y, resolved.z);
    setRipple({ key: ++rippleKey.current, position: [resolved.x, resolved.y + 0.03, resolved.z] });
  }, []);

  const doAction = useCallback(() => {
    let treasure: DailyTreasureSpot | null = null;
    let treasureDistance = Infinity;
    for (const spot of visibleTreasureSpots) {
      const distance = Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z);
      if (distance < 2.8 && distance < treasureDistance) {
        treasure = spot;
        treasureDistance = distance;
      }
    }
    if (treasure) {
      collectTreasure(treasure);
      return;
    }
    if (nearYataiRef.current !== null) {
      buyYatai(YATAI[nearYataiRef.current]);
      return;
    }
    let nearest: SpotPoint | null = null;
    let best = Infinity;
    for (const point of spotPoints) {
      const distance = Math.hypot(actor.current.x - point.x, actor.current.z - point.z);
      if (distance < best) {
        best = distance;
        nearest = point;
      }
    }
    if (nearest) {
      walkTo(nearest.x, nearest.z);
      onNpcMessage(`前往最近的景點：${nearest.spot.name}`);
    }
  }, [buyYatai, collectTreasure, onNpcMessage, spotPoints, visibleTreasureSpots, walkTo]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledActionSignal.current) return;
    handledActionSignal.current = actionSignal;
    doAction();
  }, [actionSignal, doAction]);

  const lastBurst = fireworks.length ? fireworks[fireworks.length - 1] : null;

  useEffect(() => {
    if (!lastBurst) return;
    // 施放煙火時鎖定煙火座標，鏡頭平滑拉遠、上仰對準夜空施放點。
    skyView.current = {
      until: performance.now() + 4200,
      offset: null,
      focus: new THREE.Vector3(lastBurst.position[0], lastBurst.position[1], lastBurst.position[2]),
    };
  }, [lastBurst]);

  useEffect(() => {
    if (!restoreViewSignal) return;
    skyView.current.until = 0;
  }, [restoreViewSignal]);

  useEffect(() => {
    camera.position.set(SPAWN.x - 6.5, WALK_Y + 7.6, SPAWN.z + 14);
    camera.lookAt(SPAWN.x, WALK_Y + 1.1, SPAWN.z);
    followTarget.current.set(SPAWN.x, WALK_Y + 1.1, SPAWN.z);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onBack(); return; }
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
        event.preventDefault();
        doAction();
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? movementKeys[key] : key;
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
  }, [doAction, modalOpen, onBack]);

  useFrame(({ camera: frameCamera, clock }, delta) => {
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    // 類比搖桿已提供 360° 推力時，不再疊加八方向字串，避免方向被扭曲。
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      const analogThrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        // 以鏡頭為基準：推往畫面上方就是往鏡頭前方走，轉動視角後仍直覺。
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = (forward.x * -input.y + -forward.z * input.x) * analogThrust;
        moveZ = (forward.z * -input.y + forward.x * input.x) * analogThrust;
        const magnitude = Math.hypot(moveX, moveZ);
        if (magnitude > 1) {
          moveX /= magnitude;
          moveZ /= magnitude;
        }
      } else {
        moveX = input.x;
        moveZ = input.y;
      }
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.18) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 7.4 : 5.2;
      const resolved = resolveCanalPosition(actor.current.x + moveX * speed * delta, actor.current.z + moveZ * speed * delta, { x: actor.current.x, z: actor.current.z });
      actor.current.set(resolved.x, resolved.y, resolved.z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    for (const point of spotPoints) {
      const nearSpot = Math.hypot(actor.current.x - point.x, actor.current.z - point.z) < 3.2;
      if (nearSpot && !spotStatus.current[point.id]) onVisitSpot(point.spot);
      spotStatus.current[point.id] = nearSpot;
    }

    const nearTreasure = !modalOpen && visibleTreasureSpots.some(
      (spot) => Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z) < 2.8,
    );
    if (nearTreasure !== treasureNearRef.current) {
      treasureNearRef.current = nearTreasure;
      onTreasureNearChange?.(nearTreasure);
    }

    const candidates: { id: string; line: string; distance: number }[] = [];
    ROAMERS.forEach((roamer, index) => {
      const pose = roamerPose(index, clock.elapsedTime);
      const distance = Math.hypot(actor.current.x - pose.x, actor.current.z - pose.z);
      if (distance < 2.1) candidates.push({ id: `roam-${index}`, line: roamer.line, distance });
    });
    candidates.sort((left, right) => left.distance - right.distance);
    const nearest = candidates[0] ?? null;
    if ((nearest?.id ?? null) !== nearNpcRef.current) {
      nearNpcRef.current = nearest?.id ?? null;
      setNearNpc(nearest?.id ?? null);
      if (nearest) onNpcMessage(nearest.line);
    }

    let stallIndex: number | null = null;
    YATAI.forEach((stall, index) => {
      if (Math.hypot(actor.current.x - stall.x, actor.current.z - stall.z) < 2.7) stallIndex = index;
    });
    if (stallIndex !== nearYataiRef.current) {
      nearYataiRef.current = stallIndex;
      setActiveStall(stallIndex);
    }

    const current = controls.current;
    if (!current) return;

    const sky = skyView.current;
    const now = performance.now();
    const skyActive = sky.until > now;
    const restoring = !skyActive && sky.offset !== null;
    if (skyActive !== skyViewActiveRef.current) {
      skyViewActiveRef.current = skyActive;
      onSkyViewChange?.(skyActive);
    }

    if (!skyActive && !restoring) {
      const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.1, actor.current.z);
      const smoothing = 1 - Math.exp(-delta * 6.5);
      const next = followTarget.current.clone().lerp(desired, smoothing);
      const shift = next.clone().sub(followTarget.current);
      frameCamera.position.add(shift);
      current.target.add(shift);
      followTarget.current.copy(next);
      current.update();
      return;
    }

    if (skyActive) {
      if (!sky.offset) sky.offset = frameCamera.position.clone().sub(followTarget.current);
      const k = 1 - Math.exp(-delta * 3.2);
      const low = new THREE.Vector3(actor.current.x - 2, WALK_Y + 1.3, actor.current.z + 19);
      const high = sky.focus ?? new THREE.Vector3(actor.current.x, WALK_Y + 15, actor.current.z - 10);
      frameCamera.position.lerp(low, k);
      followTarget.current.lerp(high, k);
      current.target.copy(followTarget.current);
      current.update();
      return;
    }

    const home = followTarget.current.clone().add(sky.offset as THREE.Vector3);
    frameCamera.position.lerp(home, 1 - Math.exp(-delta * 4.5));
    current.target.copy(followTarget.current);
    current.update();
    if (frameCamera.position.distanceTo(home) < 0.2) sky.offset = null;
  });

  return <>
    <SmoothCanalAtmosphere theme={theme} mobile={mobile} />
    {photoMode && <>
      <ambientLight intensity={0.34} color="#fff6e6" />
      <directionalLight position={[6, 9, 8]} intensity={0.85} color="#fff1d6" />
    </>}
    <Ocean theme={theme} mobile={mobile} y={-28} />
    <Clouds theme={theme} />
    <Birds />
    {theme === 'night' && <NightStars mobile={mobile} />}
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.12}
      enablePan={false}
      minDistance={3.2}
      maxDistance={62}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.48}
    />
    <IslandBase theme={theme} />
    <Embankments theme={theme} />
    <CanalWater theme={theme} />
    <CanalBridges theme={theme} />
    <SpringGrove theme={theme} />
    <SummerGrove theme={theme} />
    <AutumnGrove />
    <WinterGrove />
    <Kawadoko />
    <TeaSeats theme={theme} />
    <SnowLanterns theme={theme} />
    <KasugaLanterns theme={theme} />
    <RetroStreetLamps theme={theme} />
    <FloatingLanterns theme={theme} mobile={mobile} />
    <DuckFamily />
    <SeasonParticles theme={theme} mobile={mobile} />
    {YATAI.map((stall, index) => <Yatai
      key={stall.id}
      stall={stall}
      theme={theme}
      active={activeStall === index}
      onBuy={() => buyYatai(stall)}
      showLabel={showLabels}
    />)}
    {ROAMERS.map((_, index) => <TouristNpc key={`roamer-${index}`} index={index} near={showLabels && nearNpc === `roam-${index}`} />)}
    <EasterEggCast islandId={island.id} slots={CANAL_EGG_SLOTS} player={actor} groundHeight={getCanalTerrainHeight} onNpcMessage={onNpcMessage} bubbleDistance={photoMode ? 0 : 2.2} distanceFactor={12} />
    <TreasureField
      spots={visibleTreasureSpots}
      actor={actor}
      groundHeight={(x, z) => resolveCanalPosition(x, z).y}
      onCollect={collectTreasure}
      bursts={treasureBursts}
    />
    {showLabels && spotPoints.map((point) => <SpotHalo
      key={point.id}
      spot={point.spot}
      position={[point.x, getCanalTerrainHeight(point.x, point.z) + 0.02, point.z]}
      visited={visitedSpotIds.includes(point.id)}
    />)}
    {fireworks.map((burst) => <FireworkBurst key={burst.id} data={burst} onDone={onFireworkDone ?? (() => undefined)} />)}
    <GroundClickCatcher onClick={walkTo} />
    <CanalAdventurer actor={actor} moving={moving} direction={direction} appearance={appearance} pose={pose} celebrate={celebrate} heldFood={heldFood} tasting={tasting} photoMode={photoMode} />
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
  </>;
}
