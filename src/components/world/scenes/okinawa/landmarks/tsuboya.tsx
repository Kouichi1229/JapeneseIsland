'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gableRoofAcrossX } from '../../../../islands/okinawa/okinawaGableRoof';
import { SHISA_HALF_TURN_Y } from '../../../../../features/okinawa/engine/shisaFacing';
import { SHURI_YACHIMUN_WORKSHOP } from '../../../../../data/okinawa/worldProps';
import { ShisaGatePair } from '../ShisaGate';
import { YACHIMUN_COLORS } from './tsuboya/yachimunPalette';
import { PotteryWheel } from './tsuboya/yachimunWheel';
import { PotteryCrate, PotteryRack, PotteryWorkbench } from './tsuboya/yachimunPottery';

/** 壺屋通工房門墩沿著立面微微斜放的角度。 */
const TSUBOYA_GATE_YAW = 0.1;

const WORKSHOP = SHURI_YACHIMUN_WORKSHOP.local;
const KILN = SHURI_YACHIMUN_WORKSHOP.kilnLocal;
const FIREWOOD = SHURI_YACHIMUN_WORKSHOP.firewoodLocal;
const deck = SHURI_YACHIMUN_WORKSHOP.deck;

const ROOF_THICKNESS = 0.1;
const ROOF_PANEL_LENGTH = (WORKSHOP.width + 0.6) / 2;
const ROOF_PANEL_DEPTH = WORKSHOP.depth + 1;
const ROOF_TILE_COLUMNS = 9;

/** 沖繩赤瓦斜屋頂：屋脊在中央最高，兩片斜板往 ±X 屋簷斜降。 */
const WORKSHOP_ROOF = gableRoofAcrossX({
  halfWidth: ROOF_PANEL_LENGTH / 2,
  thickness: ROOF_THICKNESS,
  tilt: 0.24,
  ridgeY: WORKSHOP.postHeight + 0.7,
});

/** 窯口：拱形黑洞口、耐火磚拱圈與內部微弱橘色餘燼。 */
function KilnMouth() {
  return <group position={[0, 0.34, 0.49]}>
    <mesh position={[0, 0, 0.01]}>
      <boxGeometry args={[0.34, 0.4, 0.05]} />
      <meshStandardMaterial color="#241610" roughness={0.98} />
    </mesh>
    <mesh position={[0, -0.02, 0.045]}>
      <circleGeometry args={[0.13, 16]} />
      <meshStandardMaterial
        color={YACHIMUN_COLORS.ember}
        emissive={YACHIMUN_COLORS.ember}
        emissiveIntensity={0.85}
        roughness={0.6}
      />
    </mesh>
    {[-0.07, 0.03].map((dx, index) => <mesh key={`ember-${dx}`} position={[dx, -0.1 + index * 0.03, 0.05]}>
      <sphereGeometry args={[0.032, 8, 6]} />
      <meshStandardMaterial
        color={YACHIMUN_COLORS.ember}
        emissive={YACHIMUN_COLORS.ember}
        emissiveIntensity={1.2}
        roughness={0.8}
      />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`mouth-jamb-${side}`} position={[side * 0.21, 0.04, 0.02]} castShadow>
      <boxGeometry args={[0.07, 0.48, 0.09]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrickShade} roughness={0.95} />
    </mesh>)}
    <mesh position={[0, 0.26, 0.02]}>
      <torusGeometry args={[0.22, 0.05, 6, 18, Math.PI]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrick} roughness={0.95} />
    </mesh>
  </group>;
}

/** 窯頂炊煙：五顆半透明煙球沿固定軌跡輪流上升。 */
function KilnSmoke() {
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const seeds = useMemo(() => [0, 0.2, 0.4, 0.6, 0.8], []);
  useFrame(({ clock }) => {
    puffs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const t = (clock.elapsedTime * 0.22 + seeds[index]) % 1;
      mesh.position.set(Math.sin(t * 7 + index) * 0.12, 1.9 + t * 1.5, -0.24 + Math.cos(t * 5) * 0.08);
      mesh.scale.setScalar(0.08 + t * 0.22);
      (mesh.material as THREE.MeshStandardMaterial).opacity = 0.45 * (1 - t);
    });
  });
  return <group>
    {seeds.map((seed, index) => <mesh
      key={`kiln-smoke-${seed}`}
      ref={(node) => { puffs.current[index] = node; }}
      position={[0, 1.9, -0.24]}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial color="#e9e4dc" transparent opacity={0.4} depthWrite={false} roughness={1} />
    </mesh>)}
  </group>;
}

/** 窯旁劈柴：兩層整齊交錯的原木段，切口露出淺色木心。 */
function FirewoodStack() {
  const logs = [
    [-0.28, 0.08, 0], [0, 0.08, 0], [0.28, 0.08, 0],
    [-0.14, 0.23, 0], [0.14, 0.23, 0],
  ];
  return <group position={[FIREWOOD.x, 0.06, FIREWOOD.z]}>
    {logs.map(([x, y, z], index) => <group key={`firewood-${index}`} position={[x, y, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.62, 9]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.firewood} roughness={0.95} />
      </mesh>
      {[-0.31, 0.31].map((endZ) => <mesh key={`firewood-cut-${endZ}`} position={[0, 0, endZ]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.074, 0.074, 0.006, 9]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.firewoodCut} roughness={0.9} />
      </mesh>)}
    </group>)}
  </group>;
}

