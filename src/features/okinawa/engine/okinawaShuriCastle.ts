/**
 * 首里城正殿的地板高度與室內判定（純計算）。
 *
 * 玩家從御庭踏上門前三階（每階 0.14m，低於可跨越高度）後，
 * 通過敞開的南面大門走進正殿大廳，站在 0.42m 的木地板上。
 * 城牆、金龍柱與御差床的碰撞箱在資料層 `data/okinawa/shuriCastle.ts`。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SHURI_CASTLE,
  SHURI_HALL_APPROACH,
  SHURI_THRONE_APPROACH,
} from '../../../data/okinawa/shuriCastle';

const STEP_COUNT = 3;
const STEP_RISE = SHURI_CASTLE.hallFloorY / STEP_COUNT;

/** 正殿（含門前三階）的可站立高度；其他區域回傳 0。 */
export function shuriCastleHeightAt(x: number, z: number): number {
  const { hall, doorMinX, doorMaxX, stepBandZ, hallFloorY } = SHURI_CASTLE;
  if (x >= doorMinX && x <= doorMaxX && z >= stepBandZ.inner && z <= stepBandZ.outer) {
    const ratio = (stepBandZ.outer - z) / (stepBandZ.outer - stepBandZ.inner);
    const step = Math.min(STEP_COUNT, Math.floor(ratio * STEP_COUNT) + 1);
    return step * STEP_RISE;
  }
  if (x >= hall.minX && x <= hall.maxX && z >= hall.minZ && z <= hall.maxZ) return hallFloorY;
  return 0;
}

/** 是否位於正殿室內（3D 屋頂半透明與鏡頭收距離用）。 */
export function isInsideShuriCastleHall(x: number, z: number, margin = 0.05): boolean {
  const { hall } = SHURI_CASTLE;
  return x > hall.minX + margin && x < hall.maxX - margin
    && z > hall.minZ + margin && z < hall.maxZ - margin;
}

/** 是否站在正殿前的參觀通道（御庭 → 大門）。 */
export function isOnShuriCastleApproach(x: number, z: number): boolean {
  return Math.abs(x - SHURI_CASTLE.gate.x) <= 2.4 && z <= SHURI_CASTLE.innerGate.z && z >= SHURI_CASTLE.hall.maxZ;
}

/** 走進正殿參觀的完整動線：御庭入口 → 門前三階 → 大廳 → 御差床前。 */
export const SHURI_CASTLE_VISIT_ROUTE = [
  { x: SHURI_HALL_APPROACH.x, z: SHURI_HALL_APPROACH.z },
  { x: SHURI_CASTLE.gate.x, z: SHURI_CASTLE.stepBandZ.outer },
  { x: SHURI_CASTLE.gate.x, z: SHURI_CASTLE.hall.maxZ - 0.4 },
  { x: SHURI_THRONE_APPROACH.x, z: SHURI_THRONE_APPROACH.z },
] as const;

/** 大廳中央走道（金龍柱之間）的可站立寬度。 */
export const SHURI_CASTLE_AISLE_HALF_WIDTH = 1.1;
