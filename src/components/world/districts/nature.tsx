'use client';

import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useNightMode, NIGHT_AMBER, NIGHT_AMBER_INTENSITY } from '../nightLighting';
import { C, type Vec3 } from './palette';
import { SteamPuffs } from './props';

export function SakuraTree({ position, scale = 1, color = C.pink, trunk = C.woodDark }: { position: Vec3; scale?: number; color?: string; trunk?: string }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 0.84, 5]} /><meshStandardMaterial color={trunk} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.0, 0]} castShadow><icosahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
    <mesh position={[0.2, 1.26, 0.06]}><dodecahedronGeometry args={[0.28, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
    <mesh position={[-0.2, 1.16, -0.06]}><dodecahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
  </group>;
}

export function PineTree({ position, scale = 1, color = C.greenDark }: { position: Vec3; scale?: number; color?: string }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[0.06, 0.1, 0.8, 5]} /><meshStandardMaterial color={C.woodDark} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.9, 0]} castShadow><coneGeometry args={[0.4, 0.7, 6]} /><meshStandardMaterial color={color} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 1.28, 0]}><coneGeometry args={[0.28, 0.52, 6]} /><meshStandardMaterial color={C.green} roughness={0.9} flatShading /></mesh>
  </group>;
}

type BambooStalk = { x: number; z: number; height: number; lean: number };

/** 竹林：24 根竹子壓成 3 個 InstancedMesh，取代上百個獨立 mesh */

export function BambooGrove({ stalks }: { stalks: BambooStalk[] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const node = useRef<THREE.InstancedMesh>(null);
  const leaf = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const along = (stalk: BambooStalk, t: number) => ({
      x: -Math.sin(stalk.lean) * stalk.height * t,
      y: Math.cos(stalk.lean) * stalk.height * t,
    });
    stalks.forEach((stalk, i) => {
      const mid = along(stalk, 0.5);
      dummy.position.set(stalk.x + mid.x, mid.y, stalk.z);
      dummy.rotation.set(0, 0, stalk.lean);
      dummy.scale.set(1, stalk.height, 1);
      dummy.updateMatrix();
      trunk.current?.setMatrixAt(i, dummy.matrix);
      [0.35, 0.6, 0.85].forEach((t, j) => {
        const point = along(stalk, t);
        dummy.position.set(stalk.x + point.x, point.y, stalk.z);
        dummy.rotation.set(0, 0, stalk.lean);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        node.current?.setMatrixAt(i * 3 + j, dummy.matrix);
        dummy.rotation.set(0, j * 2.1, 0.6 + stalk.lean);
        dummy.scale.set(1, 0.4, 0.5);
        dummy.updateMatrix();
        leaf.current?.setMatrixAt(i * 3 + j, dummy.matrix);
      });
    });
    for (const mesh of [trunk.current, node.current, leaf.current]) {
      if (mesh) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
    }
  }, [stalks]);
  const total = stalks.length;
  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, total]} frustumCulled={false}>
      <cylinderGeometry args={[0.045, 0.055, 1, 5]} /><meshStandardMaterial color={C.bamboo} roughness={0.9} flatShading />
    </instancedMesh>
    <instancedMesh ref={node} args={[undefined, undefined, total * 3]} frustumCulled={false}>
      <cylinderGeometry args={[0.062, 0.062, 0.04, 6]} /><meshStandardMaterial color={C.greenDark} />
    </instancedMesh>
    <instancedMesh ref={leaf} args={[undefined, undefined, total * 3]} frustumCulled={false}>
      <coneGeometry args={[0.16, 0.5, 4]} /><meshStandardMaterial color={C.bamboo} roughness={0.9} flatShading />
    </instancedMesh>
  </>;
}

