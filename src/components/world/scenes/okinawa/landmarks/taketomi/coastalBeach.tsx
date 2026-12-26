'use client';

/**
 * 沖繩旅行島北岬的「竹富島・星砂海灘」海岸扇區。
 *
 * 白沙以島心為圓心的環狀扇區鋪到新的 45m 海岸砂圈，外緣接上淺藍浪花與泡沫；
 * 道具半徑由舊版砂圈比例換算，因此沙灘、浪花與海堤護欄缺口仍然對齊。
 */

import { Hibiscus, PalmTree } from '../../../../../islands/okinawa/okinawaModels';
import {
  OKINAWA_BEACH_ARC,
  OKINAWA_BEACH_HALF_ARC,
  OKINAWA_BEACH_SAND_INNER,
  OKINAWA_BEACH_SAND_OUTER,
  OKINAWA_BEACH_SURF_INNER,
  OKINAWA_BEACH_SURF_OUTER,
  beachFacing,
  beachPoint,
} from '../../../../../../features/okinawa/engine/okinawaCoast';
import { ArcBand, BEACH_PALETTE, BeachParasol, Shell, StarSandCluster, Starfish } from './beachProps';
import { RopeBoardwalk } from './boardwalk';
import { BuffaloCart, BuffaloCartSign } from './buffaloCart';
import { CoralStoneWall, PandanusTree } from './coralGarden';

const SAND_Y = -0.3;
const WET_SAND_Y = -0.296;
const SHALLOW_Y = -0.292;
const SURF_Y = -0.288;
const FOAM_Y = -0.284;

const SAND_SPAN = OKINAWA_BEACH_SAND_OUTER - OKINAWA_BEACH_SAND_INNER;

/** 舊版砂圈 6.6～10.4m 的比例換算：同一組道具按比例搬到新海岸線。 */
const shore = (legacy: number) => OKINAWA_BEACH_SAND_INNER + ((legacy - 6.6) / 3.8) * SAND_SPAN;

const WET_SAND_INNER = shore(9.4);
const SHALLOW_OUTER = shore(10.3);
const PATH_SLABS = [6.15, 6.72, 7.29].map(shore);
const FOAM_BANDS = [
  { radius: shore(10.25), count: 14, scale: 0.26 },
  { radius: shore(10.6), count: 10, scale: 0.19 },
];
const SHELLS: [number, number][] = [[-0.15, 9.05], [0.13, 9.4], [-0.06, 9.65], [0.2, 8.8], [-0.21, 8.45]];
const STAR_SAND: [number, number, number, number][] = [
  [-0.13, 8.9, 0.75, 3],
  [0.16, 9.35, 0.6, 11],
  [-0.24, 9.6, 0.5, 23],
];

function at(offset: number, legacyRadius: number, y = SAND_Y): [number, number, number] {
  const [x, z] = beachPoint(offset, shore(legacyRadius));
  return [x, y, z];
}

/** local +X 指向外海的旋轉；珊瑚石矮牆沿著小徑方向砌。 */
function radialFacing(offset: number): number {
  return beachFacing(offset) - Math.PI / 2;
}

