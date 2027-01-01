'use client';

/**
 * 世界地圖上的「🏯 古剎・除夜鐘島」縮圖模型（低多邊形）。
 *
 * 縮圖與島內場景共用同一條淺草寺中軸線：西端石階上岸 → 朱紅雷門（巨型紅燈籠）
 * → 仲見世通紅白棚架店鋪 → 寶藏門 → 常香爐廣場 → 上層高台的雙層黑瓦大本堂，
 * 大本堂右前方立弁天山鐘樓（青銅大梵鐘＋撞木）、左後方立朱紅五重塔。
 * 四周鋪枯山水白砂，外環翠綠松樹（`#2E5A36`）與秋楓樹叢（`#9E3B2B`）與石燈籠。
 * 建築零件在 `templeJoyaParts.tsx`、中軸線量體在 `templeJoyaAxis.tsx`，
 * 這裡只負責分層台階、參道與組裝。
 */
import {
  BellTower,
  MainHall,
  MapleTree,
  PineTree,
  SanmonGate,
  StoneLantern,
  TEMPLE_JOYA_PALETTE as P,
  TemplePagoda,
} from './templeJoyaParts';
import { CenserStand, HozomonGate, NakamiseStall } from './templeJoyaAxis';

/** 島面草地高度（與 `ISLAND_SURFACE_Y` 同高）。 */
const GRASS_Y = 0.56;
/** 青灰石板地坪的高度：整座古寺伽藍鋪在這一層之上。 */
const PRECINCT_Y = 0.58;
/** 下層參道庭院與上層主殿平台的頂面高度。 */
const DECK_TOP = 0.88;
const UPPER_TOP = 1.62;

/** 下層參道庭院（含山門與鐘樓）。 */
const DECK = { x0: -5.6, x1: 0.8, z0: -4.6, z1: 4.6 } as const;
/** 上層主殿平台（大本堂與古塔）。 */
const UPPER = { x0: 1.8, x1: 7.4, z0: -4.3, z1: 4.3 } as const;

/** 島嶼外環的圓潤松樹林（另留兩株秋楓點綴），全部種在石板地坪之外，不擋參道與台階。 */
const TREES: ReadonlyArray<{ x: number; z: number; kind: 'pine' | 'maple'; scale: number }> = [
  { x: -9.6, z: -3.2, kind: 'pine', scale: 1.15 },
  { x: -10.1, z: 2.9, kind: 'pine', scale: 1.05 },
  { x: -6.4, z: -7.4, kind: 'pine', scale: 1.1 },
  { x: -1.6, z: -8.9, kind: 'maple', scale: 1.0 },
  { x: 3.4, z: -8.4, kind: 'pine', scale: 1.2 },
  { x: 7.6, z: -6.2, kind: 'pine', scale: 1.05 },
  { x: 9.6, z: -1.8, kind: 'pine', scale: 1.1 },
  { x: 9.4, z: 3.4, kind: 'pine', scale: 1.0 },
  { x: 5.4, z: 7.4, kind: 'pine', scale: 1.05 },
  { x: 0.2, z: 8.9, kind: 'maple', scale: 0.95 },
  { x: -4.6, z: 7.8, kind: 'pine', scale: 1.1 },
  { x: -8.6, z: 5.9, kind: 'pine', scale: 0.95 },
];

/** 石階：由 `bottomY` 往 `topY` 一階一階疊上去（沿 +X 上升）。 */
function StoneSteps({
  x0,
  x1,
  z0,
  z1,
  bottomY,
  topY,
  steps,
}: {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  bottomY: number;
  topY: number;
  steps: number;
}) {
  const run = (x1 - x0) / steps;
  const rise = (topY - bottomY) / steps;
  return <>{Array.from({ length: steps }, (_, index) => {
    const height = bottomY + rise * (index + 1);
    return <mesh
      key={`temple-step-${x0}-${index}`}
      position={[x0 + run * (index + 0.5), height / 2, (z0 + z1) / 2]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[run, height, z1 - z0]} />
      <meshStandardMaterial color={index % 2 ? P.stone : P.stoneLight} roughness={1} flatShading />
    </mesh>;
  })}</>;
}

