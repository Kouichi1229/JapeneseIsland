/**
 * 北海道・富良野島（形容詞花園島）三個打卡點街區的尺寸契約（純資料）。
 *
 * 座標一律是「島嶼本地座標」（與 `islandLayout` 的碰撞、走面同一套），
 * 街區元件再由 `furanoSpotParts` 減掉打卡點位移後畫在打卡點群組底下，
 * 因此幾何、碰撞與走面永遠對得上，元件內不得硬寫座標。
 *
 * 施工單的公尺數字換算後直接寫成場景單位：群島是盆景尺度，1 單位 ≈ 1.82m。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

/** 尖頂小木屋的尺寸契約（幾何與幾何守門測試共用同一份推導）。 */
export type FuranoCabin = {
  id: string;
  x: number;
  z: number;
  rotation: number;
  width: number;
  depth: number;
  wallHeight: number;
  roofHeight: number;
  roofEave: number;
  roofThickness: number;
  wallColor: string;
  roofColor: string;
  trimColor: string;
};

/**
 * 由尺寸推導「由下往上」的關鍵高度，`closedGableRoofParts` 的屋簷下緣公式
 * 與 `3D_MODELING_GUIDELINES.md` 的守門條件都讀這裡：
 * 屋瓦斜板沿斜率外展 `eave` 後，最低點在 `-(eave·sinθ + 厚度/2·cosθ)`。
 */
export function cabinMetrics(cabin: FuranoCabin) {
  const footingHeight = 0.22;
  const footingTop = 0.1;
  const wallBottom = 0.05;
  const wallTop = wallBottom + cabin.wallHeight;
  const slope = Math.atan2(cabin.roofHeight, cabin.width / 2);
  const eaveDrop = cabin.roofEave * Math.sin(slope) + (cabin.roofThickness / 2) * Math.cos(slope);
  return {
    footingBottom: footingTop - footingHeight,
    footingTop,
    wallBottom,
    wallTop,
    ridgeY: wallTop + cabin.roofHeight,
    /** 山牆底邊（與牆體頂端同高，零透空）。 */
    gableBaseY: wallTop,
    gableApexY: wallTop + cabin.roofHeight - 0.02,
    roofBottomY: wallTop - eaveDrop,
    slope,
    halfWidth: cabin.width / 2,
    footprintRadius: Math.hypot(cabin.width, cabin.depth) / 2,
  };
}

/** 森林精靈露台（`adj-spot-2`）的四間陡斜尖頂小木屋。 */
export const FURANO_CABINS: readonly FuranoCabin[] = [
  { id: 'cabin-akebia', x: -8.15, z: 2.3, rotation: Math.PI / 2, width: 1.5, depth: 1.25, wallHeight: 1.05, roofHeight: 0.8, roofEave: 0.22, roofThickness: 0.05, wallColor: '#7A5237', roofColor: '#42332A', trimColor: '#C08A55' },
  { id: 'cabin-shirakaba', x: -8.15, z: 5.6, rotation: Math.PI / 2, width: 1.4, depth: 1.2, wallHeight: 1.15, roofHeight: 0.85, roofEave: 0.22, roofThickness: 0.05, wallColor: '#8A6246', roofColor: '#4A3A2F', trimColor: '#D2A16A' },
  { id: 'cabin-ningle', x: -3.85, z: 2.7, rotation: -Math.PI / 2, width: 1.45, depth: 1.2, wallHeight: 1, roofHeight: 0.78, roofEave: 0.22, roofThickness: 0.05, wallColor: '#7A5237', roofColor: '#42332A', trimColor: '#C08A55' },
  { id: 'cabin-kitsune', x: -3.85, z: 5.9, rotation: -Math.PI / 2, width: 1.55, depth: 1.3, wallHeight: 1.2, roofHeight: 0.9, roofEave: 0.22, roofThickness: 0.05, wallColor: '#8A6246', roofColor: '#4A3A2F', trimColor: '#D2A16A' },
] as const;

/** 架高木棧道：兩側原木護欄（碰撞與走面共用同一組數字）。 */
export const FURANO_BOARDWALK = {
  x: -6,
  zStart: 1.3,
  zEnd: 7.3,
  halfWidth: 0.58,
  /** 棧道面比草地高 0.2m，玩家與路人 NPC 都踩得上去（低於 NPC 的 0.32m 跨步上限）。 */
  deckRise: 0.2,
  deckThickness: 0.09,
  railOffset: 0.66,
  railHeight: 0.52,
} as const;

