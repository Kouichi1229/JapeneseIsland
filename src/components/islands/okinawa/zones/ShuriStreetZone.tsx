'use client';

import { MinshukuLandmark } from '../../../world/scenes/okinawa/landmarks/minshuku';
import { TsuboyaWorkshopLandmark } from '../../../world/scenes/okinawa/landmarks/tsuboya';
import { YuiRailLandmark } from '../../../world/scenes/okinawa/landmarks/yuiRail';
import { Hibiscus, PalmTree, CoralWall } from '../okinawaModels';
import { SignBoard } from '../okinawaStreetModels';
import { SHURI_STREET_PROPS } from '../../../../data/okinawa/worldProps';
import { OKINAWA_SHURI_HILL, shuriHillHeightAt } from '../../../../features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_SHURI_SLOPE_STEPS } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { RailGuideway } from './okinawaRailGuideway';
import { Billboard } from './okinawaBillboard';

const HILL_WIDTH = OKINAWA_SHURI_HILL.maxX - OKINAWA_SHURI_HILL.minX;
const HILL_CENTER_X = (OKINAWA_SHURI_HILL.minX + OKINAWA_SHURI_HILL.maxX) / 2;
const HILL_BASE_Y = -0.26;

function slopeGeometry(startZ: number, endZ: number) {
  const run = Math.abs(endZ - startZ);
  const angle = Math.atan2(OKINAWA_SHURI_HILL.topY, run);
  return { run, angle, length: Math.hypot(run, OKINAWA_SHURI_HILL.topY) };
}

/** 石疊緩坡：以傾斜的厚石板貼合 `shuriHillHeightAt`，再壓上等距石階線條。 */
function StoneSlope({ startZ, endZ, direction }: { startZ: number; endZ: number; direction: 1 | -1 }) {
  const { angle, length } = slopeGeometry(startZ, endZ);
  const centerZ = (startZ + endZ) / 2;
  const thickness = 0.26;
  const steps = Array.from({ length: OKINAWA_SHURI_SLOPE_STEPS }, (_, index) => (
    startZ + ((index + 0.5) / OKINAWA_SHURI_SLOPE_STEPS) * (endZ - startZ)
  ));

  return <group>
    <mesh
      position={[HILL_CENTER_X, OKINAWA_SHURI_HILL.topY / 2 - thickness / 2, centerZ]}
      rotation={[direction * angle, 0, 0]}
      material={M.stone}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[HILL_WIDTH, thickness, length]} />
    </mesh>
    {steps.map((z, index) => <mesh
      key={`shuri-step-${z.toFixed(2)}`}
      position={[HILL_CENTER_X, shuriHillHeightAt(HILL_CENTER_X, z) + 0.012, z]}
      material={index % 2 ? M.stoneLight : M.stoneDark}
      receiveShadow
    >
      <boxGeometry args={[HILL_WIDTH - 0.1, 0.04, 0.12]} />
    </mesh>)}
  </group>;
}

/** 首里古街＆壺屋陶藝巷：石疊緩坡、赤瓦古民家民宿、陶器展示架與首里站月台。 */
export function ShuriStreetZone() {
  const props = SHURI_STREET_PROPS;
  const hill = OKINAWA_SHURI_HILL;
  return <group>
    {/* 丘陵平台：石牆基座一路補到地面，平台頂面與可走高度同為 1.0m */}
    <mesh
      position={[HILL_CENTER_X, (hill.topY + HILL_BASE_Y) / 2, (hill.plateauStartZ + hill.plateauEndZ) / 2]}
      material={M.stoneDark}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[HILL_WIDTH, hill.topY - HILL_BASE_Y, hill.plateauStartZ - hill.plateauEndZ]} />
    </mesh>
    <mesh
      position={[HILL_CENTER_X, hill.topY + 0.006, (hill.plateauStartZ + hill.plateauEndZ) / 2]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={M.stoneLight}
      receiveShadow
    >
      <planeGeometry args={[HILL_WIDTH - 0.08, hill.plateauStartZ - hill.plateauEndZ]} />
    </mesh>

    <StoneSlope startZ={hill.rampUpStartZ} endZ={hill.plateauStartZ} direction={1} />
    <StoneSlope startZ={hill.rampDownEndZ} endZ={hill.plateauEndZ} direction={-1} />

    {/* 坡道兩側的珊瑚石矮牆：把石疊道框成一條古街巷弄 */}
    {[-1, 1].map((side) => <CoralWall
      key={`slope-wall-${side}`}
      position={[HILL_CENTER_X + side * (HILL_WIDTH / 2 + 0.35), 0, (hill.rampUpStartZ + hill.plateauStartZ) / 2]}
      rotation={Math.PI / 2}
      length={4.6}
      height={0.5}
    />)}

    <group position={[props.minshuku.x, props.minshuku.y, props.minshuku.z]} rotation={[0, props.minshuku.rotation, 0]} scale={props.minshuku.scale}>
      <MinshukuLandmark />
    </group>
    <Billboard text="首里の宿" color="#b3402a" width={1.8} height={0.42} position={[props.minshuku.x, 2.9, props.minshuku.z + 0.9]} rotation={Math.PI} />

    <group position={[props.tsuboya.x, 0, props.tsuboya.z]} rotation={[0, props.tsuboya.rotation, 0]} scale={props.tsuboya.scale}>
      <TsuboyaWorkshopLandmark />
    </group>

    <group position={[props.station.x, 0, props.station.z]} rotation={[0, props.station.rotation, 0]} scale={props.station.scale}>
      <YuiRailLandmark />
    </group>
    <RailGuideway from={[8.4, -13.4]} to={[16.8, -13.4]} height={3.7} columns={2} />
    <Billboard text="首里駅 しゅりえき" color="#d93829" width={2.2} height={0.46} position={[props.station.x, 3.0, props.station.z - 1.2]} rotation={Math.PI} />

    {props.palms.map(({ x, z }) => <PalmTree key={`shuri-palm-${x}`} position={[x, shuriHillHeightAt(x, z), z]} scale={0.95} />)}
    {props.hibiscus.map(({ x, z }) => <Hibiscus key={`shuri-hibiscus-${x}`} position={[x, shuriHillHeightAt(x, z), z]} scale={0.9} />)}
    {props.signs.map(({ x, z, text, color }) => <SignBoard key={text} position={[x, shuriHillHeightAt(x, z), z]} text={text} color={color} />)}
  </group>;
}
