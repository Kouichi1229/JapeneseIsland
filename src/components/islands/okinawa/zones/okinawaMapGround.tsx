'use client';

import { CoastalWalkway } from '../okinawaCoastalPath';
import { OKINAWA_VISUAL_RADIUS, OKINAWA_WATER_Y } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import type { OkinawaSceneMap } from '../../../../features/okinawa/engine/okinawaSceneMaps';
import { OKINAWA_MATS as M } from './okinawaPalette';

/**
 * 分區地圖的地表：每張獨立地圖只鋪自己的草地圓盤、沙灘與海面，
 * 度假區則沿用整座主島＋跨海木橋的海岸步道。
 */
export function OkinawaMapGround({ map }: { map: OkinawaSceneMap }) {
  if (map.openIsland) return <>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
      <circleGeometry args={[OKINAWA_VISUAL_RADIUS - 0.8, 64]} />
    </mesh>
    <CoastalWalkway />
  </>;
  const { x, z } = map.center;
  const radius = map.radius;

  return <group position={[x, 0, z]}>
    <mesh position={[0, OKINAWA_WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.seaDeep} receiveShadow>
      <ringGeometry args={[radius + 0.4, radius + 26, 64]} />
    </mesh>
    <mesh position={[0, OKINAWA_WATER_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sea}>
      <ringGeometry args={[radius - 0.1, radius + 12, 64]} />
    </mesh>
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sand} receiveShadow>
      <ringGeometry args={[radius - 1.1, radius + 0.5, 64]} />
    </mesh>
    <mesh position={[0, -0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
      <circleGeometry args={[radius - 0.9, 64]} />
    </mesh>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <circleGeometry args={[3.0, 40]} />
    </mesh>
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}>
      <ringGeometry args={[radius - 0.2, radius + 0.7, 48]} />
    </mesh>
  </group>;
}
