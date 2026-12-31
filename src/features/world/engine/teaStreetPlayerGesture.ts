/**
 * 金澤茶街・玩家手持道具與答對禮儀動作的純邏輯。
 *
 * 進入前三家（和菓子店／茶屋／老舖會客席）時玩家手上會端著對應的道具，
 * 答對題目瞬間演出「雙手往前遞出＋前傾鞠躬 15°」約 2 秒後回正。
 * 曲線與道具對應集中在這裡，3D 元件只把數值貼到 group 上；
 * 本檔不碰 React、Three.js 或瀏覽器 API。
 */
import type { ShopInteriorId } from './teaStreetShopInteriors';

export type TeaStreetHandPropId = 'wagashi-tray' | 'matcha-bowl' | 'gift-box';

/** 站點 → 手持道具：和菓子店端托盤、茶屋捧抹茶碗、老舖拿禮盒；旅館空手。 */
export const TEA_STREET_STATION_PROPS: Partial<Record<ShopInteriorId, TeaStreetHandPropId>> = {
  wagashi: 'wagashi-tray',
  'tea-house': 'matcha-bowl',
  meeting: 'gift-box',
};

export const TEA_STREET_BOW = {
  /** 整段禮儀動作的長度：抬手 → 捧高致意 → 回正。 */
  seconds: 2.0,
  /** 前傾鞠躬角度。 */
  tiltDegrees: 15,
  /** 抬手到定位的時間。 */
  reachSeconds: 0.55,
  /** 收手回正的時間。 */
  returnSeconds: 0.7,
  /** 雙手往前遞出的距離（公尺）。 */
  reach: 0.26,
  /** 捧高致意的抬升量（公尺）。 */
  liftY: 0.12,
} as const;

export function teaStreetHandPropForStation(
  stationId: ShopInteriorId | null | undefined,
): TeaStreetHandPropId | null {
  if (!stationId) return null;
  return TEA_STREET_STATION_PROPS[stationId] ?? null;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** 禮儀動作的 0 → 1 → 0 權重；時間到就回正，不會停在鞠躬姿勢。 */
export function bowProgress(elapsed: number): number {
  const { seconds, reachSeconds, returnSeconds } = TEA_STREET_BOW;
  if (!(elapsed > 0) || elapsed >= seconds) return 0;
  if (elapsed < reachSeconds) return smooth(elapsed / reachSeconds);
  const holdEnd = Math.max(reachSeconds, seconds - returnSeconds);
  if (elapsed < holdEnd) return 1;
  return smooth(1 - (elapsed - holdEnd) / returnSeconds);
}

/** 前傾鞠躬角度（弧度）：最大 15°。 */
export function bowTilt(elapsed: number): number {
  return (bowProgress(elapsed) * TEA_STREET_BOW.tiltDegrees * Math.PI) / 180;
}

/** 雙手往前遞出的距離（公尺）。 */
export function bowReach(elapsed: number): number {
  return bowProgress(elapsed) * TEA_STREET_BOW.reach;
}

/** 捧高致意的抬升量（公尺）。 */
export function bowLift(elapsed: number): number {
  return bowProgress(elapsed) * TEA_STREET_BOW.liftY;
}
