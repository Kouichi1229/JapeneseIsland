/**
 * 北海道・富良野島（形容詞花園島）兩個打卡點街區與荷蘭風車的尺寸契約（純資料）。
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

/** 小木屋總高（牆體＋屋頂）：針葉樹高度的比較基準。 */
export const FURANO_CABIN_MAX_HEIGHT = Math.max(
  ...FURANO_CABINS.map((cabin) => cabinMetrics(cabin).ridgeY),
);

/**
 * 架高木棧道：兩側原木護欄（碰撞與走面共用同一組數字）。
 * `ramp` 是兩端斜坡長度：走面從草地平滑升到橋面，玩家雙腳貼齊木板，
 * 不會在橋頭踩空、也不會半身穿進橋面。
 */
export const FURANO_BOARDWALK = {
  x: -6,
  zStart: 1.3,
  zEnd: 7.3,
  halfWidth: 0.58,
  /** 棧道面比草地高 0.2m，玩家與路人 NPC 都踩得上去（低於 NPC 的 0.32m 跨步上限）。 */
  deckRise: 0.2,
  deckThickness: 0.09,
  /** 護欄中心線：護欄內緣剛好切齊橋板邊緣，走道淨寬 0.96m。 */
  railOffset: 0.74,
  railHeight: 0.52,
  /** 兩端斜坡長度（走面與橋板共用）。 */
  ramp: 0.9,
} as const;

/** 架高木棧道的走面高度增量（不含草地基準）：中央平橋、兩端線性斜坡。 */
export function boardwalkRiseAt(z: number): number {
  const { zStart, zEnd, ramp, deckRise } = FURANO_BOARDWALK;
  if (z <= zStart - ramp || z >= zEnd + ramp) return 0;
  if (z < zStart) return (deckRise * (z - (zStart - ramp))) / ramp;
  if (z > zEnd) return (deckRise * (zEnd + ramp - z)) / ramp;
  return deckRise;
}

/**
 * 蝦夷松／落葉松：施工單要求總高降到小木屋的 1.3～1.5 倍（並收窄樹冠），
 * 入口廣場往小木屋正面走道上的三棵已移除，剩下的樹不再壓迫視線。
 */
export const FURANO_CONIFERS = [
  { x: -9, z: 0.8, height: 3.05, radius: 0.69 },
  { x: -7.2, z: 0, height: 2.9, radius: 0.62 },
  { x: -4.4, z: 0, height: 3, radius: 0.66 },
  { x: -3.4, z: 0.6, height: 2.85, radius: 0.61 },
  { x: -2.6, z: 1.2, height: 2.8, radius: 0.59 },
  { x: -7.2, z: 4.4, height: 3.15, radius: 0.72 },
  { x: -2.6, z: 4, height: 2.8, radius: 0.58 },
] as const;

/** 落葉腐植土：整片森林的地面，與草地拉開 Y 軸高度差防閃爍。 */
export const FURANO_FOREST_FLOOR = { x: -6, z: 3.8, radius: 3.6, lift: 0.018 } as const;

/**
 * 風景牧場（`adj-spot-3`）：紅頂圓筒穀倉、木造牛舍、兩個牧草捲與黑白乳牛。
 * 乳牛、牧草捲、穀倉（圓筒穀倉）與圍欄彼此保持 1.0 單位以上淨距，
 * 牛舍本體也完全不與任何物件相交，徹底消除穿模。
 */
export const FURANO_FARM = {
  /** 紅頂磚紅圓筒穀倉（Silo）。 */
  silo: { x: 7.8, z: -5.6, radius: 0.42, height: 2.2, capHeight: 0.46, body: '#A8442F', cap: '#8E3A2A', trim: '#F5F3EE' },
  /** 木造牛舍：白漆喰下緣、紅瓦山牆屋頂。 */
  barn: {
    id: 'barn-furano',
    x: 6, z: -6, rotation: 0, width: 1.6, depth: 1.1, wallHeight: 1, roofHeight: 0.75, roofEave: 0.22, roofThickness: 0.05,
    wallColor: '#8A5A3A', roofColor: '#A8442F', trimColor: '#F5F3EE',
  } satisfies FuranoCabin,
  /** 北海道招牌圓柱形乾草捲：只留 2 個，全部躺在牛舍旁的草地空地上。 */
  hayBales: [
    { x: 3.3, z: -1, yaw: 0.35 },
    { x: 3.1, z: 1.2, yaw: -0.55 },
  ],
  /** 黑白乳牛。 */
  cows: [
    { x: 6.65, z: -2.15, yaw: 0.4 },
    { x: 7.95, z: -0.45, yaw: -1.9 },
  ],
  /** 牧場圍欄：正前方留一道入口，玩家不會被關在外面。 */
  fence: { minX: 5, maxX: 9.6, minZ: -3.8, maxZ: 1.2, gateHalfWidth: 1, postSpacing: 0.92 },
} as const;

/**
 * 富田農場的經典荷蘭風車：白牆、紅瓦八角屋頂、四葉扇葉（緩慢旋轉）。
 * 站在彩虹花田左後方的草地空地，尺寸精巧不搶花海風采。
 */
export const FURANO_WINDMILL = {
  x: -4.8,
  z: -2.6,
  baseRadius: 0.6,
  topRadius: 0.42,
  towerHeight: 2.2,
  roofHeight: 0.62,
  roofOverhang: 0.09,
  /**
   * 輪轂高度與扇葉半徑（扇葉最低點仍高於地面 0.9 以上）。
   * 輪轂的 Z 座標不寫死：一律由「該高度的塔身半徑 ＋ 正面牆面 ＋ `hubOutset`」推導，
   * 木軸筒才會牢牢接在塔身正面（見 `furanoWindmillFrame`）。
   */
  hubY: 2.02,
  /** 木軸筒伸出塔身正面牆面的長度（決定輪轂離塔身多遠）。 */
  hubOutset: 0.12,
  /** 木軸筒埋進牆體的長度：軸筒與塔身實體重疊，不會只剩一條縫。 */
  axleInset: 0.08,
  axleRadius: 0.085,
  hubDiscRadius: 0.11,
  bladeRadius: 1.02,
  /** 單片帆面的寬度（四片呈 90 度十字分布）。 */
  bladeWidth: 0.2,
  /** 主樑寬度：帆面貼在主樑一側，中央圓軸對齊塔頂正面。 */
  bladeStock: 0.07,
  bladeThickness: 0.05,
  /** 每片帆面的橫向木格柵條數。 */
  bladeRungs: 4,
  /** 緩慢旋轉：每秒 0.35 弧度（約 18 秒一圈）。 */
  spinSpeed: 0.35,
  wallColor: '#F5F3EE',
  roofColor: '#A8442F',
  trimColor: '#8A6246',
  bladeColor: '#FAF5EB',
  bladeTrim: '#8A5A3A',
  doorColor: '#5A3E28',
  /** 圓形碰撞半徑（含底座）。 */
  footprintRadius: 0.8,
} as const;

/** 三個街區共用的地表位移：打卡點所在走面高度（＝群組的 groundY）。 */
export function furanoClusterFloor(spotId: string, lawnY: number, hillTopY: number): number {
  return spotId === 'adj-spot-1' ? lawnY + hillTopY : lawnY;
}
