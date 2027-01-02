'use client';

/**
 * 御台場海濱公園沙盒的地面、海面與岸壁。
 *
 * 陸地鋪面一律讀 `ODAIBA_PARK_LAND`（西側海濱＋東側海堤步道），弧形沙灘後方的草地
 * 逐段補滿；海面只在陸地以外露出，玩家看到的是真實的海灣而不是一整片草地。
 * 陸地邊界比可行走範圍更寬，遠景不會看到「地皮斷崖」。
 */
import { useMemo } from 'react';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { odaibaParkShoreZ } from '@/features/world/engine/odaibaParkTerrain';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 一塊陸地：頂面剛好是走面高度 0.30，往下深嵌 0.8（沒有浮空的地皮）。 */
function LandSlab({ x, z, width, depth, color }: {
  x: number;
  z: number;
  width: number;
  depth: number;
  color: string;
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
    const beach = ODAIBA_PARK_BEACH;
    const step = (beach.maxX - beach.minX) / beach.segments;
    return Array.from({ length: beach.segments }, (_, index) => {
      const x0 = beach.minX + index * step;
      const x1 = x0 + step;
      const midX = (x0 + x1) / 2;
      const yaw = Math.atan2(x1 - x0, odaibaParkShoreZ(x1) - odaibaParkShoreZ(x0));
      const backEdge = (odaibaParkShoreZ(x0) + odaibaParkShoreZ(x1)) / 2 + beach.width + beach.rampWidth;
      const depth = Math.max(0.05, ODAIBA_PARK_BOUNDS.maxZ - backEdge);
      return {
        midX,
        yaw,
        depth,
        z: backEdge + depth / 2,
        length: Math.hypot(x1 - x0, odaibaParkShoreZ(x1) - odaibaParkShoreZ(x0)) + 0.08,
      };
    });
  }, []);
  const slabs = useMemo(() => ODAIBA_PARK_LAND.map(([minX, maxX, minZ, maxZ]) => ({
    x: (minX + maxX) / 2,
    z: (minZ + maxZ) / 2,
    width: maxX - minX,
    depth: maxZ - minZ,
  })), []);

  return <group>
    {/* 東京灣海面：一路鋪到地平線（含彩虹大橋遠景），任何角度看出去都是無盡的海。 */}
    <mesh position={[(ODAIBA_PARK_BOUNDS.minX + ODAIBA_PARK_BOUNDS.maxX) / 2, WATER_Y, -30]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[360, 220]} />
      <meshStandardMaterial color={night ? '#1F4C63' : C.water} roughness={0.14} metalness={0.32} transparent opacity={0.94} />
    </mesh>
    {/* 陸地鋪面（西側海濱＋東側海堤步道） */}
    {slabs.map((slab, index) => <LandSlab
      key={`land-${index}`}
      x={slab.x}
      z={slab.z}
      width={slab.width}
      depth={slab.depth}
      color={landColor}
    />)}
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
    {/* 岸壁壓頂石：把陸地與海面的交界收乾淨（沙灘段除外） */}
    {ODAIBA_PARK_LAND.map(([minX, maxX], index) => <mesh
      key={`seawall-${index}`}
      position={[(minX + maxX) / 2, GROUND_Y - 0.12, ODAIBA_PARK_SHORE_Z - 0.05]}
      receiveShadow
    >
      <boxGeometry args={[maxX - minX, 0.34, 0.4]} />
      <meshStandardMaterial color={C.stone} roughness={0.98} flatShading />
    </mesh>)}
  </group>;
}