export function TaketomiCoastalBeach() {
  return <group>
    <ArcBand inner={OKINAWA_BEACH_SAND_INNER} outer={OKINAWA_BEACH_SAND_OUTER} from={OKINAWA_BEACH_ARC.from} to={OKINAWA_BEACH_ARC.to} y={SAND_Y} color={BEACH_PALETTE.drySand} />
    <ArcBand inner={WET_SAND_INNER} outer={OKINAWA_BEACH_SAND_OUTER} from={OKINAWA_BEACH_ARC.from} to={OKINAWA_BEACH_ARC.to} y={WET_SAND_Y} color={BEACH_PALETTE.wetSand} />
    <ArcBand inner={OKINAWA_BEACH_SURF_INNER} outer={SHALLOW_OUTER} from={OKINAWA_BEACH_ARC.from} to={OKINAWA_BEACH_ARC.to} y={SHALLOW_Y} color={BEACH_PALETTE.shallow} opacity={0.4} renderOrder={2} />
    <ArcBand inner={shore(10.2)} outer={OKINAWA_BEACH_SURF_OUTER} from={OKINAWA_BEACH_ARC.from} to={OKINAWA_BEACH_ARC.to} y={SURF_Y} color={BEACH_PALETTE.surf} opacity={0.48} renderOrder={3} />
    <ArcBand inner={shore(10.5)} outer={OKINAWA_BEACH_SURF_OUTER + 0.16} from={OKINAWA_BEACH_ARC.from} to={OKINAWA_BEACH_ARC.to} y={FOAM_Y} color={BEACH_PALETTE.foam} opacity={0.62} renderOrder={4} />

    {FOAM_BANDS.map((band) => Array.from({ length: band.count }, (_, index) => {
      const t = band.count === 1 ? 0.5 : index / (band.count - 1);
      const offset = (t - 0.5) * 2 * OKINAWA_BEACH_HALF_ARC * 0.96;
      const [x, z] = beachPoint(offset, band.radius + Math.sin(index * 1.7) * 0.12);
      const size = band.scale * (0.7 + ((index * 5) % 4) / 10);
      return <mesh
        key={`foam-${band.radius}-${index}`}
        position={[x, FOAM_Y + 0.004, z]}
        rotation={[0, -Math.atan2(x, z), 0]}
        scale={[size, size * 0.3, size * 0.72]}
        renderOrder={5}
      >
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.72} depthWrite={false} roughness={0.6} />
      </mesh>;
    }))}

    {[-1, 1].flatMap((side) => [6.9, 7.6, 8.3, 9.0, 9.7].map((legacy, index) => {
      const offset = side * (OKINAWA_BEACH_HALF_ARC - 0.006 + (index % 2) * 0.014);
      const [x, z] = beachPoint(offset, shore(legacy));
      const size = 0.42 + (index % 3) * 0.08;
      return <mesh key={`sand-edge-${side}-${legacy}`} position={[x, SAND_Y - 0.001, z]} rotation={[0, beachFacing(offset), 0]} scale={[size * 1.2, 0.05, size]}>
        <sphereGeometry args={[1, 9, 6]} />
        <meshStandardMaterial color={BEACH_PALETTE.drySand} roughness={1} />
      </mesh>;
    }))}

    {PATH_SLABS.map((radius, index) => <mesh key={`sand-path-${index}`} position={at(0, 6.6 + index * 0.57, SAND_Y + 0.008)} rotation={[0, beachFacing(0), 0]} receiveShadow>
      <boxGeometry args={[1.62, 0.04, 0.62]} />
      <meshStandardMaterial color={index % 2 ? BEACH_PALETTE.drySand : BEACH_PALETTE.sand} roughness={1} />
    </mesh>)}

    <RopeBoardwalk position={at(0, 8.5, SAND_Y + 0.01)} rotation={beachFacing(0)} length={2.7} width={1.15} />

    {[-1, 1].map((side) => <CoralStoneWall key={`beach-coral-wall-${side}`} position={at(side * 0.155, 6.95, SAND_Y)} rotation={radialFacing(side * 0.155)} length={1.55} height={0.55} />)}

    <Hibiscus position={at(-0.215, 6.5)} scale={1.0} />
    <Hibiscus position={at(0.225, 7.5)} scale={0.95} />
    <Hibiscus position={at(-0.245, 7.85)} scale={0.85} />
    <PalmTree position={at(0.26, 8.5)} scale={0.95} />
    <PalmTree position={at(-0.275, 8.15)} scale={0.85} />
    <PandanusTree position={at(-0.225, 8.95)} rotation={0.6} scale={0.95} />
    <PandanusTree position={at(0.25, 7.1)} rotation={-0.4} scale={0.8} />

    <BuffaloCart position={at(0.19, 9.1)} rotation={beachFacing(0.19) + Math.PI / 2} scale={0.95} />
    <BuffaloCartSign position={at(0.145, 7.95)} rotation={beachFacing(0.145) + Math.PI / 2} />

    {STAR_SAND.map(([offset, legacy, spread, seed]) => <StarSandCluster key={`beach-star-sand-${seed}`} position={at(offset, legacy, SAND_Y + 0.006)} radius={spread} count={12} seed={seed} />)}
    <Starfish position={at(-0.13, 9.25, SAND_Y + 0.014)} rotation={0.6} scale={1} />
    <Starfish position={at(0.11, 9.6, SAND_Y + 0.014)} rotation={-0.9} scale={0.85} color="#e46f5a" />
    {SHELLS.map(([offset, legacy], index) => <Shell key={`beach-shell-${legacy}`} position={at(offset, legacy, SAND_Y + 0.014)} rotation={index * 1.3} scale={0.9 + (index % 3) * 0.12} />)}
    <BeachParasol position={at(-0.185, 9.55)} rotation={-0.3} scale={0.85} />
  </group>;
}
