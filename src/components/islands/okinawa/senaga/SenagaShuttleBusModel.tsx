'use client';

/**
 * 瀬長島接駁巴士的 3D 車體（藍白海風小巴）。
 *
 * 車頭朝 local +z，西側（local -x）是面向廣場的車門；
 * 車頂有路線牌，車身下緣是愛琴海藍、上緣純白，四顆輪胎不落地穿模。
 */
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import { Billboard } from '../zones/okinawaBillboard';
import {
  OKINAWA_SHUTTLE_BUS_LIGHTBOX,
  OKINAWA_SHUTTLE_BUS_ROOF_TOP,
} from '../../../../data/okinawa/shuttleBus';

export function SenagaShuttleBusModel() {
  return <group>
    <mesh position={[0, 0.52, 0]} material={M.dark} castShadow>
      <boxGeometry args={[2.0, 0.34, 4.3]} />
    </mesh>
    <mesh position={[0, 1.0, 0]} material={M.aegean} castShadow receiveShadow>
      <boxGeometry args={[2.3, 0.88, 4.8]} />
    </mesh>
    <mesh position={[0, 1.82, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[2.26, 0.86, 4.72]} />
    </mesh>
    <mesh position={[0, 2.3, 0]} material={M.white} castShadow>
      <boxGeometry args={[2.08, 0.16, 4.36]} />
    </mesh>
    <mesh position={[0, 2.4, 0]} material={M.white}>
      <boxGeometry args={[1.72, 0.1, 3.9]} />
    </mesh>
    <mesh position={[0, 1.28, 0]} material={M.skyBlue}>
      <boxGeometry args={[2.34, 0.13, 4.82]} />
    </mesh>

    {[-1, 1].map((side) => <group key={`bus-window-${side}`}>
      <mesh position={[side * 1.16, 1.86, 0]} material={M.glass}>
        <boxGeometry args={[0.04, 0.56, 3.9]} />
      </mesh>
      <mesh position={[side * 1.17, 1.86, 0]} material={M.aegeanDeep}>
        <boxGeometry args={[0.02, 0.6, 0.08]} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.86, 2.42]} material={M.glass}>
      <boxGeometry args={[2.02, 0.6, 0.05]} />
    </mesh>
    <mesh position={[0, 1.86, -2.4]} material={M.glass}>
      <boxGeometry args={[2.0, 0.56, 0.04]} />
    </mesh>
    <mesh position={[0, 0.86, 2.42]} material={M.white}>
      <boxGeometry args={[2.26, 0.4, 0.05]} />
    </mesh>
    <mesh position={[0, 0.86, -2.4]} material={M.white}>
      <boxGeometry args={[2.2, 0.4, 0.05]} />
    </mesh>

    {/* 西側車門：深色玻璃＋白色門框 */}
    <mesh position={[-1.17, 1.32, 0.9]} material={M.white}>
      <boxGeometry args={[0.05, 1.62, 1.0]} />
    </mesh>
    <mesh position={[-1.2, 1.42, 0.9]} material={M.glass}>
      <boxGeometry args={[0.03, 1.24, 0.82]} />
    </mesh>
    <mesh position={[-1.21, 1.27, 0.45]} material={M.metal}>
      <boxGeometry args={[0.03, 0.06, 0.16]} />
    </mesh>

    {[[-1.05, 1.5], [1.05, 1.5], [-1.05, -1.5], [1.05, -1.5]].map(([x, z]) => <mesh
      key={`bus-wheel-${x}-${z}`}
      position={[x, 0.36, z]}
      rotation={[0, 0, Math.PI / 2]}
      material={M.dark}
      castShadow
    >
      <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`bus-light-${side}`} position={[side * 0.78, 0.92, 2.43]} material={M.glow}>
      <sphereGeometry args={[0.1, 10, 8]} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`bus-tail-${side}`} position={[side * 0.8, 0.98, -2.42]} material={M.red}>
      <boxGeometry args={[0.18, 0.14, 0.05]} />
    </mesh>)}
    {[-1, 1].map((side) => <group key={`bus-mirror-${side}`} position={[side * 1.24, 1.72, 2.1]}>
      <mesh material={M.metal}><boxGeometry args={[0.22, 0.06, 0.06]} /></mesh>
      <mesh position={[side * 0.12, 0, 0]} material={M.dark}><boxGeometry args={[0.05, 0.22, 0.14]} /></mesh>
    </group>)}

    {/* 車頂燈箱：底座貼齊最高車頂，牌面完整浮在車頂正上方，文字不再被切半。 */}
    <mesh position={[0, OKINAWA_SHUTTLE_BUS_ROOF_TOP + 0.03, 1.35]} material={M.aegeanDeep} castShadow>
      <boxGeometry args={[OKINAWA_SHUTTLE_BUS_LIGHTBOX.width + 0.08, 0.06, 0.12]} />
    </mesh>
    <Billboard
      text="シャトルバス"
      color="#2f9fb5"
      width={OKINAWA_SHUTTLE_BUS_LIGHTBOX.width}
      height={OKINAWA_SHUTTLE_BUS_LIGHTBOX.height}
      position={[0, OKINAWA_SHUTTLE_BUS_LIGHTBOX.y, 1.35]}
      rotation={0}
      fontSize={52}
    />
  </group>;
}

export default SenagaShuttleBusModel;
