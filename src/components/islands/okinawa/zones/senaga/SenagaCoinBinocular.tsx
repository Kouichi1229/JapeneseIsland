'use client';

import { OKINAWA_MATS as M } from '../okinawaPalette';

/** 單柱式海景投幣望遠鏡：一根立柱＋雙筒鏡身＋投幣燈，`rotation` 決定面海方向。 */
export function SenagaCoinBinocular({
  x,
  z,
  y = 0,
  rotation = 0,
}: {
  x: number;
  z: number;
  y?: number;
  rotation?: number;
}) {
  return <group position={[x, y, z]} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0.62, 0]} material={M.metal} castShadow>
      <cylinderGeometry args={[0.06, 0.08, 1.24, 6]} />
    </mesh>
    <mesh position={[0, 0.02, 0]} material={M.white} castShadow>
      <cylinderGeometry args={[0.16, 0.18, 0.04, 10]} />
    </mesh>
    <mesh position={[0, 1.32, 0.12]} rotation={[0.32, 0, 0]} material={M.aegeanDeep} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 0.62, 10]} />
    </mesh>
    <mesh position={[0, 1.5, 0.28]} material={M.glass}>
      <sphereGeometry args={[0.07, 8, 6]} />
    </mesh>
    <mesh position={[0.12, 1.02, 0]} material={M.glow}>
      <boxGeometry args={[0.05, 0.1, 0.02]} />
    </mesh>
  </group>;
}
