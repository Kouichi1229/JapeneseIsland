'use client';

import { MinshukuLandmark } from '../../../world/scenes/okinawa/landmarks/minshuku';
import { TsuboyaWorkshopLandmark } from '../../../world/scenes/okinawa/landmarks/tsuboya';
import { Hibiscus, PalmTree, CoralWall } from '../okinawaModels';
import { SignBoard } from '../okinawaStreetModels';
import { SHURI_STREET_PROPS } from '../../../../data/okinawa/worldProps';
import { OKINAWA_SHURI_HILL, shuriHillHeightAt } from '../../../../features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_SHURI_SLOPE_STEPS } from '../../../../features/okinawa/engine/okinawaWorldLayout';
import { SHURI_CASTLE } from '../../../../data/okinawa/shuriCastle';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { Billboard } from './okinawaBillboard';
import { ShuriCastleGates } from './shuri/ShuriCastleGates';
import { ShuriCastleWalls } from './shuri/ShuriCastleWalls';
import { ShuriCastleCourtyard } from './shuri/ShuriCastleCourtyard';
import { ShuriCastleHall } from './shuri/ShuriCastleHall';
import { ShuriCastlePlaques } from './shuri/ShuriPlaques';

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

/** 金城町石疊道延伸到首里城的石板參道與兩側石燈籠。 */
function CastleApproach() {
  const startZ = OKINAWA_SHURI_HILL.rampDownEndZ;
  const endZ = SHURI_CASTLE.gate.z + 0.8;
  const length = Math.abs(endZ - startZ);
  const centerZ = (startZ + endZ) / 2;
  return <group>
    <mesh position={[12.0, 0.012, centerZ]} rotation={[-Math.PI / 2, 0, 0]} material={M.stoneLight} receiveShadow>
      <planeGeometry args={[4.2, length]} />
    </mesh>
    {Array.from({ length: 7 }, (_, index) => index).map((index) => {
      const z = startZ - 0.6 - index * ((length - 0.8) / 7);
      return <group key={`stone-lantern-${index}`} position={[12.0 + (index % 2 === 0 ? -2.4 : 2.4), 0, z]}>
        <mesh position={[0, 0.24, 0]} material={M.stoneDark} castShadow><boxGeometry args={[0.42, 0.48, 0.42]} /></mesh>
        <mesh position={[0, 0.62, 0]} material={M.stone} castShadow><boxGeometry args={[0.3, 0.3, 0.3]} /></mesh>
        <mesh position={[0, 0.82, 0]} material={M.stoneLight} castShadow><coneGeometry args={[0.3, 0.18, 4]} /></mesh>
        <mesh position={[0, 0.62, 0]} material={M.glow}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
      </group>;
    })}
    {/* 首里城參道的觀光大看板：兩根立柱落在牌面左右兩端外側 */}
    <group position={[12.0, 0, startZ - 1.2]}>
      {[-1, 1].map((side) => <mesh key={`shuri-park-post-${side}`} position={[side * 1.36, 0.975, 0]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.95, 6]} />
      </mesh>)}
      <Billboard text="首里城公園" color="#b3402a" width={2.6} height={0.5} position={[0, 1.8, 0]} rotation={Math.PI} />
    </group>
  </group>;
}

/**
 * 首里分區：首里站 → 金城町石疊道 → 守禮門／奉神門 → 御庭 → 首里城正殿。
 * 正殿大門敞開，玩家可以走進大廳參觀御差床（首里站月台由 `rail/` 組裝）。
 */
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
    {/* 民宿屋前的木牌：兩根立柱接到牌面下緣，不從牌面中間穿出 */}
    <group position={[props.minshuku.x, 0, props.minshuku.z + 0.9]}>
      {[-1, 1].map((side) => <mesh key={`shuri-minshuku-post-${side}`} position={[side * 0.95, props.minshuku.y + 0.845, 0]} material={M.woodDark} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.69, 6]} />
      </mesh>)}
      <Billboard text="首里の宿" color="#b3402a" width={1.8} height={0.42} position={[0, 2.9, 0]} rotation={Math.PI} />
    </group>

    <group position={[props.tsuboya.x, 0, props.tsuboya.z]} rotation={[0, props.tsuboya.rotation, 0]} scale={props.tsuboya.scale}>
      <TsuboyaWorkshopLandmark />
    </group>

    <CastleApproach />
    <ShuriCastleGates />
    <ShuriCastleWalls />
    <ShuriCastleCourtyard />
    <ShuriCastleHall />
    <ShuriCastlePlaques />

    {props.palms.map(({ x, z }) => <PalmTree key={`shuri-palm-${x}-${z}`} position={[x, shuriHillHeightAt(x, z), z]} scale={0.95} />)}
    {props.hibiscus.map(({ x, z }) => <Hibiscus key={`shuri-hibiscus-${x}-${z}`} position={[x, shuriHillHeightAt(x, z), z]} scale={0.9} />)}
    {props.signs.map(({ x, z, text, color }) => <SignBoard key={`${text}-${x}-${z}`} position={[x, shuriHillHeightAt(x, z), z]} text={text} color={color} />)}
  </group>;
}
