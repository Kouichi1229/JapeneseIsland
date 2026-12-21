'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NIGHT_AMBER, NIGHT_AMBER_INTENSITY, useNightMode } from './nightLighting';
import { ShirakawaHouse } from './ShirakawaVillage';

type Vec3 = [number, number, number];

const C = {
  wood: '#8a5f3c', woodDark: '#5a3e28', woodLight: '#c79a6a',
  vermilion: '#c2452f', vermilionDark: '#8c3327',
  stone: '#cfc7b8', stoneMid: '#b3aa99', stoneDark: '#8d887e',
  gravel: '#ded6c7', sand: '#ece4d4', plaster: '#f1e9d9',
  black: '#2b3036', roof: '#333b44',
  water: '#4aa8c4', waterDeep: '#2f7f9e',
  green: '#4f8a58', greenDark: '#356b45', bamboo: '#6f9a4e',
  gold: '#e2b53f', pink: '#f4a6bd', pinkPale: '#fbd3de',
  snow: '#f4f9fc', maple: '#d9663a',
};

function GableRoof({ position, width, depth, height, color, rotation = 0 }: { position: Vec3; width: number; depth: number; height: number; color: string; rotation?: number }) {
  const slope = Math.atan2(height, width * 0.5);
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * width * 0.25, height * 0.5, 0]} rotation={[0, 0, side * -slope]} castShadow>
      <boxGeometry args={[width * 0.56, 0.05, depth]} />
      <meshStandardMaterial color={color} roughness={0.86} flatShading />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[0.05, 0.05, depth * 1.03]} /><meshStandardMaterial color={color} roughness={0.86} /></mesh>
  </group>;
}

function Machiya({ position, rotation = 0, width = 0.9, height = 1.05, depth = 0.72, body = C.plaster, roof = C.roof, noren = C.vermilion, lantern = true, glow = false, kura = false }: {
  position: Vec3; rotation?: number; width?: number; height?: number; depth?: number;
  body?: string; roof?: string; noren?: string; lantern?: boolean; glow?: boolean; kura?: boolean;
}) {
  const night = useNightMode();
  const lit = glow || night;
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={body} roughness={0.92} flatShading />
    </mesh>
    {kura && <mesh position={[0, height * 0.16, 0]} castShadow>
      <boxGeometry args={[width * 1.006, height * 0.32, depth * 1.006]} />
      <meshStandardMaterial color={C.black} roughness={0.94} flatShading />
    </mesh>}
    {[-1, 0, 1].map((i) => <mesh key={`lattice-${i}`} position={[i * width * 0.26, height * 0.47, depth * 0.5 + 0.012]}>
      <boxGeometry args={[width * 0.14, height * 0.42, 0.02]} />
      <meshStandardMaterial color={lit ? '#ffe9c4' : C.woodDark} emissive={night ? NIGHT_AMBER : glow ? '#ffb84a' : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : glow ? 1.1 : 0} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, height * 0.74, depth * 0.5 + 0.022]}>
      <boxGeometry args={[width * 0.56, height * 0.26, 0.015]} />
      <meshStandardMaterial color={noren} roughness={0.9} />
    </mesh>
    <GableRoof position={[0, height, 0]} width={width * 1.16} depth={depth * 1.22} height={height * 0.34} color={roof} />
    {lantern && [-1, 1].map((side) => <group key={`lantern-${side}`} position={[side * width * 0.46, height * 0.6, depth * 0.52]}>
      <mesh><cylinderGeometry args={[0.055, 0.055, 0.16, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.2} roughness={0.7} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.03, 0.04, 6]} /><meshStandardMaterial color={C.woodDark} /></mesh>
    </group>)}
  </group>;
}

function MachiyaStreet({ houses = 4, spacing = 1.05, alley = 1.0, width = 0.9, depth = 0.72, height = 1.05, body = C.plaster, roof = C.roof, noren = C.vermilion, kura = false, lantern = true, glow = false }: {
  houses?: number; spacing?: number; alley?: number; width?: number; depth?: number; height?: number;
  body?: string; roof?: string; noren?: string; kura?: boolean; lantern?: boolean; glow?: boolean;
}) {
  return <group>
    {Array.from({ length: houses + 2 }, (_, i) => <mesh key={`pave-${i}`} position={[0, 0.022, (i - (houses + 1) / 2) * spacing]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[alley * 0.5, 6]} />
      <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
    </mesh>)}
    {[-1, 1].map((row) => Array.from({ length: houses }, (_, i) => <Machiya
      key={`house-${row}-${i}`}
      position={[row * (alley * 0.5 + width * 0.5 + 0.02), 0, (i - (houses - 1) / 2) * spacing]}
      rotation={row < 0 ? Math.PI / 2 : -Math.PI / 2}
      width={width}
      height={height * (0.88 + ((i * 2 + (row > 0 ? 1 : 0)) % 3) * 0.15)}
      depth={depth}
      body={body}
      roof={roof}
      noren={noren}
      lantern={lantern}
      kura={kura}
      glow={glow && i % 2 === 0}
    />))}
  </group>;
}

function ToriiGate({ position, rotation = 0, scale = 1, color = C.vermilion, top = C.vermilionDark }: { position: Vec3; rotation?: number; scale?: number; color?: string; top?: string }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[-0.52, 0.62, 0]} castShadow><boxGeometry args={[0.1, 1.24, 0.1]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0.52, 0.62, 0]} castShadow><boxGeometry args={[0.1, 1.24, 0.1]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0, 1.12, 0]}><boxGeometry args={[1.28, 0.08, 0.14]} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
    <mesh position={[0, 1.28, 0]}><boxGeometry args={[1.5, 0.11, 0.2]} /><meshStandardMaterial color={top} roughness={0.8} /></mesh>
    <mesh position={[0, 1.37, 0]}><boxGeometry args={[1.62, 0.06, 0.22]} /><meshStandardMaterial color={top} roughness={0.8} /></mesh>
  </group>;
}

function ToriiCorridor({ count = 8, spacing = 0.55, startZ = -2.0, scale = 1 }: { count?: number; spacing?: number; startZ?: number; scale?: number }) {
  return <group>
    {Array.from({ length: count }, (_, i) => <ToriiGate key={`torii-${i}`} position={[0, 0, startZ + i * spacing]} scale={scale} />)}
    {Array.from({ length: count + 1 }, (_, i) => <mesh key={`slab-${i}`} position={[0, 0.022, startZ - 0.28 + i * spacing]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.5, 6]} />
      <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
    </mesh>)}
  </group>;
}

function SakuraTree({ position, scale = 1, color = C.pink, trunk = C.woodDark }: { position: Vec3; scale?: number; color?: string; trunk?: string }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 0.84, 5]} /><meshStandardMaterial color={trunk} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.0, 0]} castShadow><icosahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
    <mesh position={[0.2, 1.26, 0.06]}><dodecahedronGeometry args={[0.28, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
    <mesh position={[-0.2, 1.16, -0.06]}><dodecahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color={color} roughness={0.86} flatShading /></mesh>
  </group>;
}

function PineTree({ position, scale = 1, color = C.greenDark }: { position: Vec3; scale?: number; color?: string }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[0.06, 0.1, 0.8, 5]} /><meshStandardMaterial color={C.woodDark} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.9, 0]} castShadow><coneGeometry args={[0.4, 0.7, 6]} /><meshStandardMaterial color={color} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 1.28, 0]}><coneGeometry args={[0.28, 0.52, 6]} /><meshStandardMaterial color={C.green} roughness={0.9} flatShading /></mesh>
  </group>;
}

type BambooStalk = { x: number; z: number; height: number; lean: number };

