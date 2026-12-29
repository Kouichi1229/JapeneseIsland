/**
 * 瀬長島 Umikaji Terrace 的藍白希臘風階梯露台聚落（純資料層）。
 *
 * 三層純白露台沿山坡由南往北層層抬升，每層之間以石階步道連通：
 * 第一層是義式冰淇淋小店，第二層是塔可飯食堂，第三層是海景咖啡露台，
 * 後方木棧道沿著海岸一路通往跨海木橋與星砂海灘。
 * 高度與碰撞計算在 `features/okinawa/engine/okinawaSenagaTerrace.ts`。
 */

export interface SenagaTerraceShop {
  id: string;
  /** 位於第幾層（1～3）。 */
  level: 1 | 2 | 3;
  kind: 'gelato' | 'taco' | 'cafe';
  x: number;
  z: number;
  /** 沿 x 的寬度、沿 z 的進深。 */
  width: number;
  depth: number;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  accent: string;
  wall: string;
}

export const SENAGA_CLUSTER = {
  centerX: -14.0,
  /** 露台半寬（總寬 6.6m）。 */
  halfWidth: 3.3,
  /** 最低一階石階的前緣 z。 */
  frontZ: 13.0,
  /** 每層之間的 4 階石階。 */
  stairSteps: 4,
  stairRun: 1.6,
  /** 每層抬升 1.0m。 */
  levelRise: 1.0,
  /** 每層露台深度。 */
  platformDepth: 2.6,
  levels: 3,
  /** 純白灰泥牆、愛琴海寶藍窗框與圓頂的色票。 */
  white: '#fbfdff',
  blue: '#1f6fb2',
  deepBlue: '#155a93',
  skyBlue: '#5bb4de',
} as const;

export const SENAGA_TOTAL_DEPTH = SENAGA_CLUSTER.levels * (SENAGA_CLUSTER.stairRun + SENAGA_CLUSTER.platformDepth);
/** 第三層露台後緣（木棧道起點）。 */
export const SENAGA_BACK_Z = SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH;
/** 最高一層平台高度。 */
export const SENAGA_TOP_Y = SENAGA_CLUSTER.levels * SENAGA_CLUSTER.levelRise;

/** 各層露台的可站立高度。 */
export function senagaLevelY(level: 1 | 2 | 3): number {
  return level * SENAGA_CLUSTER.levelRise;
}

/** 露台群在沙盒中的傳送／出生點：第一階前的沙廣場（平地）。 */
export const SENAGA_APPROACH = { x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ + 1.8 } as const;

/** 各層露台中央的站立座標（NPC 與觀景點共用）。 */
export function senagaLevelCenter(level: 1 | 2 | 3): { x: number; z: number; y: number } {
  const midDepth = SENAGA_CLUSTER.frontZ
    - SENAGA_CLUSTER.stairRun * level
    - SENAGA_CLUSTER.platformDepth * (level - 1)
    - SENAGA_CLUSTER.platformDepth / 2;
  return { x: SENAGA_CLUSTER.centerX, z: midDepth, y: senagaLevelY(level) };
}

/** 依山坡配置的小店：冰淇淋、塔可飯、海景咖啡。 */
export const SENAGA_CLUSTER_SHOPS: readonly SenagaTerraceShop[] = [
  {
    id: 'gelato',
    level: 1,
    kind: 'gelato',
    x: -16.5,
    z: 10.3,
    width: 1.6,
    depth: 2.2,
    nameJa: 'ジェラート 青の洞窟',
    nameZh: '手工義式冰淇淋',
    nameEn: 'Gelato Blue Grotto',
    accent: '#2f9fb5',
    wall: '#fbfdff',
  },
  {
    id: 'taco',
    level: 2,
    kind: 'taco',
    x: -11.5,
    z: 6.4,
    width: 1.6,
    depth: 2.2,
    nameJa: 'タコライス食堂',
    nameZh: '塔可飯小店',
    nameEn: 'Taco Rice Diner',
    accent: '#d9532f',
    wall: '#fbfdff',
  },
  {
    id: 'cafe',
    level: 3,
    kind: 'cafe',
    x: -16.1,
    z: 1.9,
    width: 2.0,
    depth: 1.6,
    nameJa: 'オーシャンカフェ',
    nameZh: '海景咖啡座',
    nameEn: 'Ocean View Cafe',
    accent: '#155a93',
    wall: '#fbfdff',
  },
];

