'use client';

import { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandSpot } from '../../types';

type Vec3 = [number, number, number];

const WOOD = '#9a6b45';
const WOOD_DARK = '#6f4a30';
const WOOD_LIGHT = '#c79a6a';
const RED = '#c0392b';
const VERMILION = '#cf4a36';
const STONE = '#b8b1a4';
const STONE_DARK = '#7d786f';
const WHITE = '#f7f3e8';
const SNOW = '#f4f9fc';
const GREEN = '#4f8a58';
const GREEN_DARK = '#356b45';
const BAMBOO = '#6f9a4e';
const WATER = '#4aa8c4';
const GOLD = '#e2b53f';
const COPPER = '#7fb3a3';
const PINK = '#f0a8bd';

function MiniTorii({ position = [0, 0, 0] as Vec3, scale = 1, color = VERMILION, top = '#8c3c32' }: { position?: Vec3; scale?: number; color?: string; top?: string }) {
  return <group position={position} scale={scale}>
    <mesh position={[-0.3, 0.5, 0]}><boxGeometry args={[0.07, 1, 0.07]} /><meshStandardMaterial color={color} roughness={0.75} flatShading /></mesh>
    <mesh position={[0.3, 0.5, 0]}><boxGeometry args={[0.07, 1, 0.07]} /><meshStandardMaterial color={color} roughness={0.75} flatShading /></mesh>
    <mesh position={[0, 0.86, 0]}><boxGeometry args={[0.72, 0.06, 0.1]} /><meshStandardMaterial color={color} roughness={0.75} flatShading /></mesh>
    <mesh position={[0, 1.02, 0]}><boxGeometry args={[0.98, 0.09, 0.16]} /><meshStandardMaterial color={top} roughness={0.78} flatShading /></mesh>
    <mesh position={[0, 1.1, 0]}><boxGeometry args={[1.08, 0.05, 0.18]} /><meshStandardMaterial color={top} roughness={0.78} flatShading /></mesh>
  </group>;
}

function Beam({ from, to, radius = 0.012, color = WHITE }: { from: Vec3; to: Vec3; radius?: number; color?: string }) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return <mesh position={[mid.x, mid.y, mid.z]} quaternion={quat}>
    <cylinderGeometry args={[radius, radius, length, 4]} />
    <meshStandardMaterial color={color} roughness={0.7} />
  </mesh>;
}

function MiniTree({ position = [0, 0, 0] as Vec3, scale = 1, color = GREEN, trunk = WOOD_DARK, blossom = false }: { position?: Vec3; scale?: number; color?: string; trunk?: string; blossom?: boolean }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.035, 0.055, 0.44, 5]} /><meshStandardMaterial color={trunk} roughness={0.9} flatShading /></mesh>
    {blossom
      ? <><mesh position={[0, 0.55, 0]}><icosahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color={color} roughness={0.8} flatShading /></mesh><mesh position={[0.12, 0.7, 0.03]}><icosahedronGeometry args={[0.15, 0]} /><meshStandardMaterial color={color} roughness={0.8} flatShading /></mesh></>
      : <><mesh position={[0, 0.55, 0]}><coneGeometry args={[0.26, 0.46, 5]} /><meshStandardMaterial color={color} roughness={0.88} flatShading /></mesh><mesh position={[0, 0.8, 0]}><coneGeometry args={[0.18, 0.34, 5]} /><meshStandardMaterial color={color} roughness={0.88} flatShading /></mesh></>}
  </group>;
}

function Bamboo({ position, height = 1.1, lean = 0, color = BAMBOO }: { position: Vec3; height?: number; lean?: number; color?: string }) {
  return <group position={position} rotation={[0, 0, lean]}>
    <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[0.028, 0.036, height, 5]} /><meshStandardMaterial color={color} roughness={0.9} flatShading /></mesh>
    {[0.28, 0.52, 0.76].map((t) => <mesh key={t} position={[0, height * t, 0]}><cylinderGeometry args={[0.038, 0.038, 0.022, 6]} /><meshStandardMaterial color={GREEN_DARK} roughness={0.9} /></mesh>)}
    {[0.45, 0.7, 0.95].map((t, i) => <group key={t} position={[0, height * t, 0]} rotation={[0, i * 1.6, 0.5]}>
      <mesh position={[0.09, 0, 0]} rotation={[0, 0, -0.5]} scale={[1, 0.35, 0.45]}><coneGeometry args={[0.09, 0.24, 4]} /><meshStandardMaterial color={i % 2 ? GREEN : GREEN_DARK} roughness={0.9} flatShading /></mesh>
    </group>)}
  </group>;
}

function PyramidRoof({ position, width, depth, height, color, rotation = 0 }: { position: Vec3; width: number; depth: number; height: number; color: string; rotation?: number }) {
  return <mesh position={position} rotation={[0, Math.PI / 4 + rotation, 0]} scale={[width * 1.414, 1, depth * 1.414]}>
    <coneGeometry args={[0.5, height, 4]} />
    <meshStandardMaterial color={color} roughness={0.82} flatShading />
  </mesh>;
}

function GableRoof({ position, width, depth, height, color }: { position: Vec3; width: number; depth: number; height: number; color: string }) {
  const slope = Math.atan2(height, width * 0.5);
  return <group position={position}>
    {[-1, 1].map((side) => <mesh key={side} position={[side * width * 0.25, height * 0.5, 0]} rotation={[0, 0, side * -slope]}>
      <boxGeometry args={[width * 0.56, 0.035, depth]} />
      <meshStandardMaterial color={color} roughness={0.82} flatShading />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[0.045, 0.045, depth * 1.04]} /><meshStandardMaterial color={color} roughness={0.82} /></mesh>
  </group>;
}

function KuraHouse({ position, scale = 1, rotation = 0, width = 0.34, height = 0.32, depth = 0.28, body = WHITE, roof = '#2c3238', glow = false }: { position: Vec3; scale?: number; rotation?: number; width?: number; height?: number; depth?: number; body?: string; roof?: string; glow?: boolean }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, height / 2, 0]}><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, height * 0.42, depth / 2 + 0.006]}><boxGeometry args={[width * 0.38, height * 0.62, 0.02]} /><meshStandardMaterial color="#3a3634" roughness={0.9} /></mesh>
    <mesh position={[0, height * 0.78, depth / 2 + 0.01]}><boxGeometry args={[width * 0.7, 0.05, 0.02]} /><meshStandardMaterial color={glow ? '#ffd77a' : '#5a4a3c'} emissive={glow ? '#ffb84a' : '#000000'} emissiveIntensity={glow ? 1.1 : 0} /></mesh>
    <GableRoof position={[0, height + 0.01, 0]} width={width * 1.16} depth={depth * 1.2} height={0.12} color={roof} />
  </group>;
}

function GasshoHouse({ position, scale = 1, rotation = 0 }: { position: Vec3; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.34, 0.32, 0.28]} /><meshStandardMaterial color="#7a5c42" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.16, 0.145]}><boxGeometry args={[0.12, 0.16, 0.02]} /><meshStandardMaterial color="#ffd77a" emissive="#ffb84a" emissiveIntensity={0.9} /></mesh>
    <GableRoof position={[0, 0.32, 0]} width={0.56} depth={0.42} height={0.42} color="#b8a582" />
    <mesh position={[0, 0.77, 0]}><boxGeometry args={[0.34, 0.035, 0.4]} /><meshStandardMaterial color={SNOW} roughness={0.95} /></mesh>
  </group>;
}

