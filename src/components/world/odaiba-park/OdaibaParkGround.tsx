'use client';

/**
 * 御台場海濱公園沙盒的地面、海面與岸壁。
 *
 * 陸地一律讀 `ODAIBA_PARK_LAND`（左右兩塊實心鋪面）與 `ODAIBA_PARK_BEACH_BACK`
 * （沙灘後方的單一無縫草地多邊形）：所有量體都是**不旋轉**的實心箱體、同高相接、
 * 互不共面重疊，因此整片陸地既沒有縫隙也沒有 Z-Fighting。
 * 舊版把沙灘後方草地切成 48 片跟著水際線旋轉的長條箱體，轉角處互相撐開
 * V 形縫隙，往台場公園砲台方向才會出現條紋與三角形的水藍色破洞。
 *
 * 南側另外鋪一片城市柏油地基（`ODAIBA_PARK_CITY_APRON`），ゆりかもめ高架軌道、
 * 橋墩與商場後方的街區全部坐在這片實心陸地上，不會再露出海面。
 */
import { useMemo } from 'react';
import {
  ODAIBA_PARK_CITY_APRON,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_LAND_TOP_Y,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_BEACH_BACK } from '@/data/world/odaibaParkCoastLayout';
import { ODAIBA_PARK_SKYLINE_GROUND } from '@/data/world/odaibaParkSkyline';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 一塊實心陸地：頂面剛好是走面高度，往下深嵌（沒有浮空的地皮）。 */
function LandSlab({ x, z, width, depth, height, topY, color }: {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  topY: number;
  color: string;
}) {
  return <mesh position={[x, topY - height / 2, z]} receiveShadow>
    <boxGeometry args={[width, height, depth]} />
    <meshStandardMaterial color={color} roughness={0.99} flatShading />
  </mesh>;
}

export default function OdaibaParkGround({ night }: { night: boolean }) {
  const landColor = night ? '#4A5C46' : C.grass;
  const beachBack = ODAIBA_PARK_BEACH_BACK;
  const apron = ODAIBA_PARK_CITY_APRON;
  const slabs = useMemo(() => ODAIBA_PARK_LAND.map(([minX, maxX, minZ, maxZ]) => ({
    x: (minX + maxX) / 2,
    z: (minZ + maxZ) / 2,
    width: maxX - minX,
    depth: maxZ - minZ,
  })), []);

  return <group>
    {/* 東京灣海面：一路鋪到地平線（含彩虹大橋遠景），任何角度看出去都是無盡的海。 */}
    <mesh position={[6, WATER_Y, -30]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[360, 220]} />
      <meshStandardMaterial color={night ? '#1F4C63' : C.water} roughness={0.14} metalness={0.32} transparent opacity={0.94} />
    </mesh>
    {/* 左右兩塊實心陸地鋪面（西側海濱＋東側海堤步道，南緣延伸到城市地基） */}
    {slabs.map((slab, index) => <LandSlab
      key={`land-${index}`}
      x={slab.x}
      z={slab.z}
      width={slab.width}
      depth={slab.depth}
      height={0.8}
      topY={GROUND_Y}
      color={landColor}
    />)}
    {/* 沙灘後方的單一無縫草地多邊形：一片實心量體，沒有任何分段或旋轉。 */}
    <LandSlab
      x={(beachBack.minX + beachBack.maxX) / 2}
      z={(beachBack.minZ + beachBack.maxZ) / 2}
      width={beachBack.maxX - beachBack.minX}
      depth={beachBack.maxZ - beachBack.minZ}
      height={beachBack.thickness}
      topY={beachBack.topY}
      color={landColor}
    />
    {/* 南側城市柏油地基：商場後方、外環道路與ゆりかもめ橋墩的實心基礎。 */}
    <LandSlab
      x={(apron.minX + apron.maxX) / 2}
      z={(apron.minZ + apron.maxZ) / 2}
      width={apron.maxX - apron.minX}
      depth={apron.maxZ - apron.minZ}
      height={apron.thickness}
      topY={apron.topY}
      color={night ? '#3E4246' : C.cityApron}
    />
    {/* 南側城市天際線地基：富士電視台本社大樓站在這塊南向延伸的城市街區上。 */}
    <LandSlab
      x={(ODAIBA_PARK_SKYLINE_GROUND.minX + ODAIBA_PARK_SKYLINE_GROUND.maxX) / 2}
      z={(ODAIBA_PARK_SKYLINE_GROUND.minZ + ODAIBA_PARK_SKYLINE_GROUND.maxZ) / 2}
      width={ODAIBA_PARK_SKYLINE_GROUND.maxX - ODAIBA_PARK_SKYLINE_GROUND.minX}
      depth={ODAIBA_PARK_SKYLINE_GROUND.maxZ - ODAIBA_PARK_SKYLINE_GROUND.minZ}
      height={ODAIBA_PARK_SKYLINE_GROUND.thickness}
      topY={ODAIBA_PARK_SKYLINE_GROUND.topY}
      color={night ? '#3E4246' : '#6B7076'}
    />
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
