/**
 * 單字冒險島存檔讀寫（唯一接觸 localStorage 的模組）。
 *
 * 讀寫失敗（無痕模式、quota、壞 JSON）一律回退預設存檔並回傳布林值，
 * 不拋出例外，也不碰任何既有存檔鍵。
 */
import { VOCAB_RPG_STORAGE_KEY } from '../../../data/vocabRpg/constants';
import { getVocabRpgStorage, type VocabRpgStorageLike } from './storageAccess';
import { createDefaultSave, progressMigration } from './progressMigration';
import type { VocabRpgSaveData } from '../types';

export function readVocabRpgSave(
  storage: VocabRpgStorageLike | null = getVocabRpgStorage(),
): VocabRpgSaveData {
  if (!storage) return createDefaultSave();
  try {
    const stored = storage.getItem(VOCAB_RPG_STORAGE_KEY);
    if (!stored) return createDefaultSave();
    return progressMigration(JSON.parse(stored) as unknown);
  } catch {
    return createDefaultSave();
  }
}

export function writeVocabRpgSave(
  save: VocabRpgSaveData,
  storage: VocabRpgStorageLike | null = getVocabRpgStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(VOCAB_RPG_STORAGE_KEY, JSON.stringify(progressMigration(save)));
    return true;
  } catch {
    return false;
  }
}

/** 章節錯題陣列（去重、最新在後、上限由遷移邏輯裁切）。 */
export function withWrongWords(
  save: VocabRpgSaveData,
  chapterId: string,
  wordIds: readonly string[],
): VocabRpgSaveData {
  const existing = save.chapterWrongWordIds[chapterId] ?? [];
  const merged = [...new Set([...existing, ...wordIds])];
  return {
    ...save,
    chapterWrongWordIds: { ...save.chapterWrongWordIds, [chapterId]: merged },
  };
}

export function withoutWrongWords(
  save: VocabRpgSaveData,
  chapterId: string,
  wordIds: readonly string[],
): VocabRpgSaveData {
  const remove = new Set(wordIds);
  const next = (save.chapterWrongWordIds[chapterId] ?? []).filter((id) => !remove.has(id));
  return {
    ...save,
    chapterWrongWordIds: { ...save.chapterWrongWordIds, [chapterId]: next },
  };
}