/** 竹林：24 根竹子壓成 3 個 InstancedMesh，取代上百個獨立 mesh */
function BambooGrove({ stalks }: { stalks: BambooStalk[] }) {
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

function StoneLantern({ position, scale = 1 }: { position: Vec3; scale?: number }) {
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
function KotojiLantern({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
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
function YukitsuriPine({ position, scale = 1 }: { position: Vec3; scale?: number }) {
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

function Pond({ position = [0, 0, 0], radius = 1.2, color = C.water }: { position?: Vec3; radius?: number; color?: string }) {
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

function RockGarden({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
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

function ShrineHall({ position, rotation = 0, scale = 1, body = C.plaster, roof = C.vermilionDark, width = 1.1, height = 0.8, depth = 0.9 }: {
  position: Vec3; rotation?: number; scale?: number; body?: string; roof?: string; width?: number; height?: number; depth?: number;
}) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.09, 0]} receiveShadow><boxGeometry args={[width * 1.24, 0.18, depth * 1.24]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.18 + height / 2, 0]} castShadow><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.18 + height * 0.55, depth / 2 + 0.008]}><boxGeometry args={[width * 0.36, height * 0.58, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#4a3c34'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} /></mesh>
    {[-1, 1].map((side) => <mesh key={`lantern-${side}`} position={[side * width * 0.34, 0.18 + height * 0.72, depth / 2 + 0.1]}>
      <cylinderGeometry args={[0.055, 0.055, 0.14, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.1} />
    </mesh>)}
    <GableRoof position={[0, 0.18 + height, 0]} width={width * 1.3} depth={depth * 1.32} height={height * 0.42} color={roof} />
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * width * 0.42, 0.18 + height * 0.5, depth / 2 + 0.04]}>
      <cylinderGeometry args={[0.035, 0.035, height * 0.9, 5]} /><meshStandardMaterial color={C.vermilion} roughness={0.85} />
    </mesh>)}
  </group>;
}

function Pagoda({ position = [0, 0, 0], tiers = 5, scale = 1, body = '#8c493b', roof = '#3b3433' }: { position?: Vec3; tiers?: number; scale?: number; body?: string; roof?: string }) {
  const tierH = 0.3;
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]}><boxGeometry args={[1.0, 0.2, 1.0]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    {Array.from({ length: tiers }, (_, i) => <group key={`tier-${i}`} position={[0, 0.2 + i * tierH, 0]}>
      <mesh position={[0, tierH * 0.38, 0]} castShadow><boxGeometry args={[0.6 - i * 0.055, tierH * 0.76, 0.6 - i * 0.055]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
      <mesh position={[0, tierH * 0.8, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(0.95 - i * 0.08) * 1.414, 1, (0.95 - i * 0.08) * 1.414]}>
        <coneGeometry args={[0.5, 0.16, 4]} /><meshStandardMaterial color={roof} roughness={0.85} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 0.2 + tiers * tierH + 0.14, 0]}><cylinderGeometry args={[0.03, 0.04, 0.55, 5]} /><meshStandardMaterial color={C.gold} metalness={0.5} roughness={0.35} /></mesh>
  </group>;
}

function CastleKeep({ position = [0, 0, 0], rotation = 0, scale = 1, body = '#f2ecdf', roof = '#2f3b4c' }: { position?: Vec3; rotation?: number; scale?: number; body?: string; roof?: string }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.9, 0.4, 1.5]} /><meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading /></mesh>
    {[0, 1, 2].map((i) => <group key={`keep-${i}`} position={[0, 0.4 + i * 0.62, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[1.5 - i * 0.36, 0.56, 1.2 - i * 0.3]} /><meshStandardMaterial color={i === 0 ? body : '#fffaf0'} roughness={0.86} flatShading /></mesh>
      <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(1.02 - i * 0.22) * 1.414, 1, (0.86 - i * 0.19) * 1.414]}>
        <coneGeometry args={[0.5, 0.3, 4]} /><meshStandardMaterial color={roof} roughness={0.8} flatShading />
      </mesh>
    </group>)}
    <mesh position={[0, 2.34, 0]}><cylinderGeometry args={[0.02, 0.03, 0.3, 5]} /><meshStandardMaterial color={C.gold} metalness={0.4} roughness={0.45} /></mesh>
  </group>;
}

function GasshoHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <ShirakawaHouse position={position} rotation={rotation} scale={scale * 0.8} width={1.05} depth={1.3} wallHeight={0.58} night={night} snowy />;
}

function SteamPuffs({ position = [0, 0.2, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      const t = (clock.elapsedTime * 0.22 + i * 0.34) % 1;
      child.position.y = t * 1.1;
      child.scale.setScalar(0.5 + t * 0.9);
    });
  });
  return <group ref={group} position={position} scale={scale}>
    {Array.from({ length: 4 }, (_, i) => <mesh key={`steam-${i}`} position={[Math.sin(i * 2.1) * 0.2, 0, Math.cos(i * 2.1) * 0.2]}>
      <icosahedronGeometry args={[0.16, 1]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.28} depthWrite={false} roughness={1} />
    </mesh>)}
  </group>;
}

function OnsenPool({ position = [0, 0, 0], radius = 0.9 }: { position?: Vec3; radius?: number }) {
  return <group position={position}>
    <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 16]} />
      <meshStandardMaterial color="#6fc3d2" roughness={0.18} metalness={0.12} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return <mesh key={`boulder-${i}`} position={[Math.cos(a) * (radius + 0.14), 0.06, Math.sin(a) * (radius + 0.14)]}>
        <dodecahedronGeometry args={[0.14 + (i % 2) * 0.04, 0]} /><meshStandardMaterial color="#8a8478" roughness={0.98} flatShading />
      </mesh>;
    })}
    <SteamPuffs position={[0, 0.16, 0]} scale={1.1} />
  </group>;
}

function LibertyStatue({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.62, 0.6, 0.62]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.64, 0]}><boxGeometry args={[0.74, 0.12, 0.74]} /><meshStandardMaterial color={C.stoneMid} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 1.12, 0]} castShadow><coneGeometry args={[0.24, 0.92, 7]} /><meshStandardMaterial color="#9ac7b7" roughness={0.72} flatShading /></mesh>
    <mesh position={[0, 1.68, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#a9d3c2" roughness={0.7} flatShading /></mesh>
    {Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI * 0.85 + i * Math.PI * 0.28;
      return <mesh key={`crown-${i}`} position={[Math.cos(a) * 0.13, 1.77, Math.sin(a) * 0.13]} rotation={[0, 0, a]}>
        <coneGeometry args={[0.03, 0.14, 4]} /><meshStandardMaterial color="#a9d3c2" flatShading />
      </mesh>;
    })}
    <mesh position={[0.3, 1.42, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.035, 0.045, 0.5, 5]} /><meshStandardMaterial color="#9ac7b7" roughness={0.72} /></mesh>
    <mesh position={[0.49, 1.7, 0]}><cylinderGeometry args={[0.04, 0.05, 0.16, 6]} /><meshStandardMaterial color={C.gold} metalness={0.6} roughness={0.3} /></mesh>
    <mesh position={[0.49, 1.85, 0]}><icosahedronGeometry args={[0.075, 0]} /><meshStandardMaterial color="#ffd45e" emissive="#ffb52e" emissiveIntensity={2.2} metalness={0.5} /></mesh>
    <mesh position={[0.49, 1.85, 0]} scale={3.4}><sphereGeometry args={[0.075, 8, 6]} /><meshBasicMaterial color="#ffcf6a" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    <mesh position={[-0.26, 1.12, 0.02]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.24, 0.36, 0.06]} /><meshStandardMaterial color="#a9d3c2" roughness={0.7} /></mesh>
  </group>;
}

function RainbowBridge({ position = [0, 0, 0], rotation = 0, span = 3.6 }: { position?: Vec3; rotation?: number; span?: number }) {
  const towerX = span * 0.28;
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <group key={`tower-${side}`} position={[side * towerX, 0, 0]}>
      {[-0.16, 0.16].map((z) => <mesh key={`leg-${z}`} position={[0, 1.15, z]} castShadow><boxGeometry args={[0.12, 2.3, 0.12]} /><meshStandardMaterial color="#f2f0e9" roughness={0.55} /></mesh>)}
      {[0.9, 1.6, 2.2].map((y) => <mesh key={`brace-${y}`} position={[0, y, 0]}><boxGeometry args={[0.16, 0.08, 0.44]} /><meshStandardMaterial color="#e4e2da" roughness={0.6} /></mesh>)}
      <mesh position={[0, 2.34, 0]}><boxGeometry args={[0.3, 0.18, 0.5]} /><meshStandardMaterial color="#c65045" roughness={0.7} /></mesh>
    </group>)}
    <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[span, 0.12, 0.55]} /><meshStandardMaterial color="#dfe3e6" roughness={0.7} flatShading /></mesh>
    {['#e2554f', '#f0a13e', '#f2d24e', '#6fbf74', '#5b9bd5', '#9b7bc4'].map((color) => <mesh key={`light-${color}`} position={[0, 0.86, 0.3]}>
      <boxGeometry args={[span * 0.96, 0.035, 0.045]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} />
    </mesh>)}
    {[-0.14, 0.14].map((z) => <mesh key={`cable-${z}`} position={[0, 1.62, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, span * 0.56, 4]} /><meshStandardMaterial color="#f4f2ec" />
    </mesh>)}
  </group>;
}

function FujiTVBuilding({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-0.5, 0.5].map((x) => [-0.3, 0.3].map((z) => <mesh key={`frame-${x}-${z}`} position={[x, 1.1, z]} castShadow>
      <boxGeometry args={[0.09, 2.2, 0.09]} /><meshStandardMaterial color="#aeb9bf" metalness={0.55} roughness={0.35} />
    </mesh>))}
    {[0.5, 0.95, 1.4, 1.85].map((y) => <mesh key={`slab-${y}`} position={[0, y, 0]} castShadow>
      <boxGeometry args={[1.2, 0.09, 0.7]} /><meshStandardMaterial color="#c3ccce" metalness={0.5} roughness={0.4} />
    </mesh>)}
    <mesh position={[0, 1.5, 0.1]} castShadow><sphereGeometry args={[0.42, 20, 16]} /><meshStandardMaterial color="#dbe4e6" metalness={0.8} roughness={0.2} /></mesh>
    <mesh position={[0, 1.5, 0.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.42, 0.03, 5, 24]} /><meshStandardMaterial color="#9fb0b6" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, 2.32, 0]}><boxGeometry args={[0.7, 0.08, 0.42]} /><meshStandardMaterial color="#b8c3c7" metalness={0.5} /></mesh>
    <mesh position={[0, 1.05, 0.38]}><boxGeometry args={[0.9, 0.35, 0.02]} /><meshStandardMaterial color="#2f6fa8" roughness={0.5} /></mesh>
  </group>;
}

