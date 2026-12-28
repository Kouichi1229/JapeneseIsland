'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GlowOrb, Roof, Torii } from '../worldDecor';

/** 雙層島基：青石岩盤外圈與苔綠高台內圈。 */
const BASE_RADIUS = 5.2;
const PLATFORM_RADIUS = 4.2;
const PLATFORM_TOP = 0.89;

/** 三層言靈天守閣尺寸（寬 × 深 × 高）。 */
const TIER_ONE = { width: 3.6, depth: 3.6, height: 1.4 };
const TIER_TWO = { width: 2.8, depth: 2.8, height: 1.4 };
const TIER_THREE = { width: 2, depth: 2, height: 1 };

const RUNE_PILLAR_COUNT = 6;
const RUNE_PILLAR_RADIUS = 3.55;

/** 六根青藍發光符文石柱：均分於苔綠高台外緣，正前方留給朱紅鳥居與石階。 */
const RUNE_PILLARS = Array.from({ length: RUNE_PILLAR_COUNT }, (_, index) => {
  const angle = (index / RUNE_PILLAR_COUNT) * Math.PI * 2;
  return { x: Math.cos(angle) * RUNE_PILLAR_RADIUS, z: Math.sin(angle) * RUNE_PILLAR_RADIUS };
});

function RunePillar({ x, z, glow }: { x: number; z: number; glow: number }) {
  return <group position={[x, PLATFORM_TOP, z]}>
    <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.56, 0.18, 0.56]} />
      <meshStandardMaterial color="#8a8b7a" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 1.13, 0]} castShadow>
      <boxGeometry args={[0.34, 1.9, 0.34]} />
      <meshStandardMaterial color="#38626b" roughness={0.7} flatShading />
    </mesh>
    {[0.7, 1.05, 1.4].map((y) => <mesh key={`rune-${y}`} position={[0, y, 0.18]}>
      <boxGeometry args={[0.18, 0.12, 0.03]} />
      <meshStandardMaterial color="#a9fbff" emissive="#28d8ef" emissiveIntensity={glow} toneMapped={false} />
    </mesh>)}
    <mesh position={[0, 2.14, 0]} castShadow>
      <boxGeometry args={[0.46, 0.12, 0.46]} />
      <meshStandardMaterial color="#2f5963" roughness={0.68} flatShading />
    </mesh>
    <mesh position={[0, 2.34, 0]}>
      <dodecahedronGeometry args={[0.14, 0]} />
      <meshStandardMaterial color="#c9fbff" emissive="#2fd8ef" emissiveIntensity={glow + 0.5} toneMapped={false} />
    </mesh>
  </group>;
}

/** 朱紅鳥居前的石階：由苔綠高台往天守閣逐階抬升。 */
function StoneSteps() {
  return <>
    {[0, 1, 2, 3].map((step) => <mesh
      key={`step-${step}`}
      position={[0, PLATFORM_TOP + 0.03 + step * 0.05, 2.78 - step * 0.32]}
      receiveShadow
    >
      <boxGeometry args={[2.6 - step * 0.24, 0.16 + step * 0.05, 0.34]} />
      <meshStandardMaterial color="#c7c0b0" roughness={0.94} flatShading />
    </mesh>)}
  </>;
}

