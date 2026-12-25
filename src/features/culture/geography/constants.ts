/**
 * 地理島題庫的分類標籤與局長設定（純值）。
 */

import type { GeographyQuizCategory, GeographyQuizCategoryOption, GeographyQuizQuestionCategory, GeographyQuizRoundLength } from './types';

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

/** 四選一題型專用的分類標籤。 */
export const CAPITAL_CATEGORY_LABEL = "🏛️ 縣廳線索";
export const TRAVEL_WISH_CATEGORY_LABEL = "🧳 旅遊願望";
