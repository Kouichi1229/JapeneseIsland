/**
 * 御台場沙盒「船著場入口 ↔ Sky Walk 東側下橋斜坡」轉角動線淨空（純數學，禁 three／React）。
 *
 * 藍色迎賓拱門立柱、石磚大道轉角與 Sky Walk 下橋斜坡底端三者在碼頭西北角交會，
 * 舊版這裡正中央長著兩棵針葉樹，玩家從斜坡下橋要繞樹才能走進拱門。
 * 這個模組把整條轉角走廊的中心線算成唯一來源：
 * ① `odaibaParkCorridorPath()`：斜坡底端 → 拱門正中央 → 船著場斜坡入口；
 * ② `odaibaParkCorridorClearZones()`：沿中心線外擴 2.5m 的植樹排除區；
 * ③ `odaibaParkCorridorAudit()`：樹木、灌木與路燈一律不得侵入走廊，
 *    船著場導覽牌也不得再立在雨棚走道正中央。
 */
import {
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_CANOPY } from '../../../data/world/odaibaParkStructures';
import { ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';
import { ODAIBA_PARK_WEST_GREEN as GREEN } from '../../../data/world/odaibaParkWestLayout';
import { skywalkAccessRamp } from './odaibaParkSkywalkPlan';

/** 轉角通行走廊的植樹淨空半徑（施工單要求 ≥2.5m）。 */
export const ODAIBA_PARK_CORRIDOR_CLEARANCE = 2.5;
/**
 * 細長路燈的淨空門檻（公尺）。
 *
 * 2.5m 是「植樹排除區」的半徑；木柱路燈只有 7cm 粗、玩家側身就過得去，
 * 這裡只要求它不准正好長在通行軸線上，不必整根拆掉。
 */
export const ODAIBA_PARK_CORRIDOR_PROP_CLEARANCE = 0.6;

export type CorridorPoint = readonly [number, number];
export type CorridorZone = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };

/** 走廊中心線的三個節點：下橋斜坡底端 → 迎賓拱門 → 船著場斜坡入口。 */
export function odaibaParkCorridorPath(): CorridorPoint[] {
  const ramp = skywalkAccessRamp();
  const gantry = ODAIBA_PARK_GANTRY;
  const pierRamp = ODAIBA_PARK_PIER.ramp;
  return [
    [ramp.maxX, (ramp.minZ + ramp.maxZ) / 2],
    [gantry.x, gantry.z],
    [(pierRamp.minX + pierRamp.maxX) / 2, pierRamp.maxZ],
  ];
}

/** 中心線每一段外擴淨空半徑後的植樹排除區（矩形，兩段自然連成一條走廊）。 */
export function odaibaParkCorridorClearZones(): CorridorZone[] {
  const path = odaibaParkCorridorPath();
  const clearance = ODAIBA_PARK_CORRIDOR_CLEARANCE;
  return path.slice(1).map((point, index) => {
    const previous = path[index];
    return {
      id: index === 0 ? 'corridorRampToGantry' : 'corridorGantryToPier',
      minX: Math.min(previous[0], point[0]) - clearance,
      maxX: Math.max(previous[0], point[0]) + clearance,
      minZ: Math.min(previous[1], point[1]) - clearance,
      maxZ: Math.max(previous[1], point[1]) + clearance,
    };
  });
}

/** 這個座標到走廊中心線的最短距離。 */
export function odaibaParkCorridorDistance(x: number, z: number): number {
  const path = odaibaParkCorridorPath();
  let best = Number.POSITIVE_INFINITY;
  for (let index = 1; index < path.length; index += 1) {
    const [ax, az] = path[index - 1];
    const [bx, bz] = path[index];
    const dx = bx - ax;
    const dz = bz - az;
    const lengthSq = dx * dx + dz * dz;
    const t = lengthSq < 1e-9 ? 0 : Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / lengthSq));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}

export type CorridorIntruder = { kind: string; x: number; z: number; distance: number };

