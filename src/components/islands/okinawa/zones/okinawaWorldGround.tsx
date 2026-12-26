'use client';

import { CoastalWalkway } from '../okinawaCoastalPath';
import { OKINAWA_VISUAL_RADIUS } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_MATS as M } from './okinawaPalette';

const PLAZAS: [number, number][] = [[0, 18.4], [0, 2.4], [12, -7.6], [-14, 8], [0, -32]];

/** 五大觀光沙盒島的地表：草地圓盤、海岸步道與五區交會的廣場石板。 */
export function OkinawaWorldGround() {
  return <group>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
      <circleGeometry args={[OKINAWA_VISUAL_RADIUS, 64]} />
    </mesh>
    <CoastalWalkway />
    {PLAZAS.map(([x, z], index) => <mesh
      key={`plaza-${index}`}
      position={[x, 0.008, z]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={M.sandLight}
      receiveShadow
    >
      <circleGeometry args={[2.6, 28]} />
    </mesh>)}
  </group>;
}
