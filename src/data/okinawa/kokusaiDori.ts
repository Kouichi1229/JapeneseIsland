/**
 * 国際通り商店街的街道尺度與連棟商家（純資料層）。
 *
 * 街道以馬路中心線 `x = 0` 為基準、沿著 z 軸筆直延伸：
 * 中央是雙向柏油馬路，兩側是等寬石板人行道，人行道外側才是連棟商家。
 * 3D 場景與引擎的街道範圍判定共用同一組數字，因此招牌、椰子樹與 NPC
 * 永遠不會站到馬路中央或穿進店面。
 */

export type OkinawaKokusaiShopKind =
  | 'soba'
  | 'beniimo'
  | 'aloha'
  | 'wagashi'
  | 'drugstore'
  | 'konbini'
  | 'shisa';

export interface OkinawaKokusaiShop {
  id: string;
  /** -1 = 西側（x 負）、1 = 東側（x 正）。 */
  side: -1 | 1;
  /** 店面沿街道方向的中心 z。 */
  z: number;
  /** 沿街道方向的店面寬度。 */
  width: number;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  /** 直立式招牌的日文店名（逐字直排）。 */
  signJa: string;
  kind: OkinawaKokusaiShopKind;
  wall: string;
  roof: string;
  accent: string;
  awning: string;
  signStyle: 'vertical' | 'hanging' | 'roof';
}

export const KOKUSAI_STREET = {
  /** 雙向車道半寬（中央雙黃線兩側各 2.4m）。 */
  roadHalfWidth: 2.4,
  /** 人行道寬度（石板鋪面）。 */
  sidewalkWidth: 2.2,
  /** 街道南北總長（北端接牧志站、南端往首里方向）。 */
  nearZ: 12.6,
  farZ: -10.6,
  /** 店面與人行道外緣的退縮距離。 */
  shopSetback: 0.4,
  /** 店面進深（垂直街道）。 */
  shopDepth: 4.0,
  /** 車阻石柱間距。 */
  bollardSpacing: 2.1,
} as const;

export const KOKUSAI_SIDEWALK_INNER = KOKUSAI_STREET.roadHalfWidth;
export const KOKUSAI_SIDEWALK_OUTER = KOKUSAI_STREET.roadHalfWidth + KOKUSAI_STREET.sidewalkWidth;
/** 人行道中線（慢步老奶奶散步的固定 x）。 */
export const KOKUSAI_SIDEWALK_MID = KOKUSAI_STREET.roadHalfWidth + KOKUSAI_STREET.sidewalkWidth / 2;
/** 店家立面離街道中心線的距離。 */
export const KOKUSAI_SHOP_FRONT_X = KOKUSAI_SIDEWALK_OUTER + KOKUSAI_STREET.shopSetback;
/** 店家量體中心離街道中心線的距離。 */
export const KOKUSAI_SHOP_CENTER_X = KOKUSAI_SHOP_FRONT_X + KOKUSAI_STREET.shopDepth / 2;

/**
 * 一樓白色遮陽棚的實際尺寸（3D 幾何與招牌稽核共用）。
 *
 * 帆布以店家立面為基準往人行道外推，並微微向街道傾斜 0.14 rad，
 * 因此包圍盒上緣比中心高度再高出約 11cm；任何招牌都不可與這個盒子相交。
 */
export const KOKUSAI_AWNING = {
  /** 帆布中心離店家立面的水平距離。 */
  inset: 0.5,
  /** 帆布沿街道垂直方向的深度（伸到人行道上空）。 */
  depth: 1.1,
  canopyThickness: 0.07,
  stripeThickness: 0.072,
  stripeDepth: 0.18,
  /** 往街道方向的傾斜角。 */
  tilt: 0.14,
  centerY: 2.36,
  stripeCenterY: 2.4,
  /** 帆布沿街道方向的覆蓋比例（店面寬 × 比例）。 */
  widthRatio: 0.94,
  /** 兩條滾邊條紋的位置比例（店面寬 × 比例）。 */
  stripeRatio: 0.32,
} as const;

/** 遮陽棚外緣（最靠近馬路）的 x。 */
export const KOKUSAI_AWNING_OUTER_X = KOKUSAI_SHOP_FRONT_X - KOKUSAI_AWNING.inset - KOKUSAI_AWNING.depth / 2;

/**
 * 直式招牌的「突出式袖看板」尺寸：整塊牌面外推到遮陽棚外緣之外、
 * 掛在帆布上方的二樓牆面高度，並用兩根短水平金屬支架鎖回牆柱。
 */
