/**
 * 讓 `JLI1-` 存檔碼也能帶上戀愛心動島的好感度與收藏。
 *
 * 戀愛島狀態仍以獨立 key `jli-love-island` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 * 舊存檔沒有 `love` 欄位時回傳 `null`，維持完全向下相容。
 */

import {
  getLoveBrowserStorage,
  normalizeLoveState,
  readLoveState,
  type LoveStorageLike,
} from './loveStorage';
import type { LoveSaveState } from '../types';

export interface LoveSavePayload {
  love?: LoveSaveState;
}

export function attachLoveState<T extends object>(
  payload: T,
  storage: LoveStorageLike | null | undefined = getLoveBrowserStorage(),
): T & { love: LoveSaveState } {
  return { ...payload, love: readLoveState(storage) };
}

export function splitLoveState(parsed: unknown): { rest: Record<string, unknown>; love: LoveSaveState | null } {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, love: null };
  const { love, ...rest } = parsed as Record<string, unknown>;
  return {
    rest,
    love: love === undefined ? null : normalizeLoveState(love),
  };
}