function DamWall({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.9, -0.5]} rotation={[0, Math.PI, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.9, 2.05, 1.8, 20, 1, true, Math.PI * 0.18, Math.PI * 0.64]} />
      <meshStandardMaterial color="#c3c0b7" roughness={0.92} side={THREE.DoubleSide} flatShading />
    </mesh>
    <mesh position={[0, 0.06, -1.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.5, 18]} /><meshStandardMaterial color={C.waterDeep} roughness={0.2} metalness={0.2} /></mesh>
    <mesh position={[0, 1.84, -0.5]} rotation={[0, Math.PI, 0]}><cylinderGeometry args={[1.92, 1.92, 0.1, 20, 1, true, Math.PI * 0.18, Math.PI * 0.64]} /><meshStandardMaterial color="#e6e2d8" roughness={0.8} side={THREE.DoubleSide} /></mesh>
    {[-0.32, 0, 0.32].map((x, i) => <mesh key={`jet-${i}`} position={[x, 0.9, 0.42]}>
      <boxGeometry args={[0.07, 0.7, 0.03]} /><meshStandardMaterial color="#eef9ff" emissive="#bde8f5" emissiveIntensity={0.45} transparent opacity={0.92} />
    </mesh>)}
    <SteamPuffs position={[0, 0.2, 0.42]} scale={0.9} />
    <mesh position={[0, 2.06, -0.9]}><boxGeometry args={[1.3, 0.1, 0.5]} /><meshStandardMaterial color="#8d8b82" roughness={0.9} /></mesh>
  </group>;
}

function SnowWalls({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 0.85, 1.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.62, 2.4, 3.8]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading />
    </mesh>)}
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.1, 0.06, 3.8]} /><meshStandardMaterial color="#8a97a0" roughness={0.92} /></mesh>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.4, 0.5, 1.9]}><boxGeometry args={[0.03, 1, 0.03]} /><meshStandardMaterial color="#555c61" /></mesh>)}
    <mesh position={[0, 0.95, 1.9]}><boxGeometry args={[0.85, 0.16, 0.03]} /><meshStandardMaterial color="#3f6fa8" /></mesh>
  </group>;
}

const FLOWER_BANDS = ['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'];
const FLOWER_ROWS = [-0.85, -0.4, 0.05, 0.5, 0.95];

/** 薰衣草／花田：25 朵花壓成 1 個 InstancedMesh（逐實例顏色） */
function FlowerField({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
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

function Windmill({ position = [0, 0, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
  const rotor = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (rotor.current) rotor.current.rotation.z = clock.elapsedTime * 0.7; });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.2, 0.34, 1.5, 8]} /><meshStandardMaterial color="#f2efe6" roughness={0.86} flatShading /></mesh>
    <mesh position={[0, 1.58, 0]}><coneGeometry args={[0.28, 0.3, 8]} /><meshStandardMaterial color="#d9d3c5" roughness={0.86} flatShading /></mesh>
    <group ref={rotor} position={[0, 1.42, 0.3]}>
      {Array.from({ length: 4 }, (_, i) => <group key={`blade-${i}`} rotation={[0, 0, (i * Math.PI) / 2]}>
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.16, 0.72, 0.03]} /><meshStandardMaterial color="#f7f4ea" roughness={0.86} flatShading /></mesh>
      </group>)}
      <mesh><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={C.woodDark} /></mesh>
    </group>
  </group>;
}

function WoodenBoat({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.34, 0.16, 1.1]} /><meshStandardMaterial color={C.woodDark} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.14, 0.62]} rotation={[0.55, 0, 0]}><coneGeometry args={[0.17, 0.32, 4]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.14, -0.62]} rotation={[-0.55, 0, 0]}><coneGeometry args={[0.17, 0.32, 4]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.46, 0.05, 0.8]} /><meshStandardMaterial color="#d8c39c" roughness={0.92} flatShading /></mesh>
    {[-0.14, 0.14].map((x) => <mesh key={`post-${x}`} position={[x, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 0.44, 4]} /><meshStandardMaterial color={C.wood} /></mesh>)}
  </group>;
}

function SuspensionBridge({ position = [0, 0, 0], rotation = 0, span = 3.2 }: { position?: Vec3; rotation?: number; span?: number }) {
  const half = span / 2;
  const towerX = half * 0.55;
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[span, 0.1, 0.42]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    {[-towerX, towerX].map((x) => <group key={`tower-${x}`} position={[x, 0, 0]}>
      <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[0.12, 1.5, 0.14]} /><meshStandardMaterial color="#f0ece1" roughness={0.8} flatShading /></mesh>
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[0.4, 0.1, 0.16]} /><meshStandardMaterial color="#f0ece1" roughness={0.8} /></mesh>
    </group>)}
    {[-0.18, 0.18].map((z) => <group key={`cable-${z}`}>
      <mesh position={[-half * 0.78, 1.0, z]} rotation={[0, 0, 0.24]}><boxGeometry args={[half * 0.9, 0.03, 0.03]} /><meshStandardMaterial color="#e8e2d5" /></mesh>
      <mesh position={[half * 0.78, 1.0, z]} rotation={[0, 0, -0.24]}><boxGeometry args={[half * 0.9, 0.03, 0.03]} /><meshStandardMaterial color="#e8e2d5" /></mesh>
    </group>)}
  </group>;
}

function MarketStall({ position, rotation = 0, awning = C.vermilion }: { position: Vec3; rotation?: number; awning?: string }) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.9, 0.16, 0.55]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[side * 0.4, 0.25, 0.2]}><boxGeometry args={[0.06, 0.5, 0.06]} /><meshStandardMaterial color={C.woodDark} /></mesh>)}
    <mesh position={[0, 0.86, 0]} rotation={[0.18, 0, 0]}><boxGeometry args={[1.0, 0.05, 0.68]} /><meshStandardMaterial color={awning} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.72, 0.1, 0.42]} /><meshStandardMaterial color={C.woodLight} roughness={0.9} /></mesh>
    {[-0.24, 0, 0.24].map((x, i) => <mesh key={`goods-${i}`} position={[x, 0.7, 0]}><boxGeometry args={[0.14, 0.12, 0.14]} /><meshStandardMaterial color={['#e8c26a', '#d96f5f', '#7fa9c9'][i]} roughness={0.8} flatShading /></mesh>)}
    <mesh position={[0.34, 0.74, 0.24]}><cylinderGeometry args={[0.05, 0.05, 0.13, 8]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#d94f3d'} emissive={night ? NIGHT_AMBER : '#ff6b4a'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 1.1} /></mesh>
  </group>;
}

function Deer({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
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

function TeaHouse({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  const night = useNightMode();
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.12, 0]} receiveShadow><boxGeometry args={[1.2, 0.24, 1.0]} /><meshStandardMaterial color={C.wood} roughness={0.94} flatShading /></mesh>
    <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[1.0, 0.76, 0.86]} /><meshStandardMaterial color={C.plaster} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.56, 0.44]}><boxGeometry args={[0.7, 0.5, 0.02]} /><meshStandardMaterial color={night ? '#ffe9c4' : '#6b5a4a'} emissive={night ? NIGHT_AMBER : '#000000'} emissiveIntensity={night ? NIGHT_AMBER_INTENSITY : 0} roughness={0.9} /></mesh>
    <GableRoof position={[0, 1.0, 0]} width={1.24} depth={1.04} height={0.34} color="#3f4a44" />
    <mesh position={[0.34, 0.72, 0.46]}><cylinderGeometry args={[0.1, 0.08, 0.1, 8]} /><meshStandardMaterial color="#5b8a4a" roughness={0.7} /></mesh>
  </group>;
}

function DistrictGround({ radius = 2.4, tone = C.gravel }: { radius?: number; tone?: string }) {
  return <group>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[radius, 12]} />
      <meshStandardMaterial color={tone} roughness={0.98} flatShading />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <mesh key={`edge-${i}`} position={[Math.cos(a) * radius * 0.95, 0.03, Math.sin(a) * radius * 0.95]} rotation={[0, a, 0]}>
        <dodecahedronGeometry args={[0.11, 0]} /><meshStandardMaterial color={i % 2 ? C.stoneMid : C.stoneDark} roughness={0.98} flatShading />
      </mesh>;
    })}
  </group>;
}

function FoxStatue({ position, rotation = 0, scale = 1 }: { position: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.34, 0.24, 0.34]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, 0.48, 0]}><coneGeometry args={[0.14, 0.5, 5]} /><meshStandardMaterial color="#f2eee5" roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.78, 0]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#f7f3e8" roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`ear-${side}`} position={[side * 0.06, 0.9, 0]} rotation={[0, 0, side * 0.25]}>
      <coneGeometry args={[0.035, 0.14, 4]} /><meshStandardMaterial color="#e8e2d5" flatShading />
    </mesh>)}
    <mesh position={[0, 0.56, 0.08]}><boxGeometry args={[0.14, 0.1, 0.03]} /><meshStandardMaterial color={C.vermilion} /></mesh>
    <mesh position={[0, 0.3, 0.16]}><boxGeometry args={[0.18, 0.04, 0.03]} /><meshStandardMaterial color={C.vermilion} /></mesh>
  </group>;
}