export const KOKUSAI_SODE_KANBAN = {
  /** 牌面中心離店家立面的外推距離（比遮陽棚外緣再遠 14cm）。 */
  outwardOffset: 1.46,
  centerY: 3.3,
  width: 0.5,
  height: 1.4,
  thickness: 0.05,
  /** 兩根支架的世界高度：都落在遮陽棚上緣之上、紅瓦屋簷之下。 */
  armYs: [2.72, 3.72],
  armRadius: 0.03,
  /** 牌面外框比牌面每邊多出的寬度。 */
  framePadding: 0.05,
} as const;

/** 袖看板牌面中心的世界 x（西側為負、東側為正）。 */
export function kokusaiSodeKanbanX(side: -1 | 1): number {
  return side * (KOKUSAI_SHOP_FRONT_X - KOKUSAI_SODE_KANBAN.outwardOffset);
}

/**
 * 街道北端的「国際通り」紅瓦牌樓。
 * 牌樓獨立站在商店街最北端（店家最北只到 z = 10.3），柱子與屋簷都不會插進店頂；
 * 與牧志站月台（z ≈ 1.8）也保持安全距離。
 */
export const KOKUSAI_ARCH = { z: 12.0, width: 7.4, height: 4.8 } as const;

/** 藍天白雲拱廊「平和通り／市場本通り」入口（東側人行道，可走進拱廊）。 */
export const KOKUSAI_ARCADE = {
  side: 1 as const,
  z: 3.8,
  width: 3.2,
  halfDepth: 1.6,
  postInset: 1.35,
  height: 3.4,
} as const;

/** 斑馬線中心 z。 */
export const KOKUSAI_CROSSWALK_Z = 5.4;

/** 街道兩側的連棟商家：西側 4 間、東側 4 間。 */
export const KOKUSAI_SHOPS: readonly OkinawaKokusaiShop[] = [
  {
    id: 'soba',
    side: -1,
    z: 8.6,
    width: 3.4,
    nameJa: '沖縄そば食堂',
    nameZh: '沖繩麵食堂',
    nameEn: 'Okinawa Soba Diner',
    signJa: '沖縄そば',
    kind: 'soba',
    wall: '#f3e3c6',
    roof: '#a83a2a',
    accent: '#9c3a2c',
    awning: '#d9532f',
    signStyle: 'hanging',
  },
  {
    id: 'aloha',
    side: -1,
    z: 2.6,
    width: 3.0,
    nameJa: '南国アロハシャツ店',
    nameZh: '南國花襯衫店',
    nameEn: 'Tropical Aloha Shirt Shop',
    signJa: 'かりゆし',
    kind: 'aloha',
    wall: '#f7f1e3',
    roof: '#b3402a',
    accent: '#2f9fb5',
    awning: '#3f86c9',
    signStyle: 'vertical',
  },
  {
    id: 'wagashi',
    side: -1,
    z: -2.6,
    width: 3.4,
    nameJa: '御菓子御殿 紅芋タルト',
    nameZh: '御菓子御殿 紅芋塔',
    nameEn: 'Okashigoten Beni-imo Tart',
    signJa: '御菓子御殿',
    kind: 'wagashi',
    wall: '#f6e8d2',
    roof: '#9c2f22',
    accent: '#b3402a',
    awning: '#e7b859',
    signStyle: 'roof',
  },
  {
    id: 'drugstore',
    side: -1,
    z: -6.8,
    width: 3.2,
    nameJa: 'ドラッグストア',
    nameZh: '藥妝店',
    nameEn: 'Drugstore',
    signJa: '薬',
    kind: 'drugstore',
    wall: '#fbfdff',
    roof: '#c9c2b4',
    accent: '#3f7d54',
    awning: '#65a052',
    signStyle: 'vertical',
  },
  {
    id: 'beniimo',
    side: 1,
    z: 3.6,
    width: 3.6,
    nameJa: '紅芋タルト おみやげ店',
    nameZh: '紅芋塔伴手禮店',
    nameEn: 'Beni-imo Tart Souvenir Shop',
    signJa: '紅芋タルト',
    kind: 'beniimo',
    wall: '#fdf3e4',
    roof: '#a83a2a',
    accent: '#8e3f7a',
    awning: '#d9532f',
    signStyle: 'vertical',
  },
  {
    id: 'konbini',
    side: 1,
    z: -1.4,
    width: 3.2,
    nameJa: 'コンビニ',
    nameZh: '便利商店',
    nameEn: 'Convenience Store',
    signJa: 'コンビニ',
    kind: 'konbini',
    wall: '#fbfdff',
    roof: '#c9c2b4',
    accent: '#3f7d54',
    awning: '#2b5b84',
    signStyle: 'hanging',
  },
  {
    id: 'shisa',
    side: 1,
    z: -5.8,
    width: 3.2,
    nameJa: 'シーサー工房',
    nameZh: '石獅子工房',
    nameEn: 'Shisa Workshop',
    signJa: 'シーサー',
    kind: 'shisa',
    wall: '#f3e6cf',
    roof: '#b3402a',
    accent: '#b07d1c',
    awning: '#e0a33a',
    signStyle: 'hanging',
  },
];

