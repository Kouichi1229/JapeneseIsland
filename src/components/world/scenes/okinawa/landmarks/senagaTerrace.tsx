'use client';

import * as THREE from 'three';
import {
  SENAGA_TERRACE,
  SENAGA_TERRACE_BACK_Z,
  SENAGA_TERRACE_PLATFORM_Y,
  SENAGA_TERRACE_STAIRS_DEPTH,
  senagaTerraceHeightAt,
} from '../../../../../features/okinawa/engine/okinawaWalkSurface';

const WIDTH = SENAGA_TERRACE.halfWidth * 2;
const PLATFORM_CENTER_Z = -(SENAGA_TERRACE_STAIRS_DEPTH + SENAGA_TERRACE.platformDepth / 2);
const BACK_LOCAL_Z = SENAGA_TERRACE_BACK_Z - SENAGA_TERRACE.z;
const RAIL_TOP_Y = SENAGA_TERRACE_PLATFORM_Y + SENAGA_TERRACE.railHeight;
const SIDE_X = SENAGA_TERRACE.halfWidth - SENAGA_TERRACE.railThickness / 2;
const WALL_HEIGHT = 0.34;
/** 島面綠地的高度；階梯與平台往下補到這裡，避免看起來懸空。 */
const BASE_Y = -0.34;
const UMBRELLAS: [number, number][] = [[-1.4, -3.35], [1.4, -3.9]];
const PLANTERS: [number, number][] = [[-2.0, -2.95], [2.0, -2.95]];
const RAIL_POST_Z = [-0.3, -1.3, -2.3];
const RAIL_POST_HEIGHT = 0.56;

function stairSurfaceY(localZ: number): number {
  return senagaTerraceHeightAt(SENAGA_TERRACE.x, SENAGA_TERRACE.z + localZ);
}

const RAIL_START = { z: RAIL_POST_Z[0], y: stairSurfaceY(RAIL_POST_Z[0]) + RAIL_POST_HEIGHT };
const RAIL_END = { z: RAIL_POST_Z[RAIL_POST_Z.length - 1], y: stairSurfaceY(RAIL_POST_Z[2]) + RAIL_POST_HEIGHT };
const RAIL_LENGTH = Math.hypot(RAIL_END.z - RAIL_START.z, RAIL_END.y - RAIL_START.y);
const RAIL_TILT = -Math.atan2(RAIL_START.z - RAIL_END.z, RAIL_END.y - RAIL_START.y);

/** 白色矮牆＋扶手：平台側面與後方的視覺對應物，物理上由一階高度差限制擋住。 */
function PlatformRail() {
  return <group>
    {[-1, 1].map((side) => <group key={`rail-side-${side}`} position={[side * SIDE_X, 0, PLATFORM_CENTER_Z]}>
      <mesh position={[0, SENAGA_TERRACE_PLATFORM_Y + WALL_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[SENAGA_TERRACE.railThickness, WALL_HEIGHT, SENAGA_TERRACE.platformDepth]} />
        <meshStandardMaterial color="#fbfdff" roughness={0.7} />
      </mesh>
      <mesh position={[0, RAIL_TOP_Y, 0]} castShadow>
        <boxGeometry args={[SENAGA_TERRACE.railThickness * 0.7, 0.06, SENAGA_TERRACE.platformDepth]} />
        <meshStandardMaterial color="#f4f8fa" roughness={0.55} />
      </mesh>
      {[-0.6, 0, 0.6].map((offset) => <mesh key={`rail-post-${side}-${offset}`} position={[0, RAIL_TOP_Y - 0.1, offset]}>
        <boxGeometry args={[SENAGA_TERRACE.railThickness * 0.5, 0.22, 0.05]} />
        <meshStandardMaterial color="#eaf2f6" roughness={0.6} />
      </mesh>)}
    </group>)}

    <group position={[0, 0, BACK_LOCAL_Z + SENAGA_TERRACE.railThickness / 2]}>
      <mesh position={[0, SENAGA_TERRACE_PLATFORM_Y + WALL_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WIDTH, WALL_HEIGHT, SENAGA_TERRACE.railThickness]} />
        <meshStandardMaterial color="#fbfdff" roughness={0.7} />
      </mesh>
      <mesh position={[0, RAIL_TOP_Y, 0]} castShadow>
        <boxGeometry args={[WIDTH, 0.06, SENAGA_TERRACE.railThickness * 0.7]} />
        <meshStandardMaterial color="#f4f8fa" roughness={0.55} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={`back-post-${x}`} position={[x, RAIL_TOP_Y - 0.1, 0]}>
        <boxGeometry args={[0.05, 0.22, SENAGA_TERRACE.railThickness * 0.5]} />
        <meshStandardMaterial color="#eaf2f6" roughness={0.6} />
      </mesh>)}
    </group>
  </group>;
}