export function StoneLantern({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const night = useNightMode();
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.09, 0.13, 0.2, 6]} /><meshStandardMaterial color={C.stoneDark} flatShading /></mesh>
    <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.055, 0.07, 0.4, 6]} /><meshStandardMaterial color={C.stoneMid} flatShading /></mesh>
    <mesh position={[0, 0.66, 0]}><boxGeometry args={[0.24, 0.2, 0.24]} /><meshStandardMaterial color={C.stone} flatShading /></mesh>
    <mesh position={[0, 0.66, 0]}><boxGeometry args={[0.17, 0.13, 0.26]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#ffe2a1'} emissive={night ? NIGHT_AMBER : '#ffcb67'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.6} /></mesh>
    <mesh position={[0, 0.83, 0]}><coneGeometry args={[0.21, 0.16, 4]} /><meshStandardMaterial color={C.stoneDark} flatShading /></mesh>
  </group>;
}

/** 兼六園徽軫燈籠：兩腳石燈籠，形似琴柱「徽軫」。 */

export function KotojiLantern({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * 0.19, side > 0 ? 0.25 : 0.3, 0]} rotation={[0, 0, side * 0.16]}>
      <cylinderGeometry args={[0.05, 0.07, side > 0 ? 0.5 : 0.6, 6]} />
      <meshStandardMaterial color={side > 0 ? C.stoneMid : C.stoneDark} roughness={0.96} flatShading />
    </mesh>)}
    <mesh position={[0, 0.63, 0]}><cylinderGeometry args={[0.23, 0.25, 0.26, 6]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.63, 0]}><cylinderGeometry args={[0.15, 0.17, 0.18, 6]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d9cfb8'} emissive={night ? NIGHT_AMBER : '#ffcf7a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0.3} /></mesh>
    <mesh position={[0, 0.83, 0]} rotation={[0, Math.PI / 6, 0]}><cylinderGeometry args={[0.46, 0.4, 0.1, 6]} /><meshStandardMaterial color={C.stoneDark} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.93, 0]}><sphereGeometry args={[0.08, 6, 5]} /><meshStandardMaterial color={C.stoneDark} roughness={0.95} /></mesh>
  </group>;
}

/** 兼六園唐崎松雪吊：翠綠松樹上的放射狀木柱與金色草繩圓錐。 */

export function YukitsuriPine({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const night = useNightMode();
  const topY = 2.55;
  const ringY = 1.05;
  const ringR = 0.92;
  const ropes = Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2;
    return { angle, x: ringR / 2, y: (topY + ringY) / 2, tilt: Math.atan2(-ringR, ringY - topY), length: Math.hypot(ringR, topY - ringY) };
  });
  return <group position={position} scale={scale}>
    <PineTree position={[0, 0, 0]} />
    <mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.035, 0.05, 2.4, 5]} /><meshStandardMaterial color={C.woodDark} roughness={0.95} /></mesh>
    <mesh position={[0, 2.92, 0]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color={C.gold} metalness={0.35} roughness={0.5} /></mesh>
    {ropes.map(({ angle, x, y, tilt, length }, index) => <group key={index} rotation={[0, angle, 0]}>
      <mesh position={[x, y, 0]} rotation={[0, 0, tilt]}>
        <cylinderGeometry args={[0.013, 0.013, length, 4]} />
        <meshStandardMaterial color={C.gold} emissive={night ? '#3a2c10' : '#000000'} emissiveIntensity={night ? 0.35 : 0} roughness={0.9} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.8, 0]}><coneGeometry args={[0.94, 2.05, 10, 1, true]} /><meshStandardMaterial color={C.gold} transparent opacity={0.16} side={THREE.DoubleSide} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.9, 0.02, 4, 28]} /><meshStandardMaterial color={C.gold} roughness={0.9} /></mesh>
  </group>;
}

export function Pond({ position = [0, 0, 0], radius = 1.2, color = C.water }: { position?: Vec3; radius?: number; color?: string }) {
  return <group position={position}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 20]} />
      <meshStandardMaterial color={color} roughness={0.16} metalness={0.22} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <mesh key={`rock-${i}`} position={[Math.cos(a) * radius * 1.02, 0.05, Math.sin(a) * radius * 1.02]} rotation={[0, a, 0]}>
        <dodecahedronGeometry args={[0.12 + (i % 2) * 0.05, 0]} />
        <meshStandardMaterial color={i % 2 ? C.stoneDark : C.stoneMid} roughness={0.98} flatShading />
      </mesh>;
    })}
  </group>;
}

