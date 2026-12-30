'use client';

import { SENAGA_PARAPET } from '../../../../../data/okinawa/senagaTerrace';
import { OKINAWA_MATS as M } from '../okinawaPalette';

/**
 * 純白低矮女兒牆＋愛琴海藍頂部扶手：總高約 1.0m，
 * 只到人物胸口，不會遮住上半身，也不會切掉 NPC 的頭。
 * 沿 local x 方向延伸；側牆請傳 `rotation = Math.PI / 2`。
 */
export function SenagaParapet({
  x,
  z,
  y,
  length,
  rotation = 0,
}: {
  x: number;
  z: number;
  y: number;
  length: number;
  rotation?: number;
}) {
  const { wallHeight, thickness, capHeight, capThickness } = SENAGA_PARAPET;
  return <group position={[x, y, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.04, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[length, 0.08, thickness + 0.06]} />
    </mesh>
    <mesh position={[0, wallHeight / 2, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[length, wallHeight, thickness]} />
    </mesh>
    <mesh position={[0, wallHeight + capHeight / 2, 0]} material={M.aegean} castShadow>
      <boxGeometry args={[length + capThickness * 0.5, capHeight, capThickness]} />
    </mesh>
  </group>;
}
