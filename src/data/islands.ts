import type { Island } from "../types";

import { LOVE_ISLAND } from './love/island';
import { VOCAB_RPG_MAP_ISLAND } from './vocabRpg/island';
import { ISLANDS_A } from './islandsDataA';
import { ISLANDS_B } from './islandsDataB';

export const islands: Island[] = [
  ...ISLANDS_A,
  ...ISLANDS_B,
  LOVE_ISLAND,
  VOCAB_RPG_MAP_ISLAND,
];

export const islandBridges: [string, string][] = [
  // 分區 A：基礎學習島鏈，由左至右 3 座木橋串成微弧入門航線。
  ["kana-island", "particle-island"],
  ["particle-island", "verb-island"],
  ["verb-island", "adjective-island"],
  // 主木橋：銜接前排基礎島鏈與中後排語意島鏈。
  ["particle-island", "voice-island"],
  // 分區 B：語意進階島鏈，前排 5 島 → 右側折返 → 後排 5 島的 S 型串聯。
  ["voice-island", "extent-island"],
  ["extent-island", "onomatopoeia-island"],
  ["onomatopoeia-island", "conjecture-island"],
  ["conjecture-island", "keigo-island"],
  ["keigo-island", "n1-challenge-island"],
  ["n1-challenge-island", "reason-island"],
  ["reason-island", "contrast-island"],
  ["contrast-island", "time-island"],
  ["time-island", "condition-island"],
  // 分區 C：文化體驗四連島，三座跨海木橋筆直串成一線（神社 → 古剎 → 地理 → 職人）。
  ["shrine-goshuin", "temple-joya"],
  ["temple-joya", "japan-geography"],
  ["japan-geography", "traditional-crafts"],
];
