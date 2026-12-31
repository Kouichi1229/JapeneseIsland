/**
 * 白川鄉兩座傳送光圈的幾何（純資料）。
 *
 * 1. 假設與條件島上的「合掌村へ」木造站牌：站牌前鋪設發光光圈與懸浮金色 ▼，
 *    玩家踩入光圈或點擊站牌／箭頭即可進入冬夜合掌村（分區 A：北端巴士總站）。
 * 2. 和田家室內門口的出口光圈：踩入或點擊光圈／箭頭都能走出和田家。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

/** 假設與條件島的傳送入口（島嶼本地座標；站牌立在光圈後方 signOffset 處）。 */
export const SHIRAKAWA_ISLAND_PORTAL = {
  x: 3.6,
  z: 4.2,
  /** 站牌面向（弧度）：正面朝登島廣場。 */
  facing: -1.0,
  /** 站牌與光圈中心的距離。 */
  signOffset: 0.95,
  /** 踩進這個半徑就會傳送進冬夜合掌村。 */
  triggerRadius: 1.0,
  ringInner: 0.58,
  ringOuter: 0.84,
  /** 站牌尺寸：貼齊地面的木柱＋白底綠框直式牌面＋深藍橫牌。 */
  postHeight: 1.92,
  postRadius: 0.055,
  postGap: 0.42,
  boardWidth: 0.68,
  boardHeight: 1.46,
  boardCenterY: 1.2,
  headerWidth: 1.58,
  headerHeight: 0.36,
  headerY: 2.22,
  /** 懸浮金色 ▼ 的高度與浮動節奏。 */
  arrowBaseY: 1.5,
  bobAmplitude: 0.16,
  bobSeconds: 2.6,
  color: '#f5c451',
  emissive: '#b57b18',
  emissiveIntensity: 1.35,
} as const;

/** 和田家室內出口：座敷後側的土間門口（房間本地座標）。 */
export const SHIRAKAWA_INTERIOR_EXIT = {
  x: 2.4,
  z: -3.1,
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
