'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

/** 沿高架航線散佈的白雲團（低面數球體）；列車前進時會自然向後流動。 */
const CLOUDS: readonly { x: number; y: number; z: number; scale: number }[] = [
  { x: -8, y: 12.5, z: -6, scale: 2.4 },
  { x: 14, y: 14.5, z: -14, scale: 3.1 },
  { x: 4, y: 11.8, z: 12, scale: 2.0 },
  { x: 20, y: 16.2, z: 6, scale: 2.7 },
  { x: -16, y: 15.4, z: 10, scale: 2.2 },
  { x: 8, y: 17.5, z: -26, scale: 3.4 },
];

export function OkinawaRailSkyClouds() {
  return <group>
    {CLOUDS.map((cloud) => <group
      key={`ride-cloud-${cloud.x}-${cloud.z}`}
      position={[cloud.x, cloud.y, cloud.z]}
      scale={cloud.scale}
    >
      <mesh material={M.white}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[1.1, 0.15, 0.2]} scale={[1.2, 0.72, 0.9]} material={M.white}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <mesh position={[-1.05, 0.1, -0.15]} scale={[0.9, 0.6, 0.8]} material={M.white}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
    </group>)}
  </group>;
}