/** 青灰石板參道：一片片錯開的長條石板，中央參道一路從岸邊鋪到堂前。 */
function StonePath({
  x0,
  x1,
  z,
  width,
  y,
  tiles,
}: {
  x0: number;
  x1: number;
  z: number;
  width: number;
  y: number;
  tiles: number;
}) {
  const run = (x1 - x0) / tiles;
  return <>{Array.from({ length: tiles }, (_, index) => <mesh
    key={`temple-slab-${x0}-${index}`}
    position={[x0 + run * (index + 0.5), y, z]}
    receiveShadow
  >
    <boxGeometry args={[run - 0.06, 0.05, width]} />
    <meshStandardMaterial color={index % 2 ? P.stone : P.stoneLight} roughness={1} flatShading />
  </mesh>)}</>;
}

/** 枯山水白砂：白砂礫上掃出細細的砂紋。 */
function DryGarden({ x, z, width, depth, y }: { x: number; z: number; width: number; depth: number; y: number }) {
  return <group position={[x, y, z]}>
    <mesh receiveShadow>
      <boxGeometry args={[width, 0.06, depth]} />
      <meshStandardMaterial color={P.gravel} roughness={1} />
    </mesh>
    {[-0.42, 0, 0.42].map((offset) => <mesh key={`rake-${offset}`} position={[0, 0.035, offset * depth]}>
      <boxGeometry args={[width - 0.3, 0.02, 0.05]} />
      <meshStandardMaterial color={P.stoneLight} roughness={1} />
    </mesh>)}
  </group>;
}

