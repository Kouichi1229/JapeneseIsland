'use client';

import type { ReactNode } from 'react';
import { KNOWLEDGE_MATERIALS as M } from './materials';

/**
 * 入母屋風屋頂：四坡下簷、略收的屋身與一道脊梁。
 * halfWidth／halfDepth 是屋簷實際覆蓋的半寬與半深（軸對齊），
 * 內部以 45° 旋轉的四角錐換算，避免屋頂比柱列還窄。
 */
export function HipRoof({
  y,
  halfWidth,
  halfDepth,
  rise,
  topScale = 0.32,
  material = M.copper,
  edge = M.copperDark,
  ridge = M.copperDark,
  children,
}: {
  y: number;
  halfWidth: number;
  halfDepth: number;
  rise: number;
  topScale?: number;
  material?: typeof M.copper;
  edge?: typeof M.copperDark;
  ridge?: typeof M.copperDark;
  children?: ReactNode;
}) {
  const top = halfWidth * topScale;
  return <group position={[0, y, 0]}>
    <group scale={[1, 1, halfDepth / halfWidth]}>
      <mesh position={[0, rise / 2, 0]} rotation={[0, Math.PI / 4, 0]} material={material} castShadow>
        <cylinderGeometry args={[halfWidth * Math.SQRT2 * topScale, halfWidth * Math.SQRT2, rise, 4]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[0, Math.PI / 4, 0]} material={edge}>
        <cylinderGeometry args={[halfWidth * Math.SQRT2 * 1.02, halfWidth * Math.SQRT2 * 1.06, 0.14, 4]} />
      </mesh>
    </group>
    <mesh position={[0, rise + 0.02, 0]} material={ridge} castShadow>
      <boxGeometry args={[top * 2.15, 0.16, 0.3]} />
    </mesh>
    {children}
  </group>;
}

/** 唐破風：正面半圓曲線屋簷，讓主殿向拝一眼看得出是天滿宮樣式。 */
export function KaraHafu({ y, z, radius, material = M.copper, edge = M.copperDark }: {
  y: number;
  z: number;
  radius: number;
  material?: typeof M.copper;
  edge?: typeof M.copperDark;
}) {
  return <group position={[0, y, z]}>
    <mesh material={material} castShadow><torusGeometry args={[radius, 0.17, 6, 20, Math.PI]} /></mesh>
    <mesh position={[0, 0.03, 0.06]} material={edge}><torusGeometry args={[radius * 0.86, 0.055, 5, 20, Math.PI]} /></mesh>
    <mesh position={[0, radius - 0.02, 0]} material={M.gold}><sphereGeometry args={[0.12, 8, 6]} /></mesh>
  </group>;
}

/** 金色匾額：金框、深色板面與兩道墨字橫紋。 */
export function GoldPlaque({ y, z, width = 1.2, height = 0.42 }: { y: number; z: number; width?: number; height?: number }) {
  return <group position={[0, y, z]}>
    <mesh material={M.gold} castShadow><boxGeometry args={[width, height, 0.08]} /></mesh>
    <mesh position={[0, 0, 0.045]} material={M.ink}><boxGeometry args={[width * 0.8, height * 0.64, 0.02]} /></mesh>
    {[-0.18, 0.08].map((offset) => <mesh key={offset} position={[0, offset, 0.06]} material={M.gold}>
      <boxGeometry args={[width * 0.34, height * 0.08, 0.02]} />
    </mesh>)}
  </group>;
}

/** 朱紅提燈：木框、紅紙燈身與夜色暖光。 */
export function HangingLantern({ x, y, z, night, scale = 1 }: { x: number; y: number; z: number; night: boolean; scale?: number }) {
  return <group position={[x, y, z]} scale={scale}>
    <mesh position={[0, 0.3, 0]} material={M.woodDark}><cylinderGeometry args={[0.012, 0.012, 0.42, 4]} /></mesh>
    <mesh material={M.vermilion}><cylinderGeometry args={[0.19, 0.19, 0.34, 10]} /></mesh>
    <mesh position={[0, 0.2, 0]} material={M.woodDark}><cylinderGeometry args={[0.2, 0.2, 0.05, 10]} /></mesh>
    <mesh position={[0, -0.2, 0]} material={M.woodDark}><cylinderGeometry args={[0.2, 0.2, 0.05, 10]} /></mesh>
    <mesh position={[0, 0, 0.17]} material={M.paper}><boxGeometry args={[0.12, 0.16, 0.02]} /></mesh>
    {night && <pointLight position={[0, 0, 0.25]} color="#ffb74d" intensity={1.6} distance={3.2} decay={1.8} />}
  </group>;
}
