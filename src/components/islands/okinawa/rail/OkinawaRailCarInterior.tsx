'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { OKINAWA_RAIL_FRONT_CAR_OFFSET_Z } from '../../../../features/okinawa/engine/okinawaRailRideTransition';
import { OkinawaRailCockpit } from './OkinawaRailCockpit';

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
  return <mesh position={position} rotation={[0, rotationY, 0]} material={M.stoneLight}>
    <planeGeometry args={size} />
  </mesh>;
}

/** 藍色絨布展望座椅靠背：座墊＋圓角上緣，位在畫面下方不遮住前擋視野。 */
function SeatBack({ x, z }: { x: number; z: number }) {
  return <group position={[x, FLOOR_Y, z]}>
    <mesh position={[0, 0.26, 0]} material={M.clothBlue} castShadow>
      <boxGeometry args={[0.52, 0.44, 0.12]} />
    </mesh>
    <mesh position={[0, 0.49, 0]} rotation={[0, 0, Math.PI / 2]} material={M.clothBlue}>
      <cylinderGeometry args={[0.06, 0.06, 0.52, 10]} />
    </mesh>
    <mesh position={[0, 0.27, -0.075]} material={M.clothBlue}>
      <boxGeometry args={[0.56, 0.4, 0.03]} />
    </mesh>
  </group>;
}

/**
 * 前車廂的「前面展望席」內裝。
 *
 * 車身外殼從內側看是背面剔除的，因此這裡補上真正的內裝面：地板、天花板、
 * 腰板與窗框保持側窗開口，車頭則是深灰駕駛台＋傾斜前擋風玻璃；
 * 第一排的藍色絨布座椅靠背固定在畫面下方，讓主觀視角剛好越過椅背看見軌道。
 */
export function OkinawaRailCarInterior({ speed = 0 }: { speed?: number }) {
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
      {/* 車窗上緣白色飾條 */}
      <Panel rotationY={-side * Math.PI / 2} position={[side * HALF_WIDTH, WINDOW_TOP + 0.02, -CAR_HALF_LENGTH + 0.3]} size={[0.58, 0.06]} />
    </group>)}

    <OkinawaRailCockpit speed={speed} />

    <SeatBack x={-0.36} z={0.34} />
    <SeatBack x={0.36} z={0.34} />

    {/* 車頂扶手吊帶與白光燈條 */}
    {[-0.55, 0.1].map((z) => <mesh key={`strap-${z}`} position={[0, CEILING_Y - 0.12, z]} material={M.metal}>
      <cylinderGeometry args={[0.015, 0.015, 0.24, 6]} />
    </mesh>)}
    <mesh position={[0, CEILING_Y - 0.02, 0.1]} material={M.glow}>
      <boxGeometry args={[0.52, 0.02, 0.9]} />
    </mesh>
    <pointLight position={[0, CEILING_Y - 0.1, 0.1]} intensity={0.3} distance={2.4} color="#fff4d6" />
  </group>;
}
