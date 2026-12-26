'use client';

import { OKINAWA_MATS as M } from './okinawaPalette';

/** 高架導軌的離地高度；三座車站共用，PR B 的單軌列車會跑在這條線上。 */
export const OKINAWA_RAIL_HEIGHT = 3.9;

/**
 * ゆいレール 高架導軌：從 `from` 連到 `to`（世界 x／z），
 * 由一根混凝土樑、兩條鋼軌與沿線橋墩組成，兩端預留給相鄰車站銜接。
 */
export function RailGuideway({
  from,
  to,
  height = OKINAWA_RAIL_HEIGHT,
  columns = 3,
}: {
  from: [number, number];
  to: [number, number];
  height?: number;
  columns?: number;
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const midX = (from[0] + to[0]) / 2;
  const midZ = (from[1] + to[1]) / 2;
  const columnPositions = Array.from({ length: columns }, (_, index) => (
    -length / 2 + ((index + 0.5) / columns) * length
  ));

  return <group position={[midX, 0, midZ]} rotation={[0, angle, 0]}>
    <mesh position={[0, height, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[0.72, 0.26, length]} />
    </mesh>
    {[-0.18, 0.18].map((offset) => <mesh key={`rail-${offset}`} position={[offset, height + 0.16, 0]} material={M.metal}>
      <boxGeometry args={[0.1, 0.08, length]} />
    </mesh>)}
    {columnPositions.map((z) => <group key={`column-${z}`} position={[0, 0, z]}>
      <mesh position={[0, height / 2, 0]} material={M.stoneDark} castShadow>
        <cylinderGeometry args={[0.16, 0.2, height - 0.2, 6]} />
      </mesh>
      <mesh position={[0, 0.12, 0]} material={M.stoneDark}>
        <boxGeometry args={[0.5, 0.24, 0.5]} />
      </mesh>
    </group>)}
  </group>;
}
