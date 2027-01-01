"use client";

/**
 * 京都・音羽古寺與鎌倉・長谷古寺共用的「和風木造本堂」量體。
 *
 * 只負責白壁、深焦茶木柱列、格子拉門與單重深出簷黑瓦；基壇與石階由
 * `TempleTerrace` 的 `HondoPodium` 長出來，座標全部讀 `TEMPLE_HONDO`。
 * 屋身尺寸（牆高、柱徑、出簷、屋脊）由各古剎自己的資料帶進來。
 */
import { TEMPLE_HONDO } from "@/data/culture/templeIsland";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

export interface TempleHallSpec {
  wallHeight: number;
  columnSection: number;
  columnHeight: number;
  columnCount: number;
  eaveOverhang: number;
  eaveThickness: number;
  roofRise: number;
}

export default function TempleGroupHall({ spec, name }: { spec: TempleHallSpec; name: string }) {
  const H = TEMPLE_HONDO;
  const podiumY = H.podium.height;
  const body = H.body;
  const width = body.x1 - body.x0;
  const depth = body.z1 - body.z0;
  const centerX = (body.x0 + body.x1) / 2;
  const centerZ = (body.z0 + body.z1) / 2;
  const columns = Array.from({ length: spec.columnCount }, (_, index) => (
    body.z0 + 0.45 + (index * (depth - 0.9)) / (spec.columnCount - 1)
  ));
  const doors = [-1, 0, 1].map((slot) => centerZ + slot * 1.7);
  const eaveY = podiumY + spec.wallHeight + spec.eaveThickness / 2;

  return <group name={name}>
    <mesh position={[centerX, podiumY + spec.wallHeight / 2, centerZ]} material={M.plaster} castShadow>
      <boxGeometry args={[width, spec.wallHeight, depth]} />
    </mesh>
    <mesh position={[centerX, podiumY + 0.14, centerZ]} material={M.darkWood}>
      <boxGeometry args={[width + 0.12, 0.28, depth + 0.12]} />
    </mesh>
    {columns.map((z) => <mesh
      key={`${name}-column-${z.toFixed(2)}`}
      position={[body.x0 - spec.columnSection / 2, podiumY + spec.columnHeight / 2, z]}
      material={M.darkWood}
      castShadow
    >
      <boxGeometry args={[spec.columnSection, spec.columnHeight, spec.columnSection]} />
    </mesh>)}
    {doors.map((z) => <group key={`${name}-door-${z.toFixed(2)}`} position={[body.x0 - 0.03, podiumY, z]}>
      <mesh position={[0, 1, 0]} material={M.darkWood}>
        <boxGeometry args={[0.06, 1.9, 1.5]} />
      </mesh>
      {[-0.45, 0, 0.45].map((offset) => <mesh key={`${name}-slat-${z}-${offset}`} position={[-0.04, 1, offset]} material={M.beam}>
        <boxGeometry args={[0.04, 1.78, 0.05]} />
      </mesh>)}
    </group>)}
    <mesh position={[centerX, eaveY, centerZ]} material={M.tile} castShadow>
      <boxGeometry args={[width + spec.eaveOverhang * 2, spec.eaveThickness, depth + spec.eaveOverhang * 2]} />
    </mesh>
    <mesh position={[centerX, eaveY + spec.roofRise / 2, centerZ]} material={M.tile} castShadow>
      <boxGeometry args={[width * 0.8, spec.roofRise, depth * 0.78]} />
    </mesh>
    <mesh position={[centerX, eaveY + spec.roofRise, centerZ]} material={M.tileRidge}>
      <boxGeometry args={[0.42, 0.18, depth * 0.84]} />
    </mesh>
  </group>;
}
