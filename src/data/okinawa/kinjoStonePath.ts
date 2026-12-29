/**
 * 金城町石畳道的石板步道資料（純資料層）。
 *
 * 「金城町石畳道」木牌立在首里北坡坡腳的草地上（見 `worldProps.ts` 的路標），
 * 步道從木牌旁的水平前庭出發，往西南側的開闊綠草地筆直延伸約 8m。
 * 舊版爬上丘陵、斜切進守禮門前的兩段石板已整條刪除：現在只有一條
 * 適中長度、統一 3.0m 寬的琉球石灰岩古道，兩側各一道低矮石垣與兩座石燈籠。
 * 石板排列與高度在 `features/okinawa/engine/kinjoStonePath.ts` 計算，
 * 3D 組裝在 `components/islands/okinawa/zones/shuri/KinjoStonePath.tsx`。
 * 本檔不得引入 three／React／瀏覽器 API。
 */
export const KINJO_STONE_PATH = {
  /** 路標文字；步道起點必須緊鄰這一塊木牌。 */
  signText: '金城町石畳道',
  /**
   * 步道中心線：單一筆直段落，起點離木牌 1.8m（木牌站在步道左緣外側），
   * 朝西南的開闊綠草地鋪 8m，末端停在海岸護欄前，全程都在 y = 0 的平地。
   */
  runs: [
    [{ x: 7.1, z: -16.16 }, { x: 0.17, z: -20.16 }],
  ],
  /** 步道總寬（公尺）：三塊石板並排，中央與兩側都留石縫。 */
  width: 3.0,
  /** 單塊石板沿路方向的長度；8 / 0.5 剛好整數列，石板之間不留縫隙。 */
  slabDepth: 0.5,
  /** 石板厚度：下緣埋進地面，上緣只露出薄薄一層。 */
  slabThickness: 0.12,
  /** 板面高度：整條步道都在 y = 0 的平地，因此板面固定貼在 0.02m。 */
  topLift: 0.02,
  /** 石縫寬度。 */
  jointGap: 0.05,
  /** 石材色階的循環數（對應 `OKINAWA_MATS` 的 stone 系列）。 */
  tones: 3,
  /**
   * 兩側低矮的琉球石垣矮牆：`from`／`to` 是沿步道的比例（0 = 起點、1 = 終點）。
   * 木牌那一側（`side: 1`）的牆從 0.14 起鋪，讓木牌與石垣之間留出站立的空隙；
   * 兩道牆都提前一點收邊，牆尾不碰到海岸護欄。
   */
  walls: {
    spans: [
      { side: -1, from: 0, to: 0.92 },
      { side: 1, from: 0.14, to: 0.95 },
    ],
    gap: 0.08,
    width: 0.34,
    height: 0.42,
  },
  /** 兩座和風石燈籠：分別落在步道 1/3 與 2/3 處，立在石垣外側。 */
  lanterns: {
    stations: [0.33, 0.67],
    sides: [-1, 1],
    offset: 0.55,
    baseWidth: 0.42,
    baseHeight: 0.34,
    capWidth: 0.34,
    height: 0.95,
  },
} as const;
