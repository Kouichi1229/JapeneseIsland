'use client';

/**
 * 御台場海濱公園沙盒的地面、海面與岸壁。
 *
 * 陸地刻意避開弧形沙灘的凹陷範圍（沙灘段後方的草地逐段補滿），
 * 海面只在陸地以外露出，玩家看到的是真實的海灣而不是一整片草地。
 */
import { useMemo } from 'react';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { odaibaParkShoreZ } from '@/features/world/engine/odaibaParkTerrain';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 一塊陸地：頂面剛好是走面高度 0.30，往下深嵌 0.8（沒有浮空的地皮）。 */
function LandSlab({ x, z, width, depth, color = C.grass }: {
  x: number;
  z: number;
  width: number;
  depth: number;
  color?: string;
}) {
  return <mesh position={[x, GROUND_Y - 0.4, z]} receiveShadow>
    <boxGeometry args={[width, 0.8, depth]} />
    <meshStandardMaterial color={color} roughness={0.99} flatShading />
  </mesh>;
}

export default function OdaibaParkGround({ night }: { night: boolean }) {
  const landColor = night ? '#4A5C46' : C.grass;
  /** 沙灘段後方的草地：逐段補滿到陸側邊界，弧形沙灘才不會露出海面。 */
  const beachBack = useMemo(() => {
    const step = (ODAIBA_PARK_BEACH.maxX - ODAIBA_PARK_BEACH.minX) / ODAIBA_PARK_BEACH.segments;
    return Array.from({ length: ODAIBA_PARK_BEACH.segments }, (_, index) => {
      const x0 = ODAIBA_PARK_BEACH.minX + index * step;
      const x1 = x0 + step;
      const midX = (x0 + x1) / 2;
      const yaw = Math.atan2(x1 - x0, odaibaParkShoreZ(x1) - odaibaParkShoreZ(x0));
      const backEdge = (odaibaParkShoreZ(x0) + odaibaParkShoreZ(x1)) / 2
        + ODAIBA_PARK_BEACH.width + ODAIBA_PARK_BEACH.rampWidth;
      const depth = Math.max(0.05, ODAIBA_PARK_BOUNDS.maxZ - backEdge);
      return { midX, yaw, depth, z: backEdge + depth / 2, length: Math.hypot(x1 - x0, odaibaParkShoreZ(x1) - odaibaParkShoreZ(x0)) + 0.08 };
    });
  }, []);

  return <group>
    {/* 東京灣海面 */}
    <mesh position={[3, WATER_Y, -10]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[78, 40]} />
      <meshStandardMaterial color={night ? '#1F4C63' : C.water} roughness={0.14} metalness={0.32} transparent opacity={0.94} />
    </mesh>
    {/* 西側海濱步道與入口廣場 */}
    <LandSlab x={-12.5} z={0.9} width={31} depth={12.2} color={landColor} />
    {/* 東側海堤步道（銜接跨海陸橋） */}
    <LandSlab x={23} z={0.9} width={4} depth={12.2} color={landColor} />
    {/* 弧形沙灘後方的草地 */}
    {beachBack.map((slab, index) => <mesh
      key={`beach-back-${index}`}
      position={[slab.midX, GROUND_Y - 0.4, slab.z]}
      rotation={[0, slab.yaw, 0]}
      receiveShadow
    >
      <boxGeometry args={[slab.length, 0.8, slab.depth]} />
      <meshStandardMaterial color={landColor} roughness={0.99} flatShading />
    </mesh>)}
    {/* 岸壁壓頂石：把陸地與海面的交界收乾淨 */}
    <mesh position={[-12.5, GROUND_Y - 0.12, ODAIBA_PARK_SHORE_Z - 0.05]} receiveShadow>
      <boxGeometry args={[31, 0.34, 0.36]} />
      <meshStandardMaterial color={C.stone} roughness={0.98} flatShading />
    </mesh>
    <mesh position={[23, GROUND_Y - 0.12, ODAIBA_PARK_SHORE_Z - 0.05]} receiveShadow>
      <boxGeometry args={[4, 0.34, 0.36]} />
      <meshStandardMaterial color={C.stone} roughness={0.98} flatShading />
    </mesh>
  </group>;
}
