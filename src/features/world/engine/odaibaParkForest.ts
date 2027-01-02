/**
 * 御台場海濱公園綠林的「互斥淨距」擺放解算與稽核（純計算，禁 three／React）。
 *
 * `data/world/odaibaParkForest` 只放**候選**座標（設計意圖：南側土坡、綠帶、公園周邊）。
 * 真正的落點由 `odaibaParkTreePlan()` 以包圍盒檢查逐一解算：
 * ① 樹幹離**步道邊緣**（主幹道、海濱大道、廣場、木棧道、碼頭、Sky Walk、露台、
 *    石階、緩坡、二樓木甲板）至少 `walkway`（1.2m）；
 * ② 樹幹離**球形灌木叢**至少 `shrub`（1.2m）——絕不長在灌木正中央；
 * ③ 兩棵樹的樹幹彼此至少 `tree`（1.2m）；
 * ④ 樹幹離建築外牆、招牌、路燈、礁岩也都有淨距，沙灘走道與海面一律不得長樹。
 * 不合格的候選會就近（螺旋搜尋 0.2m 一步）挪到最近的安全空地，挪不動才淘汰。
 * 幾何（`odaibaParkForestParts`）、碰撞（`odaibaParkForestColliders`）與
 * 招牌視野（`odaibaParkSignView`）全部讀同一份解算結果。
 */
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_DIGITAL_BOARD,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MALL_TERRACE,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_PLAZA,
  ODAIBA_PARK_PROMENADE,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_WAITING_ROOM,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_TRUNK } from '../../../data/world/odaibaParkRoads';
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';
import { ODAIBA_PARK_EVERGREENS, ODAIBA_PARK_PINES, ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';
import { getOdaibaSkywalkHeight, skywalkAccessRamp, skywalkAccessStairs, skywalkTerrace } from './odaibaParkSkywalkPlan';
import { odaibaParkSkywalkEastStair } from './odaibaParkSkywalkEastStair';
import { odaibaParkOfficeEnvelope } from './odaibaParkOfficeStair';
import { odaibaParkCorridorAudit, odaibaParkCorridorClearZones } from './odaibaParkCorridor';
import { getOdaibaParkTerrainHeight, odaibaParkOnLand, odaibaParkShoreZ } from './odaibaParkTerrain';

/** 綠林互斥淨距（施工單：樹木與灌木、步道邊緣一律 ≥1.2m）。 */
export const TREE_CLEARANCE = {
  walkway: 1.2,
  shrub: 1.2,
  tree: 1.2,
  building: 0.7,
  /** 2F 陽台、外梯等「高處走面」的樹木淨距（施工單要求 ≥1.5m，樹冠不會插進欄杆）。 */
  balcony: 1.5,
  prop: 1,
  /** 樹幹底部深嵌地面的深度（`trunkMinY = getTerrainHeight - sink`）。 */
  sink: 0.08,
} as const;

/** 灌木的碰撞半徑（與 `odaibaParkForestColliders` 一致）。 */
export const SHRUB_RADIUS = 0.22;

export type ForestRect = { id: string; minX: number; maxX: number; minZ: number; maxZ: number; pad: number };

const rect = (id: string, x: number, z: number, width: number, depth: number, pad: number): ForestRect => ({
  id,
  minX: x - width / 2,
  maxX: x + width / 2,
  minZ: z - depth / 2,
  maxZ: z + depth / 2,
  pad,
});

/**
 * 樹木不得生長的平面範圍：步道（含 1.2m 淨距）與建築（含 0.7m 淨距）。
 * 座標全部讀既有尺寸表，新增設施只要補進來就會自動生效。
 */
export function odaibaParkTreeBlockedRects(): ForestRect[] {
  const blocked: ForestRect[] = ODAIBA_PARK_TRUNK.runs.map((run, index) => rect(
    `trunk${index}`,
    (run.fromX + run.toX) / 2,
    ODAIBA_PARK_TRUNK.z,
    run.toX - run.fromX,
    ODAIBA_PARK_TRUNK.width,
    TREE_CLEARANCE.walkway,
  ));
  const stairs = skywalkAccessStairs();
  const ramp = skywalkAccessRamp();
  const terrace = skywalkTerrace();
  const east = odaibaParkSkywalkEastStair();
  const officeFootprint = odaibaParkOfficeEnvelope();
  blocked.push(
    rect('promenade', 6, ODAIBA_PARK_PROMENADE.boulevardZ, 116, ODAIBA_PARK_PROMENADE.depth, TREE_CLEARANCE.walkway),
    rect('plaza', ODAIBA_PARK_PLAZA.x, ODAIBA_PARK_PLAZA.z, ODAIBA_PARK_PLAZA.width, ODAIBA_PARK_PLAZA.depth, TREE_CLEARANCE.walkway),
    rect('deck', (ODAIBA_PARK_DECK.minX + ODAIBA_PARK_DECK.rampMaxX) / 2, (ODAIBA_PARK_DECK.minZ + ODAIBA_PARK_DECK.maxZ) / 2,
      ODAIBA_PARK_DECK.rampMaxX - ODAIBA_PARK_DECK.minX, ODAIBA_PARK_DECK.maxZ - ODAIBA_PARK_DECK.minZ, TREE_CLEARANCE.walkway),
    rect('pier', (ODAIBA_PARK_PIER.minX + ODAIBA_PARK_PIER.maxX) / 2, (ODAIBA_PARK_PIER.minZ + ODAIBA_PARK_PIER.maxZ) / 2,
      ODAIBA_PARK_PIER.maxX - ODAIBA_PARK_PIER.minX, ODAIBA_PARK_PIER.maxZ - ODAIBA_PARK_PIER.minZ, TREE_CLEARANCE.walkway),
    rect('pierRamp', (ODAIBA_PARK_PIER.ramp.minX + ODAIBA_PARK_PIER.ramp.maxX) / 2, (ODAIBA_PARK_PIER.ramp.minZ + ODAIBA_PARK_PIER.ramp.maxZ) / 2,
      ODAIBA_PARK_PIER.ramp.maxX - ODAIBA_PARK_PIER.ramp.minX, ODAIBA_PARK_PIER.ramp.maxZ - ODAIBA_PARK_PIER.ramp.minZ, TREE_CLEARANCE.walkway),
    rect('skywalk', (SKY.fromX + SKY.toX) / 2, SKY.centerZ, SKY.toX - SKY.fromX, SKY.width, TREE_CLEARANCE.walkway),
    rect('mallTerrace', (ODAIBA_PARK_MALL_TERRACE.minX + ODAIBA_PARK_MALL_TERRACE.maxX) / 2,
      (ODAIBA_PARK_MALL_TERRACE.minZ + ODAIBA_PARK_MALL_TERRACE.maxZ) / 2,
      ODAIBA_PARK_MALL_TERRACE.maxX - ODAIBA_PARK_MALL_TERRACE.minX,
      ODAIBA_PARK_MALL_TERRACE.maxZ - ODAIBA_PARK_MALL_TERRACE.minZ, TREE_CLEARANCE.walkway),
    rect('terrace', (terrace.minX + terrace.maxX) / 2, (terrace.minZ + terrace.maxZ) / 2,
      terrace.maxX - terrace.minX, terrace.maxZ - terrace.minZ, TREE_CLEARANCE.walkway),
    rect('stairs', (stairs.minX + stairs.maxX) / 2, (stairs.minZ + stairs.maxZ) / 2,
      stairs.maxX - stairs.minX, stairs.maxZ - stairs.minZ, TREE_CLEARANCE.walkway),
    rect('ramp', (ramp.minX + ramp.maxX) / 2, (ramp.minZ + ramp.maxZ) / 2,
      ramp.maxX - ramp.minX, ramp.maxZ - ramp.minZ, TREE_CLEARANCE.walkway),
    // 東段下橋石階（Marine House 旁）：同樣保留 1.2m 的淨空，樹木不會長在階梯上。
    rect('eastStair', (east.minX + east.maxX) / 2, (east.minZ + east.maxZ) / 2,
      east.maxX - east.minX, east.maxZ - east.minZ, TREE_CLEARANCE.walkway),
    rect('libertyPlinth', ODAIBA_PARK_LIBERTY.x, ODAIBA_PARK_LIBERTY.z, ODAIBA_PARK_LIBERTY.plinth.lowerSize, ODAIBA_PARK_LIBERTY.plinth.lowerSize, TREE_CLEARANCE.building),
    rect('waitingRoom', ODAIBA_PARK_WAITING_ROOM.x, ODAIBA_PARK_WAITING_ROOM.z, ODAIBA_PARK_WAITING_ROOM.width, ODAIBA_PARK_WAITING_ROOM.depth, TREE_CLEARANCE.building),
    rect('office', ODAIBA_PARK_OFFICE.x, ODAIBA_PARK_OFFICE.z, ODAIBA_PARK_OFFICE.width, ODAIBA_PARK_OFFICE.depth, TREE_CLEARANCE.building),
    // 管理事務所的 2F 陽台與側面外梯：樹幹一律退到 ≥1.5m 之外，
    // 針葉樹不會再直接插進陽台木板、欄杆與梯身（`TREE_CLEARANCE.balcony`）。
    rect('officeBalcony', officeFootprint.x, officeFootprint.z, officeFootprint.width, officeFootprint.depth, TREE_CLEARANCE.balcony),
    rect('boardShed', ODAIBA_PARK_BOARD_SHED.x, ODAIBA_PARK_BOARD_SHED.z, ODAIBA_PARK_BOARD_SHED.width, ODAIBA_PARK_BOARD_SHED.depth, TREE_CLEARANCE.building),
    rect('marineHouse', ODAIBA_PARK_MARINE_HOUSE.x, ODAIBA_PARK_MARINE_HOUSE.z, ODAIBA_PARK_MARINE_HOUSE.width, ODAIBA_PARK_MARINE_HOUSE.depth, TREE_CLEARANCE.building),
    rect('aquaCity', ODAIBA_PARK_AQUA_CITY.x, ODAIBA_PARK_AQUA_CITY.z, ODAIBA_PARK_AQUA_CITY.width, ODAIBA_PARK_AQUA_CITY.depth, TREE_CLEARANCE.building),
    rect('decks', ODAIBA_PARK_DECKS.x, ODAIBA_PARK_DECKS.z, ODAIBA_PARK_DECKS.width, ODAIBA_PARK_DECKS.depth, TREE_CLEARANCE.building),
    // 碼頭候船長廊與迎賓拱門：樹木不得長進白色弧形棚裡，也不得穿出拱門。
    rect('canopy', ODAIBA_PARK_CANOPY.x, ODAIBA_PARK_CANOPY.z, ODAIBA_PARK_CANOPY.width, ODAIBA_PARK_CANOPY.length, TREE_CLEARANCE.walkway),
    rect('gantry', ODAIBA_PARK_GANTRY.x, ODAIBA_PARK_GANTRY.z, ODAIBA_PARK_GANTRY.span, 1.4, TREE_CLEARANCE.walkway),
    // 船著場入口與下橋斜坡出入口周邊的 ≥2.5m 動線淨空區（`odaibaParkCorridor`）：
    // 藍色拱門、石磚大道轉角與斜坡底端交會的走廊正中央不得再長樹。
    ...odaibaParkCorridorClearZones().map((zone) => ({ ...zone, pad: 0 })),
  );
  return blocked;
}

const insideRect = (block: ForestRect, x: number, z: number) =>
  x >= block.minX - block.pad && x <= block.maxX + block.pad
  && z >= block.minZ - block.pad && z <= block.maxZ + block.pad;

const SIGN_POINTS = [
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_DIGITAL_BOARD,
];

/** 這個座標能不能種樹（`placed` 是已經種下的樹幹位置）。 */
export function odaibaParkTreeSpotBlocked(x: number, z: number, placed: readonly { x: number; z: number }[] = []): string[] {
  const reasons: string[] = [];
  for (const block of odaibaParkTreeBlockedRects()) {
    if (insideRect(block, x, z)) reasons.push(block.id);
  }
  for (const [sx, sz] of ODAIBA_PARK_SHRUBS) {
    if (Math.hypot(x - sx, z - sz) < TREE_CLEARANCE.shrub + SHRUB_RADIUS) reasons.push('灌木');
  }
  for (const tree of placed) {
    if (Math.hypot(x - tree.x, z - tree.z) < TREE_CLEARANCE.tree) reasons.push('另一棵樹');
  }
  for (const sign of SIGN_POINTS) {
    if (Math.hypot(x - sign.x, z - sign.z) < 2.6) reasons.push('招牌');
  }
  for (const [lx, lz] of ODAIBA_PARK_LAMPS) {
    if (Math.hypot(x - lx, z - lz) < TREE_CLEARANCE.prop) reasons.push('路燈');
  }
  for (const [rx, rz, radius] of ODAIBA_PARK_REEF) {
    if (Math.hypot(x - rx, z - rz) < radius + TREE_CLEARANCE.prop * 0.6) reasons.push('礁岩');
  }
  if (x > ODAIBA_PARK_BEACH.minX && x < ODAIBA_PARK_BEACH.maxX
    && z > odaibaParkShoreZ(x) - 0.5 && z < ODAIBA_PARK_BEACH.inlandZ + 0.5) reasons.push('沙灘走道');
  // 樹木可以種在可行走範圍之外的遠景陸地上（左右兩塊陸地一路延伸到 ±100 之外），
  // 但一定要真的踩在實心陸地上，而且不得穿出上層走面。
  if (!odaibaParkOnLand(x, z)) reasons.push('不在陸地上');
  if (getOdaibaSkywalkHeight(x, z) !== null) reasons.push('上層走面');
  return reasons;
}

/**
 * 全區樹木的自然錯落幅度：每棵樹的整體縮放（0.85–1.20）與繞 Y 軸旋轉角。
 *
 * 座標一旦解算完成，縮放與旋轉就由座標推導出固定的偽隨機值——
 * 同一棵樹每次載入都長得一樣（不會每次重新載入就跳位置），
 * 但整片林子不再是一排排「複製貼上」的等高等大複製品。
 */
export const TREE_JITTER = { minScale: 0.85, maxScale: 1.2 } as const;

/** 由座標推導的穩定偽隨機值（0–1）。 */
function treeNoise(x: number, z: number, salt: number): number {
  const value = Math.sin(x * 12.9898 + z * 78.233 + salt * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

export type TreePlacement = {
  kind: 'evergreen' | 'pine';
  x: number;
  z: number;
  /** 已經乘上 `scale` 的最終樹高（碰撞、樹冠半徑與 3D 幾何共用同一個值）。 */
  height: number;
  /** 樹根所在的走面高度（樹幹底部再往下深嵌 `TREE_CLEARANCE.sink`）。 */
  baseY: number;
  /** 這一棵樹的整體縮放比例（0.85–1.20）。 */
  scale: number;
  /** 樹冠繞 Y 軸的旋轉角（0–2π），讓每棵樹的枝葉朝向都不同。 */
  rotY: number;
  /** 資料檔裡的原始候選座標（診斷用）。 */
  candidate: readonly [number, number];
};

/** 就近搜尋：0.2m 一步、最遠 9m，找最近的安全空地。 */
function nearestFreeSpot(x: number, z: number, placed: readonly { x: number; z: number }[]) {
  if (odaibaParkTreeSpotBlocked(x, z, placed).length === 0) return { x, z };
  for (let radius = 0.2; radius <= 9; radius += 0.2) {
    const steps = Math.max(10, Math.round(radius * 14));
    for (let index = 0; index < steps; index += 1) {
      const angle = (index / steps) * Math.PI * 2;
      const nx = x + Math.cos(angle) * radius;
      const nz = z + Math.sin(angle) * radius;
      if (odaibaParkTreeSpotBlocked(nx, nz, placed).length === 0) return { x: nx, z: nz };
    }
  }
  return null;
}

let cachedPlan: TreePlacement[] | null = null;

/** 全島樹木的最終落點（候選座標經互斥淨距解算，只算一次）。 */
export function odaibaParkTreePlan(): TreePlacement[] {
  cachedPlan ??= buildTreePlan();
  return cachedPlan;
}

function buildTreePlan(): TreePlacement[] {
  const placed: { x: number; z: number }[] = [];
  const plan: TreePlacement[] = [];
  const sources: Array<['evergreen' | 'pine', readonly (readonly [number, number, number])[]]> = [
    ['evergreen', ODAIBA_PARK_EVERGREENS],
    ['pine', ODAIBA_PARK_PINES],
  ];
  for (const [kind, list] of sources) {
    for (const [x, z, height] of list) {
      const spot = nearestFreeSpot(x, z, placed);
      if (!spot) continue;
      placed.push(spot);
      const scale = TREE_JITTER.minScale
        + treeNoise(spot.x, spot.z, 1) * (TREE_JITTER.maxScale - TREE_JITTER.minScale);
      plan.push({
        kind,
        x: spot.x,
        z: spot.z,
        height: height * scale,
        baseY: getOdaibaParkTerrainHeight(spot.x, spot.z),
        scale,
        rotY: treeNoise(spot.x, spot.z, 2) * Math.PI * 2,
        candidate: [x, z],
      });
    }
  }
  return plan;
}

export type ForestCollider = { kind: 'circle'; x: number; z: number; radius: number };

/** 樹木與灌木的實體碰撞圓（樹幹半徑；灌木只有 0.22m，仍不會穿模）。 */
export function odaibaParkForestColliders(): ForestCollider[] {
  return [
    ...odaibaParkTreePlan().map((tree) => ({
      kind: 'circle' as const,
      x: tree.x,
      z: tree.z,
      radius: tree.kind === 'evergreen' ? 0.38 : 0.34,
    })),
    ...ODAIBA_PARK_SHRUBS.map(([x, z]) => ({ kind: 'circle' as const, x, z, radius: SHRUB_RADIUS })),
  ];
}

/** 綠林幾何稽核：樹量、層次、互斥淨距與不穿模，全部通過才回傳空陣列。 */
export function odaibaParkForestAudit() {
  const problems: string[] = [];
  const plan = odaibaParkTreePlan();
  const evergreens = plan.filter((tree) => tree.kind === 'evergreen');
  const pines = plan.filter((tree) => tree.kind === 'pine');
  if (evergreens.length < 40) problems.push(`常綠喬木只有 ${evergreens.length} 棵，林蔭不夠茂密`);
  if (pines.length < 12) problems.push(`複合樹冠喬木只有 ${pines.length} 棵，缺少海濱公園層次`);
  if (ODAIBA_PARK_SHRUBS.length < 30) problems.push(`灌木花叢只有 ${ODAIBA_PARK_SHRUBS.length} 叢，綠帶太光禿`);
  const heights = evergreens.map((tree) => tree.height);
  if (heights.length > 1 && Math.max(...heights) / Math.min(...heights) < 1.25) problems.push('常綠樹高沒有自然錯落');
  // 自然錯落：每棵樹的縮放都在 0.85–1.20 之間，而且整片林子不是同一個比例與角度。
  for (const tree of plan) {
    if (tree.scale < TREE_JITTER.minScale - 1e-9 || tree.scale > TREE_JITTER.maxScale + 1e-9) {
      problems.push(`樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）的縮放 ${tree.scale.toFixed(2)} 超出 0.85–1.20`);
    }
    if (tree.rotY < 0 || tree.rotY > Math.PI * 2 + 1e-9) problems.push('樹木的旋轉角超出 0–2π');
  }
  const distinctScales = new Set(plan.map((tree) => tree.scale.toFixed(3))).size;
  const distinctRotations = new Set(plan.map((tree) => tree.rotY.toFixed(2))).size;
  if (distinctScales < plan.length * 0.8) problems.push('樹木的縮放比例太一致（還是複製貼上的排隊樹）');
  if (distinctRotations < plan.length * 0.8) problems.push('樹木的旋轉角度太一致（還是複製貼上的排隊樹）');
  for (const tree of plan) {
    const others = plan.filter((other) => other !== tree);
    const blocked = odaibaParkTreeSpotBlocked(tree.x, tree.z, others);
    if (blocked.length > 0) {
      problems.push(`樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）與 ${[...new Set(blocked)].join('、')} 距離不足`);
    }
  }
  problems.push(...odaibaParkCorridorAudit(plan));
  for (const [x, z] of ODAIBA_PARK_SHRUBS) {
    if (getOdaibaSkywalkHeight(x, z) !== null) problems.push(`灌木（${x}, ${z}）壓在上層走面上`);
    if (Math.abs(z - ODAIBA_PARK_TRUNK.z) <= ODAIBA_PARK_TRUNK.width / 2) problems.push(`灌木（${x}, ${z}）擋住海濱大道`);
  }
  return [...new Set(problems)];
}
