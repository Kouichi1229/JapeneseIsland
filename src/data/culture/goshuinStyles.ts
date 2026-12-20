import type { GoshuinSvgStyle } from "@/features/culture/types";

/**
 * 地理達人限定御朱印的樣式（PRD §5.4 第 8 點）。
 * 使用獨立 ID 與 source，不佔用八座神社額度，也不偽裝成任何神社的官方印影。
 */
export const GEOGRAPHY_MASTER_GOSHUIN_TITLE = "地理達人";

export const GEOGRAPHY_MASTER_GOSHUIN_STYLE: GoshuinSvgStyle = {
  stampShape: "circle",
  primaryColor: "#2F6F8F",
  secondaryColor: "#C9A24A",
  calligraphyText: "日本地理",
  sealText: "達人",
  motif: "列島與方位",
  illustration: "geography-map",
};
