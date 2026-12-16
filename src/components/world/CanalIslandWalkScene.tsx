'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Html, OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance, CharacterPose, Island, IslandSpot } from '../../types';
import CharacterModel from './CharacterModel';
import { Birds, Clouds, Ocean, SkyDome, type WorldTheme } from './WorldScene';
import { NIGHT_AMBER, NIGHT_FOG } from './nightLighting';
import { playDangoChime } from '../../utils/soundEffects';

/** 狹長運河島尺寸（寬 36、長 120） */
const HALF_WIDTH = 18;
const HALF_LENGTH = 52;
/** 河堤步道高度 */
const WALK_Y = 2.2;
/** 運河水面高度 */
const WATER_Y = 1.66;
const CANAL_HALF = 4.2;
const WALK_INNER = 8.6;
const WALK_OUTER = 13.4;
const CORNER_RADIUS = 9;
const BRIDGES = [-45, -27, -9, 9, 27, 45];
const SPAWN = { x: 10.6, z: 40 };

export type CanalPose = CharacterPose;

export type CanalFireworkShape = 'chrysanthemum' | 'willow' | 'heart';
export type CanalFirework = {
  id: number;
  position: [number, number, number];
  palette: string[];
  shape: CanalFireworkShape;
};

type YataiStall = {
  id: 'dango' | 'takoyaki' | 'apple' | 'yakisoba';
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
    x: 11.9,
    z: 47,
    side: 1,
    color: '#e8849a',
    name: '糰子',
    emoji: '🍡',
    line: '🍡 三色花見糰子（醬油・紅豆・抹茶）一串 300 円，今天免費請你吃！',
  },
  {
    id: 'takoyaki',
    x: -11.9,
    z: 37,
    side: -1,
    color: '#c94f3f',
    name: '章魚燒',
    emoji: '🐙',
    line: '🐙 現烤明石章魚燒！小心燙，熱騰騰最好吃～',
  },
  {
    id: 'apple',
    x: 11.9,
    z: 31,
    side: 1,
    color: '#b8362f',
    name: '蘋果糖',
    emoji: '🍎',
    line: '🍎 亮晶晶祭典蘋果糖，咬下去卡滋一聲！',
  },
  {
    id: 'yakisoba',
    x: -11.9,
    z: 27.5,
    side: -1,
    color: '#b06a2c',
    name: '炒麵',
    emoji: '🍜',
    line: '🍜 鐵板醬汁日式炒麵，加紅薑與海苔超對味！',
  },
];

