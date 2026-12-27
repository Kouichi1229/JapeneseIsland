'use client';

import { OKINAWA_MATS as M } from '../zones/okinawaPalette';

const DASH_Z = 0.86;
const DASH_Y = 0.4;
const GLASS_Z = 1.02;

/** 單顆指針儀表：外框、深色面盤、刻度與指針。 */
function Gauge({ x, needle }: { x: number; needle: number }) {
  return <group position={[x, 0.55, DASH_Z - 0.04]} rotation={[-0.2, Math.PI, 0]}>
    <mesh material={M.metal}>
      <torusGeometry args={[0.082, 0.009, 8, 20]} />
    </mesh>
    <mesh position={[0, 0, -0.004]} material={M.dark}>
      <circleGeometry args={[0.075, 20]} />
    </mesh>
    {[-0.9, -0.45, 0, 0.45, 0.9].map((angle) => <mesh
      key={`tick-${angle}`}
      position={[Math.sin(angle) * 0.055, Math.cos(angle) * 0.055, 0.002]}
      rotation={[0, 0, -angle]}
      material={M.metal}
    >
      <boxGeometry args={[0.006, 0.014, 0.002]} />
    </mesh>)}
    <mesh position={[0, 0, 0.004]} rotation={[0, 0, -needle]} material={M.metal}>
      <boxGeometry args={[0.007, 0.062, 0.003]} />
    </mesh>
    <mesh position={[0, 0, 0.006]} material={M.glow}>
      <circleGeometry args={[0.011, 10]} />
    </mesh>
    <mesh position={[0, 0.052, 0.002]} material={M.metal}>
      <boxGeometry args={[0.03, 0.004, 0.002]} />
    </mesh>
  </group>;
}

/**
 * ゆいレール 前面展望席的單軌駕駛台。
 *
 * 全部以低面數幾何組成：深灰儀表板、速度表／壓力表、推進手柄、指示燈與白色駕駛室隔板，
 * 面向傾斜的大面積前擋風玻璃。`speed`（0～1）會推動速度表指針，讓起步與進站有節奏。
 */
export function OkinawaRailCockpit({ speed = 0 }: { speed?: number }) {
  const needle = -0.8 + Math.min(1, Math.max(0, speed)) * 1.6;
  return <group>
    {/* 儀表板本體與斜向頂面 */}
    <mesh position={[0, DASH_Y, DASH_Z]} material={M.dark}>
      <boxGeometry args={[1.72, 0.22, 0.32]} />
    </mesh>
    <mesh position={[0, DASH_Y + 0.12, DASH_Z + 0.05]} rotation={[-0.32, 0, 0]} material={M.metal}>
      <boxGeometry args={[1.6, 0.04, 0.3]} />
    </mesh>
    <mesh position={[0, DASH_Y + 0.09, DASH_Z - 0.165]} material={M.asphalt}>
      <boxGeometry args={[1.58, 0.014, 0.26]} />
    </mesh>

    <Gauge x={-0.3} needle={needle} />
    <Gauge x={0.3} needle={needle * 0.6 - 0.2} />

    {/* 推進手柄：往前推代表加速 */}
    <group position={[0.66, DASH_Y + 0.12, DASH_Z - 0.02]} rotation={[-0.28, 0, 0]}>
      <mesh material={M.metal}>
        <cylinderGeometry args={[0.018, 0.024, 0.26, 8]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={M.red}>
        <sphereGeometry args={[0.042, 10, 8]} />
      </mesh>
      <mesh position={[0, -0.12, 0]} material={M.dark}>
        <boxGeometry args={[0.1, 0.03, 0.12]} />
      </mesh>
    </group>

    {/* 指示燈號：綠（運轉）、黃（注意）、紅（車門） */}
    {([
      { x: -0.66, material: M.leaf },
      { x: -0.58, material: M.glow },
      { x: -0.5, material: M.red },
    ] as const).map((light) => <mesh
      key={`dash-light-${light.x}`}
      position={[light.x, DASH_Y + 0.09, DASH_Z - 0.1]}
      material={light.material}
    >
      <boxGeometry args={[0.035, 0.026, 0.014]} />
    </mesh>)}

    {/* 前擋風玻璃：頂部橫樑、中央細柱與貼近車頭的玻璃面 */}
    <mesh position={[0, 0.88, GLASS_Z]} material={M.white}>
      <boxGeometry args={[1.8, 0.1, 0.07]} />
    </mesh>
    <mesh position={[0, 0.66, GLASS_Z]} rotation={[0.16, Math.PI, 0]} material={M.railGlass}>
      <planeGeometry args={[1.72, 0.42]} />
    </mesh>
    <mesh position={[0, 0.66, GLASS_Z + 0.01]} rotation={[-0.16, 0, 0]} material={M.white}>
      <boxGeometry args={[0.022, 0.42, 0.02]} />
    </mesh>
    {[-1, 1].map((side) => <mesh
      key={`apillar-${side}`}
      position={[side * 0.86, 0.68, GLASS_Z - 0.02]}
      rotation={[0, 0, side * 0.09]}
      material={M.white}
    >
      <boxGeometry args={[0.09, 0.48, 0.08]} />
    </mesh>)}

    {/* 駕駛室白色隔板與抓握橫桿 */}
    {[-1, 1].map((side) => <mesh
      key={`cab-partition-${side}`}
      position={[side * 0.79, 0.4, 0.6]}
      material={M.white}
    >
      <boxGeometry args={[0.05, 0.66, 0.42]} />
    </mesh>)}
    <mesh position={[0, 0.8, 0.94]} rotation={[0, 0, Math.PI / 2]} material={M.metal}>
      <cylinderGeometry args={[0.016, 0.016, 1.5, 8]} />
    </mesh>
  </group>;
}
