/**
 * 御台場沙盒「南側城市天際線」的尺寸表（純資料，禁 React／three）。
 *
 * 分區④的兩座商場（AQUA CITY／DECKS）與綠樹斜坡後方，立著台場最具代表性的
 * 富士電視台本社大樓（フジテレビ本社ビル / FUJI TV）：左右對稱的銀白網格雙塔、
 * 三層橫向空中走廊，以及正中央高空那顆帶赤道觀景窗帶的 Hachitama 球體展望室。
 * 玩家沿著海濱大道與 Sky Walk 漫步時，抬頭就會看到球體探出商場天際線。
 *
 * 大樓站在 `ODAIBA_PARK_SKYLINE_GROUND` 這塊城市地基上（在百合海鷗號廊道以南，
 * 玩家走不到的遠景區），地基北緣與南側陸地鋪面同高相接，不會浮在海面上。
 */

/** 遠景城市地基：接在南側陸地鋪面（z = 30）之後，往南一路鋪到遠景大樓後方。 */
export const ODAIBA_PARK_SKYLINE_GROUND = {
  minX: 0,
  maxX: 46,
  /** 與 `ODAIBA_PARK_LAND` 的南緣（z = 30）精準接壤，兩塊量體不重疊、不共面。 */
  minZ: 30,
  maxZ: 58,
  topY: 0,
  thickness: 1.2,
} as const;

/** 富士電視台本社大樓（沙盒本地座標；正面朝北 −Z，對著商場與海濱大道）。 */
export const ODAIBA_PARK_FUJI_TV = {
  x: 22,
  z: 41,
  /** 台階廣場：寬闊的石砌基座，正面三階。 */
  podium: { halfWidth: 12.5, halfDepth: 10, height: 0.7 },
  steps: { count: 3, height: 0.22, depth: 0.7, halfWidth: 9 },
  /** 左右對稱的銀白色網格雙塔。 */
  tower: { halfSpan: 9, width: 6.8, depth: 6.2, height: 26 },
  /** 立面樓層數（橫向腰帶的數量＝樓層數 ＋ 1）。 */
  floors: 9,
  /** 三層橫向空中走廊：把左右雙塔實體串起來。 */
  corridors: [12.5, 17.5, 22.5] as const,
  corridor: { height: 1.7, depth: 5.6 },
  /** Hachitama 球體展望室：鑲在雙塔之間的高空，下方由環形托座撐住。 */
  sphere: {
    radius: 3.8,
    centerY: 25.6,
    collarRadius: 2.2,
    collarHeight: 3.4,
    bandRadius: 3.86,
    bandHeight: 0.9,
    ringTube: 0.2,
  },
  /** 台階廣場正面的「フジテレビ / FUJI TV」門牌（柱頂止於牌框下緣）。 */
  /** 門牌站在台階廣場頂面（`baseY`），立柱頂止於牌框下緣。 */
  sign: {
    x: 22,
    z: 33.2,
    baseY: 0.7,
    postHeight: 1.25,
    boardWidth: 4.4,
    boardHeight: 1.1,
    boardThickness: 0.12,
    postSpan: 3.2,
    postSize: 0.2,
  },
  colors: {
    silver: '#E7ECEE',
    silverDark: '#C6D0D5',
    mullion: '#AEBAC0',
    glass: '#77909C',
    glassNight: '#FFD48A',
    podium: '#D8D2C4',
    podiumEdge: '#C7C0B1',
    sphere: '#CBD3D6',
    sphereEdge: '#9FAAAF',
    frame: '#4A4F52',
    foundation: '#565B60',
  },
} as const;
