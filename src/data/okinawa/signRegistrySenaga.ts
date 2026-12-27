/**
 * 瀬長島與竹富島的招牌資料（純資料層）。
 *
 * 由 `signRegistry.ts` 的建構器產生，與露台、小店、餐車的座標共用同一組數字。
 */
import type { OkinawaSignSpec } from './signRegistry';
import { signBoardSpecs } from './signRegistry';
import { SENAGA_PROPS, TAKETOMI_PROPS } from './worldProps';
import { SENAGA_CLUSTER_SHOPS, senagaLevelCenter, senagaLevelY } from './senagaTerrace';
import { SENAGA_PLAZA_SIGN, SENAGA_PLAZA_TRUCK } from './senagaPlaza';

/** 瀬長島三間露台小店的櫃檯招牌。 */
const SENAGA_SHOP_SIGNS: OkinawaSignSpec[] = SENAGA_CLUSTER_SHOPS.map((shop) => ({
  id: `senaga-shop-sign-${shop.id}`,
  zoneId: 'senagajima' as const,
  label: shop.nameJa.split(' ')[0],
  mount: 'wall' as const,
  x: shop.x,
  y: senagaLevelY(shop.level) + 2.16,
  z: shop.z + shop.depth / 2 + 0.03,
  width: Math.max(1.4, shop.width),
  height: 0.34,
  thickness: 0.05,
  yaw: 0,
  posts: [],
}));

const senagaTruckSign = (() => {
  const rotation = SENAGA_PLAZA_TRUCK.rotation;
  return {
    id: 'senaga-truck-sign',
    zoneId: 'senagajima' as const,
    label: 'かき氷・冷たいジュース',
    mount: 'roof' as const,
    x: SENAGA_PLAZA_TRUCK.x + Math.sin(rotation) * 0.24,
    y: 2.0,
    z: SENAGA_PLAZA_TRUCK.z + Math.cos(rotation) * 0.24,
    width: 2.1,
    height: 0.4,
    thickness: 0.05,
    yaw: rotation,
    posts: [],
  };
})();

/** 瀬長島海景露台與竹富島星砂海灘的全部招牌。 */
export const OKINAWA_SENAGA_SIGNS: readonly OkinawaSignSpec[] = [
  ...signBoardSpecs('senagajima', SENAGA_PROPS.signs),
  ...SENAGA_SHOP_SIGNS,
  {
    id: 'senaga-terrace-billboard',
    zoneId: 'senagajima',
    label: 'ウミカジテラス',
    mount: 'post',
    x: -14.0,
    y: 3.86,
    z: senagaLevelCenter(3).z,
    width: 2.72,
    height: 0.5,
    thickness: 0.06,
    yaw: 0,
    posts: [-1, 1].map((side) => ({
      id: `senaga-terrace-post-${side}`,
      x: -14.0 + side * 1.05,
      z: senagaLevelCenter(3).z,
      radius: 0.05,
      topY: 3.6,
    })),
  },
  {
    id: 'senaga-plaza-billboard',
    zoneId: 'senagajima',
    label: '瀬長島 ビーチテラス',
    mount: 'post',
    x: SENAGA_PLAZA_SIGN.x,
    y: 1.35,
    z: SENAGA_PLAZA_SIGN.z,
    width: 1.9,
    height: 0.38,
    thickness: 0.05,
    yaw: SENAGA_PLAZA_SIGN.rotation,
    posts: [{
      id: 'senaga-plaza-sign-post',
      x: SENAGA_PLAZA_SIGN.x,
      z: SENAGA_PLAZA_SIGN.z,
      radius: 0.05,
      topY: 1.14,
    }],
  },
  senagaTruckSign,
  ...signBoardSpecs('taketomi-beach', TAKETOMI_PROPS.signs),
  {
    id: 'taketomi-beach-billboard',
    zoneId: 'taketomi-beach',
    label: '星砂の浜',
    mount: 'post',
    x: 2.95,
    y: 1.4,
    z: -21.7,
    width: 2.8,
    height: 0.5,
    thickness: 0.06,
    yaw: Math.PI,
    posts: [-1, 1].map((side) => ({
      id: `taketomi-beach-post-${side}`,
      x: 2.95 + side * 1.48,
      z: -21.7,
      radius: 0.05,
      topY: 1.15,
    })),
  },
];
