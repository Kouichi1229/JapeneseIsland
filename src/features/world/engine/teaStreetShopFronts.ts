/**
 * 金澤茶街・四間町家店面的街面標示：木造橫式招牌匾額、暖簾與拉門熱區。
 *
 * 店員與商品全部收進室內，街上只留匾額、暖簾與可點擊的拉門；
 * 匾額尺寸、吊掛高度與暖簾配色集中在這裡，3D 元件不得另寫數字。
 */
import { MACHIYA_ROW, TEA_STREET_STATIONS, type TeaStreetStationId } from './teaStreetLayout';

export type TeaStreetShopFrontId = Exclude<TeaStreetStationId, 'board'>;

export interface TeaStreetShopFront {
  id: TeaStreetShopFrontId;
  /** 店面中心 z（等於站點 z）。 */
  z: number;
  /** 匾額上的和風明朝體字樣。 */
  signJa: string;
  /** 英文模式讀屏用的店名。 */
  signEn: string;
  noren: string;
}

export const TEA_STREET_SHOP_FRONTS: TeaStreetShopFront[] = [
  { id: 'wagashi', z: 12, signJa: '和菓子処', signEn: 'Wagashi Confectionery', noren: '#26344f' },
  { id: 'tea-house', z: 4, signJa: '茶屋', signEn: 'Tea House', noren: '#7b3a34' },
  { id: 'inn', z: -4, signJa: '町家旅館', signEn: 'Machiya Inn', noren: '#2c3d63' },
  { id: 'meeting', z: -12, signJa: '老舖商談処', signEn: 'Merchant Salon', noren: '#35503f' },
];

/** 匾額緊貼一樓屋簷下緣，寬度略窄於店面開口。 */
export const TEA_STREET_SIGNBOARD = {
  /** 匾額正面離町家立面的距離（往街道是負 X）。 */
  x: MACHIYA_ROW.facadeX - 0.14,
  /** 匾額中心高度：上緣貼住 smallEaveY 的屋簷木構。 */
  y: MACHIYA_ROW.smallEaveY - 0.36,
  width: 2.1,
  height: 0.66,
  depth: 0.1,
  frame: 0.07,
  /** 吊掛橫樑：橫跨匾額上緣，直接鎖在屋簷下方。 */
  railY: MACHIYA_ROW.smallEaveY - 0.04,
} as const;

/** 直式和紙燈箱招牌的 z：錯開四塊橫式匾額，兩種招牌不會在同一位置互相穿插。 */
export const TEA_STREET_WASHI_SIGN_Z = [15.5, 8, 0, -8, -15.5] as const;

/** 暖簾掛在開口上緣、匾額下方。 */
export const TEA_STREET_NOREN = {
  x: MACHIYA_ROW.facadeX - 0.06,
  y: 1.58,
  width: 0.76,
  height: 0.64,
  thickness: 0.03,
  offsets: [-0.82, 0, 0.82],
} as const;

/** 拉門／暖簾／匾額整片都是進店熱區：點下去就等於點店面。 */
export const TEA_STREET_DOOR_HIT = {
  x: MACHIYA_ROW.facadeX - 0.05,
  y: 1.5,
  width: 3.0,
  height: 1.9,
} as const;

export function teaStreetShopFront(id: TeaStreetShopFrontId): TeaStreetShopFront {
  return TEA_STREET_SHOP_FRONTS.find((front) => front.id === id) ?? TEA_STREET_SHOP_FRONTS[0];
}

/** 站點 id → 店面標示；河岸佈告板沒有店面，回傳 null。 */
export function teaStreetShopFrontOf(stationId: TeaStreetStationId): TeaStreetShopFront | null {
  return TEA_STREET_SHOP_FRONTS.find((front) => front.id === stationId) ?? null;
}

/** 匾額文字要對齊店面中心，站點 z 就是唯一來源。 */
export function teaStreetShopFrontZ(id: TeaStreetShopFrontId): number {
  return TEA_STREET_STATIONS.find((station) => station.id === id)?.z ?? teaStreetShopFront(id).z;
}