export function RockGarden({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[2.7, 0.08, 1.9]} /><meshStandardMaterial color="#f4f1e6" roughness={1} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={`rake-${i}`} position={[0, 0.085, -0.8 + i * 0.2]}><boxGeometry args={[2.4, 0.008, 0.03]} /><meshStandardMaterial color="#d9d3c4" roughness={1} /></mesh>)}
    {[[-0.6, 0.1], [0.15, -0.22], [0.66, 0.24]].map(([x, z], i) => <group key={`rock-${i}`} position={[x, 0.08, z]}>
      <mesh position={[0, 0.13, 0]}><dodecahedronGeometry args={[0.19, 0]} /><meshStandardMaterial color={C.stoneDark} roughness={0.98} flatShading /></mesh>
      <mesh position={[0.13, 0.08, 0.1]}><dodecahedronGeometry args={[0.11, 0]} /><meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading /></mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 1.36, 0.34, 0]}><boxGeometry args={[0.06, 0.68, 1.9]} /><meshStandardMaterial color="#cbbfa6" roughness={0.98} /></mesh>)}
    <mesh position={[0, 0.34, -0.96]}><boxGeometry args={[2.7, 0.68, 0.06]} /><meshStandardMaterial color="#cbbfa6" roughness={0.98} /></mesh>
    {[-1, 1].map((side) => <mesh key={`cap-${side}`} position={[side * 1.36, 0.7, 0]}><boxGeometry args={[0.12, 0.06, 1.96]} /><meshStandardMaterial color={C.roof} roughness={0.9} /></mesh>)}
  </group>;
}

const FLOWER_BANDS = ['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'];
const FLOWER_ROWS = [-0.85, -0.4, 0.05, 0.5, 0.95];

/** 薰衣草／花田：25 朵花壓成 1 個 InstancedMesh（逐實例顏色） */

export function FlowerField({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  const petals = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!petals.current) return;
    const dummy = new THREE.Object3D();
    FLOWER_BANDS.forEach((color, row) => {
      FLOWER_ROWS.forEach((z, column) => {
        const index = row * FLOWER_ROWS.length + column;
        dummy.position.set(-1.6 + row * 0.8, 0.15, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        petals.current?.setMatrixAt(index, dummy.matrix);
        petals.current?.setColorAt(index, new THREE.Color(color));
      });
    });
    petals.current.instanceMatrix.needsUpdate = true;
    if (petals.current.instanceColor) petals.current.instanceColor.needsUpdate = true;
    petals.current.computeBoundingSphere();
  }, []);
  return <group position={position} rotation={[0, rotation, 0]}>
    {FLOWER_BANDS.map((color, row) => <mesh key={`band-${color}`} position={[-1.6 + row * 0.8, 0.03, 0]} scale={[0.62, 0.06, 2.3]} receiveShadow>
      <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading />
    </mesh>)}
    <instancedMesh ref={petals} args={[undefined, undefined, FLOWER_BANDS.length * FLOWER_ROWS.length]} frustumCulled={false}>
      <dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial roughness={0.86} flatShading />
    </instancedMesh>
  </group>;
}

export function Deer({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow scale={[1.6, 0.95, 0.85]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#b97c45" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.32, 0.62, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.07, 0.09, 0.36, 5]} /><meshStandardMaterial color="#c88b52" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.42, 0.82, 0]}><sphereGeometry args={[0.12, 8, 6]} /><meshStandardMaterial color="#d29a62" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.5, 0.84, 0]} scale={[1.3, 0.7, 0.8]}><sphereGeometry args={[0.08, 6, 5]} /><meshStandardMaterial color="#f3e4cf" roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <group key={`antler-${side}`} position={[0.42, 0.94, side * 0.05]}>
      <mesh rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.015, 0.022, 0.32, 4]} /><meshStandardMaterial color="#8a5f3c" /></mesh>
      <mesh position={[0.04, 0.2, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.012, 0.017, 0.2, 4]} /><meshStandardMaterial color="#8a5f3c" /></mesh>
    </group>)}
    {[-0.2, 0.2].flatMap((x) => [-0.1, 0.1].map((z) => <mesh key={`leg-${x}-${z}`} position={[x, 0.18, z]}><cylinderGeometry args={[0.025, 0.03, 0.36, 4]} /><meshStandardMaterial color="#9a6a42" /></mesh>))}
  </group>;
}

