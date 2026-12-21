'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NIGHT_AMBER } from '../nightLighting';
import type { WorldTheme } from '../WorldScene';
import { CANAL_KAWADOKO } from '../islandLayout';
import { LOWER_Y, WALK_Y, WATER_Y } from './canalSceneConfig';

export function Kawadoko() {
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

export function TeaSeats({ theme }: { theme: WorldTheme }) {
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

export function SnowLanterns({ theme }: { theme: WorldTheme }) {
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
export function KasugaLanterns({ theme }: { theme: WorldTheme }) {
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
export function RetroStreetLamps({ theme }: { theme: WorldTheme }) {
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

export function FloatingLanterns({ theme, mobile }: { theme: WorldTheme; mobile: boolean }) {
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

export function DuckFamily() {
  return <>
    <Duck index={0} mother />
    <Duck index={1} mother={false} />
    <Duck index={2} mother={false} />
    <Duck index={3} mother={false} />
  </>;
}
