'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORD_ADVENTURE_LANDMARK_PLAN } from '../../../../../features/world/engine/islandLandmarkPlan';
import { GlowOrb } from '../../worldDecor';

const { keep, surfaceY } = WORD_ADVENTURE_LANDMARK_PLAN;
const [TIER_ONE, TIER_TWO, TIER_THREE] = keep.tiers;

const T1_TOP = 0.4 + TIER_ONE.height;
const T2_BASE = T1_TOP + 0.35;
const T2_TOP = T2_BASE + TIER_TWO.height;
const T3_BASE = T2_TOP + 0.3;
const T3_TOP = T3_BASE + TIER_THREE.height;
const CRYSTAL_Y = surfaceY + T3_TOP + 2.2;

function PyramidRoof({ y, width, rise, color }: { y: number; width: number; rise: number; color: string }) {
  return <group position={[0, y, 0]}>
    <mesh position={[0, rise / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[width * 0.72, rise, 4]} />
      <meshStandardMaterial color={color} roughness={0.72} flatShading />
    </mesh>
    <mesh position={[0, 0.08, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[width * 0.74, 0.26, 4]} />
      <meshStandardMaterial color="#22384a" roughness={0.7} flatShading />
    </mesh>
  </group>;
}

/** 三層言靈天守閣：青石城垣、白牆朱柱、深藍灰大屋簷與懸浮旋轉金色菱形水晶。 */
export default function KotodamaKeep({ glow }: { glow: number }) {
  const crystal = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (crystal.current) {
      crystal.current.rotation.y = clock.elapsedTime * 0.9;
      crystal.current.position.y = CRYSTAL_Y + Math.sin(clock.elapsedTime * 1.4) * 0.14;
    }
    if (halo.current) halo.current.rotation.z = clock.elapsedTime * 0.6;
  });

  return <group position={[keep.x, 0, keep.z]}>
    {/* 第一層：青石城垣與白牆，正面三扇暖光窗 */}
    <mesh position={[0, surfaceY + 0.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[TIER_ONE.width + 0.8, 0.4, TIER_ONE.depth + 0.8]} />
      <meshStandardMaterial color="#8a8b7a" roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, surfaceY + 0.4 + TIER_ONE.height / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[TIER_ONE.width, TIER_ONE.height, TIER_ONE.depth]} />
      <meshStandardMaterial color="#f6f2e7" roughness={0.82} />
    </mesh>
    <mesh position={[0, surfaceY + 0.8, 0]} castShadow>
      <boxGeometry args={[TIER_ONE.width + 0.04, 0.8, TIER_ONE.depth + 0.04]} />
      <meshStandardMaterial color="#7d7f6e" roughness={0.94} flatShading />
    </mesh>
    {[-2.2, 0, 2.2].map((x) => <mesh key={`tier-one-window-${x}`} position={[x, surfaceY + 2.4, TIER_ONE.depth / 2 + 0.02]}>
      <boxGeometry args={[0.9, 0.8, 0.04]} />
      <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.55} toneMapped={false} />
    </mesh>)}
    <PyramidRoof y={surfaceY + T1_TOP} width={TIER_ONE.width + 1.4} rise={1.35} color="#2f4a5a" />

    {/* 第二層：白牆朱紅柱身與格窗 */}
    <group position={[0, surfaceY + T2_BASE, 0]}>
      <mesh position={[0, TIER_TWO.height / 2, 0]} castShadow>
        <boxGeometry args={[TIER_TWO.width, TIER_TWO.height, TIER_TWO.depth]} />
        <meshStandardMaterial color="#f7efe0" roughness={0.84} />
      </mesh>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`tier-two-post-${x}-${z}`} position={[x * (TIER_TWO.width / 2 - 0.12), TIER_TWO.height / 2, z * (TIER_TWO.depth / 2 - 0.12)]}>
        <boxGeometry args={[0.32, TIER_TWO.height + 0.1, 0.32]} />
        <meshStandardMaterial color="#b8433a" roughness={0.76} flatShading />
      </mesh>))}
      {[-1.2, 0, 1.2].map((x) => <mesh key={`tier-two-window-${x}`} position={[x, TIER_TWO.height / 2 + 0.15, TIER_TWO.depth / 2 + 0.02]}>
        <boxGeometry args={[0.72, 0.9, 0.04]} />
        <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.5} toneMapped={false} />
      </mesh>)}
      <mesh position={[0, TIER_TWO.height - 0.08, 0]}>
        <boxGeometry args={[TIER_TWO.width + 0.12, 0.22, TIER_TWO.depth + 0.12]} />
        <meshStandardMaterial color="#b8433a" roughness={0.78} flatShading />
      </mesh>
      <PyramidRoof y={TIER_TWO.height + 0.12} width={TIER_TWO.width + 1.2} rise={1.25} color="#2b4352" />
    </group>

    {/* 第三層：瞭望閣與最高屋簷 */}
    <group position={[0, surfaceY + T3_BASE, 0]}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[TIER_THREE.width + 0.6, 0.18, TIER_THREE.depth + 0.6]} />
        <meshStandardMaterial color="#e9e2d2" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.18 + TIER_THREE.height / 2, 0]} castShadow>
        <boxGeometry args={[TIER_THREE.width, TIER_THREE.height, TIER_THREE.depth]} />
        <meshStandardMaterial color="#f8f4e9" roughness={0.82} />
      </mesh>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`tier-three-post-${x}-${z}`} position={[x * (TIER_THREE.width / 2 - 0.1), 0.18 + TIER_THREE.height / 2, z * (TIER_THREE.depth / 2 - 0.1)]}>
        <boxGeometry args={[0.24, TIER_THREE.height + 0.06, 0.24]} />
        <meshStandardMaterial color="#b8433a" roughness={0.78} flatShading />
      </mesh>))}
      <mesh position={[0, 0.9, TIER_THREE.depth / 2 + 0.02]}>
        <boxGeometry args={[1.8, 0.6, 0.04]} />
        <meshStandardMaterial color="#ffe6a8" emissive="#ffc65a" emissiveIntensity={glow * 0.55} toneMapped={false} />
      </mesh>
      <PyramidRoof y={0.18 + TIER_THREE.height} width={TIER_THREE.width + 1.1} rise={1.45} color="#263e59" />
    </group>

    {/* 懸浮旋轉金色菱形水晶 */}
    <mesh ref={crystal} position={[0, CRYSTAL_Y, 0]}>
      <octahedronGeometry args={[0.72, 0]} />
      <meshStandardMaterial color="#ffe08a" emissive="#ffb937" emissiveIntensity={glow + 0.9} metalness={0.55} roughness={0.2} toneMapped={false} />
    </mesh>
    <mesh ref={halo} position={[0, CRYSTAL_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.25, 0.06, 6, 34]} />
      <meshStandardMaterial color="#fff2b8" emissive="#ffcf5a" emissiveIntensity={glow} toneMapped={false} />
    </mesh>
    <GlowOrb position={[0, CRYSTAL_Y, 0]} color="#ffd76a" size={0.55} />
  </group>;
}
