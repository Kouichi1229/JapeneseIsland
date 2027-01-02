/**
 * 御台場海濱公園沙盒「分區①：西側海濱」的尺寸表（純資料，禁 React／three）。
 *
 * 這一波把原本平地木籠橋整組拆除，改成真實御台場海濱公園的上下雙層：
 * ・上層 Y=2.2：南側綠樹土坡上的米白色現代 Sky Walk（淨寬 4.2m）＋
 *   西側寬闊觀景大露台，雙層花崗岩基座上的自由女神像站在露台前方俯瞰海灣。
 * ・下層 Y=0：深灰石磚海濱大道、黃色導盲磚、花崗岩塊矮牆與橘棕色木長椅，
 *   靠海側是微抬 4cm 的親水木棧道與深棕金屬欄杆。
 * 走面高度由 `features/world/engine/odaibaParkSkywalkPlan` 依同一份尺寸推導，
 * 3D 幾何與守門測試共用，元件內不得硬寫座標。
 */

/** 分區①：西側高架觀景大露台（與 Sky Walk 同高 Y=2.2）。 */
export const ODAIBA_PARK_TERRACE = {
  minX: -52,
  maxX: -36,
  minZ: -3.6,
  maxZ: 8.5,
  deckY: 2.2,
  deckThickness: 0.24,
  railHeight: 1.05,
  /** 露台下方乾淨的圓柱橋墩網格與南側擋土石牆。 */
  pierRadius: 0.26,
  pierSpacing: 3.6,
  retaining: { thickness: 0.5, height: 2.1 },
  colors: {
    deck: '#EFEAE0',
    deckEdge: '#D9D2C4',
    steel: '#8A9198',
    rail: '#B9C2C9',
    pier: '#D8D4CC',
    stone: '#A9A294',
  },
} as const;

/**
 * 分區①：米白色現代高架空中長廊（Sky Walk）。
 *
 * 橋面淨寬 4.2m，沿南側綠樹土坡一路往東延伸；西端接觀景大露台，
 * 兩端都再往左右拉長，隱沒進茂密樹林與商場建築後方（攝影棚式無限延伸）。
 * 橋下只有乾淨的圓柱橋墩、鋼梁與細金屬扶手，沒有任何亂竄的斜撐木棍。
 */
export const ODAIBA_PARK_SKYWALK = {
  /** 走道中心線 Z（南側綠樹土坡）與橋面高度。 */
  centerZ: 6.4,
  width: 4.2,
  deckY: 2.2,
  /** 往左右兩端延伸的 X 範圍：都超出可行走邊界，看不到斷橋。 */
  fromX: -62,
  toX: 82,
  /** 橋板分段、厚度、鋼梁深度與圓柱橋墩間距。 */
  segments: 36,
  deckThickness: 0.18,
  beamDepth: 0.34,
  pierRadius: 0.22,
  pierSpacing: 8,
  /** 細金屬扶手：一道橫桿＋兩道細橫桿＋垂直細立柱。 */
  railHeight: 1.05,
  railSpacing: 1.6,
  /** 東端寬石階：11 階、每階 0.20m、踏面 0.75m（總長 8.25m）。 */
  stairs: { width: 3.4, steps: 11, tread: 0.75, centerZ: 0.6 },
  /** 無障礙緩坡：全長 8.5m、爬升 2.2m（坡度 0.259）。 */
  ramp: { width: 2.4, length: 8.5, centerZ: -2.2 },
  /**
   * 石階與緩坡底端離地面的淨空（`toY = ground + accessFootClearance`）。
   *
   * 舊版斜坡底端與草地都是 Y=0，兩個水平面完全共面，斜坡底部因此出現
   * 一整條瘋狂閃爍的綠色條紋；拉開 3cm 之後（≥0.02）就完全不會打架，
   * 走下來只多一階 3cm 的小落差。
   */
  accessFootClearance: 0.03,
  /**
   * 東段（Marine House マリンハウス旁）的下橋石階：從橋面北緣往海側（−Z）下降。
   *
   * 西端緩坡上橋 → 高架長廊漫步 → 東端石階下橋逛沙灘與砲台，形成完整環狀動線。
   * 每階高度由 `(deckY − ground − accessFootClearance) / steps` 反推（0.197m ≤0.22m）。
   */
  eastStair: { centerX: 30.6, width: 1.9, steps: 11, tread: 0.3 },
  /** 南側護欄在 AQUA CITY 二樓木甲板露台（x 9～19）留一道出入口。 */
  terraceMouth: { minX: 9, maxX: 19 } as { minX: number; maxX: number },
  /** 橋面石磚接縫、橋側緣石與橋墩柱頭的細節尺寸。 */
  detail: {
    tilePitch: 1.15,
    tileJointWidth: 0.05,
    tileJointLift: 0.016,
    curbWidth: 0.24,
    curbHeight: 0.14,
    capitalHeight: 0.24,
    capitalWidth: 0.62,
    baseHeight: 0.3,
    baseWidth: 0.66,
  },
  colors: {
    deck: '#EFEAE0',
    deckEdge: '#D9D2C4',
    steel: '#8A9198',
    rail: '#B9C2C9',
    pier: '#D8D4CC',
    concrete: '#C9C6BC',
    tileJoint: '#CFC7B8',
    curb: '#8E8B84',
    capital: '#B9B5AC',
    base: '#A9A294',
  },
} as const;

/**
 * 分區①：下層海濱大道的花崗岩矮牆、橘棕色木長椅與親水木棧道。
 *
 * 常綠樹與灌木叢集中在 `odaibaParkForest`（大幅加密、三層樹冠、松樹與花叢），
 * 這裡只留下貼著山坡側的矮牆、面海長椅、導盲磚與親水欄杆。
 */
export const ODAIBA_PARK_WEST_GREEN = {
  /** 天然花崗岩塊矮牆（沿山坡側一排石塊，與長椅背板留 0.1m）。 */
  graniteWall: { z: -4.2, fromX: -50.5, toX: -37.5, blockWidth: 1.35, height: 0.5, depth: 0.55, gap: 0.06 },
  /** 橘棕色木長椅一排（面海；`z` 為座面中心，背板朝山坡側）。 */
  benchRow: { z: -5.15, xs: [-49.6, -47.1, -44.6, -42.1, -39.6] as ReadonlyArray<number>, width: 1.7, depth: 0.62 },
  /** 靠海的親水木棧道邊緣：深棕金屬欄杆（沿甲板南緣）。 */
  waterfrontRail: { z: -11.2, fromX: -51.8, toX: -30.2, height: 0.62 },
  /**
   * 親水木棧道上的復古黑路燈：**全場唯一一組**，沿棧道等距排列。
   * 相鄰燈距必須 ≥ `waterfrontLampSpacing`（6.0m），不得再與木柱路燈重疊。
   */
  waterfrontLampSpacing: 6,
  waterfrontLamps: [-51, -45, -39, -33] as ReadonlyArray<number>,
  /**
   * 自由女神像正前方的「下沙灘缺口」：親水欄杆在這裡讓開一道 3.4m 寬的開口，
   * 玩家從木棧道直接走下去踩沙（東側短斜坡仍然是另一條回大道的路）。
   */
  beachAccess: { x: -47.4, width: 3.4 },
} as const;