/** 世界地圖縮圖：雙層石砌台階、石板參道、枯山水、山門、大本堂、鐘樓與古塔。 */
export function TempleJoyaLandmark({ night = false }: { night?: boolean }) {
  const deckMidY = (PRECINCT_Y + DECK_TOP) / 2;
  const upperMidY = (PRECINCT_Y + UPPER_TOP) / 2;
  const deckCenterX = (DECK.x0 + DECK.x1) / 2;
  const upperCenterX = (UPPER.x0 + UPPER.x1) / 2;
  return <group name="temple-joya-landmark">
    {/* 青灰石板地坪：把整座古寺伽藍鋪在石板上，島面不再是一片平坦白地 */}
    <mesh position={[0, PRECINCT_Y - 0.06, 0]} receiveShadow>
      <cylinderGeometry args={[9.2, 9.2, 0.12, 22]} />
      <meshStandardMaterial color={P.deck} roughness={0.98} flatShading />
    </mesh>
    <mesh position={[0, PRECINCT_Y - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[9.2, 0.09, 5, 26]} />
      <meshStandardMaterial color={P.rim} roughness={1} flatShading />
    </mesh>

    {/* 下層參道庭院：石砌外框＋石板地坪 */}
    <mesh position={[deckCenterX, PRECINCT_Y + 0.07, 0]} castShadow receiveShadow>
      <boxGeometry args={[DECK.x1 - DECK.x0 + 0.4, 0.16, DECK.z1 - DECK.z0 + 0.4]} />
      <meshStandardMaterial color={P.stoneDark} roughness={1} flatShading />
    </mesh>
    <mesh position={[deckCenterX, deckMidY, 0]} castShadow receiveShadow>
      <boxGeometry args={[DECK.x1 - DECK.x0, DECK_TOP - PRECINCT_Y, DECK.z1 - DECK.z0]} />
      <meshStandardMaterial color={P.stoneLight} roughness={1} flatShading />
    </mesh>
    <mesh position={[deckCenterX, DECK_TOP - 0.01, 0]} receiveShadow>
      <boxGeometry args={[DECK.x1 - DECK.x0 - 0.3, 0.04, DECK.z1 - DECK.z0 - 0.3]} />
      <meshStandardMaterial color={P.stone} roughness={1} flatShading />
    </mesh>
    {/* 上層主殿平台：抬得更高、量體更厚，形成清楚的雙層台階 */}
    <mesh position={[upperCenterX, PRECINCT_Y + 0.08, 0]} castShadow receiveShadow>
      <boxGeometry args={[UPPER.x1 - UPPER.x0 + 0.4, 0.18, UPPER.z1 - UPPER.z0 + 0.4]} />
      <meshStandardMaterial color={P.stoneDark} roughness={1} flatShading />
    </mesh>
    <mesh position={[upperCenterX, upperMidY, 0]} castShadow receiveShadow>
      <boxGeometry args={[UPPER.x1 - UPPER.x0, UPPER_TOP - PRECINCT_Y, UPPER.z1 - UPPER.z0]} />
      <meshStandardMaterial color={P.deck} roughness={1} flatShading />
    </mesh>
    <mesh position={[upperCenterX, UPPER_TOP - 0.01, 0]} receiveShadow>
      <boxGeometry args={[UPPER.x1 - UPPER.x0 - 0.3, 0.04, UPPER.z1 - UPPER.z0 - 0.3]} />
      <meshStandardMaterial color={P.stoneLight} roughness={1} flatShading />
    </mesh>

    {/* 西端上岸石階（銜接神社島木橋）與庭院→高台的正面石階 */}
    <StoneSteps x0={-6.8} x1={DECK.x0} z0={-1.2} z1={1.2} bottomY={GRASS_Y} topY={DECK_TOP} steps={3} />
    <StoneSteps x0={DECK.x1} x1={UPPER.x0} z0={-1.2} z1={1.2} bottomY={DECK_TOP} topY={UPPER_TOP} steps={3} />

    {/* 參道：岸邊石板一路穿過山門，庭院內再鋪一段到台階前 */}
    <StonePath x0={-10.3} x1={-6.9} z={0} width={2.2} y={PRECINCT_Y + 0.02} tiles={6} />
    <StonePath x0={DECK.x0} x1={DECK.x1} z={0} width={1.6} y={DECK_TOP + 0.02} tiles={7} />

    {/* 石板地坪上的青苔庭：幾片青苔把大片石地切成和風庭園 */}
    {[[-7.9, 4.4, 1.1], [-7.6, -4.6, 0.9], [6.2, 5.4, 1.2], [7.6, -5.2, 1.0], [-2.0, 6.6, 1.3]].map(([x, z, r]) => (
      <mesh key={`moss-${x}-${z}`} position={[x, PRECINCT_Y + 0.01, z]} receiveShadow>
        <cylinderGeometry args={[r, r, 0.06, 9]} />
        <meshStandardMaterial color={P.moss} roughness={1} flatShading />
      </mesh>
    ))}

    {/* 枯山水白砂：下層庭院南北兩側各一片，掃出三道砂紋 */}
    <DryGarden x={-3.6} z={3.3} width={3.0} depth={1.6} y={DECK_TOP + 0.02} />
    <DryGarden x={-3.6} z={-3.3} width={3.0} depth={1.6} y={DECK_TOP + 0.02} />

    {/* ① 雷門：朱紅重簷山門，門下緊掛巨型紅燈籠 */}
    <group position={[-4.9, DECK_TOP, 0]}>
      <SanmonGate night={night} />
    </group>
    {/* ② 仲見世通：參道兩側對稱四座紅白棚架店鋪 */}
    {[[-3.3, -1.9, 0], [-3.3, 1.9, Math.PI], [-1.8, -1.9, 0], [-1.8, 1.9, Math.PI]].map(([x, z, rot]) => (
      <NakamiseStall
        key={`nakamise-${x}-${z}`}
        position={[x, DECK_TOP, z]}
        rotationY={rot}
        night={night}
      />
    ))}
    {/* ③ 寶藏門＋④ 常香爐：上層高台入口的二重門與廣場香爐 */}
    <group position={[2.6, UPPER_TOP, 0]} scale={0.85}>
      <HozomonGate night={night} />
    </group>
    <group position={[3.75, UPPER_TOP, 0]} scale={0.95}>
      <CenserStand night={night} />
    </group>
    {/* ⑤ 大本堂、右前方鐘樓與左後方五重塔 */}
    <group position={[5.83, UPPER_TOP, 0.2]} scale={0.82}>
      <MainHall night={night} />
    </group>
    <group position={[3.2, UPPER_TOP, 3.0]} scale={0.8}>
      <BellTower night={night} />
    </group>
    <group position={[6.7, UPPER_TOP, -2.9]} scale={0.78}>
      <TemplePagoda />
    </group>

    {/* 參道兩側石燈籠 */}
    {[[-4.2, -2.7], [-4.2, 2.7], [-2.6, -2.7], [-2.6, 2.7], [-1.0, -2.7], [-1.0, 2.7], [-6.6, -2.6], [-6.6, 2.6]]
      .map(([x, z]) => (
        <StoneLantern
          key={`temple-lantern-${x}-${z}`}
          position={[x, x < DECK.x0 ? GRASS_Y : DECK_TOP, z]}
          night={night}
        />
      ))}

    {/* 島嶼外環的翠綠松樹與秋楓樹叢 */}
    {TREES.map((tree) => (tree.kind === 'pine'
      ? <PineTree key={`pine-${tree.x}-${tree.z}`} position={[tree.x, GRASS_Y, tree.z]} scale={tree.scale} />
      : <MapleTree key={`maple-${tree.x}-${tree.z}`} position={[tree.x, GRASS_Y, tree.z]} scale={tree.scale} />))}
  </group>;
}

export default TempleJoyaLandmark;
