'use client';

import { CoastalWalkway } from '../okinawaCoastalPath';
import { OKINAWA_VISUAL_RADIUS, OKINAWA_WATER_Y } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import type { OkinawaSceneMap } from '../../../../features/okinawa/engine/okinawaSceneMaps';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { GroundBlendBands, ScatterMeadow } from './okinawaGroundDecor';

/** 度假區空地花草避讓圈：廣場、白色露台、跨海木橋與星砂沙洲。 */
const RESORT_MEADOW_AVOID = [
  { x: 0, z: 11.5, radius: 15 },
  { x: -14, z: 6, radius: 9 },
  { x: 0, z: -22, radius: 4 },
  { x: 0, z: -31, radius: 9 },
] as const;

/**
 * 分區地圖的地表：每張獨立地圖只鋪自己的草地圓盤、沙灘與海面，
 * 度假區則沿用整座主島＋跨海木橋的海岸步道。
 * 草地與沙灘之間鋪一圈漸層色帶，並在空地撒上草叢與小花。
 */
export function OkinawaMapGround({ map }: { map: OkinawaSceneMap }) {
  if (map.openIsland) return <>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
      <circleGeometry args={[OKINAWA_VISUAL_RADIUS - 0.8, 64]} />
    </mesh>
    <CoastalWalkway />
    <ScatterMeadow seed={517} count={22} minRadius={10} maxRadius={21} avoid={RESORT_MEADOW_AVOID} y={0.005} />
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
    <GroundBlendBands radiusX={radius - 0.9} fromColor="#a9c47f" toColor="#f4e8c1" innerRatio={0.9} steps={5} y={-0.02} />
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <circleGeometry args={[3.0, 40]} />
    </mesh>
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}>
      <ringGeometry args={[radius - 0.2, radius + 0.7, 48]} />
    </mesh>
    <ScatterMeadow seed={Math.round(radius * 31)} count={10} minRadius={radius * 0.55} maxRadius={radius * 0.85} y={0.006} />
  </group>;
}
