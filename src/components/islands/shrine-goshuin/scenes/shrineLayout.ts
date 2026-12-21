import type { ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { ShrineCultureItem, ShrineLandmarkId } from "@/features/culture/types";

export interface NodePoint {
  x: number;
  z: number;
  radius: number;
}

export const SPAWN: [number, number] = [0, 20.4];
export const WALK_LIMIT_X = 7.2;
export const WALK_MIN_Z = -19;
export const WALK_MAX_Z = 21;

/** 參道節點座標；彩蛋節點由各神社的 specialEgg.anchor 決定。 */
export function getShrineNodePoints(shrine: ShrineCultureItem): Record<ShrineRouteNodeId, NodePoint> {
  const egg = shrine.scene.specialEgg.anchor;
  return {
    torii: { x: 0, z: 16.4, radius: 3 },
    temizuya: { x: -4.6, z: 4, radius: 2.4 },
    haiden: { x: 0, z: -2.4, radius: 2.8 },
    egg: { x: egg.x, z: egg.z, radius: 2.2 },
    shamusho: { x: 4.6, z: -14.2, radius: 2.6 },
  };
}

export const GROVE_LANDMARKS = new Set<ShrineLandmarkId>(["tadasu-forest", "kawazu-sakura", "ancient-cedar"]);

/** 這三種彩蛋以運鏡演出為主，鏡頭會拉遠俯瞰；其餘彩蛋拉近特寫 3D 物件。 */
export const VIEW_EGG_KINDS = new Set(["climb-view", "gravel-listen", "photo-spot"]);

/** 參道兩側成對的石燈籠（跳過拜殿正面，避免遮住賽錢箱）。 */
export const LANTERN_PAIRS: Array<[number, number, number]> = [14.5, 11, 7, 3, -1, -11.5, -14.5]
  .flatMap((z) => [[-3.9, 0, z] as [number, number, number], [3.9, 0, z] as [number, number, number]]);

/** 各神社的步行碰撞盒（拜殿、社務所、手水舍等不可穿越的建築）。 */
export function buildBlockedRects(shrineId: string) {
  const rects = [
    { x0: -3.7, x1: 3.7, z0: -8.8, z1: -3.6 },
    { x0: 2.4, x1: 7.8, z0: -18.6, z1: -13.2 },
    { x0: -6.9, x1: -2.4, z0: 2.4, z1: 5.6 },
  ];
  if (shrineId === "tsurugaoka-hachimangu") {
    rects[0] = { x0: -4.1, x1: 4.1, z0: -16.9, z1: -13.4 };
  }
  return rects;
}

export function groundHeightFor(shrineId: string, x: number, z: number) {
  if (shrineId === "itsukushima") return 0.28;
  if (shrineId === "tsurugaoka-hachimangu" && Math.abs(x) < 2.9 && z < -8.2) {
    return Math.min(1.76, Math.max(0, (-z - 8.2) / 5.4) * 1.76);
  }
  // 下鴨的朱紅小橋橫跨御手洗川，走上橋面時把角色抬到橋板高度。
  if (shrineId === "shimogamo" && Math.abs(x) < 1.3 && Math.abs(z - 2.4) < 1.6) return 0.38;
  return 0;
}
