'use client';

/**
 * 沖繩入口的成對門柱鎮守：琉球石灰岩方柱門墩（基座＋柱身＋頂板）＋石獅子。
 *
 * 左側閉口「吽」招福、右側張口「阿」驅邪，兩尊微微向內相對。
 * 柱身刻意做出三層收分、四角刻線與珊瑚孔洞，讓門墩有石匠手工的層次，
 * 而不是兩根同尺寸方塊複製貼上。
 */

import { ShisaStatue } from './ShisaStatue';

const LIMESTONE = '#d6cbb4';
const LIMESTONE_DARK = '#b3a68d';
const LIMESTONE_LIGHT = '#e6ddc8';
const LIMESTONE_SHADE = '#9c8f77';

/** 門墩頂板上緣高度；石獅子的底座就坐在這個高度。 */
export const SHISA_GATE_TOP_Y = 0.92;

const PITS: [number, number, number, number][] = [
  [-0.2, 0.36, 0.27, 0.05],
  [0.16, 0.5, 0.27, 0.04],
  [0.02, 0.66, 0.27, 0.035],
  [0.24, 0.42, -0.05, 0.045],
  [-0.24, 0.58, -0.08, 0.04],
  [-0.05, 0.32, -0.27, 0.042],
];

function LimestonePits() {
  return <>
    {PITS.map(([x, y, z, radius], index) => (
      <mesh key={`limestone-pit-${index}`} position={[x, y, z]} scale={[1, 0.7, 1]}>
        <dodecahedronGeometry args={[radius, 0]} />
        <meshStandardMaterial color={index % 2 ? LIMESTONE_DARK : LIMESTONE_LIGHT} roughness={1} flatShading />
      </mesh>
    ))}
  </>;
}

/** 單座門墩：下層大石台、上層收分石台、柱身、頂板與壓頂石。 */
export function ShisaGatePillar({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.92, 0.16, 0.92]} />
      <meshStandardMaterial color={LIMESTONE_DARK} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.74, 0.1, 0.74]} />
      <meshStandardMaterial color={LIMESTONE} roughness={1} flatShading />
    </mesh>

    <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.56, 0.52, 0.56]} />
      <meshStandardMaterial color={LIMESTONE} roughness={1} flatShading />
    </mesh>
    {[-1, 1].map((side) => <mesh key={`gate-groove-${side}`} position={[side * 0.17, 0.52, 0.281]}>
      <boxGeometry args={[0.05, 0.44, 0.012]} />
      <meshStandardMaterial color={LIMESTONE_SHADE} roughness={1} />
    </mesh>)}
    <LimestonePits />

    <mesh position={[0, 0.83, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.8, 0.1, 0.8]} />
      <meshStandardMaterial color={LIMESTONE_LIGHT} roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 0.9, 0]} castShadow>
      <boxGeometry args={[0.86, 0.04, 0.86]} />
      <meshStandardMaterial color={LIMESTONE_DARK} roughness={1} />
    </mesh>
  </group>;
}

/** 成對門柱鎮守：左閉口「吽」、右張口「阿」，兩尊微微朝內守著入口。 */
export function ShisaGatePair({
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  spacing = 1.8,
  statueScale = 0.72,
}: {
  position?: [number, number, number];
  rotation?: number;
  scale?: number;
  spacing?: number;
  statueScale?: number;
}) {
  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    {([-1, 1] as const).map((side) => <group key={`shisa-gate-${side}`} position={[(side * spacing) / 2, 0, 0]}>
      <ShisaGatePillar />
      <ShisaStatue
        variant={side < 0 ? 'closed' : 'open'}
        position={[0, SHISA_GATE_TOP_Y, 0]}
        rotation={side < 0 ? 0.24 : -0.24}
        scale={statueScale}
      />
    </group>)}
  </group>;
}
