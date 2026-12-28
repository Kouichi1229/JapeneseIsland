/**
 * 戰鬥畫面的振假名標註規則（純函式）。
 *
 * 只有「例句填空（example）」題可以顯示讀音：正解是日文單字，讀音只是輔助朗讀。
 * 「讀音題（reading）」的正解就是假名讀音、「假名→漢字（kanji_reverse）」的正解是漢字表記，
 * 兩者再標一次讀音就等於直接把答案寫在題幹上，因此一律不顯示。
 */
import type { VocabQuestion } from '../types';

export interface FuriganaHintInput {
  /** 玩家是否裝備「振假名放大鏡」。 */
  enabled: boolean;
  /** 神域盲測關卡：即使裝備道具也不顯示讀音。 */
  blindTest: boolean;
  question: VocabQuestion | null | undefined;
  /** 字典裡的平假名讀音。 */
  reading: string | null | undefined;
}

export function battleFurigana({
  enabled,
  blindTest,
  question,
  reading,
}: FuriganaHintInput): string | null {
  if (!enabled || blindTest || !question) return null;
  if (question.kind !== 'example') return null;
  return reading ?? null;
}
