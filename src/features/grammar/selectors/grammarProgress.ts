/**
 * 以 `grammars` 資料的 `islandId` 分組，計算每座島已點亮／總文法數。
 *
 * 只依賴文法索引與 `completedGrammarIds`，不讀存檔、不含 UI。
 */

import { allGrammars } from '../../../data/grammarRegistry';

export type IslandGrammarCount = { lit: number; total: number };

export function countGrammarByIsland(completedGrammarIds: string[]): Record<string, IslandGrammarCount> {
  const completed = new Set(completedGrammarIds);
  const counts: Record<string, IslandGrammarCount> = {};
  for (const grammar of allGrammars) {
    const entry = counts[grammar.islandId] ?? { lit: 0, total: 0 };
    entry.total += 1;
    if (completed.has(grammar.id)) entry.lit += 1;
    counts[grammar.islandId] = entry;
  }
  return counts;
}

export function islandGrammarCount(islandId: string, completedGrammarIds: string[]): IslandGrammarCount {
  const completed = new Set(completedGrammarIds);
  let lit = 0;
  let total = 0;
  for (const grammar of allGrammars) {
    if (grammar.islandId !== islandId) continue;
    total += 1;
    if (completed.has(grammar.id)) lit += 1;
  }
  return total > 0 ? { lit, total } : { lit: 0, total: 0 };
}