function Boardwalk({ position = [0, 0, 0], rotation = 0, length = 2.6, width = 0.7 }: { position?: Vec3; rotation?: number; length?: number; width?: number }) {
  const planks = Math.max(4, Math.round(length / 0.28));
  return <group position={position} rotation={[0, rotation, 0]}>
    {Array.from({ length: planks }, (_, i) => <mesh key={`plank-${i}`} position={[0, 0.06, -length / 2 + (i + 0.5) * (length / planks)]} receiveShadow>
      <boxGeometry args={[width, 0.05, (length / planks) * 0.88]} /><meshStandardMaterial color={i % 2 ? C.wood : C.woodLight} roughness={0.94} flatShading />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[side * width * 0.46, 0.2, 0]}>
      <boxGeometry args={[0.04, 0.04, length]} /><meshStandardMaterial color={C.woodDark} roughness={0.9} />
    </mesh>)}
    {[-1, 1].flatMap((side) => [-length * 0.4, 0, length * 0.4].map((z) => <mesh key={`post-${side}-${z}`} position={[side * width * 0.46, 0.12, z]}>
      <boxGeometry args={[0.04, 0.24, 0.04]} /><meshStandardMaterial color={C.woodDark} roughness={0.9} />
    </mesh>))}
  </group>;
}

function RiceScoopMonument({ position = [0, 0, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.32, 0.4, 0.2, 10]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.9, 0]} rotation={[0, 0.3, 0.18]}><cylinderGeometry args={[0.06, 0.08, 1.3, 6]} /><meshStandardMaterial color={C.wood} roughness={0.9} flatShading /></mesh>
    <mesh position={[0.12, 1.62, 0]} rotation={[0, 0.3, 0.18]} scale={[0.34, 0.44, 0.1]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={C.woodLight} roughness={0.9} flatShading /></mesh>
    <mesh position={[0.15, 1.62, 0.06]} rotation={[0, 0.3, 0.18]} scale={[0.22, 0.3, 0.03]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e7d3b0" roughness={0.9} /></mesh>
    <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.11, 0.02, 4, 10]} /><meshStandardMaterial color={C.vermilion} /></mesh>
  </group>;
}

function PirateShip({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.5, 0.2, 1.3]} /><meshStandardMaterial color="#8f2a25" roughness={0.88} flatShading /></mesh>
    <mesh position={[0, 0.24, 0.7]} rotation={[0.5, 0, 0]}><coneGeometry args={[0.22, 0.4, 4]} /><meshStandardMaterial color="#8f2a25" roughness={0.88} flatShading /></mesh>
    <mesh position={[0, 0.24, -0.7]} rotation={[-0.5, 0, 0]}><coneGeometry args={[0.22, 0.4, 4]} /><meshStandardMaterial color="#8f2a25" roughness={0.88} flatShading /></mesh>
    <mesh position={[0, 0.86, 0]}><cylinderGeometry args={[0.025, 0.025, 1.3, 4]} /><meshStandardMaterial color="#4a3324" /></mesh>
    <mesh position={[0, 0.92, 0]} rotation={[0, 0, 0.08]}><boxGeometry args={[0.72, 0.5, 0.02]} /><meshStandardMaterial color="#262a30" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 1.04, 0.015]}><boxGeometry args={[0.1, 0.16, 0.02]} /><meshStandardMaterial color="#f0d48a" /></mesh>
    <mesh position={[0, 1.36, 0]}><boxGeometry args={[0.16, 0.08, 0.01]} /><meshStandardMaterial color={C.vermilion} /></mesh>
  </group>;
}

function VolcanoRocks({ position = [0, 0, 0] }: { position?: Vec3 }) {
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

function Waterfall({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 1.2, -0.5]} castShadow><boxGeometry args={[2.0, 2.4, 0.4]} /><meshStandardMaterial color="#2f3438" roughness={0.98} flatShading /></mesh>
    {[[-0.55, 0.7, 1.3], [-0.2, 0.85, 1.1], [0.15, 0.65, 1.45], [0.5, 0.75, 1.2]].map(([x, y, s], i) => <mesh key={`fall-${i}`} position={[x, y, -0.28]}>
      <boxGeometry args={[0.16, s, 0.04]} /><meshStandardMaterial color="#eef9ff" emissive="#bde8f5" emissiveIntensity={0.5} transparent opacity={0.9} />
    </mesh>)}
    <mesh position={[0, 0.06, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.75, 16]} /><meshStandardMaterial color="#5fb8c8" roughness={0.2} metalness={0.15} /></mesh>
    <SteamPuffs position={[0, 0.2, 0.1]} scale={1} />
  </group>;
}

function HillDeck({ position = [0, 0, 0], height = 1.1, body = C.greenDark }: { position?: Vec3; height?: number; body?: string }) {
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

function ChimeCorridor({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.9, 0.7, 0]}><cylinderGeometry args={[0.05, 0.06, 1.4, 5]} /><meshStandardMaterial color={C.wood} roughness={0.9} /></mesh>)}
    <mesh position={[0, 1.36, 0]}><boxGeometry args={[2.0, 0.06, 0.08]} /><meshStandardMaterial color={C.wood} roughness={0.9} /></mesh>
    <mesh position={[0, 1.26, 0]}><boxGeometry args={[1.9, 0.04, 0.06]} /><meshStandardMaterial color={C.woodDark} roughness={0.9} /></mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const x = -0.8 + i * 0.2;
      return <group key={`chime-${i}`} position={[x, 1.1, 0]}>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.006, 0.006, 0.2, 4]} /><meshStandardMaterial color="#6b5a4a" /></mesh>
        <mesh><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#7cc4d8' : '#f2a8b8'} metalness={0.35} roughness={0.28} emissive={i % 2 ? '#4a9db5' : '#d97f95'} emissiveIntensity={0.35} /></mesh>
        <mesh position={[0, -0.14, 0]}><boxGeometry args={[0.07, 0.2, 0.008]} /><meshStandardMaterial color="#fbf8f1" /></mesh>
      </group>;
    })}
  </group>;
}

/* ── 各景點街區 ─────────────────────────────────────────── */

