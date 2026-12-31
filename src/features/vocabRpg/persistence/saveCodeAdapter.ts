/**
 * 讓 `JLI1-` 存檔碼也能帶上單字冒險島的裝備、道具、星數與錯題。
 *
 * 單字 RPG 狀態仍以獨立 key `jli_vocab_rpg_v1` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 * 舊存檔碼沒有 `vocabRpg` 欄位時回傳 `null`，代表維持本機既有資料不覆蓋。
 */

import { getVocabRpgStorage, type VocabRpgStorageLike } from './storageAccess';
import { progressMigration } from './progressMigration';
import { readVocabRpgSave, writeVocabRpgSave } from './storage';
import type { VocabRpgSaveData } from '../types';

export const VOCAB_RPG_UPDATED_EVENT = 'jli-vocab-rpg-updated';

export interface VocabRpgSavePayload {
  vocabRpg?: VocabRpgSaveData;
}

/** 匯出用：把目前單字 RPG 存檔附加到任意進度物件上。 */
export function attachVocabRpgState<T extends object>(
  payload: T,
  storage: VocabRpgStorageLike | null | undefined = getVocabRpgStorage(),
): T & { vocabRpg: VocabRpgSaveData } {
  return { ...payload, vocabRpg: readVocabRpgSave(storage) };
}

/**
 * 匯入用：把 `vocabRpg` 欄位從進度資料中拆出來；其餘欄位原封不動。
 * 欄位存在但格式異常時，一律經 `progressMigration` 回到安全預設值。
 */
export function splitVocabRpgState(
  parsed: unknown,
): { rest: Record<string, unknown>; vocabRpg: VocabRpgSaveData | null } {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, vocabRpg: null };
  const { vocabRpg, ...rest } = parsed as Record<string, unknown>;
  return {
    rest,
    vocabRpg: vocabRpg === undefined ? null : progressMigration(vocabRpg),
  };
}

/** 匯入後寫回獨立 key，並通知已掛載的 RPG 畫面重新載入。 */
export function writeVocabRpgState(
  save: VocabRpgSaveData,
  storage: VocabRpgStorageLike | null | undefined = getVocabRpgStorage(),
): boolean {
  if (!writeVocabRpgSave(save, storage)) return false;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(VOCAB_RPG_UPDATED_EVENT));
  }
  return true;
}