export function VolcanoRocks({ position = [0, 0, 0] }: { position?: Vec3 }) {
  return <group position={position}>
    {[[-0.6, 0.16, -0.3, 1.3], [0.5, 0.2, 0.1, 1.6], [0.05, 0.14, -0.6, 1.0], [-0.2, 0.15, 0.55, 1.1]].map(([x, y, z, s], i) => <mesh key={`rock-${i}`} position={[x, y, z]} scale={s} castShadow>
      <dodecahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color={i % 2 ? '#5b554b' : '#6f695e'} roughness={0.98} flatShading />
    </mesh>)}
    {[[-0.45, 0.34, 0.1], [0.35, 0.38, -0.15], [0.05, 0.3, 0.35]].map(([x, y, z], i) => <mesh key={`egg-${i}`} position={[x, y, z]}>
      <sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#1f1f22" roughness={0.55} metalness={0.15} />
    </mesh>)}
    <SteamPuffs position={[0, 0.3, -0.05]} scale={1.4} />
  </group>;
}

export function Waterfall({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.2, -0.5]} castShadow><boxGeometry args={[2.0, 2.4, 0.4]} /><meshStandardMaterial color="#2f3438" roughness={0.98} flatShading /></mesh>
    {[[-0.55, 0.7, 1.3], [-0.2, 0.85, 1.1], [0.15, 0.65, 1.45], [0.5, 0.75, 1.2]].map(([x, y, s], i) => <mesh key={`fall-${i}`} position={[x, y, -0.28]}>
      <boxGeometry args={[0.16, s, 0.04]} /><meshStandardMaterial color="#eef9ff" emissive="#bde8f5" emissiveIntensity={0.5} transparent opacity={0.9} />
    </mesh>)}
    <mesh position={[0, 0.06, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.75, 16]} /><meshStandardMaterial color="#5fb8c8" roughness={0.2} metalness={0.15} /></mesh>
    <SteamPuffs position={[0, 0.2, 0.1]} scale={1} />
  </group>;
}

export function HillDeck({ position = [0, 0, 0], height = 1.1, body = C.greenDark }: { position?: Vec3; height?: number; body?: string }) {
  return <group position={position}>
    <mesh position={[0, height * 0.5, 0]} castShadow><coneGeometry args={[1.3, height, 7]} /><meshStandardMaterial color={body} roughness={0.98} flatShading /></mesh>
    <mesh position={[0, height + 0.04, 0]}><cylinderGeometry args={[0.7, 0.8, 0.1, 10]} /><meshStandardMaterial color={C.wood} roughness={0.94} flatShading /></mesh>
    <mesh position={[0, height + 0.2, 0]}><boxGeometry args={[1.1, 0.04, 0.04]} /><meshStandardMaterial color={C.woodDark} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <mesh key={`rail-${i}`} position={[Math.cos(a) * 0.66, height + 0.16, Math.sin(a) * 0.66]}>
        <boxGeometry args={[0.04, 0.3, 0.04]} /><meshStandardMaterial color={C.woodDark} />
      </mesh>;
    })}
    {[-0.55, 0.55].map((x) => <mesh key={`stair-${x}`} position={[x * 0.5, height * 0.45, 0.95]} rotation={[0.3, 0, 0]}>
      <boxGeometry args={[0.4, 0.05, 0.8]} /><meshStandardMaterial color={C.stoneMid} roughness={0.96} />
    </mesh>)}
  </group>;
}
