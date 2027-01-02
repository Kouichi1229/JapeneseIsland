/**
 * 御台場海濱公園沙盒「碼頭結構與商場露台」的尺寸表（純資料，禁 React／three）。
 *
 * 從 `odaibaParkLayout` 抽出來的第二批構築物尺寸：水上バス乗り場的白色弧形
 * 頂棚候船長廊、水藍色 A 字龍門登船橋架，以及 AQUA CITY 二樓連接 Sky Walk 的
 * 戶外木甲板露台。走面高度與碰撞仍由 `features/world/engine/odaibaPark*` 推導。
 */

/**
 * 分區②：船著場「白色弧形頂棚候船長廊」。
 *
 * 沿著碼頭斜坡後方（x＝−20）往內陸延伸，白色弧頂把整條候船動線收在屋簷下；
 * 立柱只在走道兩側，玩家照樣走得進去。
 */
export const ODAIBA_PARK_CANOPY = {
  x: -20,
  z: -1.4,
  width: 3.4,
  length: 8,
  postHeight: 2.6,
  arcRise: 0.85,
  postSpacing: 2.6,
  postSize: 0.12,
  segments: 7,
} as const;

/**
 * 分區②：碼頭入口的「海藍色鋼構迎賓拱門」。
 *
 * 兩根立柱站在斜坡兩側（跨距 6.6m，剛好落在 6m 寬的船著場斜坡外緣），
 * 橫樑高掛 4.2m，玩家從中穿過去登船。樑上是一道左右對稱的分段拱，
 * 樑下懸掛「水上バス乗り場 / WATER BUS PIER」日英雙語匾額。
 * 舊版的兩根灰細鐵棍（旗桿）與兩根斜插藍棍（交叉斜撐）已全部刪除。
 */
export const ODAIBA_PARK_GANTRY = {
  x: -20,
  z: -6.4,
  span: 6.6,
  height: 4.2,
  beamHeight: 0.42,
  legSize: 0.26,
  /** 橫樑上方的對稱拱：分段數、起拱高度與桿件斷面。 */
  archSegments: 6,
  archRise: 0.55,
  archBarSize: 0.15,
  /** 懸掛式匾額：寬、高、厚度（緊貼橫樑下緣，不靠任何吊桿）。 */
  plaque: { width: 3.1, height: 0.74, thickness: 0.1 },
} as const;

/**
 * 分區④：二樓連接 Sky Walk 的戶外木甲板露台（AQUA CITY 立面）。
 * 露台與 Sky Walk 同高（Y＝2.2），東側與西側各有護欄，北端與 Sky Walk 橋面接壤。
 */
export const ODAIBA_PARK_MALL_TERRACE = {
  minX: 9,
  maxX: 19,
  minZ: 8.5,
  maxZ: 13.9,
  deckY: 2.2,
  railHeight: 1.05,
  plankWidth: 0.34,
  pierRadius: 0.2,
  parasols: [[11.6, 11.4], [16.4, 11.4]] as ReadonlyArray<readonly [number, number]>,
} as const;

