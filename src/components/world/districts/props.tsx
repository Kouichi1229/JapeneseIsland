'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { C, type Vec3 } from './palette';

export function SteamPuffs({ position = [0, 0.2, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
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

export function OnsenPool({ position = [0, 0, 0], radius = 0.9 }: { position?: Vec3; radius?: number }) {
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

export function LibertyStatue({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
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

export function RainbowBridge({ position = [0, 0, 0], rotation = 0, span = 3.6 }: { position?: Vec3; rotation?: number; span?: number }) {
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

export function FujiTVBuilding({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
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

export function DamWall({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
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

export function SnowWalls({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {[-1, 1].map((side) => <mesh key={`wall-${side}`} position={[side * 0.85, 1.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.62, 2.4, 3.8]} /><meshStandardMaterial color={C.snow} roughness={0.98} flatShading />
    </mesh>)}
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.1, 0.06, 3.8]} /><meshStandardMaterial color="#8a97a0" roughness={0.92} /></mesh>
    {[-1, 1].map((side) => <mesh key={`post-${side}`} position={[side * 0.4, 0.5, 1.9]}><boxGeometry args={[0.03, 1, 0.03]} /><meshStandardMaterial color="#555c61" /></mesh>)}
    <mesh position={[0, 0.95, 1.9]}><boxGeometry args={[0.85, 0.16, 0.03]} /><meshStandardMaterial color="#3f6fa8" /></mesh>
  </group>;
}

export function Windmill({ position = [0, 0, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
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

export function WoodenBoat({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.34, 0.16, 1.1]} /><meshStandardMaterial color={C.woodDark} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.14, 0.62]} rotation={[0.55, 0, 0]}><coneGeometry args={[0.17, 0.32, 4]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.14, -0.62]} rotation={[-0.55, 0, 0]}><coneGeometry args={[0.17, 0.32, 4]} /><meshStandardMaterial color={C.wood} roughness={0.92} flatShading /></mesh>
    <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.46, 0.05, 0.8]} /><meshStandardMaterial color="#d8c39c" roughness={0.92} flatShading /></mesh>
    {[-0.14, 0.14].map((x) => <mesh key={`post-${x}`} position={[x, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 0.44, 4]} /><meshStandardMaterial color={C.wood} /></mesh>)}
  </group>;
}

export function SuspensionBridge({ position = [0, 0, 0], rotation = 0, span = 3.2 }: { position?: Vec3; rotation?: number; span?: number }) {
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

export function RiceScoopMonument({ position = [0, 0, 0], scale = 1 }: { position?: Vec3; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.32, 0.4, 0.2, 10]} /><meshStandardMaterial color={C.stone} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, 0.9, 0]} rotation={[0, 0.3, 0.18]}><cylinderGeometry args={[0.06, 0.08, 1.3, 6]} /><meshStandardMaterial color={C.wood} roughness={0.9} flatShading /></mesh>
    <mesh position={[0.12, 1.62, 0]} rotation={[0, 0.3, 0.18]} scale={[0.34, 0.44, 0.1]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={C.woodLight} roughness={0.9} flatShading /></mesh>
    <mesh position={[0.15, 1.62, 0.06]} rotation={[0, 0.3, 0.18]} scale={[0.22, 0.3, 0.03]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e7d3b0" roughness={0.9} /></mesh>
    <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.11, 0.02, 4, 10]} /><meshStandardMaterial color={C.vermilion} /></mesh>
  </group>;
}

export function PirateShip({ position = [0, 0, 0], rotation = 0, scale = 1 }: { position?: Vec3; rotation?: number; scale?: number }) {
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

export function ChimeCorridor({ position = [0, 0, 0], rotation = 0 }: { position?: Vec3; rotation?: number }) {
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
