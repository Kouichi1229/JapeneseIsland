'use client';

import { AirportLandmark } from '../../../world/scenes/okinawa/landmarks/airport';
import { YuiRailLandmark } from '../../../world/scenes/okinawa/landmarks/yuiRail';
import { Hibiscus, PalmTree } from '../okinawaModels';
import { CustomsBooth, SignBoard } from '../okinawaStreetModels';
import { NAHA_AIRPORT_PROPS } from '../../../../data/okinawa/worldProps';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { RailGuideway } from './okinawaRailGuideway';
import { Billboard } from './okinawaBillboard';

function BusStop({ x, z }: { x: number; z: number }) {
  return <group position={[x, 0, z]}>
    <mesh position={[0, 1.15, 0]} material={M.metal} castShadow>
      <cylinderGeometry args={[0.05, 0.06, 2.3, 6]} />
    </mesh>
    <mesh position={[0, 2.42, 0]} material={M.stoneLight} castShadow>
      <boxGeometry args={[0.9, 0.5, 0.06]} />
    </mesh>
    <mesh position={[0, 2.42, 0.045]} material={M.clothRed}>
      <boxGeometry args={[0.72, 0.3, 0.02]} />
    </mesh>
    <mesh position={[0, 1.9, 0]} material={M.wood} castShadow>
      <boxGeometry args={[1.5, 0.06, 0.7]} />
    </mesh>
    <mesh position={[0.62, 0.95, 0.25]} material={M.woodDark}>
      <boxGeometry args={[0.06, 1.9, 0.06]} />
    </mesh>
    <mesh position={[0, 0.44, 0.25]} material={M.wood} castShadow>
      <boxGeometry args={[1.3, 0.08, 0.4]} />
    </mesh>
  </group>;
}

/** 出境航廈：與入境的藍白航廈同色系的小型附屬建築，門口留給第 8 關回程報到。 */
function DepartureWing() {
  const { departure } = NAHA_AIRPORT_PROPS;
  return <group position={[departure.x, 0, departure.z]} rotation={[0, departure.rotation, 0]}>
    <mesh position={[0, 1.1, 0]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[3.1, 2.2, 2.8]} />
    </mesh>
    <mesh position={[0, 2.32, 0]} material={M.stone} castShadow>
      <boxGeometry args={[3.4, 0.24, 3.1]} />
    </mesh>
    <mesh position={[0, 2.5, 0]} material={M.roof} castShadow>
      <boxGeometry args={[3.5, 0.16, 3.2]} />
    </mesh>
    <mesh position={[0, 1.05, 1.42]} material={M.glass}>
      <boxGeometry args={[2.4, 1.5, 0.06]} />
    </mesh>
    <mesh position={[0, 1.05, 1.46]} material={M.metal}>
      <boxGeometry args={[0.08, 1.5, 0.04]} />
    </mesh>
    <Billboard text="出発ロビー" color="#2f6fb0" width={2.2} height={0.5} position={[0, 2.05, 1.48]} />
  </group>;
}

/** 那霸空港＆機場單軌站：入境航廈、出境附屬航廈、高架月台、巴士站與扶桑花叢。 */
export function NahaAirportZone() {
  const props = NAHA_AIRPORT_PROPS;
  return <group>
    <group position={[props.terminal.x, 0, props.terminal.z]} rotation={[0, props.terminal.rotation, 0]} scale={props.terminal.scale}>
      <AirportLandmark />
    </group>
    <DepartureWing />

    <group position={[props.monorail.x, 0, props.monorail.z]} rotation={[0, props.monorail.rotation, 0]} scale={props.monorail.scale}>
      <YuiRailLandmark />
    </group>
    {/* 高架導軌：往西接國際通牧志站、往東接首里站（PR B 的列車會跑在這條線上） */}
    <RailGuideway from={[4.8, 15.2]} to={[16.6, 12.4]} height={3.7} columns={3} />
    <Billboard text="ゆいレール 那覇空港駅" color="#d93829" width={3.4} height={0.6} position={[14.2, 3.05, 11.2]} />

    <CustomsBooth position={[props.customsBooth.x, 0, props.customsBooth.z]} />
    <BusStop x={props.busStop.x} z={props.busStop.z} />

    {props.hibiscus.map(({ x, z }, index) => <Hibiscus key={`naha-hibiscus-${x}`} position={[x, 0, z]} scale={0.9 + index * 0.06} />)}
    {props.palms.map(({ x, z }) => <PalmTree key={`naha-palm-${x}`} position={[x, 0, z]} scale={1.05} />)}

    {props.signs.map(({ x, z, text, color }) => <SignBoard key={text} position={[x, 0, z]} text={text} color={color} />)}

    {/* 航廈前的紅白遮雨棚與行李箱推車 */}
    <mesh position={[5.9, 2.6, 17.4]} material={M.stoneLight} castShadow>
      <boxGeometry args={[1.6, 0.12, 6.0]} />
    </mesh>
    {[-2.6, 2.6].map((z) => <mesh key={`terminal-post-${z}`} position={[6.6, 1.3, 17.4 + z]} material={M.stone} castShadow>
      <cylinderGeometry args={[0.08, 0.1, 2.6, 6]} />
    </mesh>)}
    <mesh position={[3.2, 0.52, 19.4]} rotation={[0, 0.4, 0]} material={M.metal} castShadow>
      <boxGeometry args={[0.6, 0.9, 0.9]} />
    </mesh>
    <mesh position={[3.2, 0.98, 19.4]} rotation={[0, 0.4, 0]} material={M.clothBlue}>
      <boxGeometry args={[0.5, 0.12, 0.8]} />
    </mesh>
  </group>;
}
