/**
 * 讓既有的 `JLI1-` 存檔碼也能帶上沖繩旅行島狀態。
 *
 * 沖繩狀態仍以獨立 key `jli-okinawa` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 */

import {
  getOkinawaBrowserStorage,
  normalizeOkinawaState,
  readOkinawaState,
  type OkinawaStorageLike,
} from '../persistence/okinawaStorage';
import type { OkinawaSaveState } from '../types';

export interface OkinawaSavePayload {
  okinawa?: OkinawaSaveState;
}

/** 匯出用：把目前沖繩狀態附加到任意進度物件上。 */
export function attachOkinawaState<T extends object>(
  payload: T,
  storage: OkinawaStorageLike | null | undefined = getOkinawaBrowserStorage(),
): T & { okinawa: OkinawaSaveState } {
  return { ...payload, okinawa: readOkinawaState(storage) };
}

/** 匯入用：把 `okinawa` 欄位從進度資料中拆出來；其餘欄位原封不動。 */
export function splitOkinawaState(parsed: unknown): { rest: Record<string, unknown>; okinawa: OkinawaSaveState | null } {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, okinawa: null };
  const { okinawa, ...rest } = parsed as Record<string, unknown>;
  return {
    rest,
    okinawa: okinawa === undefined ? null : normalizeOkinawaState(okinawa),
  };
}
