/**
 * 瀬長島「海風觀景打卡與市集廣場」的觀光設施座標（純資料層）。
 *
 * 右側大石板平原原本只是一整片空曠灰白鋪面，本次補上：
 * 面向大海的白框打卡地標＆幸福海風鐘、中央南國棕櫚花圃休憩島、
 * 海邊木棧舞台與街頭藝人，以及攤車旁的小型海風市集木箱。
 * 3D 組裝在 `components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx`，
 * 碰撞箱直接併進 `data/okinawa/worldProps.ts`，與引擎共用同一組數字。
 */
import { SENAGA_PLAZA_SIGN, SENAGA_PLAZA_TRUCK } from './senagaPlaza';

export interface SenagaPlazaPropBox {
  id: string;
  x: number;
  z: number;
  /** 沿 x 的寬度（不含角色半徑）。 */
  width: number;
  /** 沿 z 的深度。 */
  depth: number;
}

/** 面向大海的純白相框拱門＋幸福海風鐘。 */
export const SENAGA_PLAZA_PHOTO_FRAME = {
  x: -6.6,
  z: 18.0,
  width: 2.4,
  height: 2.7,
  pillarSize: 0.24,
  beamHeight: 0.26,
  /** 鐘繩與黃銅風鐘的懸掛高度。 */
  bellY: 2.06,
  bellRadius: 0.2,
} as const;

/** 相框兩側的花圃矮牆：白色矮牆＋扶桑花與觀葉植物。 */
export const SENAGA_PLAZA_FLOWER_WALLS: readonly SenagaPlazaPropBox[] = [
  { id: 'senaga-flower-wall-west', x: -8.45, z: 17.9, width: 0.9, depth: 1.0 },
  { id: 'senaga-flower-wall-east', x: -4.75, z: 17.9, width: 0.9, depth: 1.0 },
];

/** 中央南國棕櫚花圃休憩島：圓形石砌花圃＋一棵南國棕櫚。 */
export const SENAGA_PLAZA_REST_ISLAND = {
  x: -7.6,
  z: 13.6,
  radius: 0.95,
  wallHeight: 0.42,
  /** 花圃中央棕櫚的尺寸。 */
  palmScale: 1.15,
} as const;

/** 花圃兩側的木製長椅：椅面朝花圃，背後仍留有 1.5m 的散步通道。 */
export const SENAGA_PLAZA_REST_BENCHES = [
  { id: 'senaga-rest-bench-west', x: -9.5, z: 13.6, rotation: Math.PI / 2 },
  { id: 'senaga-rest-bench-east', x: -6.15, z: 13.6, rotation: -Math.PI / 2 },
] as const;

/** 海邊木棧舞台：低矮木台＋兩根涼亭立柱，藍白橫幅鎖在立柱上。 */
export const SENAGA_PLAZA_STAGE = {
  x: -3.9,
  z: 13.1,
  width: 1.9,
  depth: 1.5,
  height: 0.24,
  postHeight: 2.3,
  postSize: 0.16,
  /** 兩根立柱的 x（橫幅兩端）。 */
  postXs: [-4.7, -3.1] as const,
  postZ: 12.48,
} as const;

/** 站在舞台上抱著三線琴的街頭藝人；固定種子讓外觀每次都一樣。 */
export const SENAGA_PLAZA_BUSKER = {
  x: SENAGA_PLAZA_STAGE.x,
  z: SENAGA_PLAZA_STAGE.z + 0.1,
  seed: 733,
  facing: -Math.PI / 2,
  scale: 1,
} as const;

/** 攤車旁的海風市集木箱與遮陽傘（賣在地水果與黑糖點心）。 */
export const SENAGA_PLAZA_MARKET_CART: SenagaPlazaPropBox = {
  id: 'senaga-market-cart',
  x: -13.8,
  z: 18.0,
  width: 1.0,
  depth: 0.8,
};

/** 廣場設施的碰撞箱：立柱、花圃矮牆、花圃、長椅、舞台與市集木箱。 */
export const SENAGA_PLAZA_DECOR_BOXES = [
  ...[-1, 1].map((side) => {
    const size = SENAGA_PLAZA_PHOTO_FRAME.pillarSize + 0.1;
    return {
      id: `senaga-photo-frame-pillar-${side > 0 ? 'east' : 'west'}`,
      x: SENAGA_PLAZA_PHOTO_FRAME.x + (side * SENAGA_PLAZA_PHOTO_FRAME.width) / 2,
      z: SENAGA_PLAZA_PHOTO_FRAME.z,
      width: size,
      depth: size,
    };
  }),
  ...SENAGA_PLAZA_FLOWER_WALLS.map((wall) => ({
    id: wall.id,
    x: wall.x,
    z: wall.z,
    width: wall.width,
    depth: wall.depth,
  })),
  {
    id: 'senaga-rest-island',
    x: SENAGA_PLAZA_REST_ISLAND.x,
    z: SENAGA_PLAZA_REST_ISLAND.z,
    width: SENAGA_PLAZA_REST_ISLAND.radius * 2,
    depth: SENAGA_PLAZA_REST_ISLAND.radius * 2,
  },
  ...SENAGA_PLAZA_REST_BENCHES.map((bench) => ({
    id: bench.id,
    x: bench.x,
    z: bench.z,
    width: 0.5,
    depth: 1.3,
  })),
  {
    id: 'senaga-plaza-stage',
    x: SENAGA_PLAZA_STAGE.x,
    z: SENAGA_PLAZA_STAGE.z,
    width: SENAGA_PLAZA_STAGE.width,
    depth: SENAGA_PLAZA_STAGE.depth,
  },
  SENAGA_PLAZA_MARKET_CART,
] as const;

/** 攤車外帶窗口前的互動提示位置（與 SENAGA_SHAVED_ICE_STAND.service 對齊）。 */
export const SENAGA_SHAVED_ICE_COUNTER = {
  x: SENAGA_PLAZA_TRUCK.x,
  z: SENAGA_PLAZA_TRUCK.z + 0.7,
  labelJa: 'かき氷・冷たいジュース',
  labelZh: '刨冰・冷飲',
} as const;

/** 舞台橫幅（原本被棕櫚葉貫穿的藍白招牌）掛在涼亭立柱上。 */
export const SENAGA_PLAZA_BANNER = {
  x: SENAGA_PLAZA_SIGN.x,
  y: SENAGA_PLAZA_SIGN.y,
  z: SENAGA_PLAZA_SIGN.z,
  width: SENAGA_PLAZA_SIGN.width,
  height: SENAGA_PLAZA_SIGN.height,
  rotation: SENAGA_PLAZA_SIGN.rotation,
} as const;
