/**
 * 御台場海濱公園西段「上下雙層立體街景」的走面推導（純計算，禁 three／React）。
 *
 * 上層 Y=2.2：西側寬闊觀景大露台＋米白色現代 Sky Walk 高架長廊（淨寬 4.2m）。
 * 下層 Y=0：深灰石磚海濱大道；東端寬石階（11 階×0.20m）與無障礙緩坡
 * （坡度 0.259）把上下兩層接起來。`getOdaibaSkywalkHeight` 回傳玩家雙腳高度，
 * 3D 幾何（`odaibaParkSkywalkParts`）與守門測試都只讀這一份，不得各寫一套。
 */
import {
  ODAIBA_PARK_SKYWALK as SKY,
  ODAIBA_PARK_TERRACE as TERR,
} from '../../../data/world/odaibaParkWestLayout';
import {
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MALL_TERRACE as MALL_TERRACE,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_EVERGREENS, ODAIBA_PARK_PINES, ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';
import { odaibaParkMallTerraceGap } from './odaibaParkMallDoor';
import {
  odaibaParkSkywalkEastStair,
  odaibaParkSkywalkEastStairHeightAt,
  odaibaParkSkywalkEastStairRailRuns,
} from './odaibaParkSkywalkEastStair';

/** 走道半寬（Sky Walk 淨寬 4.2m）。 */
export const SKYWALK_HALF_WIDTH = SKY.width / 2;
/** 上層走面高度（玩家雙腳踩的米白色橋板）。 */
export const SKYWALK_DECK_Y = SKY.deckY;
/** 下層海濱大道高度。 */
export const SKYWALK_LOWER_Y = ODAIBA_PARK_SURFACE.ground;
/**
 * 石階／緩坡底端離地面的淨空。
 *
 * 舊版斜坡底端與草地都是 Y=0，兩個水平面完全共面，斜坡底部因此出現一整條
 * 綠色條紋瘋狂閃爍；拉開 0.03m（≥0.02）之後就完全不會打架。
 */
export const SKYWALK_ACCESS_FOOT_Y = SKYWALK_LOWER_Y + SKY.accessFootClearance;
/** 石階／緩坡的總爬升量（扣掉底端淨空）。 */
export const SKYWALK_RISE = SKY.deckY - SKYWALK_ACCESS_FOOT_Y;
/** 無障礙緩坡坡度（爬升 ÷ 全長）。 */
export const SKYWALK_RAMP_SLOPE = SKYWALK_RISE / SKY.ramp.length;
/** 石階單階高度。 */
export const SKYWALK_STAIR_RISE = SKYWALK_RISE / SKY.stairs.steps;
/** 橋板分段長度。 */
export const SKYWALK_STEP = (SKY.toX - SKY.fromX) / SKY.segments;

export type ParkRect = { minX: number; maxX: number; minZ: number; maxZ: number };

const inRect = (rect: ParkRect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/** 觀景大露台的實際矩形（與 Sky Walk 同高，西端整片展開）。 */
export function skywalkTerrace(): ParkRect {
  return { minX: TERR.minX, maxX: TERR.maxX, minZ: TERR.minZ, maxZ: TERR.maxZ };
}

/** 直線 Sky Walk 的走面矩形：兩端都超出可行走邊界，視野裡看不到斷橋。 */
export function skywalkCorridor(): ParkRect {
  return {
    minX: SKY.fromX,
    maxX: SKY.toX,
    minZ: SKY.centerZ - SKYWALK_HALF_WIDTH,
    maxZ: SKY.centerZ + SKYWALK_HALF_WIDTH,
  };
}

/** 橋板的每一段（中心點、長度、朝向）。 */
export function skywalkSegments() {
  return Array.from({ length: SKY.segments }, (_, index) => {
    const start = SKY.fromX + index * SKYWALK_STEP;
    const end = start + SKYWALK_STEP;
    return {
      start,
      end,
      x: (start + end) / 2,
      z: SKY.centerZ,
      /** 多留 2cm 交疊，板與板之間不會透光。 */
      chord: SKYWALK_STEP + 0.02,
    };
  });
}

/** 東端寬石階：從露台東緣往東下降，每階頂面與 `getTerrainHeight` 完全一致。 */
export function skywalkAccessStairs() {
  const stairs = SKY.stairs;
  const run = stairs.steps * stairs.tread;
  return {
    minX: TERR.maxX,
    maxX: TERR.maxX + run,
    minZ: stairs.centerZ - stairs.width / 2,
    maxZ: stairs.centerZ + stairs.width / 2,
    steps: stairs.steps,
    rise: SKYWALK_STAIR_RISE,
    tread: stairs.tread,
    fromY: SKY.deckY,
    toY: SKYWALK_ACCESS_FOOT_Y,
  };
}

/** 石階第 `index` 階（0＝最上面一階，貼著露台東緣）。 */
export function skywalkStairStep(index: number) {
  const stairs = skywalkAccessStairs();
  const clamped = Math.min(stairs.steps - 1, Math.max(0, index));
  const top = stairs.fromY - (clamped + 1) * stairs.rise;
  return {
    top,
    minX: stairs.minX + clamped * stairs.tread,
    maxX: stairs.minX + (clamped + 1) * stairs.tread,
  };
}

/** 無障礙緩坡：與石階並排，從露台東緣平順下降到大道路面。 */
export function skywalkAccessRamp() {
  const ramp = SKY.ramp;
  return {
    minX: TERR.maxX,
    maxX: TERR.maxX + ramp.length,
    minZ: ramp.centerZ - ramp.width / 2,
    maxZ: ramp.centerZ + ramp.width / 2,
    fromY: SKY.deckY,
    toY: SKYWALK_ACCESS_FOOT_Y,
  };
}

/** 橋下圓柱橋墩（露台段的橋墩另由 `skywalkTerracePiers` 提供）。 */
export function skywalkPiers() {
  const count = Math.max(2, Math.round((SKY.toX - SKY.fromX) / SKY.pierSpacing));
  return Array.from({ length: count + 1 }, (_, index) => {
    const x = SKY.fromX + ((SKY.toX - SKY.fromX) * index) / count;
    return {
      x,
      z: SKY.centerZ,
      baseY: SKYWALK_LOWER_Y,
      topY: SKY.deckY - SKY.deckThickness,
    };
  }).filter((pier) => pier.x < TERR.minX || pier.x > TERR.maxX);
}

/** 露台下方乾淨的圓柱橋墩網格（每一根都踩在下層地面，零懸空）。 */
export function skywalkTerracePiers() {
  const piers: Array<{ x: number; z: number; baseY: number; topY: number }> = [];
  const topY = SKY.deckY - TERR.deckThickness;
  const columns = Math.max(2, Math.round((TERR.maxX - TERR.minX) / TERR.pierSpacing));
  const rows = Math.max(2, Math.round((TERR.maxZ - TERR.minZ) / TERR.pierSpacing));
  for (let column = 0; column <= columns; column += 1) {
    for (let row = 0; row <= rows; row += 1) {
      piers.push({
        x: TERR.minX + (column / columns) * (TERR.maxX - TERR.minX),
        z: TERR.minZ + (row / rows) * (TERR.maxZ - TERR.minZ),
        baseY: SKYWALK_LOWER_Y,
        topY,
      });
    }
  }
  return piers;
}

/** AQUA CITY 二樓戶外木甲板露台的走面矩形（與 Sky Walk 同高、北端接壤）。 */
export function skywalkMallTerrace(): ParkRect {
  return {
    minX: MALL_TERRACE.minX,
    maxX: MALL_TERRACE.maxX,
    minZ: MALL_TERRACE.minZ,
    maxZ: MALL_TERRACE.maxZ,
  };
}

/** 觀景露台（Y=2.2）走面。 */
export function skywalkTerraceHeightAt(x: number, z: number): number | null {
  return inRect(skywalkTerrace(), x, z) ? SKY.deckY : null;
}

/** AQUA CITY 二樓木甲板露台（Y=2.2）走面：與 Sky Walk 同高，可直接走過去。 */
export function skywalkMallTerraceHeightAt(x: number, z: number): number | null {
  return inRect(skywalkMallTerrace(), x, z) ? MALL_TERRACE.deckY : null;
}

/** Sky Walk 橋面（Y=2.2）走面：整條走廊只有露台以外才需要重複判定。 */
export function skywalkCorridorHeightAt(x: number, z: number): number | null {
  return inRect(skywalkCorridor(), x, z) ? SKY.deckY : null;
}

/** 石階逐階高度。 */
export function skywalkStairsHeightAt(x: number, z: number): number | null {
  const stairs = skywalkAccessStairs();
  if (!inRect(stairs, x, z)) return null;
  const index = Math.floor((x - stairs.minX) / stairs.tread);
  return skywalkStairStep(index).top;
}

/** 無障礙緩坡的線性高度。 */
export function skywalkRampHeightAt(x: number, z: number): number | null {
  const ramp = skywalkAccessRamp();
  if (!inRect(ramp, x, z)) return null;
  const t = (x - ramp.minX) / (ramp.maxX - ramp.minX);
  return ramp.fromY + (ramp.toY - ramp.fromY) * Math.min(1, Math.max(0, t));
}

/** 只有「平的高架層」：露台、Sky Walk 橋面與 AQUA CITY 二樓木甲板露台（不含石階／緩坡）。 */
export function getOdaibaSkywalkDeckHeight(x: number, z: number): number | null {
  return skywalkTerraceHeightAt(x, z) ?? skywalkCorridorHeightAt(x, z) ?? skywalkMallTerraceHeightAt(x, z);
}

/** 接駁層：西端石階／無障礙緩坡與東段下橋石階（會隨座標漸層下降）。 */
export function getOdaibaSkywalkAccessHeight(x: number, z: number): number | null {
  return skywalkStairsHeightAt(x, z) ?? skywalkRampHeightAt(x, z) ?? odaibaParkSkywalkEastStairHeightAt(x, z);
}

/** 上下兩層的全部走面高度；`null` 代表這個座標不在上層或接駁坡道上。 */
export function getOdaibaSkywalkHeight(x: number, z: number): number | null {
  return getOdaibaSkywalkDeckHeight(x, z) ?? getOdaibaSkywalkAccessHeight(x, z);
}

export type SkywalkRailRun = {
  from: readonly [number, number];
  to: readonly [number, number];
  fromY: number;
  toY: number;
  height: number;
  /** 護欄用途：`edge` 平台邊緣、`slope` 斜坡／階梯、`terrace` 商場木甲板。 */
  kind?: 'edge' | 'slope' | 'terrace';
};

/**
 * 上層的細金屬扶手線段：露台北側與西側、Sky Walk 兩側（露台段不設欄杆，
 * 讓露台與長廊連成一整片），以及石階與緩坡兩側跟著坡度傾斜的扶手。
 * 南側護欄在 AQUA CITY 二樓木甲板露台（`SKY.terraceMouth`）留一道出入口，
 * 缺口兩側仍以「一段水平扶手＋一段垂直收頭」補齊，不是憑空斷掉。
 */
export function skywalkRailingRuns(): SkywalkRailRun[] {
  const runs: SkywalkRailRun[] = [];
  const height = SKY.railHeight;
  const flat = (from: readonly [number, number], to: readonly [number, number], y: number) =>
    runs.push({ from, to, fromY: y, toY: y, height, kind: 'edge' });
  const north = SKY.centerZ - SKYWALK_HALF_WIDTH;
  const south = SKY.centerZ + SKYWALK_HALF_WIDTH;
  const stairs = skywalkAccessStairs();
  const ramp = skywalkAccessRamp();
  // 露台三面：北側整段、西側只到長廊北緣（長廊往西延伸的開口保持暢通）。
  flat([TERR.minX, TERR.minZ], [TERR.maxX, TERR.minZ], SKY.deckY);
  flat([TERR.minX, TERR.minZ], [TERR.minX, north], SKY.deckY);
  // 露台東側：石階頂端的左側橫向轉角（石階南緣 → 長廊北緣）是露台與 Sky Walk
  // 之間天井的正上緣，舊版整段沒有護欄，玩家走到轉角只會看到一道鏤空的缺口。
  // 這段扶手把露台東緣與長廊北側扶手接成一圈，露台邊緣從此完整閉合。
  flat([TERR.maxX, stairs.maxZ - 0.08], [TERR.maxX, north], SKY.deckY);
  // 露台東側靠海的小轉角（露台北緣 → 緩坡北緣），同樣補一段短扶手收邊。
  flat([TERR.maxX, TERR.minZ], [TERR.maxX, ramp.minZ], SKY.deckY);
  // Sky Walk 兩側：北側在露台以外中斷，南側沿露台南緣一路延伸（攝影棚式長廊）。
  flat([SKY.fromX, north], [TERR.minX, north], SKY.deckY);
  // 東段下橋石階（Marine House 旁）在橋面北側留一道開口，兩側扶手照樣閉合。
  const eastStair = odaibaParkSkywalkEastStair();
  flat([TERR.maxX, north], [eastStair.minX - 0.1, north], SKY.deckY);
  flat([eastStair.maxX + 0.1, north], [SKY.toX, north], SKY.deckY);
  const mouth = SKY.terraceMouth;
  flat([SKY.fromX, south], [mouth.minX, south], SKY.deckY);
  flat([mouth.maxX, south], [SKY.toX, south], SKY.deckY);
  // AQUA CITY 二樓木甲板露台：東西兩側外緣各一道護欄，北端與 Sky Walk 接壤處留出入口。
  const terrace = skywalkMallTerrace();
  for (const x of [terrace.minX, terrace.maxX]) {
    runs.push({ from: [x, terrace.minZ], to: [x, terrace.maxZ], fromY: MALL_TERRACE.deckY, toY: MALL_TERRACE.deckY, height, kind: 'terrace' });
  }
  // 南端（商場正面）在二樓自動門前讓開一道缺口，玩家才走得進二樓連絡口。
  const mallGap = odaibaParkMallTerraceGap();
  runs.push({ from: [terrace.minX, terrace.maxZ], to: [mallGap.minX, terrace.maxZ], fromY: MALL_TERRACE.deckY, toY: MALL_TERRACE.deckY, height, kind: 'terrace' });
  runs.push({ from: [mallGap.maxX, terrace.maxZ], to: [terrace.maxX, terrace.maxZ], fromY: MALL_TERRACE.deckY, toY: MALL_TERRACE.deckY, height, kind: 'terrace' });
  // 石階與緩坡兩側扶手（跟著坡度傾斜）。
  for (const side of [-1, 1]) {
    runs.push({
      from: [stairs.minX, stairs.minZ + (side < 0 ? 0.08 : stairs.maxZ - stairs.minZ - 0.08)],
      to: [stairs.maxX, stairs.minZ + (side < 0 ? 0.08 : stairs.maxZ - stairs.minZ - 0.08)],
      fromY: stairs.fromY,
      toY: stairs.toY,
      height,
      kind: 'slope',
    });
    runs.push({
      from: [ramp.minX, ramp.minZ + (side < 0 ? 0.08 : ramp.maxZ - ramp.minZ - 0.08)],
      to: [ramp.maxX, ramp.minZ + (side < 0 ? 0.08 : ramp.maxZ - ramp.minZ - 0.08)],
      fromY: ramp.fromY,
      toY: ramp.toY,
      height,
      kind: 'slope',
    });
  }
  // 東段下橋石階兩側、隨坡度傾斜的扶手。
  runs.push(...odaibaParkSkywalkEastStairRailRuns());
  return runs.filter((run) => Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]) > 0.05);
}