function MiniShrine({ position, scale = 1, rotation = 0, body = WHITE, roof = RED, width = 0.46, height = 0.26, depth = 0.36 }: { position: Vec3; scale?: number; rotation?: number; body?: string; roof?: string; width?: number; height?: number; depth?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.06, 0]}><boxGeometry args={[width * 1.15, 0.12, depth * 1.15]} /><meshStandardMaterial color={STONE} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.08 + height / 2, 0]}><boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={body} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.08 + height * 0.55, depth / 2 + 0.006]}><boxGeometry args={[width * 0.34, height * 0.6, 0.02]} /><meshStandardMaterial color="#4a3c34" /></mesh>
    <GableRoof position={[0, 0.08 + height, 0]} width={width * 1.35} depth={depth * 1.3} height={0.15} color={roof} />
  </group>;
}

function MiniPagoda({ position, scale = 1, tiers = 5, bodyColor = '#8c493b', roofColor = '#3d3433' }: { position: Vec3; scale?: number; tiers?: number; bodyColor?: string; roofColor?: string }) {
  const tierHeight = 0.2;
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.07, 0]}><boxGeometry args={[0.44, 0.14, 0.44]} /><meshStandardMaterial color={STONE} roughness={0.95} flatShading /></mesh>
    {Array.from({ length: tiers }, (_, i) => {
      const width = 0.32 - i * 0.035;
      return <group key={i} position={[0, 0.14 + i * tierHeight, 0]}>
        <mesh position={[0, tierHeight * 0.38, 0]}><boxGeometry args={[width, tierHeight * 0.76, width]} /><meshStandardMaterial color={bodyColor} roughness={0.9} flatShading /></mesh>
        <PyramidRoof position={[0, tierHeight * 0.82, 0]} width={width * 1.75} depth={width * 1.75} height={0.09} color={roofColor} />
      </group>;
    })}
    <mesh position={[0, 0.14 + tiers * tierHeight + 0.06, 0]}><cylinderGeometry args={[0.018, 0.024, 0.22, 5]} /><meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.4} /></mesh>
  </group>;
}

function MiniLantern({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.05, 0.07, 0.24, 6]} /><meshStandardMaterial color={STONE_DARK} flatShading /></mesh>
    <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.15, 0.12, 0.15]} /><meshStandardMaterial color={STONE} flatShading /></mesh>
    <mesh position={[0, 0.4, 0]}><coneGeometry args={[0.12, 0.1, 4]} /><meshStandardMaterial color={STONE_DARK} flatShading /></mesh>
  </group>;
}

function MiniDeer({ position, scale = 1, rotation = 0 }: { position: Vec3; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.2, 0]} scale={[1.5, 0.95, 0.85]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#b97c45" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.16, 0.3, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.035, 0.045, 0.18, 5]} /><meshStandardMaterial color="#c88b52" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.21, 0.4, 0]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#d29a62" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.25, 0.41, 0]} scale={[1.3, 0.7, 0.8]}><sphereGeometry args={[0.04, 6, 5]} /><meshStandardMaterial color="#f3e4cf" roughness={0.9} flatShading /></mesh>
    {[-1, 1].map((side) => <mesh key={`ear-${side}`} position={[0.18, 0.47, side * 0.04]} rotation={[0, 0, side * 0.4]}><coneGeometry args={[0.02, 0.08, 4]} /><meshStandardMaterial color="#c88b52" flatShading /></mesh>)}
    {[-1, 1].map((side) => <group key={`antler-${side}`} position={[0.21, 0.46, side * 0.025]}>
      <mesh rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.008, 0.012, 0.16, 4]} /><meshStandardMaterial color="#8a5f3c" /></mesh>
      <mesh position={[0.02, 0.1, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.006, 0.009, 0.1, 4]} /><meshStandardMaterial color="#8a5f3c" /></mesh>
    </group>)}
    {[-0.1, 0.1].flatMap((x) => [-0.05, 0.05].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.09, z]}><cylinderGeometry args={[0.012, 0.014, 0.18, 4]} /><meshStandardMaterial color="#9a6a42" /></mesh>))}
    <mesh position={[-0.14, 0.24, 0]}><sphereGeometry args={[0.03, 6, 5]} /><meshStandardMaterial color="#f7f0e2" flatShading /></mesh>
  </group>;
}

function TenkokuBoat({ position, scale = 1, rotation = 0 }: { position: Vec3; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.2, 0.08, 0.62]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.09, 0.34]} rotation={[0.55, 0, 0]}><coneGeometry args={[0.1, 0.18, 4]} /><meshStandardMaterial color={WOOD} roughness={0.9} flatShading /></mesh>
    <mesh position={[0, 0.09, -0.34]} rotation={[-0.55, 0, 0]}><coneGeometry args={[0.1, 0.18, 4]} /><meshStandardMaterial color={WOOD} roughness={0.9} flatShading /></mesh>
    {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.22, 0]}><cylinderGeometry args={[0.012, 0.012, 0.26, 4]} /><meshStandardMaterial color={WOOD} /></mesh>)}
    <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.28, 0.03, 0.44]} /><meshStandardMaterial color="#d8c39c" roughness={0.9} flatShading /></mesh>
  </group>;
}

function WaterPool({ position = [0, 0.04, 0] as Vec3, radius = 0.5, color = WATER }: { position?: Vec3; radius?: number; color?: string }) {
  return <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[radius, 20]} />
    <meshStandardMaterial color={color} roughness={0.18} metalness={0.15} transparent opacity={0.9} />
  </mesh>;
}

function SteamPuffs({ position = [0, 0.35, 0] as Vec3, scale = 1, count = 3 }: { position?: Vec3; scale?: number; count?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      const t = (clock.elapsedTime * 0.22 + i * 0.33) % 1;
      child.position.y = t * 0.5;
      child.scale.setScalar(0.7 + t * 0.9);
    });
  });
  return <group ref={group} position={position} scale={scale}>
    {Array.from({ length: count }, (_, i) => <mesh key={i} position={[Math.sin(i * 2.1) * 0.08, 0, Math.cos(i * 2.1) * 0.08]}>
      <icosahedronGeometry args={[0.1, 1]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} roughness={1} />
    </mesh>)}
  </group>;
}

function Windmill({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const blades = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (blades.current) blades.current.rotation.z = clock.elapsedTime * 0.9; });
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.13, 0.2, 0.9, 8]} /><meshStandardMaterial color={WHITE} roughness={0.85} flatShading /></mesh>
    <mesh position={[0, 0.96, 0]}><coneGeometry args={[0.17, 0.18, 8]} /><meshStandardMaterial color="#d9d3c5" roughness={0.85} flatShading /></mesh>
    <group ref={blades} position={[0, 0.86, 0.18]}>
      {Array.from({ length: 4 }, (_, i) => <group key={i} rotation={[0, 0, i * Math.PI / 2]}>
        <mesh position={[0, 0.24, 0]}><boxGeometry args={[0.1, 0.4, 0.02]} /><meshStandardMaterial color="#f2efe6" roughness={0.85} flatShading /></mesh>
      </group>)}
      <mesh><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color={WOOD_DARK} /></mesh>
    </group>
  </group>;
}

function Rock({ position, scale = 1, color = STONE_DARK }: { position: Vec3; scale?: number; color?: string }) {
  return <mesh position={position} scale={scale}><dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color={color} roughness={0.95} flatShading /></mesh>;
}

