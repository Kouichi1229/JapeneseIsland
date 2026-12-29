/**
 * 地理島四選一題庫（美食／名勝／祭典／縣廳／鄰縣＋旅遊願望）。
 */

import { GEOGRAPHY_QUESTIONS } from "@/data/culture/geographyQuiz";
import { PREFECTURES } from "@/data/culture/prefectures";
import type { PrefectureCultureItem, PrefectureId } from "@/features/culture/types";
import { deterministicShuffle } from "@/utils/shuffle";
import {
  CAPITAL_CATEGORY_LABEL,
  GEOGRAPHY_QUIZ_CATEGORY_LABELS,
  TRAVEL_WISH_CATEGORY_LABEL,
} from './constants';
import { neighborNames, regionName } from './helpers';
import type { GeographyChoiceQuestion, GeographyQuizCoinReward } from './types';

/* ── 旅遊願望與方位問答：隨機 10 題四選一題庫 ─────────────────────── */

export const GEOGRAPHY_CHOICE_ROUND_SIZE = 10;
export const GEOGRAPHY_CHOICE_COINS_PER_CORRECT = 5;
export const GEOGRAPHY_CHOICE_STREAK_BONUS = 10;
export const GEOGRAPHY_CHOICE_STREAK_BONUS_TARGET = 5;
export const GEOGRAPHY_CHOICE_PERFECT_BONUS = 15;
export const GEOGRAPHY_CHOICE_MAX_COINS = 75;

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
    direction: { regionJa: regionName(prefecture, "nameJa"), capitalJa: prefecture.capitalJa, neighborsJa: neighbors },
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
