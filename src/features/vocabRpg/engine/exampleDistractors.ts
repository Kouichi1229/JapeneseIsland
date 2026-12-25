/**
 * 例句填空的誘答挑選：不再依賴中文提示膠囊，改以「詞性 + 語意類別」雙軸排序，
 * 讓錯誤選項放進空格後文法與語意都明顯不通，全場只剩唯一正解。
 *
 * 排序權重：詞性不同（2 分）＋語意類別不同（1 分）。詞性不同優先，
 * 因此即使題庫語意分類大量落在 `other`，也不會挑到同詞性的同類單字。
 * 全部為純函式，同一組輸入與 seed 會回傳相同順序。
 */
import type { VocabRpgWord } from '../../../data/vocabRpg/types';
import { semanticCategoryOf } from '../../../data/vocabRpg/semanticCategories';
import { OPTION_COUNT } from '../../../data/vocabRpg/constants';
import { partOfSpeechOf } from './wordHints';

/** 文法層級歸類：動詞三態在空格裡可互換，因此合併成同一個家族。 */
export type VocabPosFamily = 'noun' | 'verb' | 'adjective' | 'adverb';

export function posFamilyOf(word: VocabRpgWord): VocabPosFamily {
  const pos = partOfSpeechOf(word);
  if (pos === 'noun') return 'noun';
  if (pos === 'adverb') return 'adverb';
  if (pos === 'i_adjective' || pos === 'na_adjective') return 'adjective';
  return 'verb';
}

function stableOffset(seed: string, length: number): number {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 1000003;
  }
  return hash % length;
}

function rotated<T>(list: readonly T[], seed: string): T[] {
  if (list.length === 0) return [];
  const offset = stableOffset(seed, list.length);
  return [...list.slice(offset), ...list.slice(0, offset)];
}

/** 0 = 同詞性同類別（最後手段），3 = 不同詞性且不同類別（首選）。 */
function distractorScore(word: VocabRpgWord, candidate: VocabRpgWord): number {
  const familyDifferent = posFamilyOf(candidate) !== posFamilyOf(word) ? 2 : 0;
  const categoryDifferent = semanticCategoryOf(candidate) !== semanticCategoryOf(word) ? 1 : 0;
  return familyDifferent + categoryDifferent;
}

/**
 * 依「詞性不同且類別不同 → 詞性不同 → 類別不同 → 皆相同」的順序回傳誘答候選。
 * 呼叫端負責取前 N 個、去除與正解同表記的選項並洗牌。
 */
export function exampleDistractorCandidates(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
): VocabRpgWord[] {
  const buckets: VocabRpgWord[][] = [[], [], [], []];
  for (const candidate of pool) {
    if (candidate.id === word.id || candidate.word === word.word) continue;
    buckets[distractorScore(word, candidate)].push(candidate);
  }
  return [
    ...rotated(buckets[3], `${word.id}:both`),
    ...rotated(buckets[2], `${word.id}:pos`),
    ...rotated(buckets[1], `${word.id}:category`),
    ...rotated(buckets[0], `${word.id}:fallback`),
  ];
}

/** 例句填空題實際採用的三個誘答（去重且不含正解）。 */
export function pickExampleDistractors(
  word: VocabRpgWord,
  pool: readonly VocabRpgWord[],
  count = OPTION_COUNT - 1,
): VocabRpgWord[] {
  const picked: VocabRpgWord[] = [];
  const used = new Set<string>([word.word]);
  for (const candidate of exampleDistractorCandidates(word, pool)) {
    if (used.has(candidate.word)) continue;
    used.add(candidate.word);
    picked.push(candidate);
    if (picked.length >= count) break;
  }
  return picked;
}
