import type { JapanRegionId } from "@/features/culture/types";

/** 八大地方分色盤（僅供地理島 3D 地形與 2D 圖例使用，不屬於資料層契約）。 */
export const REGION_COLORS: Record<JapanRegionId, string> = {
  hokkaido: "#7fb2d9",
  tohoku: "#84c2a3",
  kanto: "#f0c368",
  chubu: "#e39a6a",
  kinki: "#c58bd4",
  chugoku: "#8da6e6",
  shikoku: "#ef8f8f",
  "kyushu-okinawa": "#6bcfc2",
};

export const REGION_COLOR_LIST: string[] = Object.values(REGION_COLORS);

/**
 * 「開始學習」白天版地圖的粉彩分色盤。
 *
 * 外部 3D 島嶼的全像投影仍使用上面的高飽和 REGION_COLORS；學習頁改用明亮粉彩，
 * 讓淺藍海洋上的八大地方像標準紙本地圖一樣清爽易讀。
 */
export const REGION_PASTEL_COLORS: Record<JapanRegionId, string> = {
  hokkaido: "#8fcfee",
  tohoku: "#8fdcab",
  kanto: "#ffcd6f",
  chubu: "#ffb083",
  kinki: "#d3a4ec",
  chugoku: "#a6b9f2",
  shikoku: "#ff9f9f",
  "kyushu-okinawa": "#7fdbc9",
};

/** 大頭針針頭顏色：統一的經典紅，選取時改為金色。 */
export const PUSHPIN_COLORS = { base: "#e8402f", selected: "#f2b23c" } as const;

