import { GEOGRAPHY_QUESTIONS } from "@/data/culture/geographyQuiz";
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

/* ── 旅遊願望與方位問答：隨機 10 題四選一題庫 ─────────────────────── */

export const GEOGRAPHY_CHOICE_ROUND_SIZE = 10;
export const GEOGRAPHY_CHOICE_COINS_PER_CORRECT = 5;
export const GEOGRAPHY_CHOICE_STREAK_BONUS = 10;
export const GEOGRAPHY_CHOICE_STREAK_BONUS_TARGET = 5;
export const GEOGRAPHY_CHOICE_PERFECT_BONUS = 15;
export const GEOGRAPHY_CHOICE_MAX_COINS = 75;

const CAPITAL_CATEGORY_LABEL = "🏛️ 縣廳線索";
const TRAVEL_WISH_CATEGORY_LABEL = "🧳 旅遊願望";

export interface GeographyChoiceQuestion {
  id: string;
  categoryLabel: string;
  focusJa?: string;
  focusReading?: string;
  focusZh?: string;
  promptJa: string;
  promptZh: string;
  choices: PrefectureId[];
  answer: PrefectureId;
  explanationZh: string;
  cultureNoteJa?: string;
  cultureNoteZh: string;
}

export interface GeographyQuizCoinReward {
  baseCoins: number;
  streakBonus: number;
  perfectBonus: number;
  total: number;
}

/** 每答對 1 題 5 金幣；單局最高連勝達 5 題 +10；10/10 全對再 +15（10 題上限 75）。 */
export function calculateGeographyQuizCoinReward(
  correctCount: number,
  bestStreak: number,
  totalQuestions = GEOGRAPHY_CHOICE_ROUND_SIZE,
): GeographyQuizCoinReward {
  const total = Math.max(1, Math.floor(totalQuestions));
  const correct = Math.min(total, Math.max(0, Math.floor(correctCount)));
  const streak = Math.max(0, Math.floor(bestStreak));
  const baseCoins = correct * GEOGRAPHY_CHOICE_COINS_PER_CORRECT;
  const streakBonus = streak >= GEOGRAPHY_CHOICE_STREAK_BONUS_TARGET ? GEOGRAPHY_CHOICE_STREAK_BONUS : 0;
  const perfectBonus = correct === total ? GEOGRAPHY_CHOICE_PERFECT_BONUS : 0;
  return { baseCoins, streakBonus, perfectBonus, total: baseCoins + streakBonus + perfectBonus };
}

function findPrefecture(id: PrefectureId): PrefectureCultureItem | undefined {
  return PREFECTURES.find((prefecture) => prefecture.id === id);
}

/** 四個選項優先取鄰縣與同地方縣市，避免用常識刪去法作答。 */
function buildChoiceOptions(answer: PrefectureId, seed: string): PrefectureId[] {
  const answerPrefecture = findPrefecture(answer);
  if (!answerPrefecture) return [answer];

  const neighborIds = new Set(answerPrefecture.neighbors ?? []);
  const neighborPrefs = PREFECTURES.filter((prefecture) => neighborIds.has(prefecture.id) && prefecture.id !== answer);
  const sameRegion = PREFECTURES.filter((prefecture) => prefecture.regionId === answerPrefecture.regionId && prefecture.id !== answer);
  const otherRegions = PREFECTURES.filter((prefecture) => prefecture.regionId !== answerPrefecture.regionId && prefecture.id !== answer);

  const candidates = [
    ...deterministicShuffle(neighborPrefs, `${seed}:neighbors`),
    ...deterministicShuffle(sameRegion, `${seed}:same`),
    ...deterministicShuffle(otherRegions, `${seed}:other`),
  ];

  const distractors: PrefectureId[] = [];
  for (const candidate of candidates) {
    if (candidate.id === answer || distractors.includes(candidate.id)) continue;
    distractors.push(candidate.id);
    if (distractors.length >= 3) break;
  }
  return deterministicShuffle([answer, ...distractors], `${seed}:options`);
}

function choiceFoodQuestion(prefecture: PrefectureCultureItem): GeographyChoiceQuestion | null {
  const food = prefecture.specialtyFood;
  if (!food) return null;
  const seed = `choice:food:${prefecture.id}`;
  return {
    id: seed,
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.food,
    focusJa: food.nameJa,
    focusReading: food.reading,
    focusZh: food.nameZh,
    promptJa: `「${food.nameJa}」（${food.reading}）で有名な県はどこですか。`,
    promptZh: `「${food.nameZh}」是哪個縣市的代表美食？`,
    choices: buildChoiceOptions(prefecture.id, seed),
    answer: prefecture.id,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${food.descriptionZh}`,
    cultureNoteJa: `${food.nameJa}（${food.reading}）`,
    cultureNoteZh: food.descriptionZh,
  };
}

function choiceSpotQuestions(prefecture: PrefectureCultureItem): GeographyChoiceQuestion[] {
  return prefecture.famousSpots.map((spot, index) => {
    const seed = `choice:spot:${prefecture.id}:${index}`;
    return {
      id: seed,
      categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.spot,
      focusJa: spot.nameJa,
      focusReading: spot.reading,
      focusZh: spot.nameZh,
      promptJa: `「${spot.nameJa}」（${spot.reading}）がある県はどこですか。`,
      promptZh: `名勝「${spot.nameZh}」位於哪個縣市？`,
      choices: buildChoiceOptions(prefecture.id, seed),
      answer: prefecture.id,
      explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${spot.descriptionZh}`,
      cultureNoteJa: spot.quizHintJa,
      cultureNoteZh: spot.descriptionZh,
    };
  });
}

