'use client';

import { Hibiscus, PalmTree } from '../okinawaModels';
import { TaketomiCoastalBeach } from '../../../world/scenes/okinawa/landmarks/taketomi/coastalBeach';
import { BeachParasol, StarSandCluster, Starfish } from '../../../world/scenes/okinawa/landmarks/taketomi/beachProps';
import { RopeBoardwalk } from '../../../world/scenes/okinawa/landmarks/taketomi/boardwalk';
import { BuffaloCart } from '../../../world/scenes/okinawa/landmarks/taketomi/buffaloCart';
import { BuffaloCartSign } from '../../../world/scenes/okinawa/landmarks/taketomi/buffaloCartSign';
import { CoralStoneWall, PandanusTree } from '../../../world/scenes/okinawa/landmarks/taketomi/coralGarden';
import { TAKETOMI_PROPS } from '../../../../data/okinawa/worldProps';
import {
  TAKETOMI_ISLET_BOARDWALK,
  TAKETOMI_ISLET_PLANTS,
} from '../../../../data/okinawa/boardwalkPlants';
import { TAKETOMI_BEACH_STONE_BENCHES } from '../../../../data/okinawa/stoneBenches';
import {
  OKINAWA_TAKETOMI_BRIDGE,
  OKINAWA_TAKETOMI_ISLET,
  taketomiBridgeHeightAt,
} from '../../../../features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_MATS as M } from './okinawaPalette';
import { Billboard } from './okinawaBillboard';
import { StoneBench } from './okinawaStoneBench';

const PLANK_COUNT = 26;
const RAIL_POST_COUNT = 9;
const RAIL_HEIGHT = 0.86;

/** 跨海弧形木橋：橋面板沿引擎弧線逐片抬升，兩側木欄杆擋住側向落海。 */
function ArcBridge() {
  const bridge = OKINAWA_TAKETOMI_BRIDGE;
  const planks = Array.from({ length: PLANK_COUNT }, (_, index) => {
    const z = bridge.nearZ + ((bridge.farZ - bridge.nearZ) * (index + 0.5)) / PLANK_COUNT;
    return { z, y: taketomiBridgeHeightAt(0, z) };
  });
  const posts = Array.from({ length: RAIL_POST_COUNT }, (_, index) => {
    const z = bridge.nearZ + ((bridge.farZ - bridge.nearZ) * index) / (RAIL_POST_COUNT - 1);
    return { z, y: taketomiBridgeHeightAt(0, z) };
  });

  return <group>
    {planks.map(({ z, y }, index) => <mesh
      key={`bridge-plank-${z.toFixed(2)}`}
      position={[0, y - 0.05, z]}
      material={index % 2 ? M.wood : M.woodLight}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[bridge.halfWidth * 2, 0.1, (bridge.nearZ - bridge.farZ) / PLANK_COUNT + 0.04]} />
    </mesh>)}
    {/* 橋墩：兩端與中段各一組，弧頂懸空感更真實 */}
    {[bridge.nearZ - 0.2, (bridge.nearZ + bridge.farZ) / 2, bridge.farZ + 0.2].map((z) => <group key={`bridge-pier-${z}`} position={[0, 0, z]}>
      {[-1, 1].map((side) => <mesh key={`pier-post-${side}`} position={[side * (bridge.halfWidth - 0.16), 0.4, 0]} material={M.woodDark} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 1.1, 6]} />
      </mesh>)}
      <mesh position={[0, 0.16, 0]} material={M.woodDark} castShadow>
        <boxGeometry args={[bridge.halfWidth * 2 + 0.2, 0.14, 0.28]} />
      </mesh>
    </group>)}
    {posts.map(({ z, y }, index) => <group key={`bridge-rail-${z.toFixed(2)}`}>
      {[-1, 1].map((side) => <mesh key={`rail-post-${side}`} position={[side * (bridge.halfWidth - 0.04), y + RAIL_HEIGHT / 2, z]} material={M.wood} castShadow>
        <cylinderGeometry args={[0.05, 0.06, RAIL_HEIGHT, 5]} />
      </mesh>)}
      {index > 0 && [-1, 1].map((side) => {
        const previous = posts[index - 1];
        const midY = (previous.y + y) / 2 + RAIL_HEIGHT - 0.06;
        const length = Math.hypot(z - previous.z, y - previous.y);
        const tilt = Math.atan2(y - previous.y, previous.z - z);
        return <mesh
          key={`rail-beam-${side}-${z.toFixed(2)}`}
          position={[side * (bridge.halfWidth - 0.04), midY, (z + previous.z) / 2]}
          rotation={[tilt, 0, 0]}
          material={M.woodLight}
          castShadow
        >
          <boxGeometry args={[0.07, 0.07, length]} />
        </mesh>;
      })}
    </group>)}
  </group>;
}

