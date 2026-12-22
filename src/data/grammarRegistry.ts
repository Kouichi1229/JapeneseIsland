/**
 * 全島文法教材的唯讀索引。
 *
 * 島嶼頁原本各自 import 單島文法；卡拉 OK 回寫與學習路線需要跨島查詢，
 * 因此在純資料層集中一次。這裡只做彙整與查表，不含任何 React 或瀏覽器 API。
 */

import type { GrammarItem } from '../types';
import { islands } from './islands';
import { grammars as kanaGrammars } from './grammars/kana-island';
import { grammars as particleGrammars } from './grammars/particle-island';
import { grammars as verbGrammars } from './grammars/verb-island';
import { grammars as adjectiveGrammars } from './grammars/adjective-island';
import { grammars as reasonGrammars } from './grammars/reason-island';
import { grammars as contrastGrammars } from './grammars/contrast-island';
import { grammars as timeGrammars } from './grammars/time-island';
import { grammars as conditionGrammars } from './grammars/condition-island';
import { grammars as conjectureGrammars } from './grammars/conjecture-island';
import { grammars as extentGrammars } from './grammars/extent-island';
import { grammars as voiceGrammars } from './grammars/voice-island';
import { grammars as onomatopoeiaGrammars } from './grammars/onomatopoeia-island';
import { grammars as keigoGrammars } from './grammars/keigo-island';
import { grammars as challengeGrammars } from './grammars/n1-challenge-island';
import { grammars as okinawaGrammars } from './grammars/okinawa-island';
import { openJlptGrammars } from './grammars/openjlpt';

export const allGrammars: GrammarItem[] = [
  ...kanaGrammars,
  ...particleGrammars,
  ...verbGrammars,
  ...adjectiveGrammars,
  ...reasonGrammars,
  ...contrastGrammars,
  ...timeGrammars,
  ...conditionGrammars,
  ...conjectureGrammars,
  ...extentGrammars,
  ...voiceGrammars,
  ...onomatopoeiaGrammars,
  ...keigoGrammars,
  ...challengeGrammars,
  ...okinawaGrammars,
  ...openJlptGrammars,
];

export { openJlptGrammars };

export const grammarById = new Map(allGrammars.map((grammar) => [grammar.id, grammar]));

const islandNameById = new Map(islands.map((island) => [island.id, island.name]));

export function getGrammarById(id: string): GrammarItem | undefined {
  return grammarById.get(id);
}

export function getIslandName(islandId: string): string {
  return islandNameById.get(islandId) ?? islandId;
}
