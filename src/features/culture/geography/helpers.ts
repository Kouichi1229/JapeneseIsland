/**
 * 地理島題庫的共用純函式（地方名與鄰縣名稱）。
 */

import { PREFECTURES } from "@/data/culture/prefectures";
import { REGION_BY_ID } from "@/data/culture/regions";
import type { PrefectureCultureItem } from "@/features/culture/types";

export function regionName(prefecture: PrefectureCultureItem, key: "nameJa" | "nameZh"): string {
  return REGION_BY_ID[prefecture.regionId]?.[key] ?? prefecture.regionId;
}

export function neighborNames(prefecture: PrefectureCultureItem, limit = 2): string[] {
  return (prefecture.neighbors ?? [])
    .slice(0, limit)
    .map((id) => PREFECTURES.find((entry) => entry.id === id)?.nameJa ?? id);
}