/** 戶外登窯：低矮石灰岩基座、紅磚窯身、筒拱窯頂與紅磚煙囪。 */
function ClimbingKiln() {
  return <group position={[KILN.x, 0.02, KILN.z]} rotation={[0, -0.12, 0]}>
    <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.34, 0.18, 1.2]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.limestone} roughness={0.98} />
    </mesh>
    <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.06, 0.82, 0.96]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrick} roughness={0.95} />
    </mesh>
    {[0.26, 0.44, 0.62, 0.8].map((y) => <mesh key={`kiln-course-${y}`} position={[0, y, 0]} castShadow>
      <boxGeometry args={[1.09, 0.018, 0.99]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrickShade} roughness={0.96} />
    </mesh>)}
    {/* 筒拱窯頂：圓柱沿 Z 軸橫躺，壓在磚牆上方形成拱頂 */}
    <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.52, 0.52, 0.98, 16, 1, false]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrick} roughness={0.95} />
    </mesh>
    <mesh position={[0, 1.48, -0.22]} castShadow>
      <cylinderGeometry args={[0.12, 0.15, 0.62, 10]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrickShade} roughness={0.95} />
    </mesh>
    <mesh position={[0, 1.82, -0.22]} castShadow>
      <cylinderGeometry args={[0.18, 0.16, 0.08, 10]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.kilnBrick} roughness={0.92} />
    </mesh>
    <KilnMouth />
    <KilnSmoke />
  </group>;
}

/** 工坊後牆：一排暖原木木板與壓頂橫樑，讓半開放空間保有遮風背牆。 */
function BackWall() {
  const backZ = WORKSHOP.centerZ - WORKSHOP.depth / 2 + 0.1;
  const plankPitch = (WORKSHOP.width - 0.4) / 9;
  return <group position={[WORKSHOP.centerX, 0, backZ]}>
    {Array.from({ length: 9 }, (_, index) => index).map((index) => <mesh
      key={`back-plank-${index}`}
      position={[(index - 4) * plankPitch, 0.72, 0]}
      castShadow
    >
      <boxGeometry args={[plankPitch * 0.86, 1.35, 0.06]} />
      <meshStandardMaterial color={index % 2 ? YACHIMUN_COLORS.woodPost : YACHIMUN_COLORS.woodBeam} roughness={0.92} />
    </mesh>)}
    <mesh position={[0, 1.42, 0]} castShadow>
      <boxGeometry args={[WORKSHOP.width - 0.2, 0.08, 0.1]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.9} />
    </mesh>
  </group>;
}