function SuspensionBridge({ position = [0, 0, 0] as Vec3, scale = 1, span = 0.9, deckColor = WOOD, towerColor = WHITE }: { position?: Vec3; scale?: number; span?: number; deckColor?: string; towerColor?: string }) {
  const half = span / 2;
  const towerX = half * 0.55;
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.18, 0]}><boxGeometry args={[span, 0.05, 0.16]} /><meshStandardMaterial color={deckColor} roughness={0.9} flatShading /></mesh>
    {[-towerX, towerX].map((x) => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, 0.34, 0]}><boxGeometry args={[0.05, 0.56, 0.06]} /><meshStandardMaterial color={towerColor} roughness={0.8} flatShading /></mesh>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.16, 0.045, 0.07]} /><meshStandardMaterial color={towerColor} roughness={0.8} /></mesh>
    </group>)}
    {[-0.07, 0.07].map((z) => <group key={z}>
      <Beam from={[-towerX, 0.56, z]} to={[-half, 0.2, z]} color="#e8e2d5" />
      <Beam from={[towerX, 0.56, z]} to={[half, 0.2, z]} color="#e8e2d5" />
      <Beam from={[-towerX, 0.56, z]} to={[0, 0.24, z]} color="#e8e2d5" />
      <Beam from={[towerX, 0.56, z]} to={[0, 0.24, z]} color="#e8e2d5" />
      {[-0.3, -0.15, 0.15, 0.3].map((x) => <Beam key={x} from={[x, 0.24, z]} to={[x, 0.2, z]} radius={0.008} color="#e8e2d5" />)}
    </group>)}
  </group>;
}

function LogCabin({ position, scale = 1, rotation = 0 }: { position: Vec3; scale?: number; rotation?: number }) {
  return <group position={position} scale={scale} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.135, 0.135, 0.29, 8]} /><meshStandardMaterial color="#7a5237" roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.13, 0.125]}><boxGeometry args={[0.1, 0.1, 0.015]} /><meshStandardMaterial color="#ffd77a" emissive="#ffb84a" emissiveIntensity={1.4} /></mesh>
    <GableRoof position={[0, 0.26, 0]} width={0.38} depth={0.32} height={0.16} color="#4a3a2f" />
  </group>;
}

