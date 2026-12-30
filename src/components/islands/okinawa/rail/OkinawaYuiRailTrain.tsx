'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

const CAR_LENGTH = 2.24;
const CAR_GAP = 0.18;
const CAR_WIDTH = 1.9;
const BODY_HEIGHT = 0.98;
/** 車頂空調的上緣離列車底盤中心的高度（月台雨棚淨空與測試共用）。 */
export const YUI_RAIL_TRAIN_BODY_TOP = BODY_HEIGHT + 0.13;

/** 一節車廂：白色車身、紅腰帶、深色車窗與車頂空調。車頭朝本地 +z。 */
function RailCar({ index, front }: { index: number; front: boolean }) {
  const z = front ? (CAR_LENGTH + CAR_GAP) / 2 : -(CAR_LENGTH + CAR_GAP) / 2;
  return <group key={`car-${index}`} position={[0, 0, z]}>
    <mesh position={[0, BODY_HEIGHT / 2, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[CAR_WIDTH, BODY_HEIGHT, CAR_LENGTH]} />
    </mesh>
    {/* 紅色腰帶與車頭紅鼻 */}
    <mesh position={[0, BODY_HEIGHT * 0.34, 0]} material={M.red}>
      <boxGeometry args={[CAR_WIDTH + 0.03, 0.2, CAR_LENGTH + 0.01]} />
    </mesh>
    {/* 車頭紅鼻留在擋風玻璃下緣，避免遮住前面展望席的視野。 */}
    {front
      ? <mesh position={[0, 0.2, CAR_LENGTH / 2 + 0.03]} material={M.red}>
        <boxGeometry args={[CAR_WIDTH * 0.92, 0.12, 0.05]} />
      </mesh>
      : <mesh position={[0, BODY_HEIGHT * 0.62, CAR_LENGTH / 2 + 0.01]} material={M.white}>
        <boxGeometry args={[CAR_WIDTH, 0.26, 0.04]} />
      </mesh>}
    {/* 車窗帶：兩側與車頭擋風玻璃 */}
    {[-1, 1].map((side) => <mesh key={`window-${side}`} position={[(side * (CAR_WIDTH + 0.02)) / 2, BODY_HEIGHT * 0.68, 0]} material={M.railGlass}>
      <boxGeometry args={[0.03, 0.34, CAR_LENGTH * 0.76]} />
    </mesh>)}
    <mesh position={[0, BODY_HEIGHT * 0.68, CAR_LENGTH / 2 + 0.02]} material={M.railGlass}>
      <boxGeometry args={[CAR_WIDTH * 0.72, 0.32, 0.04]} />
    </mesh>
    {/* 車門：兩側各一道紅框滑門 */}
    {[-1, 1].map((side) => [-0.55, 0.55].map((doorZ) => <mesh
      key={`door-${side}-${doorZ}`}
      position={[(side * (CAR_WIDTH + 0.035)) / 2, BODY_HEIGHT * 0.46, doorZ]}
      material={M.red}
    >
      <boxGeometry args={[0.04, 0.6, 0.5]} />
    </mesh>))}
    <mesh position={[0, BODY_HEIGHT + 0.06, 0]} material={M.stoneLight} castShadow>
      <boxGeometry args={[CAR_WIDTH * 0.82, 0.14, CAR_LENGTH * 0.82]} />
    </mesh>
    {/* 裙板與車燈 */}
    <mesh position={[0, 0.08, 0]} material={M.metal}>
      <boxGeometry args={[CAR_WIDTH * 0.94, 0.16, CAR_LENGTH * 0.9]} />
    </mesh>
    {front && [-0.58, 0.58].map((dx) => <mesh key={`lamp-${dx}`} position={[dx, 0.24, CAR_LENGTH / 2 + 0.03]} material={M.glow}>
      <boxGeometry args={[0.2, 0.12, 0.04]} />
    </mesh>)}
  </group>;
}

/** 兩節車廂的紅白塗裝ゆいレール列車（低面數、共用材質）。 */
export function YuiRailTrain() {
  return <group>
    <RailCar index={0} front />
    <RailCar index={1} front={false} />
  </group>;
}

export const YUI_RAIL_TRAIN_LENGTH = (CAR_LENGTH + CAR_GAP) * 2;