/** 人行道外緣的椰子樹：左右交錯成排，間距約 3.4m。 */
export const KOKUSAI_PALMS: readonly { x: number; z: number; scale: number }[] = Array.from(
  { length: 8 },
  (_, index) => ({
    side: index % 2 === 0 ? -1 : 1,
    z: 11.2 - index * 3.0,
    scale: 0.96 + (index % 3) * 0.06,
  }),
).map(({ side, z, scale }) => ({ x: side * (KOKUSAI_SIDEWALK_OUTER - 0.28), z, scale }));

/** 椰子樹之間的花圃（扶桑花叢）。 */
export const KOKUSAI_PLANTERS: readonly { x: number; z: number }[] = KOKUSAI_PALMS.map((palm, index) => ({
  x: palm.x - Math.sign(palm.x) * 0.0,
  z: palm.z - 1.5 + (index % 2) * 0.2,
}));

/** 車阻石柱：人行道外緣每隔 2.1m 一根，擋住車輛開上騎樓。 */
export const KOKUSAI_BOLLARDS: readonly { x: number; z: number }[] = [-1, 1].flatMap((side) => {
  const count = Math.floor((KOKUSAI_STREET.nearZ - KOKUSAI_STREET.farZ) / KOKUSAI_STREET.bollardSpacing);
  return Array.from({ length: count }, (_, index) => ({
    x: side * (KOKUSAI_SIDEWALK_OUTER - 0.12),
    z: KOKUSAI_STREET.nearZ - 0.6 - index * KOKUSAI_STREET.bollardSpacing,
  }));
});

/** 電線桿：馬路兩側各兩根。 */
export const KOKUSAI_UTILITY_POLES: readonly { x: number; z: number }[] = [
  { x: -(KOKUSAI_SIDEWALK_OUTER - 0.35), z: 6.4 },
  { x: KOKUSAI_SIDEWALK_OUTER - 0.35, z: 1.4 },
  { x: -(KOKUSAI_SIDEWALK_OUTER - 0.35), z: -8.6 },
];

export interface OkinawaKokusaiStreetSign {
  x: number;
  z: number;
  text: string;
  color: string;
  /** 立牌面向：往街道中心轉正，不再斜插在人行道或雙黃線上。 */
  rotation: number;
}

/** 路緣邊的立牌座標：貼著人行道外側緣石，整支牌面朝馬路轉正。 */
const CURB_WEST = -(KOKUSAI_SIDEWALK_OUTER - 0.42);

/** 街上的立牌全部退到人行道緣石邊，車道與雙黃線保持淨空。
 * 商店名稱只留在店面主招牌上，路邊不再重複掛同一間店的第二塊牌子。 */
export const KOKUSAI_STREET_SIGNS: readonly OkinawaKokusaiStreetSign[] = [
  { x: CURB_WEST, z: KOKUSAI_ARCH.z - 1.0, text: '国際通り', color: '#d9532f', rotation: Math.PI / 2 },
];

/** 店面量體中心的世界座標（碰撞箱與 3D 共用）。 */
export function kokusaiShopCenter(shop: OkinawaKokusaiShop): { x: number; z: number } {
  return { x: shop.side * KOKUSAI_SHOP_CENTER_X, z: shop.z };
}

/** 店面量體的碰撞外框（世界座標；引擎與 3D 共用）。 */
export const KOKUSAI_SHOP_BOXES = KOKUSAI_SHOPS.map((shop) => {
  const centerX = shop.side * KOKUSAI_SHOP_CENTER_X;
  return {
    id: `kokusai-shop-${shop.id}`,
    minX: centerX - KOKUSAI_STREET.shopDepth / 2,
    maxX: centerX + KOKUSAI_STREET.shopDepth / 2,
    minZ: shop.z - shop.width / 2,
    maxZ: shop.z + shop.width / 2,
  };
});

/** 店面正前方的人行道站立點（NPC 站位用）。 */
export function kokusaiShopFrontPoint(shop: OkinawaKokusaiShop, offset = 1.4): { x: number; z: number } {
  return { x: shop.side * (KOKUSAI_SHOP_FRONT_X - offset), z: shop.z };
}
