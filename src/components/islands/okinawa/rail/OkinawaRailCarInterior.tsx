'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { OKINAWA_RAIL_FRONT_CAR_OFFSET_Z } from '../../../../features/okinawa/engine/okinawaRailRideTransition';

const HALF_WIDTH = 0.9;
const FLOOR_Y = 0.07;
const CEILING_Y = 0.93;
const WINDOW_BOTTOM = 0.46;
const WINDOW_TOP = 0.78;
const CAR_HALF_LENGTH = 1.04;

function Panel({
  position,
  size,
  rotationY = 0,
}: {
  position: [number, number, number];
  size: [number, number];
  rotationY?: number;
}) {
  return <mesh position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]} material={M.stoneLight}>
    <planeGeometry args={size} />
  </mesh>;
}

/**
 * 前車廂的內裝：地板、天花板、腰板、窗框與長條座椅。
 * 車身外殼從內側看是背面剔除的，因此這裡補上真正的內裝面，
 * 車窗位置保持開口，車內鏡頭才能看到流動的沖繩街景。
 */
export function OkinawaRailCarInterior() {
  return <group position={[0, 0, OKINAWA_RAIL_FRONT_CAR_OFFSET_Z]}>
    <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight}>
      <planeGeometry args={[HALF_WIDTH * 2, CAR_HALF_LENGTH * 2]} />
    </mesh>
    <mesh position={[0, CEILING_Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.white}>
      <planeGeometry args={[HALF_WIDTH * 2, CAR_HALF_LENGTH * 2]} />
    </mesh>
    {[-1, 1].map((side) => <group key={`interior-side-${side}`}>
      <Panel rotationY={-side * Math.PI / 2} position={[side * HALF_WIDTH, WINDOW_BOTTOM / 2, 0]} size={[CAR_HALF_LENGTH * 2, WINDOW_BOTTOM]} />
      <Panel rotationY={-side * Math.PI / 2} position={[side * HALF_WIDTH, (WINDOW_TOP + CEILING_Y) / 2, 0]} size={[CAR_HALF_LENGTH * 2, CEILING_Y - WINDOW_TOP]} />
      {[-0.72, 0, 0.72].map((z) => <Panel key={`mullion-${side}-${z}`} rotationY={-side * Math.PI / 2} position={[side * HALF_WIDTH, (WINDOW_BOTTOM + WINDOW_TOP) / 2, z]} size={[0.07, WINDOW_TOP - WINDOW_BOTTOM]} />)}
    </group>)}
    {[-1, 1].map((side) => <mesh
      key={`seat-${side}`}
      position={[side * (HALF_WIDTH - 0.22), 0.26, 0]}
      material={M.clothBlue}
      castShadow
    >
      <boxGeometry args={[0.34, 0.18, CAR_HALF_LENGTH * 1.55]} />
    </mesh>)}
    {[-0.72, 0.72].map((z) => <mesh key={`strap-${z}`} position={[0, CEILING_Y - 0.14, z]} material={M.metal}>
      <cylinderGeometry args={[0.015, 0.015, 0.26, 6]} />
    </mesh>)}
    <mesh position={[0, 0.31, CAR_HALF_LENGTH - 0.02]} material={M.red}>
      <boxGeometry args={[0.5, 0.42, 0.04]} />
    </mesh>
    <pointLight position={[0, CEILING_Y - 0.08, 0]} intensity={0.35} distance={2.6} color="#fff4d6" />
  </group>;
}
