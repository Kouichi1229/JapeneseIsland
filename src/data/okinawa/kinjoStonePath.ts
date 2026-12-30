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
  /** 石板厚度：上緣貼著斜坡頂面，下緣由連續石基座撐住。 */
  stoneThickness: 0.06,
  /** 板面貼在斜坡頂面之上的薄層。 */
  topLift: 0.02,
  /** 石材色階數（低對比天然石灰岩）。 */
  tones: 4,
  stoneColors: ['#bdb5a3', '#c2baa8', '#b8b09e', '#c0b8a6'],
  /** 連續收邊石緣：沿兩側一路收乾淨，不留下缺角。 */
  curb: {
    width: 0.16,
    height: 0.07,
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