/** 沖繩赤瓦木造陶器工坊：木地板、石灰岩牆基、三台拉坯機與陰乾展示架。 */
function YachimunWorkshop() {
  const { centerX, centerZ, width, depth, postHeight } = WORKSHOP;
  const postXs = [-width / 2 + 0.12, 0, width / 2 - 0.12];
  const postZs = [-depth / 2 + 0.12, depth / 2 - 0.12];
  return <group>
    <mesh position={[centerX, deck.topLocalY - deck.thickness / 2, centerZ]} receiveShadow>
      <boxGeometry args={[width, deck.thickness, depth]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodDeck} roughness={0.95} />
    </mesh>
    <mesh position={[centerX, deck.topLocalY + 0.002, centerZ]} receiveShadow>
      <boxGeometry args={[width - 0.1, 0.004, depth - 0.1]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodShelf} roughness={0.92} />
    </mesh>

    {/* 低矮琉球石灰岩牆基 */}
    {[-1, 1].map((side) => <group key={`stone-base-x-${side}`}>
      <mesh position={[centerX + side * (width / 2 - 0.09), 0.05, centerZ]} receiveShadow castShadow>
        <boxGeometry args={[0.18, 0.1, depth]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.limestone} roughness={0.98} />
      </mesh>
      <mesh position={[centerX, 0.05, centerZ + side * (depth / 2 - 0.09)]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.1, 0.18]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.limestoneShade} roughness={0.98} />
      </mesh>
    </group>)}

    {postXs.flatMap((x) => postZs.map((z) => <mesh key={`workshop-post-${x}-${z}`} position={[x, postHeight / 2, z]} castShadow>
      <boxGeometry args={[0.14, postHeight, 0.14]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodPost} roughness={0.92} />
    </mesh>))}

    {/* 柱樑：前後橫樑與兩側縱樑把屋頂撐在原木柱上 */}
    {postZs.map((z) => <mesh key={`beam-x-${z}`} position={[0, postHeight, z]} castShadow>
      <boxGeometry args={[width, 0.12, 0.12]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.9} />
    </mesh>)}
    {[-1, 1].map((side) => <mesh key={`beam-z-${side}`} position={[side * (width / 2 - 0.12), postHeight, 0]} castShadow>
      <boxGeometry args={[0.12, 0.12, depth]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.woodBeam} roughness={0.9} />
    </mesh>)}

    <BackWall />

    {/* 赤瓦斜屋頂：兩片斜板在中央屋脊交會（Λ），瓦列起伏＋白色灰泥收邊 */}
    <group position={[centerX, 0, centerZ]}>
      {WORKSHOP_ROOF.panels.map((panel, index) => <group
        key={`workshop-roof-${index}`}
        position={panel.position}
        rotation={[0, 0, panel.rotationZ]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[ROOF_PANEL_LENGTH, ROOF_THICKNESS, ROOF_PANEL_DEPTH]} />
          <meshStandardMaterial color={YACHIMUN_COLORS.roofTile} roughness={0.82} />
        </mesh>
        {Array.from({ length: ROOF_TILE_COLUMNS }, (_, column) => column).map((column) => {
          const tileX = -ROOF_PANEL_LENGTH / 2 + (column + 0.5) * (ROOF_PANEL_LENGTH / ROOF_TILE_COLUMNS);
          return <mesh
            key={`roof-tile-${index}-${column}`}
            position={[tileX, ROOF_THICKNESS / 2 + 0.045, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.07, 0.07, ROOF_PANEL_DEPTH, 6]} />
            <meshStandardMaterial color={YACHIMUN_COLORS.roofTileShade} roughness={0.8} />
          </mesh>;
        })}
        <mesh
          position={[index === 0 ? -ROOF_PANEL_LENGTH / 2 : ROOF_PANEL_LENGTH / 2, -0.02, 0]}
          castShadow
        >
          <boxGeometry args={[0.1, 0.14, ROOF_PANEL_DEPTH]} />
          <meshStandardMaterial color={YACHIMUN_COLORS.plaster} roughness={0.9} />
        </mesh>
      </group>)}
      {/* 白色灰泥屋脊收邊 */}
      <mesh position={[0, WORKSHOP_ROOF.ridgeY + 0.04, 0]} castShadow>
        <boxGeometry args={[0.26, 0.12, ROOF_PANEL_DEPTH + 0.04]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.plaster} roughness={0.88} />
      </mesh>
      <mesh position={[0, WORKSHOP_ROOF.ridgeY - 0.03, 0]} castShadow>
        <boxGeometry args={[0.34, 0.08, ROOF_PANEL_DEPTH + 0.08]} />
        <meshStandardMaterial color={YACHIMUN_COLORS.ridge} roughness={0.9} />
      </mesh>
    </group>

    {/* 拉坯製作區：三台拉坯機工作站排在工坊前緣 */}
    {WORKSHOP.wheelStations.map((station, index) => <PotteryWheel
      key={station.id}
      x={station.x}
      z={station.z}
      yaw={station.yaw}
      baseY={deck.topLocalY}
      claySeed={index}
    />)}

    {/* 陰乾展示木架區：兩座多層木架與地上的木箱、濕陶土磚工作桌 */}
    {WORKSHOP.racks.map((rack, index) => <PotteryRack
      key={rack.id}
      x={rack.x}
      z={rack.z}
      baseY={deck.topLocalY}
      width={rack.width}
      depth={rack.depth}
      tiers={rack.tiers}
      seed={index * 2}
    />)}
    <PotteryCrate x={-1.33} z={1.75} baseY={deck.topLocalY} profile="wideJar" finishIndex={0} />
    <PotteryCrate x={1.65} z={2.9} baseY={deck.topLocalY} profile="narrowVase" finishIndex={1} />
    <PotteryWorkbench x={WORKSHOP.clayBenchLocal.x} z={WORKSHOP.clayBenchLocal.z} baseY={deck.topLocalY} />
  </group>;
}

/** 壺屋通・やちむん工坊：紅磚登窯、柴堆、赤瓦工坊、陶器展示架與成對門柱石獅子。 */
export function TsuboyaWorkshopLandmark() {
  return <group>
    <mesh position={[-0.3, 0.03, 1.9]} receiveShadow>
      <boxGeometry args={[5.9, 0.06, 4]} />
      <meshStandardMaterial color={YACHIMUN_COLORS.limestoneShade} roughness={0.98} />
    </mesh>

    <ClimbingKiln />
    <FirewoodStack />
    <YachimunWorkshop />

    {/* 工房門口：僅保留這一對門柱石獅子，左閉口招福、右張口驅邪。
        群島總覽（進入學習模式前）的鏡頭與步道入口都在 +Z，舊版整組多轉了 180 度，
        尾巴與後腦捲毛朝向鏡頭；再補 180 度後臉、眼與表情才正面迎賓。 */}
    <ShisaGatePair position={[WORKSHOP.gateLocal.x, 0, WORKSHOP.gateLocal.z]} rotation={TSUBOYA_GATE_YAW + SHISA_HALF_TURN_Y + Math.PI} scale={0.62} spacing={2.5} statueScale={0.7} />
  </group>;
}
