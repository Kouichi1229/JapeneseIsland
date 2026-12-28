'use client';

import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_UMBRELLAS,
  SENAGA_COAST_BOARDWALK,
  SENAGA_COAST_LOOKOUT,
  SENAGA_DECK,
  SENAGA_DECK_HAMMOCK,
  SENAGA_DECK_HAMMOCK_PALM,
  senagaLevelY,
} from '../../../../../data/okinawa/senagaTerrace';
import { senagaClusterHeightAt, senagaLevelCenterPoint } from '../../../../../features/okinawa/engine/okinawaSenagaTerrace';
import { PalmTree } from '../../okinawaModels';
import { OKINAWA_MATS as M } from '../okinawaPalette';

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
    {/* 露台兩側的白色矮牆與藍色扶手 */}
    {[-1, 1].map((side) => <group key={`terrace-rail-${level}-${side}`} position={[SENAGA_CLUSTER.centerX + side * (SENAGA_CLUSTER.halfWidth - 0.08), height, center.z]}>
      <mesh position={[0, 0.46, 0]} material={M.white} castShadow><boxGeometry args={[0.12, 0.9, SENAGA_CLUSTER.platformDepth]} /></mesh>
      <mesh position={[0, 0.92, 0]} material={M.aegean}><boxGeometry args={[0.16, 0.07, SENAGA_CLUSTER.platformDepth]} /></mesh>
    </group>)}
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

/** 山頂海岸木棧道：不等長木板拼出不規則海側邊緣，吊床掛在棕櫚樹下，最外側是瞭望台。 */
function WoodenDeck() {
  const walk = SENAGA_COAST_BOARDWALK;
  const half = walk.halfWidth;
  const plankWidth = (half * 2) / walk.plankCount;
  const hammock = SENAGA_DECK_HAMMOCK;
  const lookout = SENAGA_COAST_LOOKOUT;
  return <group>
    {/* 縱向龍骨與橫樑撐起木板，外緣不再是一整塊矩形地板 */}
    {Array.from({ length: 9 }, (_, index) => index).map((index) => <mesh
      key={`deck-joist-${index}`}
      position={[walk.x, walk.y - 0.06, walk.z - walk.depth / 2 + 0.2 + index * (walk.depth / 8)]}
      material={M.woodDark}
      receiveShadow
    >
      <boxGeometry args={[half * 2 - 0.2, 0.06, 0.08]} />
    </mesh>)}
    {Array.from({ length: walk.plankCount }, (_, index) => {
      const edge = walk.edgeVariants[index] ?? 0;
      const length = walk.depth + edge;
      const centerX = walk.x - half + plankWidth * (index + 0.5);
      const centerZ = walk.z - edge / 2 + Math.sin(index * 1.9) * 0.05;
      return <mesh
        key={`deck-plank-${index}`}
        position={[centerX, walk.y + 0.005, centerZ]}
        material={index % 2 ? M.wood : M.woodLight}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[plankWidth - 0.025, 0.1, length]} />
      </mesh>;
    })}
    {[-1, 1].map((side) => <group key={`deck-rail-${side}`} position={[walk.x + side * half, walk.y, walk.z]}>
      <mesh position={[0, 0.52, 0]} material={M.white}><boxGeometry args={[0.08, 1.04, walk.depth]} /></mesh>
      <mesh position={[0, 1.04, 0]} material={M.aegean}><boxGeometry args={[0.12, 0.07, walk.depth]} /></mesh>
    </group>)}

    {/* 棕櫚樹下的吊床：樹冠正好遮住午後的陽光 */}
    <PalmTree position={[SENAGA_DECK_HAMMOCK_PALM.x, walk.y, SENAGA_DECK_HAMMOCK_PALM.z]} scale={SENAGA_DECK_HAMMOCK_PALM.scale} />
    <group position={[hammock.x, hammock.y, hammock.z]}>
      {[-0.85, 0.85].map((x) => <mesh key={`hammock-post-${x}`} position={[x, 0.7, 0]} material={M.woodDark} castShadow><cylinderGeometry args={[0.06, 0.07, 1.4, 6]} /></mesh>)}
      <mesh position={[0, 0.7, 0]} material={M.clothBlue} castShadow>
        <boxGeometry args={[1.7, 0.12, 0.6]} />
      </mesh>
    </group>
    {/* 躺椅 */}
    {[-1.7, 1.7].map((x) => <group key={`lounger-${x}`} position={[SENAGA_CLUSTER.centerX + x, walk.y, walk.z + 0.2]}>
      <mesh position={[0, 0.25, 0]} rotation={[-0.18, 0, 0]} material={M.white} castShadow><boxGeometry args={[0.7, 0.14, 1.1]} /></mesh>
      <mesh position={[0, 0.5, 0.45]} rotation={[-0.6, 0, 0]} material={M.white} castShadow><boxGeometry args={[0.7, 0.1, 0.6]} /></mesh>
    </group>)}

    {/* 最外側的小型瞭望台：四根木柱、小屋顶與面海望遠鏡 */}
    <group position={[lookout.x, lookout.y, lookout.z]}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`lookout-post-${sx}-${sz}`} position={[sx * (lookout.width / 2 - 0.08), lookout.postHeight / 2, sz * (lookout.depth / 2 - 0.08)]} material={M.woodDark} castShadow>
        <boxGeometry args={[0.1, lookout.postHeight, 0.1]} />
      </mesh>))}
      <mesh position={[0, lookout.postHeight + 0.08, 0]} material={M.wood} castShadow>
        <boxGeometry args={[lookout.width + 0.3, 0.1, lookout.depth + 0.3]} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={M.woodLight} castShadow receiveShadow>
        <boxGeometry args={[lookout.width, 0.12, lookout.depth]} />
      </mesh>
      <mesh position={[0, 1.18, -0.08]} rotation={[0.3, 0, 0]} material={M.aegeanDeep} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 0.62, 10]} />
      </mesh>
      <mesh position={[0, 0.62, -0.02]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.2, 6]} />
      </mesh>
      <mesh position={[0, 0.42, lookout.depth / 2 - 0.04]} material={M.aegean}>
        <boxGeometry args={[lookout.width - 0.1, 0.06, 0.06]} />
      </mesh>
    </group>
  </group>;
}

