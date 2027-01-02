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
  z: -2.2,
  width: 3.4,
  length: 7,
  postHeight: 2.6,
  arcRise: 0.85,
  postSpacing: 2.6,
  postSize: 0.12,
  segments: 7,
} as const;

/**
 * 分區②：登船跳板（Boarding Gangway）。
 *
 * 從碼頭東緣（`PIER.maxX`）跨到船殼西側，前端與碼頭橋面同高、後端抬到船舷
 * （坡度 0.24，防滑橫條＋兩側矮扶手）；行走高度註冊進 `getTerrainHeight`。
 */
export const ODAIBA_PARK_GANGWAY = {
  /** 往碼頭內側咬進的長度與往船側多伸的長度。 */
  pierTuck: 0.25,
  hullTuck: 0.35,
  width: 1.3,
  fromY: 0.16,
  /** 船舷端高度：跟著 HOTALUNA 的 1.4 倍放大同步抬高（坡度仍 ≤0.3）。 */
  toY: 0.86,
  railHeight: 0.42,
  plankPitch: 0.24,
} as const;

/**
 * 分區②：船著場「白色斜頂遮陽雨棚長廊（Canopy Walkway）」。
 *
 * 沿著木質棧橋的走道上方一整條白色弧形／斜頂金屬支柱雨棚：立柱只落在走道
 * 兩側（離碼頭邊緣還有 2.3m），玩家照樣走得進去，登船口缺口也不會被擋住。
 * 尺寸與 `odaibaParkPierCanopyParts` 共用，碰撞註冊在 `odaibaParkCollision`。
 */
export const ODAIBA_PARK_PIER_CANOPY = {
  x: -20,
  minZ: -28.6,
  maxZ: -11.4,
  width: 3.4,
  postHeight: 2.85,
  arcRise: 0.92,
  postSpacing: 2.86,
  postSize: 0.14,
  segments: 7,
  /** 簷口橫樑、縱向脊樑與頂棚鋼板的斷面。 */
  fasciaSize: 0.16,
  ridgeSize: 0.12,
  plateThickness: 0.07,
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
 *
 * 咖啡座一律貼著露台左右兩側（`spots`）：中央 4m 寬的進出動線留給自動門，
 * 遮陽傘半徑、桌面與椅背尺寸都落在 `cafe` 的正常比例內（不再是擋門的大香菇傘桌）。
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
  /** 兩組咖啡座的圓心（貼著露台東、西兩側，中間留出通往自動門的走道）。 */
  spots: [[10.6, 11.2], [17.4, 11.2]] as ReadonlyArray<readonly [number, number]>,
  cafe: {
    tableRadius: 0.45,
    tableTopY: 0.72,
    parasolRadius: 0.78,
    parasolTopY: 1.9,
    poleRadius: 0.035,
    chairOffset: 0.66,
    seatY: 0.45,
    backY: 0.66,
  },
} as const;

/**
 * 分區④：AQUA CITY 二樓（Y＝2.2）與 Sky Walk 銜接的雙開玻璃自動門。
 *
 * 門框嵌在商場正面（`z = AQUA.z − depth / 2`）的 2F 樓層高度，門前一片
 * 0.9m 深的防滑連通踏板與木甲板露台同高、只有 7mm 的高低差（平滑走進門內）。
 * 兩片玻璃門扇向左右滑開、門心淨空 1.96m；門楣上方是唯一的整合主招牌
 * `AQUA CITY ODAIBA / アクアシティお台場`（`sign`，掛在門楣雨庇正上方）。
 */
export const ODAIBA_PARK_MALL_DOOR = {
  x: 14,
  y: 2.2,
  width: 3.4,
  height: 2.45,
  frame: 0.16,
  depth: 0.2,
  /** 門扇寬度（兩片玻璃往兩側收進去）。 */
  leafOpen: 0.56,
  /** 連通踏板：深度、寬度與比甲板高出 7mm 的頂面。 */
  threshold: { depth: 0.9, extraWidth: 0.2, lift: 0.007 },
  /** 門楣雨庇：寬度、深度、厚度與離門楣上緣的淨空。 */
  canopy: { width: 4.1, depth: 1.0, thickness: 0.1, lift: 0.12 },
  /** 雨庇正上方的整合主招牌匾額：寬、高、厚度與離雨庇頂面的間距。 */
  sign: { width: 3.7, height: 0.66, thickness: 0.05, gap: 0.06 },
} as const;