/** 三層言靈天守閣：白牆石垣、朱紅柱身深藍灰屋簷、瞭望閣與懸浮旋轉金色菱形水晶。 */
function KotodamaKeep({ glow }: { glow: number }) {
  const crystal = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (crystal.current) {
      crystal.current.rotation.y = clock.elapsedTime * 0.9;
      crystal.current.position.y = 5.62 + Math.sin(clock.elapsedTime * 1.4) * 0.1;
    }
    if (halo.current) halo.current.rotation.z = clock.elapsedTime * 0.6;
  });

  return <group position={[0, PLATFORM_TOP, -0.25]}>
    {/* 第一層：石垣與白牆 */}
    <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
      <boxGeometry args={[TIER_ONE.width + 0.06, 0.32, TIER_ONE.depth + 0.06]} />
      <meshStandardMaterial color="#8a8b7a" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, 0.32 + (TIER_ONE.height - 0.32) / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[TIER_ONE.width, TIER_ONE.height - 0.32, TIER_ONE.depth]} />
      <meshStandardMaterial color="#f6f2e7" roughness={0.82} />
    </mesh>
    {[-0.9, 0, 0.9].map((x) => <mesh key={`tier-one-window-${x}`} position={[x, 0.92, TIER_ONE.depth / 2 + 0.01]}>
      <boxGeometry args={[0.44, 0.42, 0.03]} />
      <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.55} toneMapped={false} />
    </mesh>)}
    <Roof position={[0, 1.55, 0]} width={3.6} color="#2f4a5a" />

    {/* 第二層：朱紅柱身與深藍灰屋簷 */}
    <group position={[0, 1.75, 0]}>
      <mesh position={[0, TIER_TWO.height / 2, 0]} castShadow>
        <boxGeometry args={[TIER_TWO.width, TIER_TWO.height, TIER_TWO.depth]} />
        <meshStandardMaterial color="#f7efe0" roughness={0.84} />
      </mesh>
      {[-1.16, 1.16].flatMap((x) => [-1.16, 1.16].map((z) => <mesh key={`tier-two-post-${x}-${z}`} position={[x, TIER_TWO.height / 2, z]}>
        <boxGeometry args={[0.16, TIER_TWO.height + 0.06, 0.16]} />
        <meshStandardMaterial color="#8f322c" roughness={0.76} flatShading />
      </mesh>))}
      {[-0.72, 0, 0.72].map((x) => <mesh key={`tier-two-front-post-${x}`} position={[x, TIER_TWO.height / 2, TIER_TWO.depth / 2 + 0.02]}>
        <boxGeometry args={[0.14, TIER_TWO.height, 0.14]} />
        <meshStandardMaterial color="#b8433a" roughness={0.76} flatShading />
      </mesh>)}
      <mesh position={[0, TIER_TWO.height - 0.1, 0]}>
        <boxGeometry args={[TIER_TWO.width + 0.08, 0.18, TIER_TWO.depth + 0.08]} />
        <meshStandardMaterial color="#b8433a" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, 0.78, TIER_TWO.depth / 2 + 0.01]}>
        <boxGeometry args={[1.5, 0.44, 0.03]} />
        <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.5} toneMapped={false} />
      </mesh>
      <Roof position={[0, TIER_TWO.height + 0.19, 0]} width={2.6} color="#2b4352" />
    </group>

    {/* 第三層：瞭望閣 */}
    <group position={[0, 3.55, 0]}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <boxGeometry args={[TIER_THREE.width + 0.2, 0.14, TIER_THREE.depth + 0.2]} />
        <meshStandardMaterial color="#e9e2d2" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.14 + TIER_THREE.height / 2, 0]} castShadow>
        <boxGeometry args={[TIER_THREE.width, TIER_THREE.height, TIER_THREE.depth]} />
        <meshStandardMaterial color="#f8f4e9" roughness={0.82} />
      </mesh>
      {[-0.86, 0.86].flatMap((x) => [-0.86, 0.86].map((z) => <mesh key={`tier-three-post-${x}-${z}`} position={[x, 0.14 + TIER_THREE.height / 2, z]}>
        <boxGeometry args={[0.14, TIER_THREE.height + 0.04, 0.14]} />
        <meshStandardMaterial color="#b8433a" roughness={0.78} flatShading />
      </mesh>))}
      <mesh position={[0, 0.68, TIER_THREE.depth / 2 + 0.01]}>
        <boxGeometry args={[1.1, 0.34, 0.03]} />
        <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.55} toneMapped={false} />
      </mesh>
      <Roof position={[0, TIER_THREE.height + 0.16, 0]} width={2.3} color="#263e59" />
    </group>

    {/* 懸浮旋轉金色菱形水晶 */}
    <mesh ref={crystal} position={[0, 5.62, 0]}>
      <octahedronGeometry args={[0.42, 0]} />
      <meshStandardMaterial color="#ffe08a" emissive="#ffb937" emissiveIntensity={glow + 0.9} metalness={0.55} roughness={0.2} toneMapped={false} />
    </mesh>
    <mesh ref={halo} position={[0, 5.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.76, 0.035, 5, 32]} />
      <meshStandardMaterial color="#fff2b8" emissive="#ffcf5a" emissiveIntensity={glow} toneMapped={false} />
    </mesh>
  </group>;
}

/**
 * 世界地圖上的單字冒險島：青石岩盤與苔綠高台雙層島基，
 * 六根青藍符文石柱環繞三層言靈天守閣，正面以朱紅鳥居與石階迎賓。
 */
export default function WordAdventureLandmark({ hovered = false }: { hovered?: boolean }) {
  const runeRing = useRef<THREE.Group>(null);
  const glow = hovered ? 2.4 : 1.2;
  const ringTicks = useMemo(() => Array.from({ length: 12 }, (_, index) => {
    const angle = (index / 12) * Math.PI * 2;
    return { x: Math.cos(angle) * 3.3, z: Math.sin(angle) * 3.3, angle };
  }), []);
  useFrame(({ clock }) => {
    if (runeRing.current) runeRing.current.rotation.y = clock.elapsedTime * 0.35;
  });

  return <group>
    {/* 青石岩盤島基 */}
    <mesh position={[0, 0.29, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[BASE_RADIUS, BASE_RADIUS * 0.93, 0.58, 8]} />
      <meshStandardMaterial color="#4b7d85" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0, 0.57, 0]} receiveShadow>
      <cylinderGeometry args={[BASE_RADIUS, BASE_RADIUS, 0.08, 8]} />
      <meshStandardMaterial color="#7fd3d6" roughness={0.6} flatShading />
    </mesh>
    {/* 苔綠高台 */}
    <mesh position={[0, 0.72, 0]} receiveShadow>
      <cylinderGeometry args={[PLATFORM_RADIUS, PLATFORM_RADIUS, 0.34, 24]} />
      <meshStandardMaterial color="#6f9f5c" roughness={0.92} flatShading />
    </mesh>

    {/* 旋轉言靈法陣 */}
    <group ref={runeRing} position={[0, PLATFORM_TOP + 0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.02, 3.46, 48]} />
        <meshBasicMaterial color="#5ff0ff" transparent opacity={0.4} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      {ringTicks.map((tick, index) => <mesh key={`ring-tick-${index}`} position={[tick.x, 0.01, tick.z]} rotation={[0, -tick.angle, 0]}>
        <boxGeometry args={[0.3, 0.02, 0.06]} />
        <meshBasicMaterial color="#c9fbff" toneMapped={false} />
      </mesh>)}
    </group>

    {RUNE_PILLARS.map((pillar, index) => <RunePillar key={`rune-pillar-${index}`} x={pillar.x} z={pillar.z} glow={glow} />)}

    <Torii position={[0, PLATFORM_TOP, 3.5]} scale={1.15} />
    <StoneSteps />
    <KotodamaKeep glow={glow} />
    <GlowOrb position={[0, 6.3, 0]} color="#ffd76a" size={0.34} />
  </group>;
}
