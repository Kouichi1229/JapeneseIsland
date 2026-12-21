/**
 * 卡拉 OK 逐句通過證據與文法回寫的純函式。
 *
 * 模式 A（朗讀）：句分 ≥ VOICE_PASS_THRESHOLD 即整句通過。
 * 模式 B（下落音遊）：該句譜面卡擊中率 ≥ 50% 即通過。
 * 判定窗、空打規則與計分公式都不在這裡改動，只記錄「哪一句通過」。
 */

import type { KaraokeSong } from '../../../data/karaokeSongs';
import type { FallingNote, PlayMode } from './karaokeTypes';
import { VOICE_PASS_THRESHOLD } from './karaokeVoice';

export const RHYTHM_LINE_PASS_RATIO = 0.5;

export type KaraokeLineEvidence = {
  wordsHit: number;
  /** 模式 B：各句已擊中的譜面卡數 */
  lineHits: Record<number, number>;
  /** 模式 A：各句是否已達發音門檻 */
  linePassed: Record<number, boolean>;
};

export function createKaraokeLineEvidence(): KaraokeLineEvidence {
  return { wordsHit: 0, lineHits: {}, linePassed: {} };
}

export function isVoiceScorePassed(score: number): boolean {
  return score >= VOICE_PASS_THRESHOLD;
}

export function isRhythmLinePassed(hits: number, totalNotes: number): boolean {
  if (totalNotes <= 0) return false;
  return hits / totalNotes >= RHYTHM_LINE_PASS_RATIO;
}

export function recordVoiceLinePass(evidence: KaraokeLineEvidence, lineIndex: number): void {
  evidence.linePassed[lineIndex] = true;
}

export function recordRhythmLineHit(evidence: KaraokeLineEvidence, lineIndex: number): void {
  evidence.lineHits[lineIndex] = (evidence.lineHits[lineIndex] ?? 0) + 1;
}

export function countChartNotesByLine(chart: FallingNote[]): Record<number, number> {
  const totals: Record<number, number> = {};
  for (const note of chart) {
    totals[note.lineIndex] = (totals[note.lineIndex] ?? 0) + 1;
  }
  return totals;
}

/** 回傳本場通過的句索引；0 分整場不會有任何通過句。 */
export function resolvePassedLines(
  song: KaraokeSong | null,
  chart: FallingNote[],
  evidence: KaraokeLineEvidence,
  mode: PlayMode,
): number[] {
  if (!song) return [];
  const passed: number[] = [];
  if (mode === 'voice') {
    song.lines.forEach((_, lineIndex) => {
      if (evidence.linePassed[lineIndex]) passed.push(lineIndex);
    });
    return passed;
  }
  const totals = countChartNotesByLine(chart);
  song.lines.forEach((_, lineIndex) => {
    if (isRhythmLinePassed(evidence.lineHits[lineIndex] ?? 0, totals[lineIndex] ?? 0)) {
      passed.push(lineIndex);
    }
  });
  return passed;
}

/** 只收集「通過句」上真正有對映的 grammarId，並去重。 */
export function collectPassedGrammarIds(
  song: KaraokeSong | null,
  chart: FallingNote[],
  evidence: KaraokeLineEvidence,
  mode: PlayMode,
): string[] {
  if (!song) return [];
  const passed = new Set(resolvePassedLines(song, chart, evidence, mode));
  const grammarIds: string[] = [];
  song.lines.forEach((line, lineIndex) => {
    if (!passed.has(lineIndex)) return;
    for (const capsule of line.capsules) {
      if (capsule.grammarId && !grammarIds.includes(capsule.grammarId)) {
        grammarIds.push(capsule.grammarId);
      }
    }
  });
  return grammarIds;
}

export type KaraokeGrammarHighlight = {
  id: string;
  pattern: string;
  islandId: string;
  islandName: string;
  newlyLit: boolean;
};

export type GrammarLookup = (id: string) => { pattern: string; islandId: string; islandName: string } | undefined;

/** 把本場通過的 grammarId 轉成結算畫面要顯示的資料；查不到的 id 直接略過。 */
export function buildGrammarHighlights(
  grammarIds: string[],
  completedGrammarIds: string[],
  lookup: GrammarLookup,
): KaraokeGrammarHighlight[] {
  const alreadyLit = new Set(completedGrammarIds);
  const highlights: KaraokeGrammarHighlight[] = [];
  for (const id of grammarIds) {
    const grammar = lookup(id);
    if (!grammar) continue;
    highlights.push({ id, ...grammar, newlyLit: !alreadyLit.has(id) });
  }
  return highlights;
}
