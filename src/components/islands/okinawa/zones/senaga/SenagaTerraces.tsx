'use client';

import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_UMBRELLAS,
  senagaLevelY,
} from '../../../../../data/okinawa/senagaTerrace';
import { senagaClusterHeightAt, senagaLevelCenterPoint } from '../../../../../features/okinawa/engine/okinawaSenagaTerrace';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { SenagaFacade } from './SenagaFacade';
import { SenagaParapet } from './SenagaParapet';
import { SenagaTopDeck } from './SenagaTopDeck';

const PERIOD = SENAGA_CLUSTER.stairRun + SENAGA_CLUSTER.platformDepth;
const STEP_DEPTH = SENAGA_CLUSTER.stairRun / SENAGA_CLUSTER.stairSteps;

/** 純白露台量體：白灰泥牆、愛琴海藍窗框與拱門。 */
function TerracePlatform({ level }: { level: 1 | 2 | 3 }) {
  const height = senagaLevelY(level);
  const center = senagaLevelCenterPoint(level);
  const frontZ = center.z + SENAGA_CLUSTER.platformDepth / 2;
  const width = SENAGA_CLUSTER.halfWidth * 2;
  const windows = [-2.1, 0, 2.1];
  return <group>
    <mesh position={[SENAGA_CLUSTER.centerX, height / 2, center.z]} material={M.white} castShadow receiveShadow>
      <boxGeometry args={[width, height, SENAGA_CLUSTER.platformDepth]} />
    </mesh>
    {/* 露台前緣的藍色腰線與窗框 */}
    <mesh position={[SENAGA_CLUSTER.centerX, height - 0.12, frontZ + 0.012]} material={M.aegean}>
      <boxGeometry args={[width + 0.04, 0.16, 0.04]} />
    </mesh>
    {height >= 2 && windows.map((offset) => <group key={`terrace-window-${level}-${offset}`} position={[SENAGA_CLUSTER.centerX + offset, height - 1.05, frontZ + 0.02]}>
      <mesh material={M.aegean}><boxGeometry args={[0.9, 1.0, 0.05]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={M.glass}><boxGeometry args={[0.74, 0.84, 0.03]} /></mesh>
      <mesh material={M.aegean}><boxGeometry args={[0.06, 1.0, 0.07]} /></mesh>
    </group>)}
    {/* 拱門：藍框白牆的半圓拱（第一層矮牆改放菜單板） */}
    {height >= 2 ? <group position={[SENAGA_CLUSTER.centerX, height - 0.85, frontZ + 0.03]}>
      <mesh rotation={[0, 0, 0]} material={M.aegean}>
        <torusGeometry args={[0.62, 0.07, 6, 14, Math.PI]} />
      </mesh>
      <mesh position={[0, -0.5, 0]} material={M.glass}><boxGeometry args={[1.08, 1.0, 0.04]} /></mesh>
    </group> : <group position={[SENAGA_CLUSTER.centerX, 0.6, frontZ + 0.05]}>
      <mesh material={M.aegean}><boxGeometry args={[2.4, 0.9, 0.05]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={M.white}><boxGeometry args={[2.1, 0.7, 0.02]} /></mesh>
    </group>}
    {/* 露台兩側的純白女兒牆＋愛琴海藍頂部扶手（高約 1.0m） */}
    {[-1, 1].map((side) => <SenagaParapet
      key={`terrace-parapet-${level}-${side}`}
      x={SENAGA_CLUSTER.centerX + side * (SENAGA_CLUSTER.halfWidth - 0.08)}
      z={center.z}
      y={height}
      length={SENAGA_CLUSTER.platformDepth}
      rotation={Math.PI / 2}
    />)}
  </group>;
}

/** 三層之間的石階步道：逐階量體與引擎高度函式完全貼合。 */
function TerraceStairs({ flight }: { flight: number }) {
  return <group>
    {Array.from({ length: SENAGA_CLUSTER.stairSteps }, (_, index) => index).map((step) => {
      const z = SENAGA_CLUSTER.frontZ - flight * PERIOD - (step + 0.5) * STEP_DEPTH;
      const top = senagaClusterHeightAt(SENAGA_CLUSTER.centerX, z);
      return <mesh key={`terrace-step-${flight}-${step}`} position={[SENAGA_CLUSTER.centerX, top / 2, z]} material={step % 2 ? M.stoneLight : M.stone} castShadow receiveShadow>
        <boxGeometry args={[SENAGA_CLUSTER.halfWidth * 2 - 0.3, top, STEP_DEPTH + 0.005]} />
      </mesh>;
    })}
    {/* 階梯兩側的藍白扶手 */}
    {[-1, 1].map((side) => <mesh key={`stair-rail-${flight}-${side}`} position={[SENAGA_CLUSTER.centerX + side * (SENAGA_CLUSTER.halfWidth - 0.16), senagaLevelY((flight + 1) as 1 | 2 | 3) / 2 + 0.5, SENAGA_CLUSTER.frontZ - flight * PERIOD - SENAGA_CLUSTER.stairRun / 2]} rotation={[-Math.atan2(SENAGA_CLUSTER.levelRise, SENAGA_CLUSTER.stairRun), 0, 0]} material={M.aegean}>
      <boxGeometry args={[0.08, 0.08, SENAGA_CLUSTER.stairRun + 0.2]} />
    </mesh>)}
  </group>;
}

/** 藍白遮陽傘：白色傘面、藍色滾邊與木桿。 */
function Parasol({ x, z, y }: { x: number; z: number; y: number }) {
  return <group position={[x, y, z]}>
    <mesh position={[0, 1.05, 0]} material={M.woodLight} castShadow><cylinderGeometry args={[0.04, 0.05, 2.1, 6]} /></mesh>
    <mesh position={[0, 2.02, 0]} material={M.white} castShadow><coneGeometry args={[1.05, 0.42, 12]} /></mesh>
    <mesh position={[0, 2.0, 0]} material={M.aegean}><torusGeometry args={[0.86, 0.035, 5, 16]} /></mesh>
  </group>;
}

/** 三層純白露台、石階步道、藍白遮陽傘、頂樓觀景平台與希臘風立面。 */
export function SenagaTerraces() {
  return <group>
    {[1, 2, 3].map((level) => <TerracePlatform key={`terrace-${level}`} level={level as 1 | 2 | 3} />)}
    {[0, 1, 2].map((flight) => <TerraceStairs key={`stairs-${flight}`} flight={flight} />)}
    {SENAGA_CLUSTER_UMBRELLAS.map(({ x, z, y }, index) => <Parasol key={`umbrella-${index}`} x={x} z={z} y={y} />)}
    <SenagaTopDeck />
    <SenagaFacade />
    <mesh position={[SENAGA_CLUSTER.centerX, 0.02, SENAGA_CLUSTER.frontZ + 0.02]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[SENAGA_CLUSTER.halfWidth * 2 + 0.6, 0.04, 0.3]} />
    </mesh>
  </group>;
}