function Parasol({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.055, 1.56, 8]} />
      <meshStandardMaterial color="#f7f4eb" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.58, 0]} castShadow>
      <coneGeometry args={[0.8, 0.42, 10]} />
      <meshStandardMaterial color="#fbfdff" roughness={0.75} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 1.34, 0]}>
      <torusGeometry args={[0.8, 0.025, 6, 18]} />
      <meshStandardMaterial color="#e6eef2" roughness={0.6} />
    </mesh>
  </group>;
}

/** 瀨長島・展望海角：放大後的白色階梯露台、觀海欄杆與遮陽傘。 */
export function SenagaTerraceLandmark({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  return <group position={position}>
    {/* 海角白色廣場與沙地 */}
    <mesh position={[0, BASE_Y + 0.012, -1.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[3.9, 40]} />
      <meshStandardMaterial color="#f4e8c1" roughness={1} />
    </mesh>
    <mesh position={[0, BASE_Y + 0.018, -1.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[3.0, 36]} />
      <meshStandardMaterial color="#fdfaf1" roughness={0.9} />
    </mesh>

    {Array.from({ length: SENAGA_TERRACE.stepCount }, (_, index) => {
      const height = (index + 1) * SENAGA_TERRACE.stepRise;
      const centerZ = -(index * SENAGA_TERRACE.stepDepth + SENAGA_TERRACE.stepDepth / 2);
      return <group key={`step-${index}`}>
        <mesh position={[0, (height + BASE_Y) / 2, centerZ]} castShadow receiveShadow>
          <boxGeometry args={[WIDTH, height - BASE_Y, SENAGA_TERRACE.stepDepth]} />
          <meshStandardMaterial color={index % 2 ? '#fbfdff' : '#f1f6f8'} roughness={0.72} />
        </mesh>
        <mesh position={[0, height + 0.012, centerZ + SENAGA_TERRACE.stepDepth / 2 - 0.03]}>
          <boxGeometry args={[WIDTH - 0.06, 0.024, 0.05]} />
          <meshStandardMaterial color="#dfe9ee" roughness={0.6} />
        </mesh>
      </group>;
    })}

    {/* 頂端平台 */}
    <mesh position={[0, (SENAGA_TERRACE_PLATFORM_Y + BASE_Y) / 2, PLATFORM_CENTER_Z]} castShadow receiveShadow>
      <boxGeometry args={[WIDTH, SENAGA_TERRACE_PLATFORM_Y - BASE_Y, SENAGA_TERRACE.platformDepth]} />
      <meshStandardMaterial color="#fbfdff" roughness={0.7} />
    </mesh>
    <mesh position={[0, SENAGA_TERRACE_PLATFORM_Y + 0.01, PLATFORM_CENTER_Z]}>
      <boxGeometry args={[WIDTH - 0.1, 0.02, SENAGA_TERRACE.platformDepth - 0.1]} />
      <meshStandardMaterial color="#eef5f8" roughness={0.85} />
    </mesh>

    <PlatformRail />

    {UMBRELLAS.map(([x, z]) => <Parasol key={`parasol-${x}`} position={[x, SENAGA_TERRACE_PLATFORM_Y, z]} />)}
    {PLANTERS.map(([x, z]) => <group key={`planter-${x}`} position={[x, SENAGA_TERRACE_PLATFORM_Y, z]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.32, 0.72]} />
        <meshStandardMaterial color="#fbfdff" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#8fbf6a" roughness={0.95} />
      </mesh>
    </group>)}

    {/* 階梯兩側的白色扶手 */}
    {[-1, 1].map((side) => <group key={`stair-rail-${side}`} position={[side * (SIDE_X + 0.06), 0, 0]}>
      <mesh position={[0, (RAIL_START.y + RAIL_END.y) / 2, (RAIL_START.z + RAIL_END.z) / 2]} rotation={[RAIL_TILT, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, RAIL_LENGTH, 8]} />
        <meshStandardMaterial color="#fbfdff" roughness={0.6} />
      </mesh>
      {RAIL_POST_Z.map((localZ) => {
        const surface = stairSurfaceY(localZ);
        return <mesh key={`stair-post-${side}-${localZ}`} position={[0, surface + RAIL_POST_HEIGHT / 2, localZ]} castShadow>
          <cylinderGeometry args={[0.04, 0.045, RAIL_POST_HEIGHT, 6]} />
          <meshStandardMaterial color="#f4f8fa" roughness={0.65} />
        </mesh>;
      })}
    </group>)}

    {/* 夕陽與海面反光 */}
    <mesh position={[0, SENAGA_TERRACE_PLATFORM_Y + 0.62, BACK_LOCAL_Z - 1.5]}>
      <sphereGeometry args={[0.22, 14, 10]} />
      <meshStandardMaterial color="#ffd27a" emissive="#ffb44d" emissiveIntensity={0.85} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.05, BACK_LOCAL_Z - 1.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.2, 0.8]} />
      <meshStandardMaterial color="#f0a868" roughness={0.4} transparent opacity={0.45} />
    </mesh>
  </group>;
}