/** 小店櫃檯的碰撞外框（世界座標）。 */
export const SENAGA_CLUSTER_SHOP_BOXES = SENAGA_CLUSTER_SHOPS.map((shop) => ({
  id: `senaga-shop-${shop.id}`,
  minX: shop.x - shop.width / 2,
  maxX: shop.x + shop.width / 2,
  minZ: shop.z - shop.depth / 2,
  maxZ: shop.z + shop.depth / 2,
}));

/** 每層露台的藍白遮陽傘。 */
export const SENAGA_CLUSTER_UMBRELLAS: readonly { x: number; z: number; y: number }[] = [
  { x: -15.6, z: 11.0, y: senagaLevelY(1) },
  { x: -12.3, z: 10.9, y: senagaLevelY(1) },
  { x: -15.8, z: 7.0, y: senagaLevelY(2) },
  { x: -12.2, z: 6.9, y: senagaLevelY(2) },
  { x: -15.7, z: 2.2, y: senagaLevelY(3) },
  { x: -12.3, z: 2.1, y: senagaLevelY(3) },
];

/** 遮陽傘下的木桌座標（3D 與可坐清冊共用）；桌子兩側各一張椅子。 */
export const SENAGA_CAFE_TABLES: readonly { x: number; z: number; y: number }[] = SENAGA_CLUSTER_UMBRELLAS.map(
  (umbrella, index) => ({
    x: umbrella.x + (index % 2 === 0 ? -0.2 : 0.2),
    z: umbrella.z - 0.45,
    y: umbrella.y,
  }),
);

/** 露台群旁的棕櫚樹（由沙廣場一路種到山頂）。 */
export const SENAGA_CLUSTER_PALMS: readonly { x: number; z: number; scale: number }[] = [
  { x: -17.4, z: 12.6, scale: 1.05 },
  { x: -10.6, z: 12.4, scale: 0.98 },
  { x: -17.2, z: 6.2, scale: 0.92 },
  { x: -10.8, z: 3.4, scale: 0.9 },
  /** 原本貼在木棧道入口旁（離中心線 2.06m），往沙灘外側退 2.8m 清空板面。 */
  { x: -20.2, z: -0.6, scale: 1.0 },
  { x: -10.6, z: -1.2, scale: 0.94 },
];

/** 山頂木棧觀景台與吊床、海景咖啡座的位置。 */
export const SENAGA_DECK = {
  z: SENAGA_BACK_Z - 1.4,
  halfWidth: 2.6,
  y: SENAGA_TOP_Y,
  depth: 2.8,
} as const;

/** 山頂木棧道：以不等長木板拼出不規則海岸邊緣（不鋪一整塊矩形地板）。 */
export const SENAGA_COAST_BOARDWALK = {
  x: SENAGA_CLUSTER.centerX,
  z: SENAGA_DECK.z,
  y: SENAGA_DECK.y,
  halfWidth: SENAGA_DECK.halfWidth,
  depth: SENAGA_DECK.depth,
  plankCount: 11,
  /** 每一片木板向海側多伸出的長度，讓外緣像自然海岸一樣參差。 */
  edgeVariants: [-0.34, 0.12, -0.08, 0.38, 0.02, -0.42, 0.2, -0.16, 0.3, -0.05, 0.24] as const,
} as const;

/** 吊床固定在棕櫚樹冠下，而非木棧道正中央。 */
export const SENAGA_DECK_HAMMOCK = {
  x: SENAGA_CLUSTER.centerX - 1.0,
  z: SENAGA_DECK.z - 1.0,
  y: SENAGA_DECK.y,
} as const;

export const SENAGA_DECK_HAMMOCK_PALM = {
  x: SENAGA_CLUSTER.centerX - 1.62,
  z: SENAGA_DECK.z - 1.18,
  scale: 1.06,
} as const;

/** 木棧道最外側（靠海端）的小型瞭望台，望遠鏡面向水平線。 */
export const SENAGA_COAST_LOOKOUT = {
  x: SENAGA_CLUSTER.centerX + 1.35,
  z: SENAGA_DECK.z - SENAGA_DECK.depth / 2 + 0.55,
  y: SENAGA_DECK.y,
  width: 1.15,
  depth: 0.95,
  postHeight: 1.95,
} as const;
