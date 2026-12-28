'use client';

import { useMemo } from 'react';
import { LOVE_LANDMARK_PLAN } from '../../../../../features/world/engine/islandLandmarkPlan';
import { LOVE_GEO, LoveInstanced, loveStandardMaterial, type LoveInstance } from '../../../love/loveInstancing';
import { GlowOrb } from '../../worldDecor';

const { heartFountain, arches, archHalfWidth, promenade, entranceTerrace, surfaceY } = LOVE_LANDMARK_PLAN;

const ARCH_FLOWERS = Array.from({ length: 11 }, (_, index) => {
  const angle = (index / 10) * Math.PI;
  return {
    x: Math.cos(angle) * archHalfWidth,
    y: 2.6 + Math.sin(angle) * archHalfWidth,
    tone: index % 3,
  };
});

const FLOWER_TONES = ['#fff4f8', '#ffc3da', '#f48fb4'] as const;

function HeartWater() {
  const { x, z, radius } = heartFountain;
  return <group position={[x, surfaceY + 0.05, z]}>
    {/* 白石心形池緣 */}
    {[-0.95, 0.95].map((cx) => <mesh key={`rim-lobe-${cx}`} position={[cx, 0.02, 0.42]} receiveShadow>
      <cylinderGeometry args={[radius * 0.78, radius * 0.78, 0.24, 22]} />
      <meshStandardMaterial color="#ffe9d6" roughness={0.86} flatShading />
    </mesh>)}
    <mesh position={[0, 0.02, -0.34]} rotation={[0, Math.PI / 4, 0]} receiveShadow>
      <boxGeometry args={[radius * 1.22, 0.24, radius * 1.22]} />
      <meshStandardMaterial color="#ffe9d6" roughness={0.86} flatShading />
    </mesh>
    {/* 粉藍心形水面 */}
    {[-0.95, 0.95].map((cx) => <mesh key={`water-lobe-${cx}`} position={[cx, 0.14, 0.42]}>
      <cylinderGeometry args={[radius * 0.66, radius * 0.66, 0.05, 22]} />
      <meshStandardMaterial color="#bfe6f5" emissive="#7fbfe0" emissiveIntensity={0.28} roughness={0.16} metalness={0.24} transparent opacity={0.92} />
    </mesh>)}
    <mesh position={[0, 0.14, -0.34]} rotation={[0, Math.PI / 4, 0]}>
      <boxGeometry args={[radius * 1.04, 0.05, radius * 1.04]} />
      <meshStandardMaterial color="#bfe6f5" emissive="#7fbfe0" emissiveIntensity={0.28} roughness={0.16} metalness={0.24} transparent opacity={0.92} />
    </mesh>
    {/* 中央玫瑰噴泉與水花 */}
    <mesh position={[0, 0.62, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.28, 1.1, 10]} />
      <meshStandardMaterial color="#fff7ee" roughness={0.5} />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <torusGeometry args={[0.42, 0.07, 6, 20]} />
      <meshStandardMaterial color="#ffc2d8" emissive="#ff9ec4" emissiveIntensity={0.6} toneMapped={false} />
    </mesh>
    <mesh position={[0, 1.44, 0]}>
      <sphereGeometry args={[0.24, 12, 10]} />
      <meshStandardMaterial color="#ffdce9" emissive="#ff9ec4" emissiveIntensity={1.1} toneMapped={false} transparent opacity={0.9} />
    </mesh>
    <GlowOrb position={[0, 1.42, 0]} color="#ffd2e4" size={0.5} />
  </group>;
}