/** 三層純白露台、石階步道、藍白遮陽傘與山頂木棧台。 */
export function SenagaTerraces() {
  return <group>
    {[1, 2, 3].map((level) => <TerracePlatform key={`terrace-${level}`} level={level as 1 | 2 | 3} />)}
    {[0, 1, 2].map((flight) => <TerraceStairs key={`stairs-${flight}`} flight={flight} />)}
    {SENAGA_CLUSTER_UMBRELLAS.map(({ x, z, y }, index) => <Parasol key={`umbrella-${index}`} x={x} z={z} y={y} />)}
    <WoodenDeck />
    {/* 第三層的愛琴海藍圓頂與白色鐘塔 */}
    {[-1, 1].map((side) => <group key={`dome-${side}`} position={[SENAGA_CLUSTER.centerX + side * 2.6, senagaLevelY(3), 1.4]}>
      <mesh position={[0, 0.34, 0]} material={M.white} castShadow><cylinderGeometry args={[0.42, 0.46, 0.68, 12]} /></mesh>
      <mesh position={[0, 0.72, 0]} material={M.aegeanDeep} castShadow><sphereGeometry args={[0.44, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 1.2, 0]} material={M.gold}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
    </group>)}
    <mesh position={[SENAGA_CLUSTER.centerX, 0.02, SENAGA_CLUSTER.frontZ + 0.02]} material={M.stoneLight} receiveShadow>
      <boxGeometry args={[SENAGA_CLUSTER.halfWidth * 2 + 0.6, 0.04, 0.3]} />
    </mesh>
  </group>;
}
