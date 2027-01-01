/**
 * 首頁「🏯 古剎・除夜鐘島」外部縮圖的走面高度與實體碰撞（純計算）。
 *
 * 三條規則，全部讀 `data/culture/templeJoyaWalkPlan`：
 * 1. 走面：島面草地 0.56m；下層參道庭院 0.88m 與上層主殿平台 1.62m
 *    只能走正面石階上去（兩段石階都是連續斜坡）。
 * 2. 通行帶：下層庭院只留石板參道，上層平台只留邊緣牆之內，
 *    高台側面一律是實體牆，玩家不會從旁邊翻上屋頂或滑下來。
 * 3. 障礙：雷門立柱、仲見世四座棚架、寶藏門立柱、常香爐、大本堂基壇、
 *    鐘樓基座與五重塔塔基全部是不可穿越的矩形碰撞箱（含玩家半徑緩衝）。
 *
 * 登島漫遊的 `resolveIslandPosition` 直接轉呼叫 `resolveTempleJoyaWalk`，
 * 角色與點擊落點共用同一條規則。本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_JOYA_DECK,
  TEMPLE_JOYA_DECK_PATH,
  TEMPLE_JOYA_LOWER_STAIRS,
  TEMPLE_JOYA_UPPER,
  TEMPLE_JOYA_UPPER_RIM,
  TEMPLE_JOYA_UPPER_STAIRS,
  TEMPLE_JOYA_WALK_SOLIDS,
  TEMPLE_JOYA_WALK_SURFACE,
  type TempleJoyaRect,
} from '../../../data/culture/templeJoyaWalkPlan';

/** 一步位移的容許誤差（公尺）。 */
const EPSILON = 1e-9;

export function pointInTempleJoyaRect(x: number, z: number, rect: TempleJoyaRect): boolean {
  return x >= rect.x0 - EPSILON && x <= rect.x1 + EPSILON && z >= rect.z0 - EPSILON && z <= rect.z1 + EPSILON;
}

/** 線性內插（石階斜坡）。 */
function ramp(from: number, to: number, t: number): number {
  if (t <= 0) return from;
  if (t >= 1) return to;
  return from + (to - from) * t;
}

/** 玩家是否被建築量體或高台邊緣擋住（碰撞箱已含玩家半徑）。 */
export function templeJoyaWalkBlocked(x: number, z: number): boolean {
  return TEMPLE_JOYA_WALK_SOLIDS.some((rect) => pointInTempleJoyaRect(x, z, rect));
}

/** 玩家腳底高度：草地、兩段石階與兩層高台共用同一條曲線。 */
export function templeJoyaWalkHeightAt(x: number, z: number): number {
  const { grassY, deckY, upperY } = TEMPLE_JOYA_WALK_SURFACE;
  if (pointInTempleJoyaRect(x, z, TEMPLE_JOYA_LOWER_STAIRS)) {
    const { x0, x1 } = TEMPLE_JOYA_LOWER_STAIRS;
    return ramp(grassY, deckY, (x - x0) / (x1 - x0));
  }
  if (pointInTempleJoyaRect(x, z, TEMPLE_JOYA_UPPER_STAIRS)) {
    const { x0, x1 } = TEMPLE_JOYA_UPPER_STAIRS;
    return ramp(deckY, upperY, (x - x0) / (x1 - x0));
  }
  if (pointInTempleJoyaRect(x, z, TEMPLE_JOYA_UPPER)) return upperY;
  if (pointInTempleJoyaRect(x, z, TEMPLE_JOYA_DECK)) return deckY;
  return grassY;
}

/** 島面可走範圍（圓形島緣留淨距）。 */
export function insideTempleJoyaWalkIsland(x: number, z: number, radius = TEMPLE_JOYA_WALK_SURFACE.walkRadius): boolean {
  return Math.hypot(x, z) <= radius + 1e-6;
}

/** 玩家是否可以站在這一點：在島面內且不在任何碰撞箱裡。 */
export function templeJoyaWalkable(x: number, z: number): boolean {
  return insideTempleJoyaWalkIsland(x, z) && !templeJoyaWalkBlocked(x, z);
}

/** 推開時多留的細縫（公尺）：避免落點剛好貼在碰撞箱邊界上又被判定成「還在牆裡」。 */
const PUSH_MARGIN = 1e-4;

/** 由矩形內往外推到最近的邊界：保留切線座標，撞牆時自然沿牆滑行。 */
function pushOut(rect: TempleJoyaRect, x: number, z: number): { x: number; z: number } {
  const left = x - rect.x0;
  const right = rect.x1 - x;
  const near = z - rect.z0;
  const far = rect.z1 - z;
  const min = Math.min(left, right, near, far);
  if (min === left) return { x: rect.x0 - PUSH_MARGIN, z };
  if (min === right) return { x: rect.x1 + PUSH_MARGIN, z };
  if (min === near) return { x, z: rect.z0 - PUSH_MARGIN };
  return { x, z: rect.z1 + PUSH_MARGIN };
}

/**
 * 防卡死滑動推開：目標點落在碰撞箱裡就推到最近的邊界，再把座標夾回島面。
 * 反覆推到不再與任何碰撞箱相交為止；若夾回島面後又落進牆裡（島緣角落），
 * 最後再沿著往島心的方向收回，保證回傳的落點一定站得住。
 */
export function resolveTempleJoyaWalk(
  x: number,
  z: number,
  { clampToShore = true }: { clampToShore?: boolean } = {},
): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 4; pass += 1) {
    for (const rect of TEMPLE_JOYA_WALK_SOLIDS) {
      if (!pointInTempleJoyaRect(px, pz, rect)) continue;
      const next = pushOut(rect, px, pz);
      px = next.x;
      pz = next.z;
    }
    if (clampToShore) {
      const distance = Math.hypot(px, pz);
      const limit = TEMPLE_JOYA_WALK_SURFACE.walkRadius;
      if (distance > limit) {
        px = (px / distance) * limit;
        pz = (pz / distance) * limit;
      }
    }
    if (templeJoyaWalkable(px, pz)) break;
  }
  // 島緣角落仍站不住時，沿著往島心（石板參道中央）的方向收回。
  for (let step = 1; step <= 20 && !templeJoyaWalkable(px, pz); step += 1) {
    const t = step / 20;
    px += (0 - px) * t;
    pz += (0 - pz) * t;
  }
  return { x: px, z: pz };
}

/** 唯一可通行的四段帶狀區域：上岸石階 → 石板參道 → 正面石階 → 上層平台。 */
export const TEMPLE_JOYA_WALK_CORRIDORS: readonly TempleJoyaRect[] = [
  TEMPLE_JOYA_LOWER_STAIRS,
  TEMPLE_JOYA_DECK_PATH,
  TEMPLE_JOYA_UPPER_STAIRS,
  {
    x0: TEMPLE_JOYA_UPPER.x0,
    x1: TEMPLE_JOYA_UPPER.x1,
    z0: TEMPLE_JOYA_UPPER.z0 + TEMPLE_JOYA_UPPER_RIM,
    z1: TEMPLE_JOYA_UPPER.z1 - TEMPLE_JOYA_UPPER_RIM,
  },
];
