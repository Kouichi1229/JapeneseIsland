'use client';

/**
 * 沖繩地表漸層與空地花草的低面數零件。
 *
 * 草地與沙灘之間以同心色帶過渡，空地再撒上草叢與小花；
 * 全部使用模組層級共用色票，數量小、不新增任何貼圖或點光源。
 */
import { useMemo } from 'react';
import {
  groundBlendBands,
  meadowScatterPositions,
  type MeadowAvoidCircle,
} from '../../../../features/okinawa/engine/okinawaGroundBlend';

const BLADE = '#5f8f3c';
const BLADE_LIGHT = '#79a94a';
const FLOWER_COLORS = ['#f05a74', '#f6c844', '#e88bc4'] as const;
const NO_AVOID: readonly MeadowAvoidCircle[] = [];

export interface GroundBlendBandsProps {
  centerX?: number;
  centerZ?: number;
  radiusX: number;
  radiusZ?: number;
  /** 內圈顏色（例如石板或沙地）。 */
  fromColor: string;
  /** 外圈顏色（例如草地）。 */
  toColor: string;
  innerRatio?: number;
  steps?: number;
  y?: number;
  /** 選填：把內圈空洞填滿實心圓盤（石板廣場本體）。 */
  solidColor?: string;
}

/** 草地／沙灘／石板路的漸層過渡：由內圈實心圓盤往外逐圈混色。 */
export function GroundBlendBands({
  centerX = 0,
  centerZ = 0,
  radiusX,
  radiusZ,
  fromColor,
  toColor,
  innerRatio = 0.8,
  steps = 6,
  y = -0.006,
  solidColor,
}: GroundBlendBandsProps) {
  const depthScale = (radiusZ ?? radiusX) / radiusX;
  const bands = useMemo(
    () => groundBlendBands(fromColor, toColor, steps, innerRatio),
    [fromColor, toColor, steps, innerRatio],
  );
  const solidRadius = radiusX * innerRatio;
  return <group position={[centerX, y, centerZ]}>
    {solidColor && <mesh position={[0, -0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, depthScale, 1]} receiveShadow>
      <circleGeometry args={[solidRadius + 0.02, 48]} />
      <meshStandardMaterial color={solidColor} roughness={0.98} />
    </mesh>}
    {bands.map((band, index) => <mesh key={`ground-blend-${index}`} rotation={[-Math.PI / 2, 0, 0]} scale={[1, depthScale, 1]} receiveShadow>
      <ringGeometry args={[Math.max(0, band.inner * radiusX - 0.01), band.outer * radiusX, 48]} />
      <meshStandardMaterial color={band.color} roughness={1} />
    </mesh>)}
  </group>;
}

/** 一小叢草：三片細長草葉微微外張。 */
function GrassTuft({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    {[-0.09, 0, 0.09].map((offset, index) => <mesh key={`blade-${offset}`} position={[offset, 0.14, (index - 1) * 0.05]} rotation={[0, index * 0.7, (index - 1) * 0.28]} castShadow>
      <coneGeometry args={[0.035, 0.32 + index * 0.04, 4]} />
      <meshStandardMaterial color={index % 2 ? BLADE : BLADE_LIGHT} roughness={0.95} flatShading />
    </mesh>)}
  </group>;
}

/** 一小撮野花：低矮綠葉叢上三朵彩色小花。 */
function FlowerTuft({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, 0.1, 0]} castShadow>
      <icosahedronGeometry args={[0.15, 0]} />
      <meshStandardMaterial color={BLADE} roughness={0.95} flatShading />
    </mesh>
    {[[-0.1, 0.2, 0.06], [0.11, 0.22, -0.04], [0.01, 0.26, -0.12]].map(([x, y, z], index) => <mesh key={`flower-${index}`} position={[x, y, z]} castShadow>
      <sphereGeometry args={[0.05, 6, 5]} />
      <meshStandardMaterial color={FLOWER_COLORS[index % FLOWER_COLORS.length]} roughness={0.7} />
    </mesh>)}
  </group>;
}

export interface ScatterMeadowProps {
  seed: number;
  count: number;
  minRadius: number;
  maxRadius: number;
  avoid?: readonly MeadowAvoidCircle[];
  y?: number;
}

/** 空地上的花草點綴：固定種子散佈，避開廣場、露台與沙洲。 */
export function ScatterMeadow({
  seed,
  count,
  minRadius,
  maxRadius,
  avoid = NO_AVOID,
  y = 0,
}: ScatterMeadowProps) {
  const points = useMemo(
    () => meadowScatterPositions(seed, count, minRadius, maxRadius, avoid),
    [seed, count, minRadius, maxRadius, avoid],
  );
  return <group position={[0, y, 0]}>
    {points.map((point, index) => point.kind === 'flower'
      ? <group key={`meadow-flower-${index}`} position={[point.x, 0.02, point.z]}>
        <FlowerTuft scale={point.scale} />
      </group>
      : <group key={`meadow-grass-${index}`} position={[point.x, 0.02, point.z]}>
        <GrassTuft scale={point.scale} />
      </group>)}
  </group>;
}
