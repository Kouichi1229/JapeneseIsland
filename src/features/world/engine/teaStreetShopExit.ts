/**
 * 金澤茶街・店內出口光圈的純幾何與節奏。
 *
 * 光圈長在走道靠門口的那一端（玩家進店後的正後方），懸浮金色 ▼ 箭頭在上面
 * 上下浮動；玩家踩進光圈或直接點箭頭／光圈都能走出店面回到茶屋街。
 * 玩家走近門口時鏡頭會轉向門洞（`shopExitCamera`／`shopExitPeekWeight`），
 * 光圈與箭頭因此一定看得到。本檔不碰 React、Three.js 或瀏覽器 API。
 */
import { getShopInterior, type ShopInteriorId } from './teaStreetShopInteriors';

export const SHOP_EXIT_PORTAL = {
  /** 光圈離走道靠門口一側的距離。 */
  insetX: 0.3,
  /** 踩進這個半徑就算走出店面。 */
  triggerRadius: 0.45,
  ringInner: 0.32,
  ringOuter: 0.5,
  /** 懸浮金色 ▼ 的高度與浮動節奏。 */
  arrowBaseY: 1.42,
  bobAmplitude: 0.14,
  bobSeconds: 2.4,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.3,
} as const;

/** 相機轉向門口的節奏：走近才轉、走開就收回。 */
export const SHOP_EXIT_PEEK = {
  /** 進入這個距離開始轉向門口（進店落點還看不到轉向，不會一進門就背對櫃檯）。 */
  enterRadius: 1.6,
  /** 走到這個距離時鏡頭已經完全看著門口。 */
  fullRadius: 0.6,
  /** 門口機位（相對房間門口 z）：站在店內偏後方，看向門洞與地上的光圈。 */
  position: [5.35, 2.1, 1.05] as [number, number, number],
  target: [3.2, 0.55, -0.35] as [number, number, number],
} as const;

/** 出口光圈的世界座標：走道靠門口一端的正中央。 */
export function shopExitPoint(id: ShopInteriorId): [number, number] {
  const shop = getShopInterior(id);
  const z = (shop.walk.minZ + shop.walk.maxZ) / 2;
  return [shop.walk.minX + SHOP_EXIT_PORTAL.insetX, z];
}

export function shopExitDistance(id: ShopInteriorId, x: number, z: number): number {
  const [exitX, exitZ] = shopExitPoint(id);
  return Math.hypot(x - exitX, z - exitZ);
}

/** 玩家是否踩進光圈：只有進到 triggerRadius 之內才算走出店面。 */
export function shopExitReached(id: ShopInteriorId, x: number, z: number): boolean {
  return shopExitDistance(id, x, z) <= SHOP_EXIT_PORTAL.triggerRadius;
}

/** 0 → 1 的轉向權重：離門口越近越看門口，兩端平滑收斂。 */
export function shopExitPeekWeight(distance: number): number {
  const { enterRadius, fullRadius } = SHOP_EXIT_PEEK;
  if (!(distance < enterRadius)) return 0;
  if (distance <= fullRadius) return 1;
  const t = (enterRadius - distance) / (enterRadius - fullRadius);
  return t * t * (3 - 2 * t);
}

/** 門口機位：鏡頭看向門洞，光圈與箭頭都入鏡。 */
export function shopExitCamera(id: ShopInteriorId): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const shop = getShopInterior(id);
  const z = shop.doorZ;
  return {
    position: [SHOP_EXIT_PEEK.position[0], SHOP_EXIT_PEEK.position[1], z + SHOP_EXIT_PEEK.position[2]],
    target: [SHOP_EXIT_PEEK.target[0], SHOP_EXIT_PEEK.target[1], z + SHOP_EXIT_PEEK.target[2]],
  };
}

/** 0 → 1 → 0 的平滑上下浮動，週期 bobSeconds，起點在最低點。 */
export function shopExitArrowOffset(elapsed: number): number {
  const { bobAmplitude, bobSeconds } = SHOP_EXIT_PORTAL;
  const phase = (elapsed / bobSeconds) * Math.PI * 2;
  return (1 - Math.cos(phase)) * 0.5 * bobAmplitude;
}
