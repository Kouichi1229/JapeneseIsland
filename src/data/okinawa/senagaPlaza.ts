/**
 * 瀬長島海邊石板廣場的觀光設施與漫步遊客配置（純資料層）。
 *
 * 廣場位於三層白色露台正前方的沙岸平台，所有座標都落在主島可走圓盤內，
 * 且避開導覽雷達的傳送點（-14, 14.8）與露台階梯入口。
 * 3D 組裝在 `components/islands/okinawa/zones/senaga/SenagaPlaza.tsx`。
 */
import { SENAGA_CLUSTER } from './senagaTerrace';

export interface SenagaPlazaProp {
  x: number;
  z: number;
  rotation: number;
}

/** 廣場中央的石板鋪面（疊在沙地之上，不影響可走高度）。 */
export const SENAGA_PLAZA_PAVING = {
  x: SENAGA_CLUSTER.centerX,
  z: SENAGA_CLUSTER.frontZ + 2.2,
  radius: 4.6,
  ringRadius: 5.1,
} as const;

/**
 * 露台建築群「右側（東側）」的開闊石板步道平原：
 * 位於白色露台以東、通往海岸矮欄杆的緩坡平台，人潮不再全擠在左側走廊。
 */
export const SENAGA_PLAZA_EAST_PLAIN = {
  x: -6.4,
  z: 15.6,
  radius: 3.6,
  ringRadius: 4.0,
} as const;

/** 石板平原海側的藍白矮欄杆：觀光客站在這裡看海、拍飛機。 */
export const SENAGA_PLAZA_EAST_RAILING = {
  z: 19.0,
  minX: -9.8,
  maxX: -3.0,
  height: 0.95,
} as const;

/** 藍白遮陽傘木桌椅組：沿石板廣場兩側排開，中央動線保持淨空。 */
export const SENAGA_PLAZA_PARASOLS: readonly SenagaPlazaProp[] = [
  { x: -16.6, z: 14.6, rotation: 0.12 },
  { x: -11.2, z: 16.4, rotation: -0.16 },
];

/** 南國冷飲餐車：停在廣場東北角，車頭朝向露台。 */
export const SENAGA_PLAZA_TRUCK: SenagaPlazaProp = { x: -11.0, z: 17.8, rotation: 0.4 };

/** 面向大海的投幣式觀景望遠鏡。 */
export const SENAGA_PLAZA_BINOCULARS: readonly SenagaPlazaProp[] = [
  { x: -14.2, z: 16.6, rotation: 0 },
];

/** 海邊木長椅：貼著廣場外緣，背向露台、面向海面。 */
export const SENAGA_PLAZA_BENCHES: readonly SenagaPlazaProp[] = [
  { x: -17.4, z: 13.2, rotation: Math.PI },
  { x: -9.9, z: 15.0, rotation: Math.PI },
];

/** 廣場入口的藍白導覽立牌（貼地而立，不擋住中央動線）。 */
export const SENAGA_PLAZA_SIGN: SenagaPlazaProp = { x: -9.4, z: 16.8, rotation: 0.18 };

/** 餐車與海側矮欄杆的碰撞箱：實體車輛與欄杆會阻擋玩家。 */
export const SENAGA_PLAZA_OBSTACLE_BOXES = [
  {
    id: 'senaga-plaza-truck',
    minX: SENAGA_PLAZA_TRUCK.x - 1.3,
    maxX: SENAGA_PLAZA_TRUCK.x + 1.3,
    minZ: SENAGA_PLAZA_TRUCK.z - 0.7,
    maxZ: SENAGA_PLAZA_TRUCK.z + 0.7,
  },
  {
    id: 'senaga-plaza-east-railing',
    minX: SENAGA_PLAZA_EAST_RAILING.minX,
    maxX: SENAGA_PLAZA_EAST_RAILING.maxX,
    minZ: SENAGA_PLAZA_EAST_RAILING.z - 0.15,
    maxZ: SENAGA_PLAZA_EAST_RAILING.z + 0.15,
  },
] as const;

export interface SenagaPlazaTourist {
  id: string;
  /** 決定外觀的固定種子：同一位遊客每次進島都長一樣。 */
  seed: number;
  /** 散步／站立的位置；`to` 與 `from` 相同代表站定看海。 */
  from: { x: number; z: number };
  to: { x: number; z: number };
  /** 來回一趟的秒數；0 代表站定不動。 */
  periodSeconds: number;
  /** 站立時的面向（弧度）；散步時會自動面向行進方向。 */
  facing: number;
}

/** 2 位沿右側石板平原悠閒散步的觀光客＋1 位站在海側欄杆旁看海拍照的遊客。 */
export const SENAGA_PLAZA_TOURISTS: readonly SenagaPlazaTourist[] = [
  {
    id: 'senaga-stroller-a',
    seed: 137,
    from: { x: -7.2, z: 14.8 },
    to: { x: -5.0, z: 14.8 },
    periodSeconds: 16,
    facing: Math.PI,
  },
  {
    id: 'senaga-stroller-b',
    seed: 251,
    from: { x: -6.4, z: 16.6 },
    to: { x: -4.6, z: 16.8 },
    periodSeconds: 20,
    facing: Math.PI / 2,
  },
  {
    id: 'senaga-photographer',
    seed: 419,
    from: { x: -4.4, z: 18.3 },
    to: { x: -4.4, z: 18.3 },
    periodSeconds: 0,
    facing: 0,
  },
];
