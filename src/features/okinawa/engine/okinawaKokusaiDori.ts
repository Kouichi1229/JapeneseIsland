/**
 * 国際通り商店街的街道範圍與散步動線（純計算）。
 *
 * 街道是一條沿 z 軸的筆直雙向馬路，兩側各有等寬石板人行道；
 * 引擎只判定「是否走在馬路／人行道上」與招牌、店面的立面座標，
 * 街道全程平地（y = 0），慢步老奶奶因此不會跨上車站或階梯。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  KOKUSAI_ARCADE,
  KOKUSAI_SIDEWALK_INNER,
  KOKUSAI_SIDEWALK_MID,
  KOKUSAI_SIDEWALK_OUTER,
  KOKUSAI_STREET,
  type OkinawaKokusaiShop,
  kokusaiShopFrontPoint,
} from '../../../data/okinawa/kokusaiDori';

export const KOKUSAI_WALK_BAND = {
  minX: -KOKUSAI_SIDEWALK_OUTER,
  maxX: KOKUSAI_SIDEWALK_OUTER,
  minZ: KOKUSAI_STREET.farZ,
  maxZ: KOKUSAI_STREET.nearZ,
} as const;

/** 是否落在商店街（馬路或人行道）的平面範圍內。 */
export function isOnKokusaiStreet(x: number, z: number): boolean {
  return x >= KOKUSAI_WALK_BAND.minX && x <= KOKUSAI_WALK_BAND.maxX
    && z >= KOKUSAI_WALK_BAND.minZ && z <= KOKUSAI_WALK_BAND.maxZ;
}

/** 是否走在兩側石板人行道上。 */
export function isOnKokusaiSidewalk(x: number, z: number): boolean {
  const ax = Math.abs(x);
  return ax >= KOKUSAI_SIDEWALK_INNER && ax <= KOKUSAI_SIDEWALK_OUTER
    && z >= KOKUSAI_WALK_BAND.minZ && z <= KOKUSAI_WALK_BAND.maxZ;
}

/** 慢步老奶奶的巡邏步道：西側人行道中線，來回約 14m。 */
export const KOKUSAI_GRANDMA_WALK_PATH: readonly { x: number; z: number }[] = [
  { x: -KOKUSAI_SIDEWALK_MID, z: 1.4 },
  { x: -KOKUSAI_SIDEWALK_MID, z: -2.6 },
  { x: -KOKUSAI_SIDEWALK_MID, z: -6.6 },
];

/** 店面立面中心（招牌與遮陽棚掛載點）。 */
export function kokusaiShopFacadePoint(shop: OkinawaKokusaiShop): { x: number; z: number } {
  return { x: shop.side * (KOKUSAI_STREET.roadHalfWidth + KOKUSAI_STREET.sidewalkWidth + KOKUSAI_STREET.shopSetback), z: shop.z };
}

/** 店面正前方的人行道站立點（NPC 站位）。 */
export function kokusaiNpcSpot(shop: OkinawaKokusaiShop, offset = 1.5): { x: number; z: number } {
  return kokusaiShopFrontPoint(shop, offset);
}

/** 拱廊入口的通行中心（沿東側人行道往內走）。 */
export const KOKUSAI_ARCADE_ENTRY = {
  x: KOKUSAI_SIDEWALK_OUTER + 0.2,
  z: KOKUSAI_ARCADE.z,
} as const;

/** 街上所有招牌的掛載高度基準（3D 與測試共用）。 */
export const KOKUSAI_SIGN_HEIGHT = { vertical: 3.0, hanging: 2.6, roof: 3.4 } as const;
