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

/** 面向大海的純白相框拱門＋幸福海風鐘：設在廣場靠海側正中央的觀景點。 */
export const SENAGA_PLAZA_PHOTO_FRAME = {
  x: 0.0,
  z: 16.0,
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
  { id: 'senaga-flower-wall-west', x: -1.85, z: 16.0, width: 0.9, depth: 1.0 },
  { id: 'senaga-flower-wall-east', x: 1.85, z: 16.0, width: 0.9, depth: 1.0 },
];

/** 廣場正中央的南國太陽花鐘噴水池花圃：圓形石砌水池＋棕櫚＋弧形可坐石椅。 */
export const SENAGA_PLAZA_REST_ISLAND = {
  x: 0,
  z: 6,
  radius: 1.65,
  wallHeight: 0.45,
  /** 花圃外圈石椅的半徑：座面背板貼著水池矮牆。 */
  benchRingRadius: 1.95,
  /** 池水與中央花鐘的高度。 */
  waterY: 0.36,
  clockY: 1.02,
  fountainTopY: 1.62,
  palmScale: 1.15,
} as const;

/** 花圃四周的南國棕櫚：只保留左右對稱的 2 棵點綴，讓噴水池與石椅視野開闊。 */
export const SENAGA_PLAZA_FOUNTAIN_PALMS = [
  { x: -2.9, z: 4.3, scale: 1.0 },
  { x: 2.9, z: 4.3, scale: 0.95 },
] as const;

/** 廣場兩側的兩張木製長椅：正面迎向海風，背後是中央噴水池花圃。 */
export const SENAGA_PLAZA_REST_BENCHES = [
  { id: 'senaga-rest-bench-west', x: -9.0, z: 13.5, rotation: 0 },
  { id: 'senaga-rest-bench-east', x: 9.0, z: 13.5, rotation: 0 },
] as const;

/** 東側海風小型木棧舞台：低矮木台＋兩根涼亭立柱，舞台上不再橫掛任何招牌。 */
const SENAGA_STAGE_BASE = {
  x: 8.5,
  z: 9.5,
  width: 1.9,
  depth: 1.5,
  height: 0.24,
  postHeight: 2.3,
  postSize: 0.16,
  /** 兩根立柱相對舞台中心的 x 偏移（橫幅不掛在這裡）。 */
  postOffsetXs: [-0.8, 0.8] as const,
  postOffsetZ: -0.62,
} as const;

export const SENAGA_PLAZA_STAGE = {
  ...SENAGA_STAGE_BASE,
  postXs: SENAGA_STAGE_BASE.postOffsetXs.map((offset) => SENAGA_STAGE_BASE.x + offset),
  postZ: SENAGA_STAGE_BASE.z + SENAGA_STAGE_BASE.postOffsetZ,
} as const;

/** 站在舞台上抱著三線琴的街頭藝人；固定種子讓外觀每次都一樣。 */
export const SENAGA_PLAZA_BUSKER = {
  x: SENAGA_PLAZA_STAGE.x,
  z: SENAGA_PLAZA_STAGE.z + 0.1,
  seed: 733,
  facing: Math.PI / 2,
  scale: 1,
} as const;

/** 攤車旁的海風市集木箱與遮陽傘（賣在地水果與黑糖點心）。 */
export const SENAGA_PLAZA_MARKET_CART: SenagaPlazaPropBox = {
  id: 'senaga-market-cart',
  x: -12.0,
  z: 11.6,
  width: 1.0,
  depth: 0.8,
};

/** 西側對稱的沖繩紅瓦海風涼亭：木柱、紅瓦四坡屋頂與木桌椅休憩區。 */
export const SENAGA_PLAZA_PAVILION = {
  x: -8.5,
  z: 9.5,
  width: 3.0,
  depth: 3.0,
  postHeight: 2.5,
  roofHeight: 0.9,
  postSize: 0.16,
} as const;

/** 廣場設施的碰撞箱：立柱、花圃矮牆、花圃、涼亭、舞台與市集木箱。 */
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
  // 涼亭只擋四根立柱與中央木桌，讓玩家能走進涼亭坐上南北長凳。
  ...([
    ['west', -1, 'south', -1],
    ['west', -1, 'north', 1],
    ['east', 1, 'south', -1],
    ['east', 1, 'north', 1],
  ] as const).map(([sideName, side, endName, end]) => ({
    id: `senaga-pavilion-post-${sideName}-${endName}`,
    x: SENAGA_PLAZA_PAVILION.x + side * (SENAGA_PLAZA_PAVILION.width / 2 - 0.3),
    z: SENAGA_PLAZA_PAVILION.z + end * (SENAGA_PLAZA_PAVILION.depth / 2 - 0.3),
    width: 0.22,
    depth: 0.22,
  })),
  {
    id: 'senaga-pavilion-table',
    x: SENAGA_PLAZA_PAVILION.x,
    z: SENAGA_PLAZA_PAVILION.z,
    width: 1.2,
    depth: 0.7,
  },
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
  labelEn: 'Shaved ice & cold drinks',
} as const;

/** 平原入口的藍白橫幅：獨立兩根木柱，不再橫掛在舞台上方。 */
export const SENAGA_PLAZA_BANNER = {
  x: SENAGA_PLAZA_SIGN.x,
  y: SENAGA_PLAZA_SIGN.y,
  z: SENAGA_PLAZA_SIGN.z,
  width: SENAGA_PLAZA_SIGN.width,
  height: SENAGA_PLAZA_SIGN.height,
  rotation: SENAGA_PLAZA_SIGN.rotation,
  postXs: [-1, 1].map((side) => SENAGA_PLAZA_SIGN.x + side * SENAGA_PLAZA_SIGN.postOffsetX),
  postZ: SENAGA_PLAZA_SIGN.z,
  postHeight: SENAGA_PLAZA_SIGN.postHeight,
} as const;