/** `radius` 只影響預設的圓形石板地面，讓狹窄地形的打卡點不會鋪出過大的浮空石板。 */
export function SpotDistrict({ id, radius }: { id: string; radius?: number }) {
  switch (id) {
    case 'kana-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#d8cec0" />
        <ToriiCorridor count={9} spacing={0.55} startZ={-2.2} />
        <ShrineHall position={[0, 0, -2.95]} scale={0.8} body="#f7ecd7" roof={C.vermilionDark} />
        <FoxStatue position={[-0.95, 0, 1.75]} rotation={0.35} />
        <FoxStatue position={[0.95, 0, 1.75]} rotation={-0.35} />
        <StoneLantern position={[-1.45, 0, -0.55]} scale={0.9} />
        <StoneLantern position={[1.45, 0, -0.55]} scale={0.9} />
      </group>;
    case 'kana-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#d3cbb8" />
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[1.8, 0.05, 4.5]} /><meshStandardMaterial color={C.water} roughness={0.16} metalness={0.2} /></mesh>
        {[-1, 1].map((side) => <mesh key={`bank-${side}`} position={[side * 1.0, 0.07, 0]} receiveShadow>
          <boxGeometry args={[0.22, 0.16, 4.5]} /><meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading />
        </mesh>)}
        <WoodenBoat position={[0.1, 0.04, 0.6]} rotation={0.18} />
        <mesh position={[0, 0.55, -1.5]}><boxGeometry args={[2.1, 0.09, 0.5]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`bridge-rail-${side}`} position={[0, 0.75, -1.5 + side * 0.24]}>
          <boxGeometry args={[2.1, 0.05, 0.04]} /><meshStandardMaterial color={C.woodDark} />
        </mesh>)}
        <Machiya position={[-1.75, 0, 1.5]} rotation={Math.PI / 2} width={0.85} height={1.0} noren="#3f6fa8" />
        <Machiya position={[-1.75, 0, 0.4]} rotation={Math.PI / 2} width={0.85} height={0.9} noren="#7a4a6b" />
        <SakuraTree position={[1.7, 0, -1.6]} scale={0.9} color="#9bc48a" />
        <PineTree position={[1.75, 0, 1.7]} scale={0.95} />
      </group>;
    case 'kana-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d9d0c0" />
        <MachiyaStreet houses={4} body="#efe8d8" roof={C.black} noren="#3f5f8a" kura />
        {[-1, 1].map((side) => <group key={`barrel-${side}`} position={[side * 1.55, 0, 1.85]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.19, 0.16, 0.44, 10]} /><meshStandardMaterial color="#d9c19a" roughness={0.92} flatShading /></mesh>
          <mesh position={[0, 0.22, 0]}><torusGeometry args={[0.19, 0.02, 4, 10]} /><meshStandardMaterial color="#8a6a42" /></mesh>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.12, 0.12, 0.03, 8]} /><meshStandardMaterial color="#e7d3b0" /></mesh>
        </group>)}
        <mesh position={[0, 1.35, -2.1]}><cylinderGeometry args={[0.03, 0.03, 1.2, 4]} /><meshStandardMaterial color={C.woodDark} /></mesh>
        <mesh position={[0, 1.9, -2.1]}><sphereGeometry args={[0.19, 8, 7]} /><meshStandardMaterial color="#4f6b3c" roughness={0.95} flatShading /></mesh>
        <StoneLantern position={[0, 0, 2.3]} scale={0.8} />
      </group>;
    case 'particle-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc7b8" />
        <Pond position={[0, 0, 0.2]} radius={2.0} color={C.waterDeep} />
        <ToriiGate position={[0, 0.06, 0.7]} scale={1.7} />
        <Boardwalk position={[0, 0, 1.5]} length={1.6} width={0.8} />
        <ShrineHall position={[0, 0, -1.85]} scale={0.9} body="#f6ecd6" roof={C.vermilionDark} width={1.5} />
        <StoneLantern position={[-1.6, 0, -0.9]} scale={0.85} />
        <StoneLantern position={[1.6, 0, -0.9]} scale={0.85} />
      </group>;
    case 'particle-spot-2':
      return <group>
        <DistrictGround radius={2.4} tone="#c9cfb8" />
        <HillDeck height={1.3} body="#4f6b4a" />
        <ToriiGate position={[0, 1.36, 0.5]} scale={0.4} />
        <PineTree position={[-1.6, 0, 0.9]} scale={1.1} />
        <PineTree position={[1.5, 0, 0.4]} scale={0.95} />
        <PineTree position={[0.6, 0, 1.7]} scale={0.8} />
        <StoneLantern position={[-1.4, 0, -1.4]} scale={0.8} />
      </group>;
    case 'particle-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d8cec0" />
        <MachiyaStreet houses={3} body="#efe6d2" roof={C.black} noren="#2f4a6b" />
        <RiceScoopMonument position={[0, 0, 2.1]} scale={0.9} />
        <MarketStall position={[-1.75, 0, -1.9]} rotation={Math.PI / 2} awning="#c2452f" />
        <MarketStall position={[1.75, 0, -1.9]} rotation={-Math.PI / 2} awning="#3f6fa8" />
      </group>;
    case 'verb-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d5ccb9" />
        <CastleKeep position={[0, 0, -0.7]} scale={0.95} />
        {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 1.35, 0.35, 1.5]} rotation={[0, side * 0.12, 0]}>
          <boxGeometry args={[1.1, 0.7, 0.3]} /><meshStandardMaterial color="#e8e2d5" roughness={0.94} flatShading />
        </mesh>)}
        <mesh position={[0, 0.5, 1.5]}><boxGeometry args={[1.6, 0.14, 0.36]} /><meshStandardMaterial color={C.roof} roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.28, 1.5]}><boxGeometry args={[0.8, 0.5, 0.14]} /><meshStandardMaterial color="#4a3a2f" /></mesh>
        <PineTree position={[-1.9, 0, -1.6]} scale={1.1} />
        <PineTree position={[1.9, 0, -1.4]} scale={1.0} />
        <PineTree position={[-1.6, 0, 2.1]} scale={0.8} />
      </group>;
    case 'verb-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc7b0" />
        <Pond position={[0.1, 0, 0.3]} radius={1.2} color="#67b8be" />
        <mesh position={[-0.9, 0.5, 0.2]} rotation={[0, 0.5, 0]}><boxGeometry args={[1.6, 0.08, 0.42]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[-0.9, 0.68, 0.2 + side * 0.2]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[1.6, 0.04, 0.04]} /><meshStandardMaterial color={C.woodDark} />
        </mesh>)}
        <TeaHouse position={[-1.25, 0, -1.5]} rotation={0.6} scale={0.85} />
        <PineTree position={[1.55, 0, -1.4]} scale={1.0} />
        <StoneLantern position={[1.6, 0, 1.2]} scale={0.8} />
        <SakuraTree position={[1.7, 0, 0.1]} scale={0.7} color={C.pinkPale} />
      </group>;
    case 'verb-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#cdc5b2" />
        {[0, 1, 2].map((i) => <mesh key={`step-${i}`} position={[0, 0.05 + i * 0.08, 2.2 - i * 0.28]} receiveShadow>
          <boxGeometry args={[1.5 - i * 0.1, 0.09, 0.3]} /><meshStandardMaterial color={C.stone} roughness={0.98} flatShading />
        </mesh>)}
        <ShrineHall position={[0, 0.18, -0.9]} scale={1.0} body="#f2e6cf" roof="#4a3f36" width={1.5} height={0.9} />
        <ToriiGate position={[0, 0, 1.9]} scale={0.8} />
        <PineTree position={[-1.7, 0, -1.7]} scale={1.0} />
        <PineTree position={[1.7, 0, -1.6]} scale={0.9} />
      </group>;
    case 'adj-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#cfd3ae" />
        <FlowerField />
        <Machiya position={[-1.85, 0, -1.5]} rotation={0.55} width={1.1} height={1.0} body="#e9d8b8" roof="#6b4b45" noren="#8a5a8f" />
        <Windmill position={[1.7, 0, -1.55]} scale={0.9} />
        <SakuraTree position={[1.9, 0, 0.4]} scale={0.7} color="#f7d36b" />
        <MarketStall position={[0, 0, 2.1]} awning="#9b72b0" />
      </group>;
    case 'adj-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#c8c6b4" />
        <Boardwalk length={4.0} width={0.9} />
        <Machiya position={[-1.35, 0, -1.2]} rotation={Math.PI / 2} width={0.9} height={0.9} body="#7a5237" roof="#4a3a2f" noren="#d9a04f" lantern />
        <Machiya position={[-1.35, 0, 0.1]} rotation={Math.PI / 2} width={0.9} height={1.0} body="#8a6246" roof="#4a3a2f" noren="#7fa9c9" />
        <Machiya position={[1.35, 0, -0.6]} rotation={-Math.PI / 2} width={0.9} height={0.95} body="#7a5237" roof="#4a3a2f" noren="#c2452f" />
        <Machiya position={[1.35, 0, 0.7]} rotation={-Math.PI / 2} width={0.9} height={1.05} body="#8a6246" roof="#4a3a2f" noren="#f3c74f" />
        {[-1, 1].map((side) => <PineTree key={`pine-${side}`} position={[side * 1.9, 0, -1.9]} scale={0.9} color={C.greenDark} />)}
      </group>;
    case 'adj-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#c8d3a8" />
        <Windmill position={[-0.7, 0, -0.6]} scale={1.1} />
        <Machiya position={[1.5, 0, -1.2]} rotation={-0.6} width={1.0} height={0.9} body="#f4f1e6" roof="#8a5a4a" noren="#6b9a5e" lantern={false} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={`fence-${i}`} position={[Math.cos(a) * 2.05, 0.18, Math.sin(a) * 2.05]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.05, 0.36, 0.05]} /><meshStandardMaterial color={C.woodLight} roughness={0.94} />
          </mesh>;
        })}
        {[[1.0, 0.3], [1.6, 1.1], [0.4, 1.5]].map(([x, z], i) => <group key={`sheep-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 0.2, 0]}><dodecahedronGeometry args={[0.18, 0]} /><meshStandardMaterial color="#f7f4ec" roughness={0.95} flatShading /></mesh>
          <mesh position={[0.18, 0.28, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#3a3634" roughness={0.9} /></mesh>
        </group>)}
      </group>;
    case 'reason-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfc9b4" />
        <Pond position={[0.45, 0, 0.9]} radius={1.1} color="#64b9be" />
        <group position={[-0.35, 0, -1.0]}>
          {[0, 1].map((i) => <group key={`tier-${i}`} position={[0, i * 0.62, 0]}>
            <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.5 - i * 0.36, 0.58, 1.15 - i * 0.28]} /><meshStandardMaterial color="#d9ae42" metalness={0.68} roughness={0.28} flatShading /></mesh>
            <mesh position={[0, 0.64, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(1.02 - i * 0.22) * 1.414, 1, (0.84 - i * 0.2) * 1.414]}>
              <coneGeometry args={[0.5, 0.28, 4]} /><meshStandardMaterial color="#54433c" roughness={0.85} flatShading />
            </mesh>
          </group>)}
          <mesh position={[0, 1.6, 0]}><coneGeometry args={[0.07, 0.34, 5]} /><meshStandardMaterial color="#f4d16b" emissive="#f0c13e" emissiveIntensity={0.8} metalness={0.6} /></mesh>
          <mesh position={[0, 0.66, 0.6]}><boxGeometry args={[0.9, 0.4, 0.03]} /><meshStandardMaterial color="#8a6a3a" roughness={0.5} metalness={0.4} /></mesh>
        </group>
        <PineTree position={[1.7, 0, -1.6]} scale={1.0} />
        <PineTree position={[-1.7, 0, 1.2]} scale={0.9} />
        <StoneLantern position={[1.65, 0, 1.5]} scale={0.8} />
      </group>;
    case 'reason-spot-2':
      return <group>
        <DistrictGround radius={2.5} tone="#d8d0bd" />
        <RockGarden />
        <TeaHouse position={[0, 0, 2.0]} rotation={Math.PI} scale={0.8} />
        <PineTree position={[-1.9, 0, 1.4]} scale={0.85} />
        <PineTree position={[1.9, 0, 1.5]} scale={0.8} />
      </group>;
    case 'reason-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#d5cebc" />
        <Pagoda position={[0, 0, -0.7]} scale={1.0} />
        <SakuraTree position={[-1.75, 0, 0.9]} scale={0.95} />
        <SakuraTree position={[1.75, 0, 0.9]} scale={0.9} />
        <SakuraTree position={[-1.5, 0, 2.1]} scale={0.7} color={C.pinkPale} />
        <SakuraTree position={[1.5, 0, 2.1]} scale={0.75} color={C.pinkPale} />
      </group>;
    case 'contrast-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#d2c9b4" />
        <Pagoda position={[0, 0, -0.6]} scale={1.05} body="#7a4a3a" />
        <Deer position={[1.45, 0, 1.5]} rotation={-0.6} scale={0.85} />
        <Deer position={[-1.3, 0, 1.9]} rotation={0.9} scale={0.7} />
        <PineTree position={[-1.8, 0, -1.4]} scale={1.0} color={C.maple} />
        <StoneLantern position={[1.7, 0, -1.2]} scale={0.8} />
      </group>;
    case 'contrast-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#b9cf9a" />
        <Deer position={[-0.7, 0, 0.4]} rotation={0.5} scale={0.95} />
        <Deer position={[0.8, 0, -0.3]} rotation={-0.8} scale={0.85} />
        <Deer position={[0.1, 0, 1.4]} rotation={2.4} scale={0.7} />
        <SakuraTree position={[-1.8, 0, -1.5]} scale={1.0} color="#f7c6d3" />
        <PineTree position={[1.8, 0, -1.6]} scale={0.95} />
        <StoneLantern position={[1.7, 0, 1.4]} scale={0.85} />
      </group>;
    case 'contrast-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d2c9b4" />
        <mesh position={[0, 0.09, 0.4]} receiveShadow><boxGeometry args={[2.4, 0.18, 1.4]} /><meshStandardMaterial color={C.stone} roughness={0.98} flatShading /></mesh>
        <ShrineHall position={[0, 0.18, 0.3]} scale={1.1} body="#a9784c" roof="#3a3b3c" width={2.1} height={1.2} depth={1.0} />
        {[-1, 1].map((side) => <mesh key={`pillar-${side}`} position={[side * 1.0, 0.7, 0.95]}>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 6]} /><meshStandardMaterial color="#8a5a3a" roughness={0.94} flatShading />
        </mesh>)}
        <StoneLantern position={[-1.75, 0, 1.8]} scale={1.0} />
        <StoneLantern position={[1.75, 0, 1.8]} scale={1.0} />
        <PineTree position={[1.9, 0, -1.4]} scale={0.9} />
      </group>;
    case 'time-spot-1':
      return <group>
        <DistrictGround radius={2.4} tone="#d6cdbb" />
        <mesh position={[0, 0.1, -0.3]} receiveShadow><boxGeometry args={[0.9, 0.2, 0.9]} /><meshStandardMaterial color={C.stone} roughness={0.96} flatShading /></mesh>
        <mesh position={[0, 0.85, -0.3]} castShadow><boxGeometry args={[0.7, 1.3, 0.7]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 1.5, -0.3]} rotation={[0, Math.PI / 4, 0]} scale={[0.62, 1, 0.62]}><coneGeometry args={[0.5, 0.5, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
        <mesh position={[0, 1.85, -0.3]}><coneGeometry args={[0.06, 0.4, 5]} /><meshStandardMaterial color="#51443b" /></mesh>
        <mesh position={[0, 0.95, 0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.22, 0.08, 16]} /><meshStandardMaterial color="#bc9b5f" metalness={0.5} roughness={0.48} /></mesh>
        <mesh position={[0, 0.95, 0.11]}><boxGeometry args={[0.015, 0.13, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <mesh position={[0, 0.95, 0.11]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.015, 0.09, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <Machiya position={[-1.65, 0, 1.1]} rotation={Math.PI / 2} width={0.9} height={1.0} body="#e9e1d2" roof="#24292e" noren="#35507a" kura />
        <Machiya position={[1.65, 0, 1.1]} rotation={-Math.PI / 2} width={0.9} height={0.95} body="#e9e1d2" roof="#24292e" noren="#7a4a6b" kura />
        <MarketStall position={[0, 0, 1.9]} awning="#c2452f" />
      </group>;
    case 'time-spot-2':
      return <group>
        <DistrictGround radius={2.7} tone="#d6cdbb" />
        <MachiyaStreet houses={4} body="#e9e1d2" roof="#24292e" noren="#35507a" kura glow />
        <mesh position={[0, 1.2, -2.5]}><boxGeometry args={[0.45, 1.2, 0.45]} /><meshStandardMaterial color="#443632" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 1.9, -2.5]} rotation={[0, Math.PI / 4, 0]} scale={[0.4, 1, 0.4]}><coneGeometry args={[0.5, 0.4, 4]} /><meshStandardMaterial color="#34343a" roughness={0.86} flatShading /></mesh>
        {[-1, 1].map((side) => <group key={`barrel-${side}`} position={[side * 1.7, 0, 2.15]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.19, 0.16, 0.44, 10]} /><meshStandardMaterial color="#d9c19a" roughness={0.92} flatShading /></mesh>
          <mesh position={[0, 0.22, 0]}><torusGeometry args={[0.19, 0.02, 4, 10]} /><meshStandardMaterial color="#8a6a42" /></mesh>
        </group>)}
        <StoneLantern position={[0, 0, 2.4]} scale={0.75} />
      </group>;
    case 'time-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#d8cfc0" />
        <ToriiGate position={[0, 0, 2.1]} scale={0.75} />
        <ShrineHall position={[0, 0, -1.0]} scale={0.85} body="#f6ecd6" roof={C.vermilionDark} />
        <ChimeCorridor position={[0, 0, 0.6]} />
        <StoneLantern position={[-1.75, 0, -1.7]} scale={0.85} />
        <StoneLantern position={[1.75, 0, -1.7]} scale={0.85} />
      </group>;
    case 'condition-spot-1':
      return <group>
        <DistrictGround radius={2.7} tone="#dfe6e8" />
        <GasshoHouse position={[-1.15, 0, 0.4]} rotation={0.4} />
        <GasshoHouse position={[1.05, 0, -0.5]} rotation={-0.5} scale={0.9} />
        <GasshoHouse position={[0.15, 0, 1.5]} rotation={0.2} scale={0.75} />
        <PineTree position={[-1.85, 0, -1.6]} scale={0.9} color="#4a6b52" />
        <PineTree position={[1.9, 0, 1.3]} scale={0.85} color="#4a6b52" />
        <StoneLantern position={[1.8, 0, -1.7]} scale={0.8} />
      </group>;
    case 'condition-spot-2':
      return <group>
        <DistrictGround radius={2.4} tone="#dfe6e8" />
        <HillDeck height={1.4} body="#dbe9eb" />
        <mesh position={[0.9, 1.55, 0.9]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
        <mesh position={[1.05, 2.1, 0.9]}><boxGeometry args={[0.3, 0.18, 0.02]} /><meshStandardMaterial color={C.vermilion} /></mesh>
        <PineTree position={[-1.7, 0, 1.1]} scale={0.9} color="#4a6b52" />
        <PineTree position={[1.7, 0, -0.9]} scale={0.8} color="#4a6b52" />
      </group>;
    case 'condition-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#dbe3e6" />
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[4.2, 0.05, 1.3]} /><meshStandardMaterial color="#6fb8c4" roughness={0.18} metalness={0.2} /></mesh>
        <SuspensionBridge span={3.6} />
        <PineTree position={[-1.85, 0, 1.5]} scale={0.95} color="#4a6b52" />
        <PineTree position={[1.85, 0, 1.5]} scale={0.9} color="#4a6b52" />
        <StoneLantern position={[-1.7, 0, -1.5]} scale={0.8} />
      </group>;
    case 'conjecture-spot-1':
      return <group>
        <DistrictGround radius={2.5} tone="#cfd3d6" />
        <FujiTVBuilding position={[0, 0, -0.6]} />
        <mesh position={[0, 0.03, 1.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.1, 14]} /><meshStandardMaterial color="#dfe2e4" roughness={0.9} flatShading /></mesh>
        {[-1, 1].map((side) => <mesh key={`lamp-${side}`} position={[side * 1.4, 0.35, 1.5]}>
          <cylinderGeometry args={[0.03, 0.04, 0.7, 5]} /><meshStandardMaterial color="#8d99a0" metalness={0.5} roughness={0.4} />
        </mesh>)}
        <PineTree position={[-1.9, 0, -1.6]} scale={0.85} />
        <PineTree position={[1.9, 0, -1.6]} scale={0.85} />
      </group>;
    case 'conjecture-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#d5cdbb" />
        <LibertyStatue position={[-0.75, 0, -0.4]} rotation={0.2} />
        <Boardwalk position={[1.1, 0, 0.2]} rotation={Math.PI / 2} length={3.4} width={0.9} />
        <mesh position={[0, 0.01, 2.1]}><boxGeometry args={[4.4, 0.05, 0.8]} /><meshStandardMaterial color="#5ba9c4" roughness={0.16} metalness={0.2} /></mesh>
        {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => <mesh key={`rail-${x}`} position={[x, 0.3, 1.7]}>
          <boxGeometry args={[0.05, 0.6, 0.05]} /><meshStandardMaterial color="#eef2f4" roughness={0.7} />
        </mesh>)}
        <mesh position={[0, 0.62, 1.7]}><boxGeometry args={[4.0, 0.05, 0.05]} /><meshStandardMaterial color="#eef2f4" roughness={0.7} /></mesh>
        <PineTree position={[1.9, 0, -1.7]} scale={0.9} />
      </group>;
    case 'conjecture-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d3d6d8" />
        <mesh position={[0, 0.01, 0]}><boxGeometry args={[4.6, 0.05, 1.5]} /><meshStandardMaterial color="#4f9fbe" roughness={0.16} metalness={0.2} /></mesh>
        <RainbowBridge span={4.2} />
        {[-1.7, 1.7].map((x) => <mesh key={`block-${x}`} position={[x, 0.4, -1.7]}>
          <boxGeometry args={[0.6, 0.8, 0.6]} /><meshStandardMaterial color="#9aa6ad" roughness={0.8} flatShading />
        </mesh>)}
        <PineTree position={[0, 0, -1.9]} scale={0.85} />
      </group>;
    case 'extent-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <SnowWalls />
        <mesh position={[0, 0.55, -2.2]}><boxGeometry args={[1.5, 0.2, 0.03]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
        <mesh position={[0, 1.2, -2.2]}><boxGeometry args={[1.5, 0.9, 0.2]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading /></mesh>
        <StoneLantern position={[1.9, 0, 1.6]} scale={0.8} />
      </group>;
    case 'extent-spot-2':
      return <group>
        <DistrictGround radius={2.7} tone="#d3d5d2" />
        <DamWall />
        <mesh position={[0, 1.2, 1.9]}><boxGeometry args={[1.6, 0.06, 0.5]} /><meshStandardMaterial color="#8d8b82" roughness={0.9} /></mesh>
        <PineTree position={[-1.95, 0, 0.9]} scale={0.9} />
        <PineTree position={[1.95, 0, 0.9]} scale={0.9} />
      </group>;
    case 'extent-spot-3':
      return <group>
        <DistrictGround radius={2.5} tone="#e2e9ec" />
        <Pond radius={1.25} color="#4cc9d8" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={`rim-${i}`} position={[Math.cos(a) * 1.35, 0.08, Math.sin(a) * 1.35]}>
            <dodecahedronGeometry args={[0.13 + (i % 3) * 0.03, 0]} /><meshStandardMaterial color={i % 2 ? '#7d786f' : '#9a958b'} roughness={0.98} flatShading />
          </mesh>;
        })}
        <mesh position={[-1.6, 0.6, -1.5]}><coneGeometry args={[0.7, 1.6, 6]} /><meshStandardMaterial color="#e8f3f7" roughness={0.96} flatShading /></mesh>
        <mesh position={[1.6, 0.5, -1.4]}><coneGeometry args={[0.6, 1.3, 6]} /><meshStandardMaterial color="#dce9ee" roughness={0.96} flatShading /></mesh>
        <StoneLantern position={[1.8, 0, 1.6]} scale={0.8} />
      </group>;
    case 'voice-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d3cbb8" />
        <mesh position={[0, 0.01, 0]}><boxGeometry args={[4.6, 0.05, 1.7]} /><meshStandardMaterial color="#5aa8c0" roughness={0.18} metalness={0.2} /></mesh>
        <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[4.4, 0.12, 0.7]} /><meshStandardMaterial color="#a46b45" roughness={0.92} flatShading /></mesh>
        {[-2.0, -1.0, 0, 1.0, 2.0].map((x) => <mesh key={`post-${x}`} position={[x, 0.66, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.5, 5]} /><meshStandardMaterial color="#7d5237" roughness={0.9} />
        </mesh>)}
        {[-1, 1].map((side) => <mesh key={`rail-${side}`} position={[0, 0.86, side * 0.32]}>
          <boxGeometry args={[4.4, 0.06, 0.06]} /><meshStandardMaterial color="#b9815a" roughness={0.9} />
        </mesh>)}
        <SakuraTree position={[-1.9, 0, 1.7]} scale={0.95} />
        <PineTree position={[1.9, 0, 1.7]} scale={0.9} />
        <StoneLantern position={[1.9, 0, -1.5]} scale={0.85} />
      </group>;
    case 'voice-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#c9c7b0" />
        <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[1.1, 0.06, 4.6]} /><meshStandardMaterial color="#cfc7b5" roughness={0.98} flatShading /></mesh>
        <BambooGrove stalks={[-1.15, -0.85, 0.85, 1.15].flatMap((x) => [-1.8, -1.1, -0.4, 0.4, 1.1, 1.8].map((z) => ({ x, z, height: 2.2 + ((z * 3) % 5) * 0.14, lean: x * 0.1 })))} />
        <StoneLantern position={[0, 0, 2.0]} scale={0.8} />
      </group>;
    case 'voice-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#d3cbb8" />
        <Pond position={[0.5, 0, 0.8]} radius={1.1} color="#5fb4bd" />
        <ShrineHall position={[-0.25, 0, -1.4]} scale={0.95} body="#f0e8d8" roof="#3b4a48" width={1.6} height={0.85} />
        <PineTree position={[1.9, 0, -1.6]} scale={1.0} />
        <PineTree position={[-1.8, 0, 1.4]} scale={0.9} />
        <SakuraTree position={[1.85, 0, 1.7]} scale={0.75} color={C.maple} />
        <StoneLantern position={[-1.6, 0, -0.2]} scale={0.8} />
      </group>;
    case 'onoma-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#d8cfbe" />
        <OnsenPool position={[0.15, 0, 0.5]} radius={1.0} />
        <Machiya position={[-1.6, 0, -1.5]} rotation={0.7} width={1.3} height={1.15} body="#8a6246" roof="#3f4a4c" noren="#3f6fa8" />
        {[-1, 1].map((side) => <mesh key={`fence-${side}`} position={[side * 1.5, 0.25, 1.7]}>
          <boxGeometry args={[1.3, 0.5, 0.06]} /><meshStandardMaterial color={C.wood} roughness={0.94} flatShading />
        </mesh>)}
        <SteamPuffs position={[0.15, 0.3, 0.5]} scale={1.3} />
        <StoneLantern position={[1.75, 0, -0.9]} scale={0.8} />
      </group>;
    case 'onoma-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#cfc7b8" />
        <Pond radius={1.85} color={C.waterDeep} />
        <ToriiGate position={[-1.05, 0.06, 0.6]} scale={0.7} />
        <PirateShip position={[0.7, 0.06, 0.1]} rotation={0.7} scale={0.9} />
        <PineTree position={[-1.9, 0, -1.6]} scale={0.95} />
        <PineTree position={[1.9, 0, -1.6]} scale={0.9} />
        <StoneLantern position={[1.8, 0, 1.6]} scale={0.8} />
      </group>;
    case 'onoma-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#8a7f6c" />
        <VolcanoRocks />
        {[-0.6, 0.6].map((x) => <mesh key={`pylon-${x}`} position={[x, 0.9, -1.8]}>
          <boxGeometry args={[0.09, 1.8, 0.09]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} roughness={0.5} />
        </mesh>)}
        <mesh position={[0, 1.7, -1.8]}><boxGeometry args={[1.3, 0.08, 0.12]} /><meshStandardMaterial color="#9aa6ad" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0.35, 1.5, -1.8]}><boxGeometry args={[0.24, 0.2, 0.24]} /><meshStandardMaterial color="#d9534f" roughness={0.7} /></mesh>
        <StoneLantern position={[1.9, 0, 1.4]} scale={0.8} />
      </group>;
    case 'keigo-spot-1':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <Pond position={[0, 0, 0.7]} radius={1.15} color="#6fb7c4" />
        <KotojiLantern position={[1.15, 0, 0.7]} rotation={-0.5} scale={1.35} />
        <PineTree position={[-1.7, 0, -1.3]} scale={0.9} />
        <StoneLantern position={[-1.6, 0, 1.1]} scale={0.8} />
        <SakuraTree position={[1.7, 0, -1.4]} scale={0.7} color={C.pinkPale} />
      </group>;
    case 'keigo-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <YukitsuriPine position={[0, 0, -0.35]} scale={1.15} />
        <StoneLantern position={[1.7, 0, 1.3]} scale={0.85} />
        <StoneLantern position={[-1.7, 0, 1.3]} scale={0.85} />
        <mesh position={[0, 0.03, 1.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.5, 6]} />
          <meshStandardMaterial color={C.stoneMid} roughness={0.98} flatShading />
        </mesh>
      </group>;
    case 'keigo-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#e8eef1" />
        <Pond position={[0, 0, 0.35]} radius={1.55} color="#6fb7c4" />
        <group position={[0, 0, -0.45]}>
          <mesh position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.05, 0.12, 0.92]} /><meshStandardMaterial color={C.woodLight} roughness={0.92} flatShading /></mesh>
          {[-0.42, 0.42].flatMap((x) => [-0.34, 0.34].map((z) => <mesh key={`tei-post-${x}-${z}`} position={[x, 0.37, z]}>
            <cylinderGeometry args={[0.045, 0.055, 0.6, 5]} />
            <meshStandardMaterial color={C.wood} roughness={0.94} flatShading />
          </mesh>))}
          <mesh position={[0, 0.69, 0]} castShadow><boxGeometry args={[1.28, 0.08, 1.08]} /><meshStandardMaterial color={C.roof} roughness={0.86} flatShading /></mesh>
          <mesh position={[0, 0.75, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.94, 0.34, 4]} /><meshStandardMaterial color={C.roof} roughness={0.82} flatShading /></mesh>
          <mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color={C.gold} metalness={0.5} roughness={0.45} /></mesh>
        </group>
        {Array.from({ length: 5 }, (_, index) => <mesh key={`tei-bridge-${index}`} position={[0, 0.04, 0.08 + index * 0.24]}>
          <boxGeometry args={[0.62, 0.06, 0.22]} />
          <meshStandardMaterial color={index % 2 ? C.wood : C.woodLight} roughness={0.94} flatShading />
        </mesh>)}
        {[-0.36, 0.36].map((x) => <mesh key={`tei-rail-${x}`} position={[x, 0.15, 0.56]}>
          <boxGeometry args={[0.045, 0.05, 1.1]} />
          <meshStandardMaterial color={C.woodDark} roughness={0.92} />
        </mesh>)}
        {[-0.36, 0.36].flatMap((x) => [0.08, 0.56, 1.04].map((z) => <mesh key={`tei-railpost-${x}-${z}`} position={[x, 0.1, z]}>
          <boxGeometry args={[0.045, 0.22, 0.045]} />
          <meshStandardMaterial color={C.woodDark} roughness={0.92} />
        </mesh>))}
        <PineTree position={[-1.8, 0, -1.5]} scale={0.8} />
        <StoneLantern position={[1.7, 0, 1.2]} scale={0.8} />
      </group>;
    case 'challenge-spot-1':
      return <group>
        <DistrictGround radius={2.7} tone="#e8eef1" />
        <mesh position={[0, 0.6, -0.4]} castShadow><coneGeometry args={[1.5, 1.2, 9]} /><meshStandardMaterial color="#4a6a94" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 1.15, -0.4]}><coneGeometry args={[0.85, 0.9, 9]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading /></mesh>
        <ShrineHall position={[0, 1.4, -0.4]} scale={0.55} body="#f4e6c8" roof={C.vermilionDark} width={1.0} height={0.7} />
        <ToriiGate position={[0, 1.42, 0.45]} scale={0.35} />
        <mesh position={[0, 2.15, -0.45]}><sphereGeometry args={[0.14, 10, 8]} /><meshStandardMaterial color="#ffe08a" emissive="#ffc247" emissiveIntensity={1.6} /></mesh>
        <mesh position={[0, 2.15, -0.45]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.02, 4, 20]} /><meshStandardMaterial color="#ffd873" emissive="#ffbe3d" emissiveIntensity={1.2} metalness={0.4} /></mesh>
        <StoneLantern position={[1.9, 0, 1.5]} scale={0.85} />
        <StoneLantern position={[-1.9, 0, 1.5]} scale={0.85} />
      </group>;
    case 'challenge-spot-2':
      return <group>
        <DistrictGround radius={2.6} tone="#d5cdbb" />
        <ShrineHall position={[0, 0, -1.1]} scale={1.05} body="#f3e7cf" roof="#5c6b52" width={1.5} height={0.9} />
        <ToriiGate position={[0, 0, 1.9]} scale={0.9} />
        <Pond position={[1.3, 0, 0.9]} radius={0.6} color="#5fc7d8" />
        <SakuraTree position={[-1.75, 0, 0.8]} scale={0.95} />
        <SakuraTree position={[1.8, 0, -1.7]} scale={0.8} color={C.pinkPale} />
        <StoneLantern position={[-1.5, 0, -1.8]} scale={0.85} />
      </group>;
    case 'challenge-spot-3':
      return <group>
        <DistrictGround radius={2.6} tone="#cfd3cf" />
        <Waterfall />
        <PineTree position={[-1.8, 0, 1.4]} scale={1.0} />
        <PineTree position={[1.8, 0, 1.3]} scale={0.95} />
        <StoneLantern position={[1.75, 0, -0.9]} scale={0.8} />
      </group>;
    default:
      return <DistrictGround radius={radius ?? 2.4} />;
  }
}

/* ── 島面街道與水渠 ─────────────────────────────────────── */

export function WindingStreet({ to, seed = 0 }: { to: [number, number]; seed?: number }) {
  const steps = 14;
  const length = Math.hypot(to[0], to[1]) || 1;
  const dir: [number, number] = [to[0] / length, to[1] / length];
  const perp: [number, number] = [-dir[1], dir[0]];
  return <group>
    {Array.from({ length: steps }, (_, i) => {
      const t = 0.3 + (i / (steps - 1)) * 0.6;
      const bend = Math.sin(t * Math.PI * 1.7 + seed) * 0.75 * Math.sin(((t - 0.3) / 0.6) * Math.PI);
      const x = to[0] * t + perp[0] * bend;
      const z = to[1] * t + perp[1] * bend;
      const yaw = Math.atan2(dir[0], dir[1]) + Math.cos(t * Math.PI * 1.7 + seed) * 0.45;
      return <group key={`slab-${i}`} position={[x, 0.562, z]} rotation={[0, yaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.32 + (i % 3) * 0.04, 6]} />
          <meshStandardMaterial color={i % 2 ? C.stone : C.stoneMid} roughness={0.98} flatShading />
        </mesh>
        {i % 4 === 1 && <mesh position={[0.38, 0.02, 0.06]}>
          <dodecahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color={C.stoneDark} roughness={0.98} flatShading />
        </mesh>}
      </group>;
    })}
  </group>;
}

export function IslandPathwork({ radius, spots, naturalSpotIds }: { radius: number; spots: { id?: string; offset: [number, number] }[]; naturalSpotIds?: Set<string> }) {
  const pondX = radius * 0.7;
  const pondZ = -radius * 0.42;
  const gardenX = -radius * 0.7;
  const gardenZ = -radius * 0.42;
  const stream: [number, number][] = [
    [radius * 0.68, -radius * 0.24],
    [radius * 0.82, -radius * 0.06],
    [radius * 0.84, radius * 0.16],
    [radius * 0.76, radius * 0.34],
    [radius * 0.84, radius * 0.5],
  ];
  return <group>
    {spots.map((spot, i) => <WindingStreet key={`street-${i}`} to={spot.offset} seed={i * 2.3} />)}
    <Pond position={[pondX, 0.56, pondZ]} radius={radius * 0.15} color={C.water} />
    <mesh position={[pondX + 1.1, 0.575, pondZ + 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[0.55, 10]} /><meshStandardMaterial color="#9fcbb0" roughness={1} flatShading />
    </mesh>
    <Boardwalk position={[pondX - 0.2, 0.56, pondZ + 1.6]} rotation={Math.PI / 2} length={2.2} width={0.8} />
    <mesh position={[gardenX, 0.565, gardenZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.5, 10]} /><meshStandardMaterial color="#efe9db" roughness={1} flatShading />
    </mesh>
    {[-1.0, -0.5, 0, 0.5, 1.0].map((offset) => <mesh key={`rake-${offset}`} position={[gardenX, 0.572, gardenZ + offset]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.3, 0.04]} /><meshStandardMaterial color="#d9d3c4" roughness={1} />
    </mesh>)}
    {[[-0.6, -0.5], [0.55, -0.2], [-0.15, 0.6]].map(([x, z], i) => <mesh key={`garden-rock-${i}`} position={[gardenX + x, 0.6, gardenZ + z]}>
      <dodecahedronGeometry args={[0.16, 0]} /><meshStandardMaterial color={C.stoneDark} roughness={0.98} flatShading />
    </mesh>)}
    {Array.from({ length: (stream.length - 1) * 5 + 1 }, (_, i) => {
      const t = i / 5;
      const index = Math.floor(t);
      const local = t - index;
      const [ax, az] = stream[index];
      const [bx, bz] = stream[Math.min(index + 1, stream.length - 1)];
      const x = ax + (bx - ax) * local;
      const z = az + (bz - az) * local;
      const yaw = Math.atan2(bx - ax, bz - az) + Math.PI / 2;
      return <group key={`stream-${i}`} position={[x, 0.567, z]} rotation={[0, yaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.15, 0.7]} /><meshStandardMaterial color={C.water} roughness={0.16} metalness={0.2} />
        </mesh>
        {[-1, 1].map((side) => <mesh key={`bank-${side}`} position={[side * 0.62, 0.01, 0]}>
          <dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color={side > 0 ? C.stoneMid : C.stoneDark} roughness={0.98} flatShading />
        </mesh>)}
        {i === 10 && <group position={[0, 0, 0]} rotation={[0, 0.3, 0]}>
          <Boardwalk length={1.5} width={0.7} />
        </group>}
      </group>;
    })}
    {spots.map((spot, i) => {
      if (spot.id && naturalSpotIds?.has(spot.id)) return null;
      const t = 0.62;
      return <StoneLantern key={`street-lamp-${i}`} position={[spot.offset[0] * t + (i % 2 ? 0.7 : -0.7), 0.56, spot.offset[1] * t]} scale={0.75} />;
    })}
  </group>;
}
