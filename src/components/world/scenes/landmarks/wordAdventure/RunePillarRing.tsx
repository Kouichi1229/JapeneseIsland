'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORD_ADVENTURE_LANDMARK_PLAN, runePillarPositions } from '../../../../../features/world/engine/islandLandmarkPlan';
import { GlowOrb, Torii } from '../../worldDecor';

const { runeRing, steps, torii, surfaceY } = WORD_ADVENTURE_LANDMARK_PLAN;
const PILLARS = runePillarPositions();

const TICKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return { x: Math.cos(angle) * (runeRing.radius - 0.2), z: Math.sin(angle) * (runeRing.radius - 0.2), angle };
});

function RunePillar({ x, z, height, glow }: { x: number; z: number; height: number; glow: number }) {
  return <group position={[x, surfaceY, z]}>
    <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.3, 1.9]} />
      <meshStandardMaterial color="#8a8b7a" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 0.3 + height / 2, 0]} castShadow>
      <boxGeometry args={[1.0, height, 1.0]} />
      <meshStandardMaterial color="#38626b" roughness={0.7} flatShading />
    </mesh>
    {[0.9, 1.9, 2.9].map((y) => <mesh key={`rune-${y}`} position={[0, y + 0.4, 0.52]}>
      <boxGeometry args={[0.5, 0.3, 0.06]} />
      <meshStandardMaterial color="#a9fbff" emissive="#28d8ef" emissiveIntensity={glow} toneMapped={false} />
    </mesh>)}
    <mesh position={[0, 0.3 + height + 0.14, 0]} castShadow>
      <boxGeometry args={[1.35, 0.28, 1.35]} />
      <meshStandardMaterial color="#2f5963" roughness={0.68} flatShading />
    </mesh>
    <mesh position={[0, 0.3 + height + 0.7, 0]}>
      <dodecahedronGeometry args={[0.36, 0]} />
      <meshStandardMaterial color="#c9fbff" emissive="#2fd8ef" emissiveIntensity={glow + 0.5} toneMapped={false} />
    </mesh>
    <GlowOrb position={[0, 0.3 + height + 0.7, 0]} color="#5ff0ff" size={0.5} />
  </group>;
}

/** 環島旋轉言靈法陣、六根青藍靈石柱、朱紅鳥居與登城石階。 */
export default function RunePillarRing({ glow }: { glow: number }) {
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.y = clock.elapsedTime * 0.35;
  });
  const stepsRows = useMemo(() => [0, 1, 2, 3, 4], []);

  return <group>
    {/* 旋轉言靈法陣 */}
    <group ref={ring} position={[0, surfaceY + 0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[runeRing.radius - 0.7, runeRing.radius + 0.1, 56]} />
        <meshBasicMaterial color="#5ff0ff" transparent opacity={0.36} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      {TICKS.map((tick, index) => <mesh key={`ring-tick-${index}`} position={[tick.x, 0.01, tick.z]} rotation={[0, -tick.angle, 0]}>
        <boxGeometry args={[0.62, 0.03, 0.12]} />
        <meshBasicMaterial color="#c9fbff" toneMapped={false} />
      </mesh>)}
    </group>

    {PILLARS.map((pillar, index) => <RunePillar key={`rune-pillar-${index}`} x={pillar.x} z={pillar.z} height={runeRing.pillarHeight} glow={glow} />)}

    {/* 朱紅鳥居與登城石階 */}
    <Torii position={[torii.x, surfaceY, torii.z]} scale={torii.scale} />
    {stepsRows.map((step) => <mesh
      key={`stone-step-${step}`}
      position={[0, surfaceY + 0.04 + step * 0.1, steps.z + steps.depth / 2 - 0.3 - step * 0.75]}
      receiveShadow
    >
      <boxGeometry args={[steps.width - step * 0.3, 0.14 + step * 0.06, 0.62]} />
      <meshStandardMaterial color={step % 2 ? '#c7c0b0' : '#d8d2c2'} roughness={0.94} flatShading />
    </mesh>)}
  </group>;
}
