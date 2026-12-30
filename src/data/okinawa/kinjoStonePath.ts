/**
 * 金城町石畳道的石板步道資料（純資料層）。
 *
 * 「金城町石畳道」木牌立在首里北坡坡腳的草地上（見 `worldProps.ts` 的路標），
 * 步道從木牌旁的水平前庭出發，往西南側的開闊綠草地延伸約 8m，
 * 再從西側端點朝左前方直角轉彎，續鋪約 7m，形成一條 L 型琉球石灰岩古道。
 *
 * 步道沿弧長緩緩爬升，在轉角形成一座低矮的圓形石台，再緩降回草地；
 * 石板排列、斜坡高度與石燈籠位置在 `features/okinawa/engine/kinjoStonePath*` 計算，
 * 3D 組裝在 `components/islands/okinawa/zones/shuri/KinjoStonePath.tsx`。
 * 本檔不得引入 three／React／瀏覽器 API。
 */
/**
 * 步道與兩側夾道的色票：石灰岩鋪面、青苔石縫、紅瓦白漆石垣、垂藤石牆
 * 與入口原木立牌共用同一組顏色（3D 材質與測試都讀這裡）。
 */
export const KINJO_STONE_PATH_PALETTE = {
  /** 暖米灰石灰岩。 */
  limestoneWarm: '#C8C2B6',
  /** 風化淺褐灰石灰岩。 */
  limestoneWeathered: '#B5ADA0',
  /** 淡青灰石灰岩。 */
  limestoneTeal: '#A6A9A2',
  /** 石板縫底下的深苔綠斜坡底板。 */
  moss: '#4A5D3B',
  /** 石垣上半部的白色灰泥牆面。 */
  plaster: '#F2EFE9',
  /** 沖繩紅瓦屋簷的陶土紅。 */
  tileRed: '#B8523A',
  /** 石敢當的深灰岩。 */
  ishiganto: '#484643',
  /** 垂藤石牆的三種深淺綠。 */
  ivyDeep: '#3B532F',
  ivyMid: '#526E3E',
  ivyShadow: '#2D4024',
  /** 直立木柵欄的溫暖原木色。 */
  fenceWood: '#7A5638',
  /** 入口地標立牌的風化原木。 */
  signWood: '#8C735B',
} as const;

export const KINJO_STONE_PATH = {
  /** 路標文字；步道起點必須緊鄰這一塊木牌。 */
  signText: '金城町石畳道',
  /**
   * 步道中心線：兩段互相垂直的直角轉折（L 型）。
   * 第一段起點離木牌 1.8m（木牌站在步道左緣外側），朝西南的開闊綠草地鋪 8m；
   * 第二段從西側端點朝左前方轉 90°，再鋪 7m。總長 15m，寬度統一 3.0m。
   */
  runs: [
    [{ x: 7.1, z: -16.16 }, { x: 0.17, z: -20.16 }],
    [{ x: 0.17, z: -20.16 }, { x: -3.33, z: -14.1 }],
  ],
  /** 步道總寬（公尺）：連續不規則石板鋪滿這個寬度，兩側再收邊石。 */
  width: 3.0,
  /** 斜坡最高點（轉角圓形石台）比草地高多少。 */
  rise: 0.38,
  /** 轉角圓形石台半徑：略大於板半寬，收住 L 型外側的圓角。 */
  turnRadius: 1.66,
  /** 轉角平台在弧長上的半長，讓兩段斜坡平滑接上平台。 */
  turnFlatHalf: 1.75,
  /** 每列石板沿路方向的名目深度；實際在 minRowDepth～maxRowDepth 間變動。 */
  rowDepth: 0.55,
  minRowDepth: 0.46,
  maxRowDepth: 0.64,
  /** 列與列、石與石之間的重疊量，確保鋪面沒有破洞。 */
  rowOverlap: 0.18,
  /** 石板向步道兩側多出的寬度，由收邊石蓋住。 */
  edgeMargin: 0.06,
  /** 石板厚度範圍：扁平貼地，頂面就是行走高度。 */
  minStoneThickness: 0.04,
  maxStoneThickness: 0.08,
  /** 板面貼在斜坡頂面之上的薄層。 */
  topLift: 0.02,
  /** 石材色階數（暖米灰／風化淺褐灰／淡青灰三色交錯）。 */
  tones: 3,
  stoneColors: [
    KINJO_STONE_PATH_PALETTE.limestoneWarm,
    KINJO_STONE_PATH_PALETTE.limestoneWeathered,
    KINJO_STONE_PATH_PALETTE.limestoneTeal,
  ],
  /** 石板邊緣的不規則退讓量：板縫露出底下的深苔綠底板。 */
  jointJitter: { min: 0.014, max: 0.038 },
  /** 連續收邊石緣：沿兩側一路收乾淨，不留下缺角；高度刻意高低起伏。 */
  curb: {
    width: 0.16,
    height: 0.07,
    heightJitter: 0.045,
    offset: 0.08,
    segment: 0.5,
  },
  /**
   * 天然小石塊沿步道每 `spacing` 公尺點綴一顆，`offset` 是收邊石外側再往外的距離，
   * 尺寸在 `minScale`～`maxScale` 之間交錯，全部站在草地上。
   */
  rocks: {
    spacing: 1.35,
    offset: 0.55,
    minScale: 0.16,
    maxScale: 0.3,
  },
  /**
   * 每一段步道各立兩座和風石燈籠；`perRun` 指定沿線比例與左右側，
   * 轉角兩座刻意分在相反側，避免黏在一起。`offset` 是收邊石外側再往外的距離。
   */
  lanterns: {
    perRun: [
      { stations: [0.28, 0.68], sides: [-1, 1] },
      { stations: [0.3, 0.72], sides: [-1, 1] },
    ],
    offset: 0.85,
    minSeparation: 1.6,
    baseWidth: 0.46,
    baseHeight: 0.36,
    capWidth: 0.38,
    height: 1.0,
  },
} as const;

