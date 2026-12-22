/**
 * 結算與文法點亮（純函式）。
 *
 * 結算一次算出答對數、總分、金幣與本輪點亮文法；點亮狀態比照卡啦 OK 結算，
 * 以作答前的 completedGrammarIds 快照區分「新點亮／已點亮」。
 */

import type { ParticleAnswerRecord } from './scoring';

export interface ParticleRoundSummary {
  totalQuestions: number;
  /** 答對題數（含第二次答對）。 */
  correctCount: number;
  firstTryCorrectCount: number;
  totalScore: number;
  coins: number;
  /** 本輪點亮的 grammarId（去重，已排除 を／へ 等無條目者）。 */
  grammarIds: string[];
  /** 8 題全部第一次就答對。 */
  perfect: boolean;
}

export function summarizeParticleRound(
  records: readonly ParticleAnswerRecord[],
  totalQuestions: number,
): ParticleRoundSummary {
  const grammarIds: string[] = [];
  let totalScore = 0;
  let coins = 0;
  let firstTryCorrectCount = 0;
  for (const record of records) {
    totalScore += record.score;
    coins += record.coins;
    if (record.attempt === 1) firstTryCorrectCount += 1;
    if (record.grammarId && !grammarIds.includes(record.grammarId)) {
      grammarIds.push(record.grammarId);
    }
  }
  return {
    totalQuestions,
    correctCount: records.length,
    firstTryCorrectCount,
    totalScore,
    coins,
    grammarIds,
    perfect: totalQuestions > 0 && firstTryCorrectCount === totalQuestions,
  };
}

export interface ParticleGrammarHighlight {
  id: string;
  pattern: string;
  islandId: string;
  islandName: string;
  newlyLit: boolean;
}

export type ParticleGrammarLookup = (
  id: string,
) => { pattern: string; islandId: string; islandName: string } | undefined;

/** 把本輪點亮的 grammarId 轉成結算畫面資料；查不到的 id 直接略過。 */
export function buildParticleGrammarHighlights(
  grammarIds: readonly string[],
  completedGrammarIds: readonly string[],
  lookup: ParticleGrammarLookup,
): ParticleGrammarHighlight[] {
  const alreadyLit = new Set(completedGrammarIds);
  const highlights: ParticleGrammarHighlight[] = [];
  for (const id of grammarIds) {
    const grammar = lookup(id);
    if (!grammar) continue;
    highlights.push({ id, ...grammar, newlyLit: !alreadyLit.has(id) });
  }
  return highlights;
}