/** 幾何與動線稽核：任何一項不合格都會回傳中文原因，守門測試要求空陣列。 */
export function odaibaParkSkywalkAudit() {
  const problems: string[] = [];
  if (SKY.width < 3.6) problems.push(`Sky Walk 只有 ${SKY.width.toFixed(2)}m 寬，不足 3.6m`);
  if (Math.abs(SKY.deckY - 2.2) > 1e-9) problems.push(`上層走面不是 Y=2.2（${SKY.deckY}）`);
  if (Math.abs(SKYWALK_LOWER_Y) > 1e-9) problems.push(`下層大道不是 Y=0（${SKYWALK_LOWER_Y}）`);
  if (SKYWALK_RAMP_SLOPE > 0.28) problems.push(`無障礙緩坡太陡（${SKYWALK_RAMP_SLOPE.toFixed(2)} > 0.28）`);
  if (SKYWALK_STAIR_RISE > 0.22) problems.push(`石階每階 ${SKYWALK_STAIR_RISE.toFixed(2)}m，超過 0.22m`);
  if (SKY.fromX >= -54 || SKY.toX <= 66) problems.push('Sky Walk 沒有往左右兩端延伸出可行走邊界');
  if (SKY.deckY - SKYWALK_LOWER_Y < 2) problems.push('上下兩層高差不足 2m，稱不上真實雙層');
  // 女神像的雙層花崗岩基座必須完整落在露台範圍內。
  const half = ODAIBA_PARK_LIBERTY.plinth.lowerSize / 2;
  const terrace = skywalkTerrace();
  if (ODAIBA_PARK_LIBERTY.x - half < terrace.minX || ODAIBA_PARK_LIBERTY.x + half > terrace.maxX
    || ODAIBA_PARK_LIBERTY.z - half < terrace.minZ || ODAIBA_PARK_LIBERTY.z + half > terrace.maxZ) {
    problems.push('自由女神像石座沒有完整落在上層觀景露台上');
  }
  // 走面連續性：從緩坡底端 → 露台 → 石階底端，逐步取樣不得出現 0.3m 以上落差。
  const ramp = skywalkAccessRamp();
  const stairs = skywalkAccessStairs();
  const path: Array<readonly [number, number]> = [];
  for (let x = ramp.maxX; x >= ramp.minX; x -= 0.05) path.push([x, SKY.ramp.centerZ]);
  for (let x = ramp.minX; x >= TERR.minX + 1; x -= 0.05) path.push([x, SKY.ramp.centerZ]);
  for (let x = TERR.minX + 1; x <= TERR.maxX; x += 0.05) path.push([x, SKY.stairs.centerZ]);
  for (let x = stairs.minX; x <= stairs.maxX; x += 0.05) path.push([x, SKY.stairs.centerZ]);
  let previous: number | null = null;
  for (const [x, z] of path) {
    const height = getOdaibaSkywalkHeight(x, z);
    if (height === null) { problems.push(`走面在（${x.toFixed(2)}, ${z.toFixed(2)}）中斷`); break; }
    if (previous !== null && Math.abs(height - previous) > 0.3) {
      problems.push(`走面在（${x.toFixed(2)}, ${z.toFixed(2)}）出現 ${Math.abs(height - previous).toFixed(2)}m 落差`);
      break;
    }
    previous = height;
  }
  // 樹木與灌木不得壓在露台、Sky Walk、石階或緩坡上。
  for (const [x, z] of [...ODAIBA_PARK_EVERGREENS, ...ODAIBA_PARK_PINES]) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`樹木（${x}, ${z}）壓在上層走面上`);
  }
  for (const [x, z] of ODAIBA_PARK_SHRUBS) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`灌木（${x}, ${z}）壓在上層走面上`);
  }
  // AQUA CITY 二樓木甲板露台：與 Sky Walk 同高、北端接壤，三面護欄閉合。
  const mallTerrace = skywalkMallTerrace();
  if (Math.abs(mallTerrace.minZ - (SKY.centerZ + SKYWALK_HALF_WIDTH)) > 1e-9) problems.push('二樓木甲板露台沒有接上 Sky Walk 橋面');
  if (Math.abs(MALL_TERRACE.deckY - SKY.deckY) > 1e-9) problems.push('二樓木甲板露台與 Sky Walk 不同高');
  const runs = skywalkRailingRuns();
  const terraceRuns = runs.filter((run) => run.kind === 'terrace');
  if (terraceRuns.length < 4) problems.push('二樓木甲板露台的外緣護欄沒有閉合（南側自動門缺口之外仍要圍滿）');
  const mouth = SKY.terraceMouth;
  const southRuns = runs.filter((run) => Math.abs(run.from[1] - (SKY.centerZ + SKYWALK_HALF_WIDTH)) < 1e-9
    && Math.abs(run.to[1] - (SKY.centerZ + SKYWALK_HALF_WIDTH)) < 1e-9);
  const southCover = southRuns.reduce((sum, run) => sum + Math.abs(run.to[0] - run.from[0]), 0);
  const expected = (SKY.toX - SKY.fromX) - (mouth.maxX - mouth.minX);
  if (Math.abs(southCover - expected) > 1e-6) problems.push('南側護欄除了露台出入口以外沒有閉合');
  if (Math.abs(mouth.minX - mallTerrace.minX) > 1e-9 || Math.abs(mouth.maxX - mallTerrace.maxX) > 1e-9) {
    problems.push('南側護欄的缺口沒有對齊二樓木甲板露台');
  }
  // 東段下橋石階：接在橋面北緣、單階 ≤0.22m、北側護欄只在石階處開口。
  const east = odaibaParkSkywalkEastStair();
  const north = SKY.centerZ - SKYWALK_HALF_WIDTH;
  if (east.rise > 0.22) problems.push(`東段下橋石階每階 ${east.rise.toFixed(2)}m，超過 0.22m`);
  if (Math.abs(east.maxZ - north) > 1e-9) problems.push('東段下橋石階沒有接在橋面北緣');
  if (east.toY - SKYWALK_LOWER_Y < 0.02) problems.push('東段下橋石階底端與地面共面（會閃爍）');
  const northRuns = runs.filter((run) => Math.abs(run.from[1] - north) < 1e-9 && Math.abs(run.to[1] - north) < 1e-9
    && Math.min(run.from[0], run.to[0]) >= TERR.maxX - 1e-9);
  const northCover = northRuns.reduce((sum, run) => sum + Math.abs(run.to[0] - run.from[0]), 0);
  const northExpected = (SKY.toX - TERR.maxX) - (east.maxX - east.minX + 0.2);
  if (Math.abs(northCover - northExpected) > 1e-6) problems.push('北側護欄除了下橋石階開口以外沒有閉合');
  const stairRuns = runs.filter((run) => run.kind === 'slope');
  if (stairRuns.length < 6) problems.push('石階與斜坡兩側缺少隨坡傾斜的扶手');
  // 上橋坡度與下橋石階底端淨空都要留著（斜坡底端不得與草地共面）。
  if (SKYWALK_ACCESS_FOOT_Y - SKYWALK_LOWER_Y < 0.02) problems.push('斜坡底端與草地共面（綠色條紋閃爍）');
  return problems;
}