function SpotModel({ id }: { id: string }) {
  switch (id) {
    case 'kana-spot-1':
      return <group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.6, 10]} /><meshStandardMaterial color="#cfc5b4" roughness={0.98} flatShading /></mesh>
        {Array.from({ length: 5 }, (_, i) => <MiniTorii key={i} position={[0, 0, -0.44 + i * 0.22]} scale={0.42 + i * 0.045} />)}
        {[-1, 1].map((side) => <group key={side} position={[side * 0.45, 0, 0.36]} scale={0.75}>
          <mesh position={[0, 0.12, 0]}><coneGeometry args={[0.12, 0.24, 5]} /><meshStandardMaterial color="#f2eee5" roughness={0.9} flatShading /></mesh>
          <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.08, 8, 6]} /><meshStandardMaterial color="#f7f3e8" roughness={0.9} flatShading /></mesh>
          <mesh position={[-0.04, 0.37, 0]} rotation={[0, 0, 0.25]}><coneGeometry args={[0.025, 0.1, 4]} /><meshStandardMaterial color="#e8e2d5" flatShading /></mesh>
          <mesh position={[0.04, 0.37, 0]} rotation={[0, 0, -0.25]}><coneGeometry args={[0.025, 0.1, 4]} /><meshStandardMaterial color="#e8e2d5" flatShading /></mesh>
          <mesh position={[0, 0.2, 0.06]}><boxGeometry args={[0.1, 0.07, 0.02]} /><meshStandardMaterial color={RED} /></mesh>
        </group>)}
      </group>;
    case 'kana-spot-2':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.56} />
        <TenkokuBoat position={[0, 0.02, 0.02]} rotation={0.35} />
        <group position={[-0.42, 0, -0.28]}>
          <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.035, 0.06, 0.68, 5]} /><meshStandardMaterial color={WOOD_DARK} roughness={0.95} flatShading /></mesh>
          {[0.3, 0.5, 0.7].map((h, i) => <mesh key={h} position={[i * 0.05 - 0.05, h, 0]} rotation={[0, 0, i % 2 ? 0.3 : -0.3]}><coneGeometry args={[0.16, 0.3, 5]} /><meshStandardMaterial color={i % 2 ? '#7fae68' : GREEN} roughness={0.9} flatShading /></mesh>)}
        </group>
        {[-1, 1].map((side) => <Rock key={side} position={[side * 0.5, 0.06, 0.3]} scale={0.7} />)}
      </group>;
    case 'kana-spot-3':
      return <group>
        {[-0.36, 0, 0.36].map((x, i) => <KuraHouse key={x} position={[x, 0, i === 1 ? -0.06 : 0]} rotation={i === 1 ? 0.04 : 0} glow={i === 1} />)}
        {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.08, 0.28]}><cylinderGeometry args={[0.07, 0.07, 0.14, 8]} /><meshStandardMaterial color="#d9c19a" roughness={0.9} flatShading /></mesh>)}
        <mesh position={[0, 0.24, 0.3]}><boxGeometry args={[0.24, 0.3, 0.02]} /><meshStandardMaterial color="#3f5f8a" roughness={0.9} /></mesh>
        <MiniLantern position={[0.5, 0, 0.3]} scale={0.7} />
      </group>;
    case 'particle-spot-1':
      return <group>
        <WaterPool position={[0, 0.03, 0.05]} radius={0.62} />
        <MiniTorii position={[0, 0, 0.02]} scale={0.82} />
        <MiniShrine position={[0, 0.02, -0.42]} scale={0.72} body="#f6ecd6" roof={VERMILION} />
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.34, 0.16, -0.12]}><cylinderGeometry args={[0.03, 0.03, 0.32, 5]} /><meshStandardMaterial color={WOOD_DARK} /></mesh>)}
      </group>;
    case 'particle-spot-2':
      return <group>
        <mesh position={[0, 0.32, 0]}><coneGeometry args={[0.5, 0.66, 7]} /><meshStandardMaterial color="#7b8b72" roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.23, 0.3, 0.14, 8]} /><meshStandardMaterial color={STONE} roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.27, 0.27, 0.035, 8]} /><meshStandardMaterial color="#cfc7b8" roughness={0.95} flatShading /></mesh>
        {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.25, 0.76, Math.sin(a) * 0.25]}><cylinderGeometry args={[0.01, 0.01, 0.14, 4]} /><meshStandardMaterial color={WOOD_DARK} /></mesh>; })}
        <mesh position={[0, 0.84, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.2, 0.14, 4]} /><meshStandardMaterial color="#5b6d62" roughness={0.9} flatShading /></mesh>
        <MiniTorii position={[0.28, 0.66, 0.12]} scale={0.22} />
      </group>;
    case 'particle-spot-3':
      return <group>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 10]} /><meshStandardMaterial color="#d8cfc0" roughness={0.98} flatShading /></mesh>
        <group position={[0, 0.02, 0.05]} rotation={[0.08, 0.25, 0.12]}>
          <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.035, 0.045, 0.5, 6]} /><meshStandardMaterial color={WOOD} roughness={0.9} flatShading /></mesh>
          <mesh position={[0, 0.58, 0]} scale={[0.17, 0.22, 0.045]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={WOOD_LIGHT} roughness={0.9} flatShading /></mesh>
          <mesh position={[0, 0.58, 0.05]} scale={[0.11, 0.15, 0.02]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e7d3b0" roughness={0.9} /></mesh>
          <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.07, 0.012, 4, 10]} /><meshStandardMaterial color={RED} /></mesh>
        </group>
        <group position={[0.34, 0, -0.24]}>
          <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.3, 0.26, 0.22]} /><meshStandardMaterial color="#e7d3b0" roughness={0.95} flatShading /></mesh>
          <mesh position={[0, 0.32, 0]}><coneGeometry args={[0.24, 0.1, 4]} /><meshStandardMaterial color={RED} roughness={0.85} flatShading /></mesh>
        </group>
        <mesh position={[-0.28, 0.06, 0.28]}><dodecahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color="#e2582f" roughness={0.85} flatShading /></mesh>
      </group>;
    case 'verb-spot-1':
      return <group>
        <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.62, 0.16, 0.52]} /><meshStandardMaterial color={STONE} roughness={0.95} flatShading /></mesh>
        {[0, 1, 2].map((i) => <group key={i} position={[0, 0.16 + i * 0.22, 0]}>
          <mesh position={[0, 0.11, 0]}><boxGeometry args={[0.5 - i * 0.09, 0.22, 0.42 - i * 0.07]} /><meshStandardMaterial color={WHITE} roughness={0.85} flatShading /></mesh>
          <mesh position={[0, 0.25, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(0.38 - i * 0.06) * 1.4, 1, (0.34 - i * 0.05) * 1.4]}><coneGeometry args={[0.5, 0.11, 4]} /><meshStandardMaterial color="#3f4b58" roughness={0.85} flatShading /></mesh>
        </group>)}
        {[-1, 1].map((side) => <group key={side} position={[side * 0.38, 0.2, 0.18]}>
          <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.16, 0.24, 0.16]} /><meshStandardMaterial color={WHITE} flatShading /></mesh>
          <mesh position={[0, 0.26, 0]}><coneGeometry args={[0.13, 0.08, 4]} /><meshStandardMaterial color="#3f4b58" flatShading /></mesh>
        </group>)}
        <mesh position={[0, 0.86, 0]}><cylinderGeometry args={[0.012, 0.018, 0.16, 5]} /><meshStandardMaterial color={GOLD} metalness={0.5} /></mesh>
      </group>;
    case 'verb-spot-2':
      return <group>
        <WaterPool position={[0, 0.04, 0.06]} radius={0.48} color="#5fb4bd" />
        {[[-0.28, 0.24, 0.05], [0.3, 0.2, -0.08], [0.05, 0.18, 0.3]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[0, i, 0]} scale={[1.4, 0.6, 0.7]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#f28c38' : '#f6d36b'} roughness={0.7} /></mesh>)}
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.42, 0.2, 0.06]} rotation={[0, 0, side * -0.5]}><boxGeometry args={[0.3, 0.04, 0.14]} /><meshStandardMaterial color={WOOD} roughness={0.9} flatShading /></mesh>)}
        <mesh position={[0, 0.28, 0.06]}><boxGeometry args={[0.14, 0.04, 0.14]} /><meshStandardMaterial color={WOOD} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.16, 0.16, 0.06]}><cylinderGeometry args={[0.012, 0.012, 0.16, 4]} /><meshStandardMaterial color={WOOD_DARK} /></mesh>)}
        <Rock position={[-0.36, 0.08, -0.26]} scale={1.1} />
        <MiniTree position={[0.4, 0, -0.3]} scale={0.75} />
      </group>;
    case 'verb-spot-3':
      return <group>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.03 + i * 0.045, 0.34 - i * 0.06]}><boxGeometry args={[0.7 - i * 0.08, 0.045, 0.2]} /><meshStandardMaterial color={STONE} roughness={0.98} flatShading /></mesh>)}
        <group position={[0, 0.16, -0.04]}>
          {[-0.36, 0.36].flatMap((x) => [-0.2, 0.2].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.28, z]}><cylinderGeometry args={[0.035, 0.045, 0.56, 5]} /><meshStandardMaterial color="#8c493b" roughness={0.9} flatShading /></mesh>))}
          <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.92, 0.1, 0.5]} /><meshStandardMaterial color="#6e4232" roughness={0.9} flatShading /></mesh>
          <mesh position={[0, 0.72, 0]}><boxGeometry args={[0.84, 0.18, 0.44]} /><meshStandardMaterial color="#f0e4cf" roughness={0.9} flatShading /></mesh>
          <GableRoof position={[0, 0.81, 0]} width={1} depth={0.58} height={0.2} color="#384b4a" />
        </group>
        <MiniTree position={[-0.52, 0, -0.22]} scale={0.9} />
        <MiniTree position={[0.52, 0, -0.2]} scale={0.8} color="#5d8f5c" />
      </group>;
    case 'adj-spot-1':
      return <group>
        {['#9b72b0', '#f3c74f', '#d95b5e', '#88b8d3', '#f3dfaa'].map((color, row) => <group key={color} position={[-0.36 + row * 0.18, 0.04, 0]}>
          <mesh scale={[0.07, 0.03, 0.46]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>
          {[-0.18, -0.06, 0.06, 0.18].map((z) => <mesh key={z} position={[0, 0.06, z]}><dodecahedronGeometry args={[0.035, 0]} /><meshStandardMaterial color={color} flatShading /></mesh>)}
        </group>)}
        <group position={[0.38, 0, -0.28]}>
          <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.26, 0.22, 0.2]} /><meshStandardMaterial color="#d9a77b" roughness={0.95} flatShading /></mesh>
          <GableRoof position={[0, 0.25, 0]} width={0.34} depth={0.28} height={0.1} color="#674b4b" />
        </group>
        <MiniTree position={[-0.5, 0, -0.3]} scale={0.6} color="#6b8f5e" />
      </group>;
    case 'adj-spot-2':
      return <group>
        {[[-0.3, 0, 0.05, 0.9], [0.02, 0.02, -0.12, 1.05], [0.34, 0, 0.08, 0.85]].map(([x, y, z, s], i) => <LogCabin key={i} position={[x, y, z]} scale={s} rotation={i * 0.35} />)}
        <mesh position={[0, 0.02, 0.24]}><boxGeometry args={[0.9, 0.04, 0.12]} /><meshStandardMaterial color={WOOD} roughness={0.95} flatShading /></mesh>
        {[-0.5, 0.5].map((x) => <MiniTree key={x} position={[x, 0, -0.26]} scale={0.85} color={GREEN_DARK} />)}
      </group>;
    case 'adj-spot-3':
      return <group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.56, 12]} /><meshStandardMaterial color="#8fbd6b" roughness={0.98} flatShading /></mesh>
        <Windmill position={[-0.12, 0, 0]} scale={0.9} />
        {[-0.45, 0.42].map((x) => <MiniTree key={x} position={[x, 0, 0.32]} scale={0.6} color="#6b9a5e" />)}
        <mesh position={[0.34, 0.12, -0.34]}><boxGeometry args={[0.18, 0.16, 0.26]} /><meshStandardMaterial color="#f4f1e6" roughness={0.95} flatShading /></mesh>
        <mesh position={[0.34, 0.22, -0.2]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#f4f1e6" flatShading /></mesh>
      </group>;
    case 'reason-spot-1':
      return <group>
        <WaterPool position={[0, 0.04, 0.24]} radius={0.42} color="#67b8be" />
        <group position={[0, 0.02, -0.12]}>
          {[0, 1, 2].map((i) => <group key={i} position={[0, i * 0.22, 0]}>
            <mesh position={[0, 0.11, 0]}><boxGeometry args={[0.42 - i * 0.07, 0.2, 0.34 - i * 0.05]} /><meshStandardMaterial color={GOLD} metalness={0.65} roughness={0.28} flatShading /></mesh>
            <PyramidRoof position={[0, 0.24, 0]} width={0.5 - i * 0.08} depth={0.4 - i * 0.06} height={0.09} color="#4b3b33" />
          </group>)}
          <mesh position={[0, 0.76, 0]}><coneGeometry args={[0.05, 0.16, 5]} /><meshStandardMaterial color="#f6d76b" emissive="#e8b93a" emissiveIntensity={0.5} metalness={0.5} /></mesh>
        </group>
        <MiniTree position={[-0.48, 0, -0.3]} scale={0.8} color="#4e7d4e" />
        <MiniTree position={[0.46, 0, -0.26]} scale={0.7} color="#c64c32" blossom />
      </group>;
    case 'reason-spot-2':
      return <group>
        <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.9, 0.08, 0.62]} /><meshStandardMaterial color="#e8e2d3" roughness={0.98} flatShading /></mesh>
        {[-0.18, -0.06, 0.06, 0.18].map((z) => <mesh key={z} position={[0, 0.105, z]}><boxGeometry args={[0.84, 0.006, 0.018]} /><meshStandardMaterial color="#c9c2b2" roughness={1} /></mesh>)}
        {[[-0.26, 0.14, -0.16], [0.05, 0.13, -0.05], [0.28, 0.14, 0.14], [-0.1, 0.13, 0.2], [0.16, 0.12, -0.22]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><dodecahedronGeometry args={[0.065, 0]} /><meshStandardMaterial color="#7d786f" roughness={0.95} flatShading /></mesh>)}
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.48, 0.12, 0]}><boxGeometry args={[0.04, 0.16, 0.66]} /><meshStandardMaterial color="#a08c6f" roughness={0.98} flatShading /></mesh>)}
        <mesh position={[0, 0.12, -0.33]}><boxGeometry args={[1, 0.16, 0.04]} /><meshStandardMaterial color="#a08c6f" roughness={0.98} flatShading /></mesh>
        <mesh position={[0.3, 0.14, -0.2]}><dodecahedronGeometry args={[0.05, 0]} /><meshStandardMaterial color="#6f8a5a" flatShading /></mesh>
      </group>;
    case 'reason-spot-3':
      return <group>
        <MiniPagoda position={[0, 0, -0.05]} scale={0.9} tiers={5} bodyColor="#8c493b" roofColor="#3d3433" />
        <MiniTree position={[-0.42, 0, 0.28]} scale={0.9} color={PINK} blossom />
        <MiniTree position={[0.42, 0, 0.26]} scale={0.8} color="#f7c6d3" blossom />
        <MiniTree position={[0.5, 0, -0.22]} scale={0.7} color={PINK} blossom />
      </group>;
    case 'contrast-spot-1':
      return <group>
        <MiniPagoda position={[0, 0, -0.08]} scale={1} tiers={5} bodyColor="#7a4a3a" roofColor="#33302f" />
        <MiniDeer position={[0.42, 0, 0.28]} scale={0.7} rotation={-0.6} />
        <MiniTree position={[-0.46, 0, -0.24]} scale={0.8} color="#c64c32" blossom />
      </group>;
    case 'contrast-spot-2':
      return <group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.56, 12]} /><meshStandardMaterial color="#8fbd6b" roughness={0.98} flatShading /></mesh>
        <MiniDeer position={[-0.22, 0, 0.1]} scale={0.95} rotation={0.4} />
        <MiniDeer position={[0.24, 0, -0.06]} scale={0.8} rotation={-0.8} />
        <MiniDeer position={[0.04, 0, 0.3]} scale={0.6} rotation={2.4} />
        <MiniTree position={[-0.48, 0, -0.3]} scale={0.8} color="#5f8f56" />
        <MiniLantern position={[0.46, 0, 0.3]} scale={0.7} />
      </group>;
    case 'contrast-spot-3':
      return <group>
        <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.86, 0.16, 0.62]} /><meshStandardMaterial color={STONE} roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.78, 0.36, 0.54]} /><meshStandardMaterial color="#a9784c" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.34, 0.28]}><boxGeometry args={[0.24, 0.3, 0.02]} /><meshStandardMaterial color="#5a3d2a" /></mesh>
        <mesh position={[0, 0.34, 0.29]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.4} /></mesh>
        <mesh position={[0, 0.58, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.86, 1, 0.7]}><coneGeometry args={[0.5, 0.26, 4]} /><meshStandardMaterial color="#3a3b3c" roughness={0.9} flatShading /></mesh>
        {[-1, 1].map((side) => <MiniLantern key={side} position={[side * 0.38, 0, 0.32]} scale={0.65} />)}
      </group>;
    case 'time-spot-1':
      return <group>
        <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.34, 0.16, 0.34]} /><meshStandardMaterial color={STONE} roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.26, 0.52, 0.26]} /><meshStandardMaterial color="#5a4436" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.5, 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.02, 12]} /><meshStandardMaterial color="#d9c07a" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0, 0.5, 0.155]}><boxGeometry args={[0.012, 0.06, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <mesh position={[0, 0.5, 0.155]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.012, 0.04, 0.01]} /><meshStandardMaterial color="#3a2f2a" /></mesh>
        <mesh position={[0, 0.73, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.46, 1, 0.46]}><coneGeometry args={[0.5, 0.16, 4]} /><meshStandardMaterial color="#34343a" roughness={0.9} flatShading /></mesh>
        <mesh position={[0, 0.83, 0]}><boxGeometry args={[0.16, 0.06, 0.16]} /><meshStandardMaterial color="#4a3a30" /></mesh>
        <MiniTree position={[0.38, 0, -0.22]} scale={0.65} color="#6b8f5e" />
      </group>;
    case 'time-spot-2':
      return <group>
        {[-0.36, 0, 0.36].map((x, i) => <KuraHouse key={x} position={[x, 0, i === 1 ? -0.04 : 0.02]} width={0.34} height={0.34} depth={0.3} body="#e9e1d2" roof="#24292e" glow={i === 0} />)}
        <mesh position={[-0.36, 0.2, 0.18]}><boxGeometry args={[0.18, 0.3, 0.02]} /><meshStandardMaterial color="#35507a" roughness={0.9} /></mesh>
        <MiniLantern position={[0.5, 0, 0.3]} scale={0.7} />
      </group>;
    case 'time-spot-3':
      return <group>
        <MiniTorii position={[0, 0, 0.36]} scale={0.42} />
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.36, 0.34, 0]}><cylinderGeometry args={[0.03, 0.04, 0.6, 5]} /><meshStandardMaterial color={WOOD} roughness={0.9} flatShading /></mesh>)}
        <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.8, 0.05, 0.06]} /><meshStandardMaterial color={VERMILION} roughness={0.85} /></mesh>
        <mesh position={[0, 0.54, 0]}><boxGeometry args={[0.76, 0.03, 0.05]} /><meshStandardMaterial color={VERMILION} roughness={0.85} /></mesh>
        {Array.from({ length: 7 }, (_, i) => {
          const x = -0.3 + i * 0.1;
          return <group key={i} position={[x, 0.46, 0]}>
            <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.004, 0.004, 0.1, 4]} /><meshStandardMaterial color="#6b5a4a" /></mesh>
            <mesh><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#7cc4d8' : '#f2a8b8'} metalness={0.3} roughness={0.3} emissive={i % 2 ? '#4a9db5' : '#d97f95'} emissiveIntensity={0.3} /></mesh>
            <mesh position={[0, -0.09, 0]}><boxGeometry args={[0.035, 0.1, 0.005]} /><meshStandardMaterial color={WHITE} /></mesh>
          </group>;
        })}
      </group>;
    case 'condition-spot-1':
      return <group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.56, 12]} /><meshStandardMaterial color={SNOW} roughness={0.98} flatShading /></mesh>
        {[[-0.26, 0.02, 0.05, 1], [0.22, 0, -0.14, 0.85], [0.06, 0, 0.32, 0.65]].map(([x, y, z, s], i) => <GasshoHouse key={i} position={[x, y, z]} scale={s} rotation={i * 0.4} />)}
        <MiniTree position={[-0.5, 0, -0.3]} scale={0.7} color="#4a6b52" />
      </group>;
    case 'condition-spot-2':
      return <group>
        <mesh position={[0, 0.26, 0]}><coneGeometry args={[0.55, 0.55, 7]} /><meshStandardMaterial color={SNOW} roughness={0.98} flatShading /></mesh>
        <mesh position={[0, 0.54, 0]}><cylinderGeometry args={[0.22, 0.28, 0.12, 8]} /><meshStandardMaterial color={WOOD} roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.26, 0.26, 0.03, 8]} /><meshStandardMaterial color={WOOD_LIGHT} roughness={0.95} flatShading /></mesh>
        {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.24, 0.7, Math.sin(a) * 0.24]}><cylinderGeometry args={[0.008, 0.008, 0.14, 4]} /><meshStandardMaterial color={WOOD_DARK} /></mesh>; })}
        <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.18, 0.12, 4]} /><meshStandardMaterial color="#4a5d55" roughness={0.9} flatShading /></mesh>
        <mesh position={[0.3, 0.7, 0.2]}><cylinderGeometry args={[0.005, 0.005, 0.3, 4]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
        <mesh position={[0.33, 0.84, 0.2]}><boxGeometry args={[0.08, 0.05, 0.005]} /><meshStandardMaterial color={RED} /></mesh>
      </group>;
    case 'condition-spot-3':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.58} color="#6fb8c4" />
        <SuspensionBridge position={[0, 0.02, 0]} scale={0.95} span={1} deckColor="#9a6b45" towerColor="#d9d3c5" />
        <MiniTree position={[-0.46, 0, -0.3]} scale={0.65} color="#4a6b52" />
      </group>;
    case 'conjecture-spot-1':
      return <group>
        {[-0.22, 0.22].flatMap((x) => [-0.12, 0.12].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.4, z]}><boxGeometry args={[0.03, 0.8, 0.03]} /><meshStandardMaterial color="#aeb9bf" metalness={0.55} roughness={0.35} /></mesh>))}
        {[0.12, 0.3, 0.48, 0.66].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.46, 0.025, 0.28]} /><meshStandardMaterial color="#c0c8ca" metalness={0.5} roughness={0.4} /></mesh>)}
        <mesh position={[0, 0.86, 0]}><icosahedronGeometry args={[0.18, 1]} /><meshStandardMaterial color="#d8e0e1" metalness={0.8} roughness={0.2} /></mesh>
        <mesh position={[0, 0.74, 0]}><cylinderGeometry args={[0.1, 0.1, 0.03, 10]} /><meshStandardMaterial color="#9faeb4" metalness={0.6} /></mesh>
        <mesh position={[0, 0.42, 0.15]}><sphereGeometry args={[0.025, 6, 5]} /><meshStandardMaterial color="#ff5748" emissive="#ff2d22" emissiveIntensity={1.4} /></mesh>
      </group>;
    case 'conjecture-spot-2':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.6} color="#5ba9c4" />
        <mesh position={[0, 0.14, -0.06]}><boxGeometry args={[0.26, 0.2, 0.26]} /><meshStandardMaterial color={STONE} roughness={0.9} flatShading /></mesh>
        <group position={[0, 0.24, -0.06]}>
          <mesh position={[0, 0.22, 0]}><coneGeometry args={[0.13, 0.44, 7]} /><meshStandardMaterial color={COPPER} roughness={0.75} flatShading /></mesh>
          <mesh position={[0, 0.48, 0]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#9ac7b7" roughness={0.7} flatShading /></mesh>
          {Array.from({ length: 5 }, (_, i) => { const a = -Math.PI * 0.75 + i * Math.PI * 0.375; return <mesh key={i} position={[Math.cos(a) * 0.075, 0.54, Math.sin(a) * 0.075]} rotation={[0, 0, a]}><coneGeometry args={[0.018, 0.07, 4]} /><meshStandardMaterial color="#9ac7b7" flatShading /></mesh>; })}
          <mesh position={[0.16, 0.34, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.018, 0.022, 0.26, 5]} /><meshStandardMaterial color={COPPER} roughness={0.75} /></mesh>
          <mesh position={[0.2, 0.5, 0]}><cylinderGeometry args={[0.02, 0.025, 0.07, 5]} /><meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[0.2, 0.57, 0]}><icosahedronGeometry args={[0.035, 0]} /><meshStandardMaterial color="#ffd45e" emissive="#ffb52e" emissiveIntensity={1.4} metalness={0.5} /></mesh>
          <mesh position={[-0.14, 0.34, 0]} rotation={[0, 0, 0.25]}><boxGeometry args={[0.1, 0.12, 0.03]} /><meshStandardMaterial color="#a9cabb" roughness={0.7} /></mesh>
        </group>
      </group>;
    case 'conjecture-spot-3':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.62} color="#4f9fbe" />
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.05, 0.05, 0.16]} /><meshStandardMaterial color="#e9e6dd" roughness={0.8} flatShading /></mesh>
        {['#e2554f', '#f0a13e', '#f2d24e', '#6fbf74', '#5b9bd5', '#9b7bc4'].map((color) => <mesh key={color} position={[0, 0.155, 0.09]}><boxGeometry args={[1, 0.018, 0.015]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} /></mesh>)}
        {[-0.3, 0.3].map((x) => <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.07, 0.66, 0.08]} /><meshStandardMaterial color={WHITE} roughness={0.6} flatShading /></mesh>
          <mesh position={[0, 0.52, 0]}><boxGeometry args={[0.2, 0.05, 0.09]} /><meshStandardMaterial color={WHITE} roughness={0.6} /></mesh>
        </group>)}
        {[-0.07, 0.07].map((z) => <group key={z}>
          <Beam from={[-0.3, 0.68, z]} to={[-0.53, 0.22, z]} color="#f2efe6" />
          <Beam from={[0.3, 0.68, z]} to={[0.53, 0.22, z]} color="#f2efe6" />
          <Beam from={[-0.3, 0.68, z]} to={[0, 0.28, z]} color="#f2efe6" />
          <Beam from={[0.3, 0.68, z]} to={[0, 0.28, z]} color="#f2efe6" />
        </group>)}
      </group>;
    case 'extent-spot-1':
      return <group>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.36, 0.5, 0]}><boxGeometry args={[0.34, 1, 0.9]} /><meshStandardMaterial color={SNOW} roughness={0.98} flatShading /></mesh>)}
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.4, 0.04, 0.9]} /><meshStandardMaterial color="#8a97a0" roughness={0.9} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * 0.12, 0.05, 0.48]}><cylinderGeometry args={[0.005, 0.005, 0.5, 4]} /><meshStandardMaterial color="#555c61" /></mesh>)}
        <mesh position={[0, 0.32, 0.48]}><boxGeometry args={[0.32, 0.12, 0.02]} /><meshStandardMaterial color="#3f6fa8" roughness={0.85} /></mesh>
      </group>;
    case 'extent-spot-2':
      return <group>
        <mesh position={[0, 0.3, 0]} rotation={[0, Math.PI, 0]}><cylinderGeometry args={[0.55, 0.62, 0.56, 18, 1, true, Math.PI * 0.15, Math.PI * 0.7]} /><meshStandardMaterial color="#c3c0b7" roughness={0.9} side={THREE.DoubleSide} flatShading /></mesh>
        <mesh position={[0, 0.2, -0.14]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 16]} /><meshStandardMaterial color="#3f93b8" roughness={0.2} metalness={0.2} /></mesh>
        {[-0.24, -0.08, 0.08, 0.24].map((x, i) => <mesh key={x} position={[x, 0.3, 0.56]}><boxGeometry args={[0.045, 0.34 - Math.abs(x) * 0.3, 0.02]} /><meshStandardMaterial color="#eef9ff" emissive="#bde8f5" emissiveIntensity={0.4} transparent opacity={0.92} /></mesh>)}
        <SteamPuffs position={[0, 0.1, 0.5]} scale={1.1} count={4} />
        <Rock position={[-0.5, 0.08, 0.28]} scale={0.9} color="#8d8b82" />
        <Rock position={[0.5, 0.08, 0.28]} scale={0.9} color="#8d8b82" />
      </group>;
    case 'extent-spot-3':
      return <group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.52, 14]} /><meshStandardMaterial color="#4cc9d8" roughness={0.15} metalness={0.25} /></mesh>
        {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.5, 0.08, Math.sin(a) * 0.5]} rotation={[0, a, 0]}><dodecahedronGeometry args={[0.08 + (i % 3) * 0.02, 0]} /><meshStandardMaterial color={i % 2 ? '#7d786f' : '#9a958b'} roughness={0.98} flatShading /></mesh>; })}
        {[[-0.3, 0.07, -0.2], [0.24, 0.07, 0.24], [0.34, 0.07, -0.26]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} scale={[1.4, 0.3, 1]}><dodecahedronGeometry args={[0.1, 0]} /><meshStandardMaterial color={SNOW} roughness={0.95} flatShading /></mesh>)}
        <mesh position={[0.35, 0.35, -0.35]}><coneGeometry args={[0.22, 0.5, 6]} /><meshStandardMaterial color="#e8f3f7" roughness={0.95} flatShading /></mesh>
      </group>;
    case 'voice-spot-1':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.6} color="#5aa8c0" />
        <mesh position={[0, 0.22, 0]}><boxGeometry args={[1.05, 0.05, 0.18]} /><meshStandardMaterial color="#a46b45" roughness={0.9} flatShading /></mesh>
        {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => <mesh key={x} position={[x, 0.34, 0]}><cylinderGeometry args={[0.018, 0.022, 0.22, 4]} /><meshStandardMaterial color="#7d5237" /></mesh>)}
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.06, 0.035, 0.05]} /><meshStandardMaterial color="#b9815a" roughness={0.9} /></mesh>
        {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.12, 0]}><boxGeometry args={[0.12, 0.2, 0.24]} /><meshStandardMaterial color="#8f9b8c" roughness={0.98} flatShading /></mesh>)}
        <mesh position={[0.38, 0.2, -0.42]}><coneGeometry args={[0.32, 0.55, 5]} /><meshStandardMaterial color="#5c7d5a" roughness={0.95} flatShading /></mesh>
        <MiniTree position={[-0.46, 0, -0.32]} scale={0.7} color="#c64c32" blossom />
      </group>;
    case 'voice-spot-2':
      return <group>
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.32, 0.04, 1]} /><meshStandardMaterial color="#cfc7b5" roughness={0.98} flatShading /></mesh>
        {[-0.34, -0.26, 0.26, 0.34].flatMap((x) => [-0.36, -0.12, 0.12, 0.36].map((z) => <Bamboo key={`${x}-${z}`} position={[x, 0, z]} height={1.05 + ((z + 1) % 3) * 0.12} lean={x * 0.12} />))}
        <MiniLantern position={[0.42, 0, 0.34]} scale={0.6} />
      </group>;
    case 'voice-spot-3':
      return <group>
        <WaterPool position={[0, 0.03, 0.16]} radius={0.42} color="#5fb4bd" />
        <mesh position={[0, 0.1, -0.18]}><boxGeometry args={[0.66, 0.2, 0.3]} /><meshStandardMaterial color={WHITE} roughness={0.9} flatShading /></mesh>
        <GableRoof position={[0, 0.21, -0.18]} width={0.82} depth={0.42} height={0.16} color="#3b4a48" />
        <mesh position={[0, 0.14, -0.02]}><boxGeometry args={[0.24, 0.18, 0.02]} /><meshStandardMaterial color="#5a4a3c" /></mesh>
        <Rock position={[-0.34, 0.08, 0.2]} scale={1.1} />
        <MiniTree position={[0.42, 0, -0.2]} scale={0.85} color="#4f7d4e" />
        <MiniTree position={[-0.48, 0, -0.12]} scale={0.6} color="#c64c32" blossom />
      </group>;
    case 'onoma-spot-1':
      return <group>
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.44, 14]} /><meshStandardMaterial color="#6fc3d2" roughness={0.18} metalness={0.1} /></mesh>
        {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.48, 0.08, Math.sin(a) * 0.48]}><dodecahedronGeometry args={[0.09 + (i % 2) * 0.025, 0]} /><meshStandardMaterial color="#8a8478" roughness={0.98} flatShading /></mesh>; })}
        <SteamPuffs position={[0, 0.18, 0]} scale={1.2} count={4} />
        <mesh position={[0.34, 0.14, 0.34]}><cylinderGeometry args={[0.06, 0.05, 0.1, 8]} /><meshStandardMaterial color={WOOD_LIGHT} roughness={0.9} /></mesh>
        <mesh position={[-0.4, 0.26, -0.32]}><boxGeometry args={[0.5, 0.4, 0.02]} /><meshStandardMaterial color="#7d6a4d" roughness={0.95} /></mesh>
        <MiniLantern position={[0.46, 0, -0.3]} scale={0.65} />
      </group>;
    case 'onoma-spot-2':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.64} color="#4f9fbe" />
        <MiniTorii position={[-0.28, 0, 0.08]} scale={0.6} />
        <group position={[0.18, 0.06, -0.12]} rotation={[0, 0.5, 0]} scale={0.8}>
          <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.46, 0.14, 0.18]} /><meshStandardMaterial color="#a8322c" roughness={0.85} flatShading /></mesh>
          <mesh position={[0.24, 0.08, 0]} rotation={[0, 0, -0.4]}><coneGeometry args={[0.1, 0.2, 4]} /><meshStandardMaterial color="#8f2a25" roughness={0.85} /></mesh>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.014, 0.014, 0.5, 4]} /><meshStandardMaterial color="#4a3324" /></mesh>
          <mesh position={[0, 0.44, 0]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.36, 0.26, 0.01]} /><meshStandardMaterial color="#262a30" roughness={0.9} /></mesh>
          <mesh position={[0, 0.44, 0]}><boxGeometry args={[0.05, 0.26, 0.02]} /><meshStandardMaterial color="#f0d48a" /></mesh>
          <mesh position={[0, 0.7, 0]}><boxGeometry args={[0.12, 0.05, 0.005]} /><meshStandardMaterial color={RED} /></mesh>
        </group>
        <mesh position={[0.42, 0.3, -0.4]}><coneGeometry args={[0.28, 0.55, 5]} /><meshStandardMaterial color="#5c7d5a" roughness={0.95} flatShading /></mesh>
      </group>;
    case 'onoma-spot-3':
      return <group>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.56, 12]} /><meshStandardMaterial color="#8a7f6c" roughness={0.98} flatShading /></mesh>
        {[[-0.3, 0.1, -0.18, 1.2], [0.24, 0.12, 0.1, 1.4], [0.04, 0.08, -0.32, 0.9], [-0.12, 0.09, 0.3, 1]].map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} scale={s}><dodecahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color={i % 2 ? '#5b554b' : '#6f695e'} roughness={0.98} flatShading /></mesh>)}
        {[[-0.24, 0.18, 0.02], [0.18, 0.2, -0.08], [0, 0.16, 0.2], [0.32, 0.15, 0.22]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color="#1f1f22" roughness={0.55} metalness={0.15} /></mesh>)}
        <SteamPuffs position={[0, 0.2, -0.05]} scale={1.1} count={3} />
        <mesh position={[-0.38, 0.1, 0.3]}><dodecahedronGeometry args={[0.08, 0]} /><meshStandardMaterial color="#d9c24a" roughness={0.9} flatShading /></mesh>
      </group>;
    case 'keigo-spot-1':
      return <group>
        <WaterPool position={[0, 0.03, 0.3]} radius={0.46} color="#67b8be" />
        <group position={[0, 0.02, -0.1]}>
          <mesh position={[0, 0.18, 0]}><boxGeometry args={[0.38, 0.3, 0.3]} /><meshStandardMaterial color="#b54a3c" roughness={0.88} flatShading /></mesh>
          <GableRoof position={[0, 0.33, 0]} width={0.58} depth={0.42} height={0.16} color="#3c4846" />
          {[-1, 1].map((side) => <group key={side} position={[side * 0.36, 0.12, 0.02]}>
            <mesh><boxGeometry args={[0.34, 0.2, 0.26]} /><meshStandardMaterial color="#c85a45" roughness={0.88} flatShading /></mesh>
            <GableRoof position={[0, 0.1, 0]} width={0.4} depth={0.32} height={0.1} color="#3c4846" />
          </group>)}
          <mesh position={[0, 0.52, 0]}><boxGeometry args={[0.14, 0.04, 0.04]} /><meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[-0.06, 0.56, 0]}><sphereGeometry args={[0.035, 6, 5]} /><meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[0.06, 0.56, 0]}><sphereGeometry args={[0.035, 6, 5]} /><meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.3} /></mesh>
        </group>
        <MiniTree position={[-0.48, 0, -0.28]} scale={0.7} color="#c64c32" blossom />
      </group>;
    case 'keigo-spot-2':
      return <group>
        <MiniTorii position={[0, 0, 0.34]} scale={0.46} />
        <MiniShrine position={[0, 0.02, -0.12]} scale={0.85} body="#e9dfc8" roof="#5c6b52" width={0.5} height={0.28} depth={0.4} />
        <mesh position={[-0.38, 0.04, 0.22]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.16, 12]} /><meshStandardMaterial color="#5fc2d8" roughness={0.2} metalness={0.1} /></mesh>
        <MiniLantern position={[0.4, 0, 0.26]} scale={0.7} />
        <MiniTree position={[0.46, 0, -0.3]} scale={0.8} color="#4f7d4e" />
      </group>;
    case 'keigo-spot-3':
      return <group>
        <WaterPool position={[0, 0.03, 0]} radius={0.62} color="#5aa8c0" />
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.05, 0.05, 0.16]} /><meshStandardMaterial color="#a46b45" roughness={0.9} flatShading /></mesh>
        {[-0.45, -0.22, 0, 0.22, 0.45].map((x) => <mesh key={x} position={[x, 0.32, 0]}><cylinderGeometry args={[0.018, 0.022, 0.2, 4]} /><meshStandardMaterial color="#7d5237" /></mesh>)}
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[1.06, 0.035, 0.05]} /><meshStandardMaterial color="#b9815a" roughness={0.9} /></mesh>
        <group position={[0.38, 0.04, -0.3]}>
          <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.3, 0.28, 0.26]} /><meshStandardMaterial color="#e6d8bd" roughness={0.95} flatShading /></mesh>
          <GableRoof position={[0, 0.3, 0]} width={0.38} depth={0.34} height={0.12} color="#4a5a4c" />
          <mesh position={[0, 0.12, 0.14]}><cylinderGeometry args={[0.07, 0.05, 0.06, 10]} /><meshStandardMaterial color="#5b8a4a" roughness={0.7} /></mesh>
          <mesh position={[0.14, 0.13, 0.14]}><sphereGeometry args={[0.055, 8, 6]} /><meshStandardMaterial color="#6b5a4a" roughness={0.8} /></mesh>
        </group>
        <mesh position={[-0.36, 0.12, 0.28]}><boxGeometry args={[0.04, 0.24, 0.24]} /><meshStandardMaterial color="#3f5f4a" roughness={0.9} /></mesh>
      </group>;
    case 'challenge-spot-1':
      return <group>
        <mesh position={[0, 0.34, 0]}><coneGeometry args={[0.56, 0.7, 9]} /><meshStandardMaterial color="#4a6a94" roughness={0.95} flatShading /></mesh>
        <mesh position={[0, 0.66, 0]}><coneGeometry args={[0.3, 0.3, 9]} /><meshStandardMaterial color={SNOW} roughness={0.98} flatShading /></mesh>
        <MiniShrine position={[0, 0.7, 0]} scale={0.32} body="#f4e6c8" roof={VERMILION} width={0.5} height={0.3} depth={0.4} />
        <MiniTorii position={[0, 0.7, 0.28]} scale={0.16} />
        <mesh position={[0, 0.98, -0.02]}><sphereGeometry args={[0.08, 10, 8]} /><meshStandardMaterial color="#ffe08a" emissive="#ffc247" emissiveIntensity={1.6} /></mesh>
        <mesh position={[0, 0.98, -0.02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.14, 0.012, 4, 20]} /><meshStandardMaterial color="#ffd873" emissive="#ffbe3d" emissiveIntensity={1.2} metalness={0.4} /></mesh>
      </group>;
    case 'challenge-spot-2':
      return <group>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.48, 16]} /><meshStandardMaterial color="#5fc7d8" roughness={0.15} metalness={0.2} /></mesh>
        <MiniShrine position={[0, 0.02, -0.26]} scale={0.62} body="#f3e7cf" roof="#5c6b52" width={0.46} height={0.26} depth={0.36} />
        <MiniTorii position={[0, 0, 0.3]} scale={0.36} />
        <MiniTree position={[-0.42, 0, -0.18]} scale={0.85} color={PINK} blossom />
        <MiniLantern position={[0.4, 0, 0.2]} scale={0.7} />
        {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42]}><dodecahedronGeometry args={[0.05, 0]} /><meshStandardMaterial color="#8f9a88" roughness={0.98} flatShading /></mesh>; })}
      </group>;
    case 'challenge-spot-3':
      return <group>
        <mesh position={[0, 0.38, -0.18]}><boxGeometry args={[0.92, 0.76, 0.24]} /><meshStandardMaterial color="#2f3438" roughness={0.98} flatShading /></mesh>
        {[[-0.32, 0.5, 0.18], [-0.16, 0.56, 0.2], [0.02, 0.46, 0.19], [0.2, 0.54, 0.18], [0.34, 0.44, 0.2]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><boxGeometry args={[0.045, 0.5 - i * 0.03, 0.02]} /><meshStandardMaterial color="#f2fbff" emissive="#cdeef7" emissiveIntensity={0.35} transparent opacity={0.9} /></mesh>)}
        <mesh position={[0, 0.04, 0.16]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.38, 14]} /><meshStandardMaterial color="#5fb8c8" roughness={0.2} metalness={0.15} /></mesh>
        <SteamPuffs position={[0, 0.16, 0.18]} scale={1.1} count={3} />
        <MiniTree position={[-0.46, 0, 0.3]} scale={0.7} color="#4f7d4e" />
        <MiniTree position={[0.46, 0, 0.3]} scale={0.6} color="#5f8f56" />
        <Rock position={[-0.44, 0.08, -0.1]} scale={1.1} />
      </group>;
    default:
      return null;
  }
}

export default function SpotLandmarkMesh({ spot, visited, onVisit }: { spot: IslandSpot; visited: boolean; onVisit: () => void }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 2.5) * 0.08;
    ringRef.current.scale.set(s, s, 1);
  });
  return <group position={[spot.offset[0], 0.57, spot.offset[1]]} onClick={(event) => { event.stopPropagation(); onVisit(); }}>
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <ringGeometry args={[0.72, 0.94, 24]} />
      <meshBasicMaterial color={visited ? '#facc15' : '#38bdf8'} transparent opacity={0.85} side={THREE.DoubleSide} />
    </mesh>
    <SpotModel id={spot.id} />
    <Html position={[0, 1.62, 0]} center distanceFactor={16} zIndexRange={[9, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`spot-name-tag ${visited ? 'visited' : ''}`}>{visited ? '✓ ' : ''}{spot.name}</span>
    </Html>
  </group>;
}
