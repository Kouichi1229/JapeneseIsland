/**
 * 東京都・台場（推測與傳聞島）的場景尺寸表（純資料，禁 React／three）。
 *
 * 這裡放三件事：
 * 1. `FUJI_TV`：富士電視台本社大樓（左右雙塔網格立面＋三層空中走廊＋球體展望室）。
 * 2. `ODAIBA_SEASIDE_PARK`：御台場海濱公園的 1:1 實境場景入口拱門與觸發光圈。
 * 3. 牌面文字。3D 幾何、碰撞與守門測試全部讀同一份數字。
 */

/** 富士電視台本社大樓（島內本地座標：原點在島心，＋Z 朝向遊客）。 */
export const FUJI_TV = {
  x: 0,
  z: -4.6,
  /** 台階廣場：寬闊的石砌基座，正面三階。 */
  podium: { halfWidth: 1.95, halfDepth: 1.4, height: 0.16 },
  steps: { count: 3, height: 0.05, depth: 0.22, halfWidth: 1.25 },
  /** 左右對稱的銀白色網格高樓。 */
  tower: { halfSpan: 1.45, width: 1.25, depth: 1.15, height: 4.1 },
  /** 立面樓層數（橫向腰帶的數量＝樓層數 ＋ 1）。 */
  floors: 5,
  /** 三層橫向空中走廊：把左右雙塔實體串起來。 */
  corridors: [1.5, 2.45, 3.4] as const,
  corridor: { height: 0.3, depth: 0.92, mullion: 0.05 },
  /** Hachitama 球體展望室：鑲在雙塔之間的高空，下方由環形基座托住。 */
  sphere: {
    radius: 0.86,
    centerY: 4.32,
    collarRadius: 0.46,
    collarHeight: 0.52,
    bandRadius: 0.87,
    bandHeight: 0.2,
    ringTube: 0.055,
  },
  /** 底座正面的「FUJI TV／フジテレビ」門牌：支柱頂端鎖在牌框下緣。 */
  sign: {
    x: 1.66,
    z: 2.4,
    boardWidth: 1.05,
    boardHeight: 0.32,
    boardThickness: 0.05,
    boardBottomY: 0.58,
    postSpan: 0.78,
    postSize: 0.055,
  },
  /** 球體正下方的立面裝飾燈（夜間亮起）。 */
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
  },
  signText: { title: 'FUJI TV', subtitle: 'フジテレビ' },
} as const;

/**
 * 御台場海濱公園入口：自由女神像旁的海濱步道連接點。
 *
 * 木質雙柱拱門 ＋ 橫向指示牌 ＋ 地面發光互動光圈，作為下一階段
 * 「1:1 御台場海濱公園實境地圖」的標準入口觸發點。
 */
export const ODAIBA_SEASIDE_PARK = {
  /**
   * 拱門中心（島內本地座標）：立在木棧道正面階梯的頂端，
   * 左邊就是自由女神像，走下階梯即銜接海濱步道。
   */
  x: -6.0,
  z: 1.55,
  yaw: -0.14,
  postSpan: 1.4,
  postHeight: 1.32,
  postSize: 0.09,
  boardWidth: 1.34,
  boardHeight: 0.44,
  boardThickness: 0.06,
  /** 發光互動光圈：貼在甲板面上的環；站在圈內即觸發入口提示。 */
  ringRadius: 0.72,
  ringTube: 0.045,
  /** 觸發半徑（純數學判定，下一階段的實境地圖沿用）。 */
  triggerRadius: 1.05,
  colors: {
    wood: '#9C7448',
    woodDark: '#6F5232',
    board: '#7A4A32',
    paper: '#FAF5EB',
    glow: '#7FE3FF',
    glowWarm: '#FFD79A',
  },
  /** 指示牌牌面文字：日文設計字樣 ＋ 中英對照（英文版只顯示英文）。 */
  label: {
    ja: 'お台場海浜公園',
    zh: '御台場海濱公園（1:1 實境場景入口）',
    en: 'Odaiba Seaside Park (1:1 real-scene entrance)',
  },
} as const;