/** 竹富島星砂沙洲：白色細砂、珊瑚石矮牆、水牛車與散落微光的五角星砂。 */
function StarSandIslet() {
  const islet = OKINAWA_TAKETOMI_ISLET;
  const props = TAKETOMI_PROPS;
  return <group position={[islet.x, 0, islet.z]}>
    <mesh position={[0, -0.16, 0]} material={M.sand} receiveShadow castShadow>
      <cylinderGeometry args={[islet.radius, islet.radius + 0.4, 0.32, 40]} />
    </mesh>
    <mesh position={[0, -0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.sandLight} receiveShadow>
      <circleGeometry args={[islet.radius - 0.5, 36]} />
    </mesh>
    <mesh position={[0, -0.24, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.foam}>
      <ringGeometry args={[islet.radius - 0.1, islet.radius + 0.9, 36]} />
    </mesh>

    <RopeBoardwalk
      position={[TAKETOMI_ISLET_BOARDWALK.x, 0.02, TAKETOMI_ISLET_BOARDWALK.z]}
      rotation={TAKETOMI_ISLET_BOARDWALK.rotation}
      length={TAKETOMI_ISLET_BOARDWALK.length}
      width={TAKETOMI_ISLET_BOARDWALK.width}
    />

    {props.coralWalls.map(({ x, z, rotation }, index) => <CoralStoneWall
      key={`islet-coral-${index}`}
      position={[x - islet.x, 0.02, z - islet.z]}
      rotation={rotation}
      length={2.0}
      height={0.55}
    />)}
    <group position={[props.buffaloCart.x - islet.x, 0.02, props.buffaloCart.z - islet.z]} rotation={[0, props.buffaloCart.rotation, 0]} scale={props.buffaloCart.scale}>
      <BuffaloCart position={[0, 0, 0]} rotation={0} scale={1} />
    </group>
    <BuffaloCartSign position={[props.buffaloSign.x - islet.x, 0.02, props.buffaloSign.z - islet.z]} rotation={props.buffaloSign.rotation} />
    {TAKETOMI_BEACH_STONE_BENCHES.map((bench) => <StoneBench
      key={bench.id}
      x={bench.x - islet.x}
      z={bench.z - islet.z}
      rotation={bench.rotation}
      width={bench.width}
      backless={bench.backless}
      y={0.02}
    />)}

    {props.starSand.map(({ x, z, radius, seed }) => <StarSandCluster key={`islet-star-${seed}`} position={[x - islet.x, 0.012, z - islet.z]} radius={radius} count={14} seed={seed} />)}
    <Starfish position={[1.2, 0.014, -1.4]} rotation={0.8} scale={0.9} />
    <Starfish position={[-1.8, 0.014, 0.6]} rotation={-0.5} scale={0.7} color="#e46f5a" />
    <BeachParasol position={[-2.6, 0.02, -2.4]} rotation={0.5} scale={0.9} />

    {props.palms.map(({ x, z }) => <PalmTree key={`islet-palm-${x}`} position={[x - islet.x, 0.02, z - islet.z]} scale={0.95} />)}
    {TAKETOMI_ISLET_PLANTS.map((plant) => (
      plant.kind === 'pandanus'
        ? <PandanusTree key={plant.id} position={[plant.x, 0.02, plant.z]} rotation={plant.rotation ?? 0} scale={plant.scale} />
        : plant.kind === 'palm'
          ? <PalmTree key={plant.id} position={[plant.x, 0.02, plant.z]} scale={plant.scale} />
          : <Hibiscus key={plant.id} position={[plant.x, 0.02, plant.z]} scale={plant.scale} />
    ))}
  </group>;
}

/** Zone 5（北岬秘境）竹富島・星砂海灘：北岸沙灘、跨海弧形木橋與星砂沙洲。 */
export function TaketomiBeachZone() {
  return <group>
    <TaketomiCoastalBeach />
    <ArcBridge />
    <StarSandIslet />

    {/* 星砂の浜大看板：兩根立柱站在牌面左右兩端外側，不插進跨海木橋 */}
    <group position={[OKINAWA_TAKETOMI_BRIDGE.halfWidth + 1.6, 0, OKINAWA_TAKETOMI_BRIDGE.nearZ + 0.6]}>
      {[-1, 1].map((side) => <mesh key={`taketomi-beach-post-${side}`} position={[side * 1.48, 0.575, 0]} material={M.woodDark} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.15, 6]} />
      </mesh>)}
      <Billboard
        text="星砂の浜"
        color="#e0a33a"
        width={2.8}
        height={0.5}
        position={[0, 1.4, 0]}
        rotation={Math.PI}
      />
    </group>
  </group>;
}