const SPOT_POINTS = [
  { id: 'canal-spot-1', x: 10.6, z: 36 },
  { id: 'canal-spot-2', x: -10.6, z: 8 },
  { id: 'canal-spot-3', x: 10.6, z: -40 },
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

/** 把座標限制在河堤步道與小木橋上（運河中央不可行走） */
function resolveCanalPosition(x: number, z: number) {
  const clampedZ = THREE.MathUtils.clamp(z, -HALF_LENGTH + 1.6, HALF_LENGTH - 1.6);
  const nearBridge = BRIDGES.some((bridge) => Math.abs(clampedZ - bridge) < 1.15);
  let nextX = THREE.MathUtils.clamp(x, -HALF_WIDTH + 1.2, HALF_WIDTH - 1.2);
  if (!nearBridge && Math.abs(nextX) < WALK_INNER) nextX = nextX >= 0 ? WALK_INNER : -WALK_INNER;
  const over = Math.abs(clampedZ) - (HALF_LENGTH - CORNER_RADIUS);
  if (over > 0) {
    const maxX = HALF_WIDTH - CORNER_RADIUS + Math.sqrt(Math.max(0, CORNER_RADIUS * CORNER_RADIUS - over * over));
    nextX = THREE.MathUtils.clamp(nextX, -maxX, maxX);
  }
  const onBridge = nearBridge && Math.abs(nextX) < WALK_INNER + 0.8;
  return { x: nextX, z: clampedZ, y: onBridge ? WALK_Y + 0.1 : WALK_Y };
}

type Blob = { x: number; y: number; z: number; s: number; sy?: number; color: string; rot?: number };
type Trunk = { x: number; z: number; h: number; s: number };

function grove(from: number, to: number, count: number, seed: number) {
  return Array.from({ length: count }, (_, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const t = (index + 0.5) / count;
    return {
      side,
      x: side * (13.9 + ((index * 7 + seed) % 4) * 0.82),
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
  return <mesh geometry={geometry} position={[0, -2.6, 0]} castShadow receiveShadow>
    <meshStandardMaterial color={earth} roughness={0.97} flatShading />
  </mesh>;
}

function Embankments({ theme }: { theme: WorldTheme }) {
  const slopeAngle = Math.atan2(WALK_Y - WATER_Y, WALK_INNER - CANAL_HALF);
  const slopeWidth = Math.hypot(WALK_INNER - CANAL_HALF, WALK_Y - WATER_Y) + 0.14;
  const gravel = theme === 'night' ? '#6c7488' : '#d8d0c0';
  return <>
    {SEASON_STRIPS.map((strip) => {
      const length = strip.to - strip.from;
      const centerZ = (strip.from + strip.to) / 2;
      const grass = theme === 'night' ? strip.nightGrass : strip.grass;
      return <group key={strip.key}>
        {[1, -1].map((side) => <group key={side}>
          <mesh position={[side * (WALK_INNER + (WALK_OUTER - WALK_INNER) / 2), 1.9, centerZ]} receiveShadow>
            <boxGeometry args={[WALK_OUTER - WALK_INNER, 0.6, length]} />
            <meshStandardMaterial color={gravel} roughness={0.95} flatShading />
          </mesh>
          <mesh position={[side * ((WALK_OUTER + HALF_WIDTH) / 2), 1.9, centerZ]} receiveShadow>
            <boxGeometry args={[HALF_WIDTH - WALK_OUTER, 0.6, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
          <mesh position={[side * (CANAL_HALF + (WALK_INNER - CANAL_HALF) / 2), 1.82, centerZ]} rotation={[0, 0, side * slopeAngle]} receiveShadow>
            <boxGeometry args={[slopeWidth, 0.3, length]} />
            <meshStandardMaterial color={grass} roughness={0.97} flatShading />
          </mesh>
        </group>)}
      </group>;
    })}
    {[1, -1].map((side) => <group key={`wall-${side}`}>
      <mesh position={[side * (CANAL_HALF + 0.13), 1.88, 0]} castShadow>
        <boxGeometry args={[0.26, 0.66, HALF_LENGTH * 2 - 1.6]} />
        <meshStandardMaterial color="#8a6242" roughness={0.92} flatShading />
      </mesh>
      {Array.from({ length: 17 }, (_, index) => <mesh key={index} position={[side * (CANAL_HALF + 0.13), 1.98, -HALF_LENGTH + 4 + index * 6]}>
        <cylinderGeometry args={[0.11, 0.13, 0.8, 5]} />
        <meshStandardMaterial color="#6f4c33" roughness={0.94} flatShading />
      </mesh>)}
    </group>)}
    {[-1, 1].map((side) => <mesh key={`weir-${side}`} position={[0, 1.9, side * (HALF_LENGTH - 1.2)]}>
      <boxGeometry args={[CANAL_HALF * 2 + 1.4, 0.7, 0.7]} />
      <meshStandardMaterial color="#9a9186" roughness={0.96} flatShading />
    </mesh>)}
  </>;
}

function CanalWater({ theme }: { theme: WorldTheme }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(CANAL_HALF * 2, HALF_LENGTH * 2 - 2, 6, 64), []);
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
    {[0.35, -0.4, 0.05].map((offset, index) => <mesh key={index} position={[offset * 4, WATER_Y + 0.01, index * 18 - 30]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.5, 14]} />
      <meshBasicMaterial color="#eafcff" transparent opacity={theme === 'night' ? 0.12 : 0.24} depthWrite={false} toneMapped={false} />
    </mesh>)}
  </group>;
}

function CanalBridges({ theme }: { theme: WorldTheme }) {
  return <>{BRIDGES.map((z) => {
    const snowy = z <= -40;
    const deck = snowy ? '#eaf2f5' : theme === 'night' ? '#6d5241' : '#a9734b';
    const rail = snowy ? '#b9cbd4' : '#8c3c32';
    return <group key={z} position={[0, 0, z]}>
      <mesh position={[0, WALK_Y + 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[HALF_WIDTH * 2 - 1.4, 0.16, 1.8]} />
        <meshStandardMaterial color={deck} roughness={0.9} flatShading />
      </mesh>
      {[-0.82, 0.82].map((dz) => <group key={dz}>
        <mesh position={[0, WALK_Y + 0.64, dz]} castShadow>
          <boxGeometry args={[HALF_WIDTH * 2 - 1.4, 0.1, 0.1]} />
          <meshStandardMaterial color={rail} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, WALK_Y + 0.36, dz]}>
          <boxGeometry args={[HALF_WIDTH * 2 - 1.4, 0.06, 0.06]} />
          <meshStandardMaterial color={rail} roughness={0.85} />
        </mesh>
      </group>)}
      {[-0.86, 0, 0.86].map((t) => [-0.82, 0.82].map((dz) => <mesh key={`${t}-${dz}`} position={[t * (HALF_WIDTH - 1), WALK_Y + 0.36, dz]}>
        <boxGeometry args={[0.12, 0.72, 0.12]} />
        <meshStandardMaterial color={snowy ? '#9db4c0' : '#7d4b34'} roughness={0.9} flatShading />
      </mesh>))}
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
        x: side * (13.7 + ((index * 5) % 9) * 0.4),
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
    {theme === 'night' && <pointLight position={[11.9, WALK_Y + 2.4, 38]} color={NIGHT_AMBER} intensity={1.6} distance={16} decay={1.9} />}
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
        x: side * (13.6 + ((index * 3) % 7) * 0.5),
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
    {theme === 'night' && <pointLight position={[-10.6, WALK_Y + 2.2, 10]} color={NIGHT_AMBER} intensity={1.8} distance={20} decay={1.9} />}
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
        x: side * (13.7 + ((index * 5) % 8) * 0.45),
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
      <mesh position={[side * (WALK_INNER + (WALK_OUTER - WALK_INNER) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[WALK_OUTER - WALK_INNER, 25]} />
        <meshStandardMaterial color="#f2fafe" roughness={0.96} />
      </mesh>
      <mesh position={[side * ((WALK_OUTER + HALF_WIDTH) / 2), WALK_Y + 0.01, -39]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[HALF_WIDTH - WALK_OUTER, 25]} />
        <meshStandardMaterial color="#f8fdff" roughness={0.96} />
      </mesh>
      <mesh position={[side * (WALK_INNER - 0.55), WALK_Y + 0.16, -39]} castShadow>
        <boxGeometry args={[1.15, 0.34, 25]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.98} flatShading />
      </mesh>
    </group>)}
  </>;
}

function Kawadoko() {
  return <group position={[-6.6, 0, 12]}>
    <mesh position={[0, WALK_Y - 0.04, 0]} castShadow>
      <boxGeometry args={[5.6, 0.2, 4.6]} />
      <meshStandardMaterial color="#a9784c" roughness={0.9} flatShading />
    </mesh>
    {[-2.4, 2.4].map((dx) => [-1.9, 1.9].map((dz) => <mesh key={`${dx}-${dz}`} position={[dx, 0.5, dz]}>
      <cylinderGeometry args={[0.1, 0.12, 3.2, 5]} />
      <meshStandardMaterial color="#7d5236" roughness={0.94} />
    </mesh>))}
    <mesh position={[0, WALK_Y + 0.07, 0]}>
      <boxGeometry args={[4.8, 0.06, 3.8]} />
      <meshStandardMaterial color="#d9c48c" roughness={0.95} />
    </mesh>
    {[[-1.4, 0.6], [1.2, -0.8]].map(([dx, dz], index) => <mesh key={index} position={[dx, WALK_Y + 0.2, dz]}>
      <boxGeometry args={[0.9, 0.2, 0.9]} />
      <meshStandardMaterial color={index ? '#b34f46' : '#3f6fa8'} roughness={0.9} flatShading />
    </mesh>)}
    <mesh position={[0, WALK_Y + 0.3, 1.5]}>
      <cylinderGeometry args={[0.24, 0.2, 0.12, 10]} />
      <meshStandardMaterial color="#5f8f6b" roughness={0.85} />
    </mesh>
  </group>;
}

function TeaSeats({ theme }: { theme: WorldTheme }) {
  const night = theme === 'night';
  return <>{[[12.4, -8], [-12.4, -16]].map(([x, z], index) => <group key={index} position={[x, WALK_Y, z]}>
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
  return <>{[[-10.6, -34], [10.6, -42], [-10.6, -48], [10.6, -31]].map(([x, z], index) => <group key={index} position={[x, WALK_Y, z]}>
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
  return <>{[-1, 1].map((side) => rows.map((z, index) => <group key={`kasuga-${side}-${z}`} position={[side * 12.9, WALK_Y, z]}>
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
  return <>{[-1, 1].map((side) => rows.map((z, index) => <group key={`lamp-${side}-${z}`} position={[side * 12.2, WALK_Y, z]}>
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
  body: string;
  hair: string;
  line: string;
};

const ROAMERS: Roamer[] = [
  { x: -10.4, z0: 20, amp: 9, speed: 0.1, phase: 0.4, body: '#f2a7b8', hair: '#2b2330', line: 'こんにちは！この運河、どこを撮っても絵になるね！' },
  { x: 10.5, z0: -6, amp: 11, speed: 0.08, phase: 1.7, body: '#7fb6e8', hair: '#33283d', line: '写真を撮りながら、のんびり歩くのが最高！' },
  { x: -10.6, z0: -30, amp: 7, speed: 0.12, phase: 3.1, body: '#f6d38a', hair: '#3a2c24', line: '冬の雪灯籠、とってもきれいだよ！' },
  { x: 10.6, z0: 36, amp: 6, speed: 0.09, phase: 2.2, body: '#a4f0b8', hair: '#2b2330', line: '屋台の匂いにつられちゃった…何を買おうかな？' },
  { x: -10.2, z0: 2, amp: 12, speed: 0.07, phase: 4.4, body: '#c9a8f2', hair: '#2b2330', line: '桜も紅葉も雪も、同じ川で見られるなんて不思議！' },
];

function roamerPose(index: number, time: number) {
  const roamer = ROAMERS[index];
  return { x: roamer.x, z: roamer.z0 + Math.sin(time * roamer.speed + roamer.phase) * roamer.amp };
}

function TouristNpc({ index, near }: { index: number; near: boolean }) {
  const roamer = ROAMERS[index];
  const group = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const time = clock.elapsedTime;
    const pose = roamerPose(index, time);
    group.current.position.set(pose.x, WALK_Y + Math.abs(Math.sin(time * 6 + index)) * 0.03, pose.z);
    const heading = Math.cos(time * roamer.speed + roamer.phase) >= 0 ? 0 : Math.PI;
    group.current.rotation.y = heading;
    if (arm.current) arm.current.rotation.z = near ? -2.05 + Math.sin(time * 8) * 0.35 : -0.2;
  });
  return <group ref={group}>
    <mesh position={[0, 0.62, 0]} castShadow>
      <capsuleGeometry args={[0.2, 0.42, 4, 8]} />
      <meshStandardMaterial color={roamer.body} roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0, 1.22, 0]} castShadow>
      <sphereGeometry args={[0.25, 14, 12]} />
      <meshStandardMaterial color="#f4cba7" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.3, -0.02]}>
      <sphereGeometry args={[0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      <meshStandardMaterial color={roamer.hair} roughness={0.85} flatShading />
    </mesh>
    <group ref={arm} position={[0.24, 0.85, 0]}>
      <mesh position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.06, 0.28, 3, 6]} />
        <meshStandardMaterial color={roamer.body} flatShading />
      </mesh>
    </group>
    <mesh position={[-0.24, 0.72, 0]} rotation={[0, 0, 0.4]}>
      <capsuleGeometry args={[0.06, 0.28, 3, 6]} />
      <meshStandardMaterial color={roamer.body} flatShading />
    </mesh>
    {near && <Html position={[0, 2.05, 0]} center distanceFactor={13} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
      <span className="canal-npc-bubble">👋 {roamer.line}</span>
    </Html>}
  </group>;
}

type EasterEgg = { id: string; kind: 'cat' | 'tiger' | 'detective'; x: number; z: number; line: string };

const EASTER_EGGS: EasterEgg[] = [
  { id: 'egg-cat', kind: 'cat', x: 9.1, z: 44.2, line: 'ぼくもどら焼きが大好きだよ！（我也最喜歡銅鑼燒了！）' },
  { id: 'egg-tiger', kind: 'tiger', x: -10.3, z: 16.4, line: 'いっしょに日本語をがんばろう！（一起加油學日文吧！）' },
  { id: 'egg-detective', kind: 'detective', x: 0.6, z: -9.4, line: '真実はいつもひとつ！日本語のニュアンスも奥が深いね。' },
];

function EasterEggNpc({ egg, near }: { egg: EasterEgg; near: boolean }) {
  const group = useRef<THREE.Group>(null);
  const propeller = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) group.current.position.y = WALK_Y + Math.sin(time * 1.8 + egg.x) * 0.025;
    if (propeller.current) propeller.current.rotation.y = time * 9;
    if (arm.current) arm.current.rotation.z = near ? -2.0 + Math.sin(time * 7) * 0.35 : -0.2;
  });
  const waveArm = <group ref={arm} position={[0.26, 0.82, 0]}>
    <mesh position={[0, 0.16, 0]}>
      <capsuleGeometry args={[0.055, 0.26, 3, 6]} />
      <meshStandardMaterial color={egg.kind === 'cat' ? '#4f8fe8' : egg.kind === 'tiger' ? '#e89a3c' : '#23305c'} flatShading />
    </mesh>
  </group>;
  return <group ref={group} position={[egg.x, WALK_Y, egg.z]}>
    {egg.kind === 'cat' && <>
      <mesh position={[0, 0.52, 0]} castShadow scale={[1, 0.94, 1]}>
        <sphereGeometry args={[0.42, 16, 14]} />
        <meshStandardMaterial color="#4f8fe8" roughness={0.55} metalness={0.12} flatShading />
      </mesh>
      <mesh position={[0, 0.46, 0.26]} scale={[0.66, 0.7, 0.5]}>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshStandardMaterial color="#f4f9ff" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color="#5b9bf0" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.98, 0.26]} scale={[0.8, 0.8, 0.45]}>
        <sphereGeometry args={[0.26, 14, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} flatShading />
      </mesh>
      {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 1.05, 0.42]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#1f2433" />
      </mesh>)}
      <mesh position={[0, 0.94, 0.46]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#d94a4a" />
      </mesh>
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.29, 0.045, 6, 20]} />
        <meshStandardMaterial color="#d93a3a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.66, 0.28]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#f6cf5a" metalness={0.7} roughness={0.25} emissive="#a97a17" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.16, 5]} />
        <meshStandardMaterial color="#8a8f9e" metalness={0.6} roughness={0.4} />
      </mesh>
      <group ref={propeller} position={[0, 1.5, 0]}>
        <mesh rotation={[0, 0, 0]}><boxGeometry args={[0.44, 0.02, 0.07]} /><meshStandardMaterial color="#f2d35c" /></mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.44, 0.02, 0.07]} /><meshStandardMaterial color="#f2d35c" /></mesh>
      </group>
      <group position={[0.5, 0.36, 0.24]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.05, 14]} />
          <meshStandardMaterial color="#a9712f" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.04, 14]} />
          <meshStandardMaterial color="#8f5a22" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.03, 14]} />
          <meshStandardMaterial color="#7a2f2a" roughness={0.6} />
        </mesh>
      </group>
      {waveArm}
    </>}
    {egg.kind === 'tiger' && <>
      <mesh position={[0, 0.56, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.4, 4, 10]} />
        <meshStandardMaterial color="#f2b04a" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.54, 0.2]} scale={[0.75, 0.8, 0.4]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#f8ecd0" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0.02]}>
        <cylinderGeometry args={[0.28, 0.3, 0.42, 12]} />
        <meshStandardMaterial color="#d94a4a" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0.26]}>
        <boxGeometry args={[0.1, 0.36, 0.02]} />
        <meshStandardMaterial color="#f8f4ea" roughness={0.9} />
      </mesh>
      {[-0.13, 0.13].map((x) => <mesh key={`stripe-${x}`} position={[x, 0.66, 0.22]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}>
        <boxGeometry args={[0.05, 0.16, 0.02]} />
        <meshStandardMaterial color="#3a2a1e" />
      </mesh>)}
      <mesh position={[0, 1.06, 0]} castShadow>
        <sphereGeometry args={[0.3, 16, 14]} />
        <meshStandardMaterial color="#f6c25c" roughness={0.8} flatShading />
      </mesh>
      {[-0.24, 0.24].map((x) => <group key={`ear-${x}`} position={[x, 1.3, -0.02]}>
        <mesh rotation={[0, 0, x > 0 ? -0.3 : 0.3]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#f2b04a" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.05]} scale={[0.6, 0.6, 0.4]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshStandardMaterial color="#f8ecd0" />
        </mesh>
      </group>)}
      {[-0.1, 0.1].map((x) => <mesh key={`eye-${x}`} position={[x, 1.1, 0.28]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#2b1e1a" />
      </mesh>)}
      <mesh position={[0, 1.0, 0.29]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#2b1e1a" />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.04, 6, 18]} />
        <meshStandardMaterial color="#d94a4a" />
      </mesh>
      {waveArm}
    </>}
    {egg.kind === 'detective' && <>
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.5, 0.62, 0.34]} />
        <meshStandardMaterial color="#23305c" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.58, 0.18]}>
        <boxGeometry args={[0.3, 0.44, 0.04]} />
        <meshStandardMaterial color="#f4f7ff" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.92, 0.19]}>
        <boxGeometry args={[0.24, 0.14, 0.06]} />
        <meshStandardMaterial color="#d93a3a" roughness={0.7} />
      </mesh>
      {[-0.1, 0.1].map((x) => <mesh key={`bow-${x}`} position={[x, 0.92, 0.21]} rotation={[0, 0, x > 0 ? 0.6 : -0.6]}>
        <coneGeometry args={[0.07, 0.14, 4]} />
        <meshStandardMaterial color="#c62828" roughness={0.7} flatShading />
      </mesh>)}
      <mesh position={[0, 1.3, 0]} castShadow>
        <sphereGeometry args={[0.29, 16, 14]} />
        <meshStandardMaterial color="#f4cba7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.4, -0.02]}>
        <sphereGeometry args={[0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#1f1c28" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.06, 1.66, -0.04]} rotation={[0.3, 0, 0.25]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 5]} />
        <meshStandardMaterial color="#1f1c28" />
      </mesh>
      {[-0.12, 0.12].map((x) => <mesh key={`glass-${x}`} position={[x, 1.32, 0.27]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.085, 0.014, 6, 18]} />
        <meshStandardMaterial color="#e8eef8" metalness={0.6} roughness={0.25} />
      </mesh>)}
      <mesh position={[0, 1.32, 0.28]}>
        <boxGeometry args={[0.08, 0.012, 0.012]} />
        <meshStandardMaterial color="#c9d2e0" />
      </mesh>
      {waveArm}
    </>}
    {near && <Html position={[0, 2.0, 0]} center distanceFactor={12} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
      <span className="canal-npc-bubble easter">{egg.line}</span>
    </Html>}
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
    <mesh position={[0, 2.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[2.0, 0.55, 4]} />
      <meshStandardMaterial color={color} roughness={0.85} flatShading />
    </mesh>
    {[-1.15, 1.15].map((px) => <mesh key={px} position={[px, 1.62, 0]}>
      <cylinderGeometry args={[0.06, 0.07, 2.1, 5]} />
      <meshStandardMaterial color="#7c5236" roughness={0.92} />
    </mesh>)}
    <mesh position={[0, 1.66, 0.52]}>
      <boxGeometry args={[2.3, 0.62, 0.04]} />
      <meshStandardMaterial color="#f4ead7" roughness={0.9} />
    </mesh>
    {[-0.72, 0.72].map((px) => <mesh key={px} position={[px, 1.94, 0.62]}>
      <sphereGeometry args={[0.16, 8, 6]} />
      <meshStandardMaterial color={night ? '#ffe9c4' : '#fff0c8'} emissive={NIGHT_AMBER} emissiveIntensity={night ? 1.9 : 0.4} />
    </mesh>)}
    {stall.id === 'dango' && <group position={[0, 1.27, 0.2]}>
      <mesh><cylinderGeometry args={[0.24, 0.24, 0.07, 10]} /><meshStandardMaterial color="#f6ead2" roughness={0.8} /></mesh>
      {[[-0.09, '#f6b8c8'], [0, '#fff3e0'], [0.09, '#b7d8a0']].map(([dx, tone]) => <mesh key={String(dx)} position={[Number(dx), 0.07, 0]}>
        <sphereGeometry args={[0.075, 8, 6]} />
        <meshStandardMaterial color={String(tone)} roughness={0.75} />
      </mesh>)}
    </group>}
    {stall.id === 'takoyaki' && <group position={[0, 1.27, 0.2]}>
      <mesh><boxGeometry args={[0.5, 0.06, 0.34]} /><meshStandardMaterial color="#5c3f2c" roughness={0.9} /></mesh>
      {[[-0.13, -0.07], [0, -0.07], [0.13, -0.07], [-0.07, 0.07], [0.07, 0.07]].map(([dx, dz]) => <mesh key={`${dx}-${dz}`} position={[dx, 0.07, dz]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#c98a45" roughness={0.8} />
      </mesh>)}
    </group>}
    {stall.id === 'apple' && <group position={[0, 1.27, 0.2]}>
      <mesh><cylinderGeometry args={[0.2, 0.2, 0.06, 10]} /><meshStandardMaterial color="#f6ead2" roughness={0.8} /></mesh>
      {[-0.1, 0.1].map((dx) => <group key={dx} position={[dx, 0.16, 0]}>
        <mesh><cylinderGeometry args={[0.015, 0.015, 0.2, 5]} /><meshStandardMaterial color="#c9a06a" /></mesh>
        <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#d93a2b" roughness={0.35} metalness={0.2} emissive="#7a1a12" emissiveIntensity={0.35} /></mesh>
      </group>)}
    </group>}
    {stall.id === 'yakisoba' && <group position={[0, 1.27, 0.2]}>
      <mesh><cylinderGeometry args={[0.26, 0.26, 0.06, 12]} /><meshStandardMaterial color="#4a4a4f" roughness={0.7} metalness={0.4} /></mesh>
      <mesh position={[0, 0.06, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color="#9c6a35" roughness={0.85} /></mesh>
      {[-0.08, 0.02, 0.1].map((dx) => <mesh key={dx} position={[dx, 0.11, 0.03]}>
        <boxGeometry args={[0.05, 0.015, 0.05]} />
        <meshStandardMaterial color="#5f9a4e" />
      </mesh>)}
    </group>}
    <Html position={[0, 2.72, 0]} center distanceFactor={16} zIndexRange={[10, 0]} style={{ pointerEvents: showLabel ? 'auto' : 'none' }}>
      <button type="button" className={`canal-yatai-sign ${active ? 'active' : ''}`} onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        {stall.emoji} {stall.name}屋台
      </button>
    </Html>
    {active && showLabel && <Html position={[0, 3.3, 0]} center distanceFactor={13} zIndexRange={[11, 0]}>
      <button type="button" className="canal-yatai-prompt" onClick={(event) => { event.stopPropagation(); onBuy(); }}>
        {stall.emoji} 靠近互動：{stall.name}（免費）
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
    x: (((index * 37) % 97) / 97) * 6.4 - 3.2,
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
    group.current.position.set(Math.sin(time * 0.6 + index * 0.9) * 0.7, WATER_Y + 0.06 + Math.sin(time * 1.6 + index) * 0.02, z);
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
      <span className={`canal-spot-label ${visited ? 'visited' : ''}`}>{visited ? '✅' : '📸'} {spot.name}</span>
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

function CanalAdventurer({ actor, moving, direction, appearance, pose, celebrate }: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  pose: CanalPose;
  celebrate: number;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.position.y += moving.current ? Math.abs(Math.sin(time * 11)) * 0.04 : 0;
    if (pose === 'cheer' && !moving.current) root.current.position.y += Math.abs(Math.sin(time * 4.4)) * 0.14;
    root.current.rotation.y = moving.current ? direction.current : Math.sin(time * 0.3) * 0.2;
  });
  return <group ref={root}>
    <group rotation={[0, 0, pose === 'peace' ? 0.07 : 0]}>
      <CharacterModel appearance={appearance} stateRef={state} pose={pose} celebrate={celebrate} />
    </group>
    {pose === 'peace' && <group position={[0.46, 1.34, 0.08]}>
      {/* 發光金色 ✌️ 勝利小徽章 */}
      <mesh>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshStandardMaterial color="#ffe08a" emissive="#ffc23c" emissiveIntensity={2.2} metalness={0.7} roughness={0.25} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.02, 0.06]} rotation={[0, 0, 0.42]}>
        <boxGeometry args={[0.035, 0.16, 0.02]} />
        <meshStandardMaterial color="#fff3c4" emissive="#ffd35c" emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.02, 0.06]} rotation={[0, 0, -0.42]}>
        <boxGeometry args={[0.035, 0.16, 0.02]} />
        <meshStandardMaterial color="#fff3c4" emissive="#ffd35c" emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.3, 0]} center distanceFactor={9} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
        <span className="canal-pose-face">^ ^</span>
      </Html>
    </group>}
    {pose === 'cheer' && <group position={[0, 1.26, 0.26]}>
      {[-0.14, 0.14].map((x) => <mesh key={x} position={[x, 0, 0]}>
        <octahedronGeometry args={[0.07, 0]} />
        <meshStandardMaterial color="#fff3a8" emissive="#ffd34a" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>)}
      <Html position={[0, 0.32, 0]} center distanceFactor={9} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
        <span className="canal-pose-face">★ ★</span>
      </Html>
    </group>}
    {pose === 'sit' && <group position={[0.82, 0.02, 0.2]}>
      {/* 和風野餐墊＋抹茶壺＋三色糰子 */}
      <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[0, 0.02, 0]}>
        <planeGeometry args={[1.45, 1.0]} />
        <meshStandardMaterial color="#f4e7cf" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {[-0.36, 0.36].map((dx) => [-0.24, 0.24].map((dz) => <mesh key={`${dx}-${dz}`} rotation={[-Math.PI / 2, 0, 0.12]} position={[dx, 0.026, dz]}>
        <planeGeometry args={[0.28, 0.24]} />
        <meshStandardMaterial color="#d96f6f" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>))}
      <group position={[-0.34, 0.1, -0.18]}>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 0.22, 10]} />
          <meshStandardMaterial color="#5f8f6b" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.03, 10]} />
          <meshStandardMaterial color="#4a7a56" roughness={0.7} />
        </mesh>
        <mesh position={[0.15, 0.16, 0]} rotation={[0, 0, -0.9]}>
          <cylinderGeometry args={[0.025, 0.03, 0.16, 6]} />
          <meshStandardMaterial color="#5f8f6b" roughness={0.7} />
        </mesh>
        <mesh position={[0.11, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.08, 0.018, 5, 14]} />
          <meshStandardMaterial color="#4a7a56" roughness={0.7} />
        </mesh>
      </group>
      <group position={[0.3, 0.06, 0.14]}>
        <mesh>
          <cylinderGeometry args={[0.17, 0.17, 0.035, 12]} />
          <meshStandardMaterial color="#f6ead2" roughness={0.85} />
        </mesh>
        {[[-0.06, '#f6b8c8'], [0, '#fff3e0'], [0.06, '#b7d8a0']].map(([dx, tone]) => <mesh key={String(dx)} position={[Number(dx), 0.06, 0]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={String(tone)} roughness={0.8} />
        </mesh>)}
      </group>
    </group>}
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
  actionSignal = 0,
  pose = 'none',
  fireworks = [],
  onFireworkDone,
  onDango,
  onBack,
  showLabels = true,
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
  actionSignal?: number;
  pose?: CanalPose;
  fireworks?: CanalFirework[];
  onFireworkDone?: (id: number) => void;
  onDango?: () => void;
  onBack: () => void;
  showLabels?: boolean;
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
  const skyView = useRef<{ until: number; offset: THREE.Vector3 | null }>({ until: 0, offset: null });
  const rippleKey = useRef(0);
  const nearYataiRef = useRef<number | null>(null);
  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const [activeStall, setActiveStall] = useState<number | null>(null);
  const [nearNpc, setNearNpc] = useState<string | null>(null);
  const nearNpcRef = useRef<string | null>(null);
  const { camera } = useThree();

  const spotPoints = useMemo<SpotPoint[]>(() => SPOT_POINTS.flatMap((point) => {
    const spot = island.spots.find((entry) => entry.id === point.id);
    return spot ? [{ ...point, spot }] : [];
  }), [island.spots]);

  const buyYatai = useCallback((stall: YataiStall) => {
    setCelebrate((value) => value + 1);
    playDangoChime();
    onNpcMessage(stall.line);
    onDango?.();
  }, [onDango, onNpcMessage]);

  const walkTo = useCallback((x: number, z: number) => {
    const resolved = resolveCanalPosition(x, z);
    walkTarget.current = new THREE.Vector3(resolved.x, resolved.y, resolved.z);
    setRipple({ key: ++rippleKey.current, position: [resolved.x, resolved.y + 0.03, resolved.z] });
  }, []);

  const doAction = useCallback(() => {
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
      onNpcMessage(`🎯 前往最近的景點：${nearest.spot.name}`);
    }
  }, [buyYatai, onNpcMessage, spotPoints, walkTo]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledActionSignal.current) return;
    handledActionSignal.current = actionSignal;
    doAction();
  }, [actionSignal, doAction]);

  const lastBurstId = fireworks.length ? fireworks[fireworks.length - 1].id : 0;

  useEffect(() => {
    if (!lastBurstId) return;
    skyView.current = { until: performance.now() + 3600, offset: null };
  }, [lastBurstId]);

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
    const input = new THREE.Vector2(
      Number(keys.current.has('d') || virtualDirection === 'd') - Number(keys.current.has('a') || virtualDirection === 'a'),
      Number(keys.current.has('s') || virtualDirection === 's') - Number(keys.current.has('w') || virtualDirection === 'w'),
    );
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      input.normalize();
      walkTarget.current = null;
      moveX = input.x;
      moveZ = input.y;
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
      const resolved = resolveCanalPosition(actor.current.x + moveX * speed * delta, actor.current.z + moveZ * speed * delta);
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

    const candidates: { id: string; line: string; distance: number }[] = [];
    ROAMERS.forEach((roamer, index) => {
      const pose = roamerPose(index, clock.elapsedTime);
      const distance = Math.hypot(actor.current.x - pose.x, actor.current.z - pose.z);
      if (distance < 2.1) candidates.push({ id: `roam-${index}`, line: `👋 ${roamer.line}`, distance });
    });
    EASTER_EGGS.forEach((egg) => {
      const distance = Math.hypot(actor.current.x - egg.x, actor.current.z - egg.z);
      if (distance < 2.2) candidates.push({ id: egg.id, line: egg.line, distance });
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
      const high = new THREE.Vector3(actor.current.x, WALK_Y + 15, actor.current.z - 10);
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

  const colors = THEME_COLORS[theme];

  return <>
    <fog attach="fog" args={[colors.fog, 70, 260]} />
    <SkyDome theme={theme} />
    <hemisphereLight args={[colors.sky, colors.ground, 1.75]} />
    <ambientLight intensity={colors.ambient} />
    <directionalLight
      castShadow
      position={[-26, 44, 20]}
      intensity={colors.directional}
      color={theme === 'night' ? '#cfe0ff' : theme === 'sunset' ? '#ffc08b' : '#fff4dc'}
      shadow-mapSize-width={mobile ? 1024 : 2048}
      shadow-mapSize-height={mobile ? 1024 : 2048}
      shadow-camera-left={-34}
      shadow-camera-right={34}
      shadow-camera-top={60}
      shadow-camera-bottom={-60}
      shadow-bias={-0.0004}
    />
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
    {ROAMERS.map((_, index) => <TouristNpc key={`roamer-${index}`} index={index} near={nearNpc === `roam-${index}`} />)}
    {EASTER_EGGS.map((egg) => <EasterEggNpc key={egg.id} egg={egg} near={nearNpc === egg.id} />)}
    {showLabels && spotPoints.map((point) => <SpotHalo
      key={point.id}
      spot={point.spot}
      position={[point.x, WALK_Y + 0.02, point.z]}
      visited={visitedSpotIds.includes(point.id)}
    />)}
    {fireworks.map((burst) => <FireworkBurst key={burst.id} data={burst} onDone={onFireworkDone ?? (() => undefined)} />)}
    <GroundClickCatcher onClick={walkTo} />
    <CanalAdventurer actor={actor} moving={moving} direction={direction} appearance={appearance} pose={pose} celebrate={celebrate} />
    {ripple && <ClickRipple key={ripple.key} position={ripple.position} />}
  </>;
}
