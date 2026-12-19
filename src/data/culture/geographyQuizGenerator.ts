import { PREFECTURES } from "@/data/culture/prefectures";
import { REGION_BY_ID } from "@/data/culture/regions";
import type { JapanRegionId, PrefectureCultureItem, PrefectureId } from "@/features/culture/types";
import { deterministicShuffle } from "@/utils/shuffle";

/**
 * 地理島「日本地圖點擊測驗」動態題庫（規格 §14.3）。
 *
 * 直接由 47 筆 `PREFECTURES` 資訊卡組裝四大題型，不另外維護寫死的題目清單；
 * 每次資料補齊或修正讀音，題庫會自動同步。
 */

export type GeographyQuizCategory = "all" | "location" | "food" | "spot" | "direction";
export type GeographyQuizQuestionCategory = Exclude<GeographyQuizCategory, "all">;
export type GeographyQuizRoundLength = 10 | 20;

export interface GeographyMapQuestion {
  id: string;
  category: GeographyQuizQuestionCategory;
  categoryLabel: string;
  /** 題目中央顯示的日文焦點（縣名、美食、名勝、祭典或縣廳）。 */
  focusJa: string;
  focusReading?: string;
  focusZh?: string;
  promptZh: string;
  answer: PrefectureId;
  answerNameJa: string;
  answerNameZh: string;
  answerReading: string;
  answerRegionId: JapanRegionId;
  explanationZh: string;
  cultureNoteJa?: string;
  cultureNoteZh: string;
}

export interface GeographyQuizCategoryOption {
  id: GeographyQuizCategory;
  label: string;
  hint: string;
}

export const GEOGRAPHY_QUIZ_CATEGORY_LABELS: Record<GeographyQuizQuestionCategory, string> = {
  location: "🗺️ 位置與讀音",
  food: "🍜 代表美食",
  spot: "⛩️ 名勝與祭典",
  direction: "🧭 方位與鄰縣",
};

export const GEOGRAPHY_QUIZ_CATEGORIES: GeographyQuizCategoryOption[] = [
  { id: "all", label: "全部混合", hint: "四大題型平均出題" },
  { id: "location", label: GEOGRAPHY_QUIZ_CATEGORY_LABELS.location, hint: "看縣名漢字與平假名找位置" },
  { id: "food", label: GEOGRAPHY_QUIZ_CATEGORY_LABELS.food, hint: "看名物找產地縣市" },
  { id: "spot", label: GEOGRAPHY_QUIZ_CATEGORY_LABELS.spot, hint: "看名勝與祭典找所在縣市" },
  { id: "direction", label: GEOGRAPHY_QUIZ_CATEGORY_LABELS.direction, hint: "用地方、縣廳與鄰縣推理" },
];

export const GEOGRAPHY_QUIZ_ROUND_LENGTHS: Array<{ value: GeographyQuizRoundLength; label: string }> = [
  { value: 10, label: "10 題快速局" },
  { value: 20, label: "20 題完整局" },
];

function regionName(prefecture: PrefectureCultureItem, key: "nameJa" | "nameZh"): string {
  return REGION_BY_ID[prefecture.regionId]?.[key] ?? prefecture.regionId;
}

function neighborNames(prefecture: PrefectureCultureItem, limit = 2): string[] {
  return (prefecture.neighbors ?? [])
    .slice(0, limit)
    .map((id) => PREFECTURES.find((entry) => entry.id === id)?.nameJa ?? id);
}

function locationQuestion(prefecture: PrefectureCultureItem): GeographyMapQuestion {
  const zhSuffix = prefecture.nameZh && prefecture.nameZh !== prefecture.nameJa
    ? `（${prefecture.nameZh}）`
    : "";
  return {
    id: `location:${prefecture.id}`,
    category: "location",
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.location,
    focusJa: prefecture.nameJa,
    focusReading: prefecture.reading,
    focusZh: prefecture.nameZh,
    promptZh: `請在地圖上點擊「${prefecture.nameJa}${zhSuffix}」的位置。`,
    answer: prefecture.id,
    answerNameJa: prefecture.nameJa,
    answerNameZh: prefecture.nameZh,
    answerReading: prefecture.reading,
    answerRegionId: prefecture.regionId,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}・${prefecture.reading}），縣廳位於${prefecture.capitalJa}，屬於${regionName(prefecture, "nameZh")}。`,
    cultureNoteJa: prefecture.locationHintJa,
    cultureNoteZh: prefecture.locationHintZh ?? prefecture.tags.join("・"),
  };
}

function foodQuestion(prefecture: PrefectureCultureItem): GeographyMapQuestion | null {
  const food = prefecture.specialtyFood;
  if (!food) return null;
  return {
    id: `food:${prefecture.id}`,
    category: "food",
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.food,
    focusJa: food.nameJa,
    focusReading: food.reading,
    focusZh: food.nameZh,
    promptZh: `「${food.nameZh}」是哪個縣市的代表美食？`,
    answer: prefecture.id,
    answerNameJa: prefecture.nameJa,
    answerNameZh: prefecture.nameZh,
    answerReading: prefecture.reading,
    answerRegionId: prefecture.regionId,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${food.descriptionZh}`,
    cultureNoteJa: `${food.nameJa}（${food.reading}）`,
    cultureNoteZh: food.descriptionZh,
  };
}

