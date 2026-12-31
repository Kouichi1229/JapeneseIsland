import { SHOP_INTERIORS } from './teaStreetShopInteriorData';
import { MACHIYA_ROW } from './teaStreetLayout';
import { SHOP_CAMERA, SHOP_ROOM, type ShopInteriorId, type ShopInteriorSpec } from './teaStreetShopInteriorSpec';

export * from './teaStreetShopInteriorSpec';

export const SHOP_INTERIOR_IDS: ShopInteriorId[] = SHOP_INTERIORS.map((shop) => shop.id);

export function getShopInterior(id: ShopInteriorId): ShopInteriorSpec {
  return SHOP_INTERIORS.find((shop) => shop.id === id) ?? SHOP_INTERIORS[0];
}

export function shopInteriorViewId(id: ShopInteriorId): string {
  return `shop${SHOP_INTERIOR_IDS.indexOf(id) + 1}`;
}

/** 截圖機位：`shop1`～`shop4` 直接打開對應店面室內（佈告欄在戶外，沒有室內機位）。 */
export function parseShopInteriorView(value: string | null | undefined): ShopInteriorId | null {
  const index = ['shop1', 'shop2', 'shop3', 'shop4'].indexOf(value ?? '');
  return index >= 0 ? SHOP_INTERIOR_IDS[index] : null;
}

export function shopInteriorHeightAt(): number {
  return 0;
}

/** 把玩家夾在室內可行走範圍，並推出座位／座卓，不會穿牆也不會撞進櫃檯。 */
export function resolveShopInteriorPosition(id: ShopInteriorId, x: number, z: number): [number, number] {
  const shop = getShopInterior(id);
  let nextX = Math.min(shop.walk.maxX, Math.max(shop.walk.minX, x));
  let nextZ = Math.min(shop.walk.maxZ, Math.max(shop.walk.minZ, z));
  for (let pass = 0; pass < 2; pass += 1) {
    for (const obstacle of shop.obstacles) {
      const dx = nextX - obstacle.x;
      const dz = nextZ - obstacle.z;
      const distance = Math.hypot(dx, dz);
      if (distance >= obstacle.radius) continue;
      const safe = Math.max(0.0001, distance);
      nextX = obstacle.x + (dx / safe) * obstacle.radius;
      nextZ = obstacle.z + (dz / safe) * obstacle.radius;
    }
    nextX = Math.min(shop.walk.maxX, Math.max(shop.walk.minX, nextX));
    nextZ = Math.min(shop.walk.maxZ, Math.max(shop.walk.minZ, nextZ));
  }
  return [nextX, nextZ];
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** 進店動畫：從街上門口走進店內落點，走到一半就轉向櫃檯。 */
export function shopEntryPose(id: ShopInteriorId, progress: number): { x: number; z: number; yaw: number } {
  const shop = getShopInterior(id);
  const t = smooth(progress);
  const [fromX, fromZ] = shop.streetDoor;
  const [toX, toZ] = shop.spawn;
  return {
    x: fromX + (toX - fromX) * t,
    z: fromZ + (toZ - fromZ) * t,
    yaw: Math.PI / 2,
  };
}

/** 室內固定機位：站在房間中央偏後上方，斜俯角看整個店面，櫃檯、貨架、座位與店員都入鏡。 */
export function shopInteriorCameraSetup(id: ShopInteriorId): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const shop = getShopInterior(id);
  return { position: shop.camera.position, target: shop.camera.target };
}

/** 待機機位與四面牆、天花板的淨距；3D 場景與測試共用同一份判斷。 */
export function shopCameraClearances(id: ShopInteriorId): {
  doorWall: number;
  backWall: number;
  sideWall: number;
  ceiling: number;
} {
  const shop = getShopInterior(id);
  const [x, y, z] = shop.camera.position;
  return {
    doorWall: x - shop.minX,
    backWall: shop.maxX - x,
    sideWall: Math.min(z - shop.minZ, shop.maxZ - z),
    ceiling: shop.ceilingY - y,
  };
}

/** 機位是否安全：不會埋在牆體或天花板裡，視線落在櫃檯與店員身上。 */
export function shopCameraSafe(id: ShopInteriorId, clearance = SHOP_CAMERA.clearance): boolean {
  const shop = getShopInterior(id);
  const [x, y] = shop.camera.position;
  const [targetX, targetY, targetZ] = shop.camera.target;
  const gaps = shopCameraClearances(id);
  const tightest = Math.min(gaps.doorWall, gaps.backWall, gaps.sideWall, gaps.ceiling);
  const targetInside = targetX > shop.minX && targetX < shop.maxX
    && targetZ > shop.minZ && targetZ < shop.maxZ
    && targetY > 0.6 && targetY < shop.ceilingY;
  return tightest >= clearance && y > 1.8 && targetInside && targetX > x && targetY < y;
}

/** 店員是否真的站在店內（背牆與櫃檯之間），測試與 3D 共用同一份判斷。 */
export function npcInsideRoom(id: ShopInteriorId): boolean {
  const shop = getShopInterior(id);
  const { npc } = shop;
  return npc.x > shop.counter.x && npc.x < shop.maxX && npc.z > shop.minZ && npc.z < shop.maxZ;
}

/** 立面開口：房間前牆一定要在町家立面（X=+2.2）之後，門口才不會露到街上。 */
export function roomInsideMachiya(id: ShopInteriorId): boolean {
  const shop = getShopInterior(id);
  return shop.minX > MACHIYA_ROW.facadeX && shop.maxX < MACHIYA_ROW.backX;
}
