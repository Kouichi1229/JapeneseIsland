/**
 * 白川鄉兩座傳送入口的幾何（純資料）。
 *
 * 1. 假設與條件島登島廣場正前方的「合掌村實境體驗」和風冠木門：
 *    深焦茶色木造門柱＋覆雪橫樑＋琥珀色和紙燈籠，門楣掛深藍底金字橫匾；
 *    地面鋪雙環暖金光圈與上下浮動的金色 ▼，走進光圈或點門框／箭頭就能進村。
 * 2. 和田家室內門口的出口光圈：踩入或點擊光圈／箭頭都能走出和田家。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export interface ShirakawaPortalRing {
  inner: number;
  outer: number;
}

/** 主島登島廣場正前方的冠木門（島嶼本地座標；門正面朝 +z 迎向登島落點）。 */
export const SHIRAKAWA_ISLAND_PORTAL = {
  x: 0,
  z: 4.35,
  /** 門正面朝向（弧度）：0 代表正面朝 +z，也就是登島落點那一側。 */
  facing: 0,
  /** 門柱中心離光圈中心往村內推的距離。 */
  signOffset: 0.3,
  /** 踩進這個半徑就會傳送進冬夜合掌村。 */
  triggerRadius: 1.15,
  /** 地面雙環暖金光圈：內環與外環同心。 */
  rings: [
    { inner: 0.58, outer: 0.8 },
    { inner: 1.06, outer: 1.28 },
  ] as readonly ShirakawaPortalRing[],
  /** 傳送光圈的柔和底光半徑。 */
  haloRadius: 1.3,
  /** 冠木門：兩根深焦茶木柱＋橫樑＋覆雪帽。 */
  postGap: 1.55,
  postWidth: 0.18,
  postDepth: 0.2,
  postHeight: 3.1,
  lintelWidth: 3.86,
  lintelHeight: 0.3,
  lintelDepth: 0.36,
  lintelY: 2.92,
  snowCapWidth: 4.02,
  snowCapHeight: 0.14,
  snowCapY: 3.16,
  /** 門楣橫匾：深藍底、金字、前後兩面都看得到。 */
  plaqueWidth: 2.3,
  plaqueHeight: 0.52,
  plaqueDepth: 0.1,
  plaqueY: 2.48,
  /** 木框和紙燈籠：掛在橫樑中央下方。 */
  lanternWidth: 0.34,
  lanternHeight: 0.44,
  lanternDepth: 0.34,
  /** 燈籠掛在橫樑正面（往登島落點那側），不會和門楣橫匾重疊。 */
  lanternY: 1.95,
  lanternZ: 0.3,
  /** 懸浮金色 ▼ 的高度與浮動節奏。 */
  arrowBaseY: 1.42,
  bobAmplitude: 0.16,
  bobSeconds: 2.6,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.35,
  /** 橫匾底色與字色。 */
  plaqueBackground: '#132A45',
  plaqueForeground: '#F3D493',
} as const;

/** 和田家室內出口：座敷後側的土間門口（房間本地座標），正對進屋落點。 */
export const SHIRAKAWA_INTERIOR_EXIT = {
  x: 0,
  z: -3.3,
  triggerRadius: 0.5,
  ringInner: 0.32,
  ringOuter: 0.5,
  arrowBaseY: 1.42,
  bobAmplitude: 0.14,
  bobSeconds: 2.4,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.3,
} as const;
