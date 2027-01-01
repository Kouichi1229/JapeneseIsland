/**
 * 白川鄉各分區的可通行邊界（純資料）。
 *
 * 分區的雪地圓盤只是視覺底盤，村落外圍還有一圈雪山坡；
 * 有登記邊界的分區（目前是和田家聚落）玩家只能在村落雪道與空地內走動，
 * 走到邊界就被平滑擋下，絕對不會走進雪山斜坡內部。
 * 邊界一律以「世界座標矩形」描述，碰撞由 `shirakawaWalkSurface` 夾制。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import type { ShirakawaZoneId } from './zones';

export interface ShirakawaWalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * 和田家聚落：五棟合掌屋、村長木亭、和田家大門與巴士站牌都在矩形內，
 * 矩形外就是環抱村落的雪山坡地。邊界刻意留在最外側合掌屋（x ±10、z 15.5）
 * 之外，玩家被建築推開時不會剛好被夾回屋身裡。
 */
export const SHIRAKAWA_WALK_BOUNDS: Partial<Record<ShirakawaZoneId, ShirakawaWalkBounds>> = {
  wada_village: { minX: -11.6, maxX: 11.6, minZ: -15.2, maxZ: 16.2 },
};

export function shirakawaWalkBounds(zoneId: ShirakawaZoneId): ShirakawaWalkBounds | null {
  return SHIRAKAWA_WALK_BOUNDS[zoneId] ?? null;
}
