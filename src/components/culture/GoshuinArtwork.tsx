"use client";

/**
 * 御朱印畫作：八座名社與地理達人走通用的和紙水彩繪製器，
 * 四大古剎與「除夜百八鐘」紀念印改走各自的專屬和紙毛筆 SVG。
 *
 * 冒險者護照的收藏牆、手機掌機護照與放大檢視共用這一個入口，
 * 因此新增御朱印只要在資料層登記 `templeGoshuinId` 就會自動套用。
 */
import type { GoshuinDisplayItem } from "@/features/culture/selectors";
import GoshuinSvg from "./GoshuinSvg";
import TempleGoshuinSvg from "./templeGoshuin/TempleGoshuinSvg";

export default function GoshuinArtwork({
  display,
  eraLabel,
  compact = false,
}: {
  display: GoshuinDisplayItem;
  eraLabel: string;
  compact?: boolean;
}) {
  if (display.templeGoshuinId) {
    return <TempleGoshuinSvg id={display.templeGoshuinId} title={display.title} />;
  }
  return <GoshuinSvg style={display.style} eraLabel={eraLabel} title={display.title} compact={compact} />;
}
