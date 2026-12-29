/**
 * 地理島題庫型別契約（純型別，不引入 React／瀏覽器 API）。
 */

import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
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

export interface GeographyChoiceQuestion {
  id: string;
  categoryLabel: string;
  focusJa?: string;
  focusReading?: string;
  focusZh?: string;
  promptJa: string;
  promptZh: string;
  /** Direction prompts expose the pieces so English mode can translate each place name. */
  direction?: { regionJa: string; capitalJa: string; neighborsJa: string[] };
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
