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
