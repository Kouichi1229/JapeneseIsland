import { PREFECTURES, PREFECTURE_BY_ID, PREFECTURE_SHOP_ISLAND_IDS } from "@/data/culture/prefectures";
import { JAPAN_REGIONS, REGION_BY_ID } from "@/data/culture/regions";
import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import { SHRINES, SHRINE_BY_ID } from "@/data/culture/shrines";
import { CRAFTS, CRAFT_BY_ID } from "@/data/culture/crafts";
import { GEOGRAPHY_QUESTIONS, GEOGRAPHY_QUESTION_BY_ID } from "@/data/culture/geographyQuiz";
import { GEOGRAPHY_MASTER_GOSHUIN_STYLE, GEOGRAPHY_MASTER_GOSHUIN_TITLE } from "@/data/culture/goshuinStyles";
import { templeGoshuinItem, type TempleGoshuinId } from "@/data/culture/templeGoshuin";
import { islands } from "@/data/islands";
import type { Island } from "@/types";
import { GEOGRAPHY_MASTER_GOSHUIN_ID } from "./constants";
import type {
  CraftDefinition,
  CraftId,
  GeographyQuestion,
  GoshuinSource,
  GoshuinSvgStyle,
  JapanRegionId,
  PrefectureCultureItem,
  PrefectureId,
  PrefectureShape,
  Region,
  ShrineCultureItem,
} from "./types";

export { PREFECTURES, PREFECTURE_BY_ID, PREFECTURE_SHOP_ISLAND_IDS };
export { JAPAN_REGIONS, REGION_BY_ID };
export { PREFECTURE_SHAPES };
export { SHRINES, SHRINE_BY_ID };
export { CRAFTS, CRAFT_BY_ID };
export { GEOGRAPHY_QUESTIONS, GEOGRAPHY_QUESTION_BY_ID };

const PREFECTURE_ID_SET = new Set<string>(PREFECTURES.map((prefecture) => prefecture.id));
const REGION_ID_SET = new Set<string>(JAPAN_REGIONS.map((region) => region.id));

export function isPrefectureId(value: string): value is PrefectureId {
  return PREFECTURE_ID_SET.has(value);
}

export function isRegionId(value: string): value is JapanRegionId {
  return REGION_ID_SET.has(value);
}

export function getPrefecture(id: string): PrefectureCultureItem | undefined {
  return PREFECTURE_BY_ID[id];
}

export function getRegion(id: string): Region | undefined {
  return REGION_BY_ID[id];
}

export function getPrefecturesByRegion(regionId: JapanRegionId): PrefectureCultureItem[] {
  const region = REGION_BY_ID[regionId];
  if (!region) return [];
  return region.prefectureIds
    .map((prefectureId) => PREFECTURE_BY_ID[prefectureId])
    .filter((prefecture): prefecture is PrefectureCultureItem => Boolean(prefecture));
}

export function getPrefectureShape(id: string): PrefectureShape | undefined {
  return PREFECTURE_SHAPES.find((shape) => shape.prefectureId === id);
}

export function getShrine(id: string): ShrineCultureItem | undefined {
  return SHRINE_BY_ID[id];
}

export function getShrinesByPrefecture(id: PrefectureId): ShrineCultureItem[] {
  return SHRINES.filter((shrine) => shrine.prefectureId === id);
}

export function getCraft(id: string): CraftDefinition | undefined {
  return CRAFT_BY_ID[id];
}

export function isCraftId(value: string): value is CraftId {
  return value === "matcha" || value === "indigo" || value === "wagashi";
}

export function getGeographyQuestion(id: string): GeographyQuestion | undefined {
  return GEOGRAPHY_QUESTION_BY_ID[id];
}

/**
 * 該縣市對應的主題日語學習島嶼 ID（以既有 src/data/islands.ts registry 驗證存在）。
 * 只回傳 registry 查得到的 key，避免資訊卡出現無效傳送連結。
 */
export function getPrefectureIslandIds(id: PrefectureId): string[] {
  const known = new Set(islands.map((island) => island.id));
  return (PREFECTURE_SHOP_ISLAND_IDS[id] ?? []).filter((islandId) => known.has(islandId));
}

/** @deprecated 舊欄位命名沿用「特產店」；請改用 getPrefectureIslandIds。 */
export const getSpecialtyShopIslandIds = getPrefectureIslandIds;

/** 該縣市對應的學習島嶼資料（含島名與景點名，供傳送按鈕文案使用）。 */
export function getPrefectureIslands(id: PrefectureId) {
  return getPrefectureIslandIds(id)
    .map((islandId) => islands.find((island) => island.id === islandId))
    .filter((island): island is Island => Boolean(island));
}

export function hasValidSpecialtyShop(id: PrefectureId): boolean {
  return getPrefectureIslandIds(id).length > 0;
}

/** 御朱印顯示資料：八座神社、地理達人或四大古剎（獨立 ID／source）。 */
export interface GoshuinDisplayItem {
  id: string;
  title: string;
  subtitle: string;
  source: GoshuinSource;
  style: GoshuinSvgStyle;
  /** 古剎御朱印（含除夜百八鐘紀念印）改用專屬和紙毛筆 SVG 繪製。 */
  templeGoshuinId?: TempleGoshuinId;
}

export function getGoshuinDisplayItem(id: string): GoshuinDisplayItem | undefined {
  if (id === GEOGRAPHY_MASTER_GOSHUIN_ID) {
    return {
      id,
      title: GEOGRAPHY_MASTER_GOSHUIN_TITLE,
      subtitle: "連續答對地理問答 3 題的紀念御朱印",
      source: "geography-master",
      style: GEOGRAPHY_MASTER_GOSHUIN_STYLE,
    };
  }
  const temple = templeGoshuinItem(id);
  if (temple) {
    return {
      id: temple.id,
      title: temple.nameJa,
      subtitle: `${temple.locationZh}・${temple.landmarkZh}`,
      source: "temple-island",
      style: temple.goshuinStyle,
      templeGoshuinId: temple.id,
    };
  }
  const shrine = SHRINE_BY_ID[id];
  if (!shrine) return undefined;
  return {
    id: shrine.id,
    title: shrine.nameJa,
    subtitle: `${shrine.locationJa}・${shrine.blessings.join("・")}`,
    source: "culture-island",
    style: shrine.goshuinStyle,
  };
}
