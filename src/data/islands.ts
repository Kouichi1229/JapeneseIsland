import type { Island } from "../types";

import { ISLANDS_A } from './islandsDataA';
import { ISLANDS_B } from './islandsDataB';

export const islands: Island[] = [...ISLANDS_A, ...ISLANDS_B];

export const islandBridges: [string, string][] = [
  // 基礎群島：寬敞方陣
  ["kana-island", "particle-island"],
  ["particle-island", "verb-island"],
  ["verb-island", "adjective-island"],
  ["adjective-island", "kana-island"],
  // 單一主跨海橋銜接基礎聚落與語意聚落（中點旁設港口傳送陣）
  ["particle-island", "voice-island"],
  // 文化群島：獨立於文法群島之外，僅在地理島 ↔ 神社島 ↔ 職人島之間彼此串聯
  ["japan-geography", "shrine-goshuin"],
  ["shrine-goshuin", "traditional-crafts"],
  // 語意群島：九邊形外環依序串連，中央為富士山雲端試煉神殿
  ["voice-island", "extent-island"],
  ["extent-island", "conjecture-island"],
  ["conjecture-island", "condition-island"],
  ["condition-island", "time-island"],
  ["time-island", "contrast-island"],
  ["contrast-island", "reason-island"],
  ["reason-island", "keigo-island"],
  ["keigo-island", "onomatopoeia-island"],
  ["onomatopoeia-island", "voice-island"],
  ["keigo-island", "n1-challenge-island"],
];
