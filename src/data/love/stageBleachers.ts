/**
 * 夜海星光舞台前「兩階木棧看台」的純幾何資料（不引入 React／three.js）。
 *
 * 3D 幾何（`components/world/love/loveStageBleachers.tsx`）、碰撞箱
 * （`features/love/selectors/loveCollision.ts`）與可入座長椅座標
 * （`data/love/benchSpots.ts`）全部從這裡取值，避免視覺與碰撞各寫一份而走鐘。
 *
 * 座標系：`centerX` 是看台中心、`groundY` 是舞台鋪面高度；前後兩階的
 * `z`／`width`／`depth` 皆為世界座標與尺寸，`top` 則是該階台面「相對地面」
 * 的高度（前排貼地、後排再墊高一階且側面完整封板落地）。
 */
export const LOVE_STAGE_BLEACHER = {
  centerX: 38,
  groundY: 0.5,
  /** 座面相對台面的高度，與 lovePropsCore 的 Bench 一致。 */
  seatTop: 0.52,
  /** 前排：貼地低台，觀眾坐在這一排離舞台最近。 */
  front: { z: -15.5, width: 13.2, depth: 2.2, top: 0.34 },
  /** 後排：再墊高一階，側面一路封板到地面，不會懸空。 */
  back: { z: -13.3, width: 12.6, depth: 2.2, top: 0.7 },
  /** 長椅在台面上的擺放位置（比台面中心再往後 0.5m，椅背貼齊後緣）。 */
  benchOffsetZ: 0.5,
  /** 看台左右兩端星光燈柱。 */
  postOffsetX: 7.1,
  postHeight: 1.9,
  postRadius: 0.3,
} as const;

/** 前後兩階台面的世界高度：入座時髖部換算與碰撞檢查都以此為基準。 */
export const LOVE_STAGE_BLEACHER_TOPS = {
  front: LOVE_STAGE_BLEACHER.groundY + LOVE_STAGE_BLEACHER.front.top,
  back: LOVE_STAGE_BLEACHER.groundY + LOVE_STAGE_BLEACHER.back.top,
} as const;

/** 前排可入座長椅的世界座標（x, z）。 */
export const LOVE_STAGE_BLEACHER_FRONT_SEAT = {
  x: LOVE_STAGE_BLEACHER.centerX,
  z: LOVE_STAGE_BLEACHER.front.z + LOVE_STAGE_BLEACHER.benchOffsetZ,
} as const;