/** 侵入轉角走廊的樹木（由呼叫端傳入解算後的落點）、灌木與路燈。 */
export function odaibaParkCorridorIntruders(
  trees: readonly { x: number; z: number; kind: string }[] = [],
): CorridorIntruder[] {
  const intruders: CorridorIntruder[] = [];
  const check = (kind: string, x: number, z: number, clearance: number) => {
    const distance = odaibaParkCorridorDistance(x, z);
    if (distance < clearance) intruders.push({ kind, x, z, distance });
  };
  for (const tree of trees) check(tree.kind === 'pine' ? '複合樹冠喬木' : '針葉樹', tree.x, tree.z, ODAIBA_PARK_CORRIDOR_CLEARANCE);
  for (const [x, z] of ODAIBA_PARK_SHRUBS) check('灌木', x, z, ODAIBA_PARK_CORRIDOR_CLEARANCE);
  for (const [x, z] of ODAIBA_PARK_LAMPS) check('路燈', x, z, ODAIBA_PARK_CORRIDOR_PROP_CLEARANCE);
  return intruders;
}

/**
 * 船著場導覽牌不得擋在雨棚走道正中央。
 *
 * 雨棚走道（`ODAIBA_PARK_CANOPY`）沿 x＝−20 一路往內陸延伸，中央 1.2m 是玩家
 * 實際的通行軸線；牌框必須整個退到走道兩側之外，牌面還得看得見步道。
 */
export function odaibaParkPierSignClearance() {
  const sign = ODAIBA_PARK_PIER_SIGN;
  const canopy = ODAIBA_PARK_CANOPY;
  return {
    /** 牌框中心離雨棚走道中心線的水平距離。 */
    lateral: Math.abs(sign.x - canopy.x),
    /** 牌框內側邊緣離走道中心線的淨距（中央 1.2m 走道必須完全暢通）。 */
    innerEdge: Math.abs(sign.x - canopy.x) - sign.boardWidth / 2,
    /** 導覽牌到轉角走廊中心線的距離。 */
    corridorDistance: odaibaParkCorridorDistance(sign.x, sign.z),
  } as const;
}

/** 轉角動線稽核（守門測試要求空陣列）。 */
export function odaibaParkCorridorAudit(
  trees: readonly { x: number; z: number; kind: string }[] = [],
): string[] {
  const problems: string[] = [];
  for (const intruder of odaibaParkCorridorIntruders(trees)) {
    problems.push(`${intruder.kind}（${intruder.x.toFixed(2)}, ${intruder.z.toFixed(2)}）擋住轉角走廊（只剩 ${intruder.distance.toFixed(2)}m）`);
  }
  const sign = odaibaParkPierSignClearance();
  if (sign.lateral < ODAIBA_PARK_CANOPY.width / 2) problems.push('船著場導覽牌還立在雨棚走道正中央');
  if (sign.innerEdge < 1.2) problems.push(`船著場導覽牌吃進走道中央（淨距 ${sign.innerEdge.toFixed(2)}m）`);
  if (sign.corridorDistance < ODAIBA_PARK_CORRIDOR_CLEARANCE) problems.push('船著場導覽牌擋住轉角通行走廊');
  return problems;
}

/**
 * 西側綠帶木長椅的朝向稽核。
 *
 * 長椅一律面海（椅背朝內陸的矮牆側）；舊版在石階旁多擺了一張椅背朝步道、
 * 座位面朝金屬欄杆的反向長椅，施工單要求整張刪除，現在只剩面海的這一排。
 */
export function odaibaParkBenchFacing() {
  const row = GREEN.benchRow;
  return row.xs.map((x) => ({
    x,
    z: row.z,
    /** 椅背位於 +Z（內陸）側、座面朝 −Z（海面），才是正常朝向。 */
    backInland: row.z + row.depth / 2 - 0.06 > row.z,
    /** 座面離地高度（四隻腳踩在 Y=0 的大道路面）。 */
    seatY: ODAIBA_PARK_SURFACE.ground + 0.4,
  }));
}

export function odaibaParkBenchAudit(): string[] {
  const problems: string[] = [];
  const benches = odaibaParkBenchFacing();
  if (benches.length < 4) problems.push('西側綠帶的面海長椅不足');
  for (const bench of benches) {
    if (!bench.backInland) problems.push(`長椅（${bench.x}）椅背朝海、座面朝步道（反向擺設）`);
  }
  return problems;
}
