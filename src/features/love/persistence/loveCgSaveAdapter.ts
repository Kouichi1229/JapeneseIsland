/**
 * 讓 `JLI1-` 存檔碼也能帶上「心動相簿」的 CG 解鎖紀錄。
 *
 * CG 解鎖仍以獨立 key `jli_love_unlocked_cgs_v1` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 * 舊存檔碼沒有 `loveCgs` 欄位時 `present` 為 false，不得覆蓋本機既有紀錄。
 */

import {
  normalizeUnlockedCgIds,
  readLoveCgSaveState,
  type LoveCgStorageLike,
} from './loveCgStorage';
import type { LoveCgSaveState, LoveSaveState } from '../types';

export { writeLoveCgState } from './loveCgStorage';

export interface LoveCgSavePayload {
  loveCgs?: LoveCgSaveState;
}

export interface SplitLoveCgResult {
  rest: Record<string, unknown>;
  cgs: LoveCgSaveState | null;
  /** 存檔碼是否帶了 `loveCgs` 欄位；false 時不得覆蓋本機紀錄。 */
  present: boolean;
}

/** 匯出用：把目前 CG 解鎖紀錄附加到任意進度物件上。 */
export function attachLoveCgState<T extends object>(
  payload: T,
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): T & { loveCgs: LoveCgSaveState } {
  return { ...payload, loveCgs: readLoveCgSaveState(storage, loveState) };
}

/** 匯入用：把 `loveCgs` 拆出來；其餘欄位原封不動。壞資料回到安全預設值。 */
export function splitLoveCgState(parsed: unknown): SplitLoveCgResult {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, cgs: null, present: false };
  const { loveCgs, ...rest } = parsed as Record<string, unknown>;
  if (loveCgs === undefined) return { rest, cgs: null, present: false };
  const source = loveCgs && typeof loveCgs === 'object' ? loveCgs as { unlockedCgIds?: unknown } : {};
  return { rest, cgs: { version: 1, unlockedCgIds: normalizeUnlockedCgIds(source.unlockedCgIds) }, present: true };
}