function spotQuestions(prefecture: PrefectureCultureItem): GeographyMapQuestion[] {
  const spots = prefecture.famousSpots.map<GeographyMapQuestion>((spot, index) => ({
    id: `spot:${prefecture.id}:${index}`,
    category: "spot",
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.spot,
    focusJa: spot.nameJa,
    focusReading: spot.reading,
    focusZh: spot.nameZh,
    promptZh: `名勝「${spot.nameZh}」位於哪個縣市？`,
    answer: prefecture.id,
    answerNameJa: prefecture.nameJa,
    answerNameZh: prefecture.nameZh,
    answerReading: prefecture.reading,
    answerRegionId: prefecture.regionId,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${spot.descriptionZh}`,
    cultureNoteJa: spot.quizHintJa,
    cultureNoteZh: spot.descriptionZh,
  }));

  const festivals = prefecture.festivals.map<GeographyMapQuestion>((festival, index) => ({
    id: `festival:${prefecture.id}:${index}`,
    category: "spot",
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.spot,
    focusJa: festival.nameJa,
    focusReading: festival.reading,
    focusZh: festival.nameZh,
    promptZh: `祭典「${festival.nameZh}」在哪個縣市舉辦？`,
    answer: prefecture.id,
    answerNameJa: prefecture.nameJa,
    answerNameZh: prefecture.nameZh,
    answerReading: prefecture.reading,
    answerRegionId: prefecture.regionId,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${festival.descriptionZh}`,
    cultureNoteZh: festival.descriptionZh,
  }));

  return [...spots, ...festivals];
}

function directionQuestion(prefecture: PrefectureCultureItem): GeographyMapQuestion | null {
  const neighbors = neighborNames(prefecture);
  if (neighbors.length === 0) return null;
  const neighborLabel = neighbors.join("、");
  return {
    id: `direction:${prefecture.id}`,
    category: "direction",
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.direction,
    focusJa: prefecture.capitalJa,
    focusZh: prefecture.capitalZh,
    promptZh: `位於${regionName(prefecture, "nameZh")}、縣廳為${prefecture.capitalJa}，與${neighborLabel}相鄰的縣市是？`,
    answer: prefecture.id,
    answerNameJa: prefecture.nameJa,
    answerNameZh: prefecture.nameZh,
    answerReading: prefecture.reading,
    answerRegionId: prefecture.regionId,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}・${prefecture.reading}）。${prefecture.locationHintZh ?? ""}`,
    cultureNoteJa: prefecture.locationHintJa,
    cultureNoteZh: `鄰縣：${neighborLabel}。${prefecture.locationHintZh ?? ""}`,
  };
}

/** 四大題型完整題庫（位置 47＋美食 47＋名勝祭典 94＋方位 45＝233 題）。 */
export const GEOGRAPHY_QUIZ_POOL: GeographyMapQuestion[] = PREFECTURES.flatMap((prefecture) => {
  const questions: GeographyMapQuestion[] = [locationQuestion(prefecture)];
  const food = foodQuestion(prefecture);
  if (food) questions.push(food);
  questions.push(...spotQuestions(prefecture));
  const direction = directionQuestion(prefecture);
  if (direction) questions.push(direction);
  return questions;
});

export function getGeographyQuizPool(category: GeographyQuizCategory = "all"): GeographyMapQuestion[] {
  if (category === "all") return GEOGRAPHY_QUIZ_POOL;
  return GEOGRAPHY_QUIZ_POOL.filter((question) => question.category === category);
}

export interface GenerateGeographyQuizRoundOptions {
  category?: GeographyQuizCategory;
  length?: GeographyQuizRoundLength;
  seed?: string;
}

/**
 * 產生單局題目。`all` 會依題型輪流抽取，避免 20 題全部落在同一類；
 * 同一 seed 的結果固定，方便測試與重播。
 */
export function generateGeographyQuizRound({
  category = "all",
  length = 10,
  seed = "geography-map-quiz",
}: GenerateGeographyQuizRoundOptions = {}): GeographyMapQuestion[] {
  const pool = getGeographyQuizPool(category);
  if (category !== "all") {
    return deterministicShuffle(pool, seed).slice(0, length);
  }

  const categoryOrder: GeographyQuizQuestionCategory[] = ["location", "food", "spot", "direction"];
  const groups = categoryOrder.map((id) => deterministicShuffle(
    pool.filter((question) => question.category === id),
    `${seed}:${id}`,
  ));
  const picked: GeographyMapQuestion[] = [];
  for (let cursor = 0; picked.length < length; cursor += 1) {
    let advanced = false;
    for (const group of groups) {
      if (cursor >= group.length) continue;
      advanced = true;
      picked.push(group[cursor]);
      if (picked.length >= length) break;
    }
    if (!advanced) break;
  }
  return deterministicShuffle(picked, `${seed}:round`);
}