function FlowerArch({ z }: { z: number }) {
  return <group position={[0, surfaceY, z]}>
    {[-archHalfWidth, archHalfWidth].map((x) => <mesh key={`arch-post-${x}`} position={[x, 1.3, 0]} castShadow>
      <boxGeometry args={[0.3, 2.6, 0.3]} />
      <meshStandardMaterial color="#fffaf4" roughness={0.6} />
    </mesh>)}
    <mesh position={[0, 2.6, 0]} castShadow>
      <torusGeometry args={[archHalfWidth, 0.17, 8, 30, Math.PI]} />
      <meshStandardMaterial color="#fff3f7" roughness={0.58} />
    </mesh>
    {ARCH_FLOWERS.map((flower, index) => <mesh key={`arch-flower-${index}`} position={[flower.x, flower.y, 0]} castShadow>
      <dodecahedronGeometry args={[flower.tone === 1 ? 0.24 : 0.18, 0]} />
      <meshStandardMaterial color={FLOWER_TONES[flower.tone]} emissive={FLOWER_TONES[flower.tone]} emissiveIntensity={0.22} flatShading />
    </mesh>)}
    {[-archHalfWidth, archHalfWidth].map((x) => <mesh key={`arch-vase-${x}`} position={[x, 0.18, 0]}>
      <cylinderGeometry args={[0.24, 0.3, 0.36, 8]} />
      <meshStandardMaterial color="#efe1d0" roughness={0.9} />
    </mesh>)}
  </group>;
}

/** 中庭心形玫瑰噴水池、白石參道與三座純白花拱門長廊。 */
export default function HeartGarden() {
  const length = promenade.toZ - promenade.fromZ;
  const slabs = Math.round(length / 0.9);
  const roses = useMemo<LoveInstance[]>(() => {
    const list: LoveInstance[] = [];
    for (const side of [-1, 1]) {
      for (let row = 0; row < 9; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const x = side * 4.5 + (col - 1) * 0.85;
          const z = -0.8 + row * 1.05;
          list.push({
            position: [x, surfaceY + 0.34, z],
            scale: 0.42 + ((row + col) % 3) * 0.06,
            color: FLOWER_TONES[(row + col) % 3],
          });
        }
      }
    }
    return list;
  }, []);

  return <group>
    {/* 暖白石板參道：自教堂前延伸至島前碼頭入口 */}
    {Array.from({ length: slabs }, (_, index) => {
      const z = promenade.fromZ + (index + 0.5) * (length / slabs);
      return <mesh key={`slab-${index}`} position={[0, surfaceY + 0.03, z]} receiveShadow>
        <boxGeometry args={[promenade.width, 0.07, length / slabs - 0.08]} />
        <meshStandardMaterial color={index % 2 ? '#ffeede' : '#fff8ee'} roughness={0.9} flatShading />
      </mesh>;
    })}

    {/* 島前碼頭入口平台：玩家角色點擊進島時的停靠位 */}
    <mesh position={[entranceTerrace.x, surfaceY + 0.02, entranceTerrace.z]} receiveShadow>
      <cylinderGeometry args={[entranceTerrace.radius, entranceTerrace.radius, 0.09, 24]} />
      <meshStandardMaterial color="#fff6e8" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[entranceTerrace.x, surfaceY + 0.07, entranceTerrace.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[entranceTerrace.radius - 0.42, entranceTerrace.radius - 0.18, 24]} />
      <meshStandardMaterial color="#ffd9e6" emissive="#ffb7ce" emissiveIntensity={0.35} roughness={0.7} />
    </mesh>

    {/* 對稱玫瑰花壇 */}
    {[-1, 1].map((side) => <mesh key={`bed-${side}`} position={[side * 4.5, surfaceY + 0.11, 3.4]} receiveShadow>
      <boxGeometry args={[3, 0.22, 9.6]} />
      <meshStandardMaterial color="#f3e4d3" roughness={0.9} flatShading />
    </mesh>)}
    <LoveInstanced geometry={LOVE_GEO.blob} material={loveStandardMaterial('#ffffff', { vertexColors: true, flatShading: true })} instances={roses} castShadow />

    <HeartWater />
    {arches.map((z, index) => <FlowerArch key={`flower-arch-${index}`} z={z} />)}
  </group>;
}