function choiceFestivalQuestions(prefecture: PrefectureCultureItem): GeographyChoiceQuestion[] {
  return prefecture.festivals.map((festival, index) => {
    const seed = `choice:festival:${prefecture.id}:${index}`;
    return {
      id: seed,
      categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.spot,
      focusJa: festival.nameJa,
      focusReading: festival.reading,
      focusZh: festival.nameZh,
      promptJa: `「${festival.nameJa}」（${festival.reading}）が行われる県はどこですか。`,
      promptZh: `祭典「${festival.nameZh}」在哪個縣市舉辦？`,
      choices: buildChoiceOptions(prefecture.id, seed),
      answer: prefecture.id,
      explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。${festival.descriptionZh}`,
      cultureNoteZh: festival.descriptionZh,
    };
  });
}

function choiceCapitalQuestion(prefecture: PrefectureCultureItem): GeographyChoiceQuestion {
  const seed = `choice:capital:${prefecture.id}`;
  return {
    id: seed,
    categoryLabel: CAPITAL_CATEGORY_LABEL,
    focusJa: prefecture.capitalJa,
    focusZh: prefecture.capitalZh,
    promptJa: `県庁所在地が「${prefecture.capitalJa}」である県はどこですか。`,
    promptZh: `縣廳所在地是「${prefecture.capitalZh}」的縣市是哪一個？`,
    choices: buildChoiceOptions(prefecture.id, seed),
    answer: prefecture.id,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}）。縣廳所在地為${prefecture.capitalZh}（${prefecture.capitalJa}），屬於${regionName(prefecture, "nameZh")}。`,
    cultureNoteJa: prefecture.capitalJa,
    cultureNoteZh: `縣廳：${prefecture.capitalZh}。${prefecture.locationHintZh ?? ""}`.trim(),
  };
}

function choiceDirectionQuestion(prefecture: PrefectureCultureItem): GeographyChoiceQuestion | null {
  const neighbors = neighborNames(prefecture);
  if (neighbors.length === 0) return null;
  const seed = `choice:direction:${prefecture.id}`;
  const neighborLabel = neighbors.join("、");
  return {
    id: seed,
    categoryLabel: GEOGRAPHY_QUIZ_CATEGORY_LABELS.direction,
    focusJa: prefecture.capitalJa,
    focusZh: prefecture.capitalZh,
    promptJa: `「${regionName(prefecture, "nameJa")}」に位置し、県庁が「${prefecture.capitalJa}」、${neighborLabel}に隣接する県はどこですか。`,
    promptZh: `位於${regionName(prefecture, "nameZh")}、縣廳為${prefecture.capitalJa}，與${neighborLabel}相鄰的縣市是？`,
    choices: buildChoiceOptions(prefecture.id, seed),
    answer: prefecture.id,
    explanationZh: `正解是${prefecture.nameZh}（${prefecture.nameJa}・${prefecture.reading}）。${prefecture.locationHintZh ?? ""}`,
    cultureNoteJa: prefecture.locationHintJa,
    cultureNoteZh: `鄰縣：${neighborLabel}。${prefecture.locationHintZh ?? ""}`,
  };
}

const DYNAMIC_CHOICE_POOL: GeographyChoiceQuestion[] = PREFECTURES.flatMap((prefecture) => {
  const questions: GeographyChoiceQuestion[] = [];
  const food = choiceFoodQuestion(prefecture);
  if (food) questions.push(food);
  questions.push(...choiceSpotQuestions(prefecture));
  questions.push(...choiceFestivalQuestions(prefecture));
  questions.push(choiceCapitalQuestion(prefecture));
  const direction = choiceDirectionQuestion(prefecture);
  if (direction) questions.push(direction);
  return questions;
});

const TRAVEL_WISH_CHOICE_POOL: GeographyChoiceQuestion[] = GEOGRAPHY_QUESTIONS.map((question) => ({
  id: question.id,
  categoryLabel: TRAVEL_WISH_CATEGORY_LABEL,
  promptJa: question.promptJa,
  promptZh: question.promptZh,
  choices: question.choices,
  answer: question.answer,
  explanationZh: question.explanationZh,
  cultureNoteZh: question.explanationZh,
}));

/** 四選一完整題庫：美食／名勝／祭典／縣廳／鄰縣動態題＋既有旅遊願望題。 */
export const GEOGRAPHY_CHOICE_POOL: GeographyChoiceQuestion[] = [
  ...DYNAMIC_CHOICE_POOL,
  ...TRAVEL_WISH_CHOICE_POOL,
];

export interface GenerateGeographyChoiceRoundOptions {
  length?: number;
  seed?: string;
  /** 每局固定混入的旅遊願望題數，預設 2 題。 */
  travelWishCount?: number;
}

/** 隨機抽取單局題目；固定混入旅遊願望題，同一 seed 可重現。 */
export function generateGeographyChoiceRound({
  length = GEOGRAPHY_CHOICE_ROUND_SIZE,
  seed = "geography-choice-quiz",
  travelWishCount = 2,
}: GenerateGeographyChoiceRoundOptions = {}): GeographyChoiceQuestion[] {
  const safeLength = Math.max(1, Math.min(Math.floor(length), GEOGRAPHY_CHOICE_POOL.length));
  const wishTarget = Math.min(Math.max(0, Math.floor(travelWishCount)), TRAVEL_WISH_CHOICE_POOL.length, safeLength);
  const wish = deterministicShuffle(TRAVEL_WISH_CHOICE_POOL, `${seed}:wish`).slice(0, wishTarget);
  const dynamic = deterministicShuffle(DYNAMIC_CHOICE_POOL, `${seed}:dynamic`).slice(0, safeLength - wishTarget);
  return deterministicShuffle([...wish, ...dynamic], `${seed}:round`);
}