/**
 * 步道兩側的夾道景觀設定（純資料）。
 *
 * 左側是「琉球石灰岩矮牆 → 白色灰泥牆 → 沖繩紅瓦屋簷」的傳統石垣，
 * 牆角立一塊深灰岩「石敢當」；右側是覆滿深淺綠色垂藤的石牆與一段原木柵欄。
 * 牆面線段、藤蔓葉簇、石敢當與入口立牌的座標由
 * `features/okinawa/engine/kinjoStonePathLane` 從步道中心線推算。
 */
export const KINJO_STONE_PATH_LANE = {
  /** 牆心離步道中心線的距離（收邊石、小石塊與石燈籠外側再留出草帶）。 */
  offset: 2.8,
  /** 石牆厚度。 */
  thickness: 0.26,
  /** 入口端退讓：牆面不封住步道口，玩家從草地直接走進來。 */
  entranceGap: 1.35,
  /**
   * 轉角端退讓：兩段垂直石牆若一路鋪到轉角會在內側交叉成 X 型，
   * 因此在轉角前後各退 2.9m，內側牆剛好在轉角接成一個乾淨的直角。
   */
  cornerGap: 2.9,
  left: {
    /** 下半部琉球石灰岩矮牆高度。 */
    baseHeight: 0.6,
    /** 上半部白色灰泥牆面高度。 */
    plasterHeight: 0.7,
    /** 紅瓦屋簷：厚度、外伸量與屋脊抬升。 */
    roofThickness: 0.1,
    roofOverhang: 0.26,
    roofRise: 0.12,
    /** 波浪瓦片的間距與半徑。 */
    tilePitch: 0.32,
    tileRadius: 0.075,
  },
  right: {
    /** 垂藤石牆高度（含壓頂石）。 */
    baseHeight: 1.15,
    capThickness: 0.07,
  },
  ivy: {
    spacing: 0.24,
    rows: 3,
    minScale: 0.16,
    maxScale: 0.31,
    /** 葉簇往牆面外凸的距離，讓藤蔓有厚度。 */
    bulge: 0.1,
  },
  /** 木柵欄固定搭在第二段步道的右側石牆前。 */
  fence: {
    runIndex: 1,
    startRatio: 0.45,
    length: 2.0,
    postSpacing: 0.72,
    height: 1.05,
    plankWidth: 0.12,
    plankGap: 0.05,
    offset: 0.24,
  },
  /** 石敢當石碑：立在左側石垣靠入口的牆角。 */
  ishiganto: {
    width: 0.34,
    height: 0.95,
    depth: 0.2,
    /** 站在左牆入口端稍前（牆尚未開始）的牆角草地，正面朝向步道。 */
    alongInset: -0.12,
    outward: 0,
    text: ['石', '敢', '當'],
  },
  /**
   * 入口地標立牌：石疊道入口右側草叢旁（步道起點東南方 2.19m）。
   * 小斜屋頂的原木方柱立牌，正面直排「県指定 名勝 金城町石畳道 入口」。
   */
  entranceSign: {
    x: 8.9,
    z: -17.4,
    postWidth: 0.26,
    postHeight: 2.0,
    panelWidth: 0.62,
    panelHeight: 1.34,
    panelBottom: 0.62,
    roofWidth: 0.92,
    roofDepth: 0.52,
    roofThickness: 0.07,
    roofRise: 0.18,
    lines: ['県指定', '名勝', '金城町石畳道', '入口'],
    /** 「首里の路地のおばあ」站在立牌旁邊的平地（相對立牌的東南偏移）。 */
    npcOffset: { x: 1.5, z: 0.8 },
  },
} as const;