/** 蝦夷松／落葉松：施工單指定 7.5～10.5m，換算成場景單位後仍高過小木屋兩倍以上。 */
export const FURANO_CONIFERS = [
  { x: -9, z: 0.8, height: 5.2, radius: 0.86 },
  { x: -7.2, z: 0, height: 4.6, radius: 0.78 },
  { x: -4.4, z: 0, height: 5, radius: 0.82 },
  { x: -3.4, z: 0.6, height: 4.5, radius: 0.76 },
  { x: -2.6, z: 1.2, height: 4.3, radius: 0.74 },
  { x: -7, z: 4.4, height: 5.4, radius: 0.9 },
  { x: -2.6, z: 4, height: 4.2, radius: 0.72 },
  { x: -2.4, z: 6.8, height: 5, radius: 0.84 },
  { x: -4.3, z: 7.8, height: 4.7, radius: 0.8 },
  { x: -2.5, z: 8.3, height: 4.9, radius: 0.82 },
] as const;

/** 落葉腐植土：整片森林的地面，與草地拉開 Y 軸高度差防閃爍。 */
export const FURANO_FOREST_FLOOR = { x: -6, z: 3.8, radius: 3.6, lift: 0.018 } as const;

/** 風景牧場（`adj-spot-3`）：紅頂圓筒穀倉、木造牛舍、牧草捲與乳牛。 */
export const FURANO_FARM = {
  /** 紅頂磚紅圓筒穀倉（Silo）。 */
  silo: { x: 7.7, z: 0.7, radius: 0.78, height: 3.1, capHeight: 0.62, body: '#A8442F', cap: '#8E3A2A', trim: '#F5F3EE' },
  /** 木造牛舍：白漆喰下緣、紅瓦山牆屋頂。 */
  barn: {
    id: 'barn-furano',
    x: 5.6, z: -2.6, rotation: 0, width: 2.6, depth: 1.7, wallHeight: 1.25, roofHeight: 1, roofEave: 0.26, roofThickness: 0.06,
    wallColor: '#8A5A3A', roofColor: '#A8442F', trimColor: '#F5F3EE',
  } satisfies FuranoCabin,
  /** 北海道招牌圓柱形乾草捲：全部躺著放，避免直立圓柱看起來像水塔。 */
  hayBales: [
    { x: 3.5, z: -0.1, yaw: 0.35 },
    { x: 4.3, z: 0.9, yaw: -0.2 },
    { x: 5.7, z: 1.2, yaw: 0.8 },
    { x: 7, z: -0.6, yaw: -0.5 },
    { x: 3.9, z: -1.3, yaw: 0.15 },
    { x: 6.6, z: 1.9, yaw: -0.7 },
  ],
  /** 黑白乳牛。 */
  cows: [
    { x: 4.4, z: 2, yaw: 0.4 },
    { x: 6.8, z: 2.4, yaw: -1.9 },
  ],
  /** 牧場圍欄：正前方留一道入口，玩家不會被關在外面。 */
  fence: { minX: 2.8, maxX: 8.2, minZ: -3.7, maxZ: 2.9, gateHalfWidth: 1, postSpacing: 0.92 },
} as const;

/** 富田農場（`adj-spot-1`）：彩虹花丘山頂的木造展望台與薰衣草小舖。 */
export const FURANO_HILLTOP = {
  deckHalf: 1.1,
  deckLift: 0.045,
  hut: {
    id: 'hut-hilltop',
    x: -0.3, z: -0.55, rotation: 0, width: 1.2, depth: 0.9, wallHeight: 0.95, roofHeight: 0.7, roofEave: 0.2, roofThickness: 0.05,
    wallColor: '#8A6246', roofColor: '#5C4A63', trimColor: '#C79A6A',
  } satisfies FuranoCabin,
  crates: [
    { x: 0.62, z: 0.24 },
    { x: -0.86, z: 0.5 },
    { x: 0.78, z: -0.62 },
  ],
} as const;

/** 三個街區共用的地表位移：打卡點所在走面高度（＝群組的 groundY）。 */
export function furanoClusterFloor(spotId: string, lawnY: number, hillTopY: number): number {
  return spotId === 'adj-spot-1' ? lawnY + hillTopY : lawnY;
}
