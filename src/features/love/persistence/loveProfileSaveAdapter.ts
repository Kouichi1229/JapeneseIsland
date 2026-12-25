/**
 * 讓 `JLI1-` 存檔碼也能帶上戀愛島主人翁名片（名字與稱呼後綴）。
 *
 * 名片仍以獨立 key `love_island_player_profile` 為準；匯出時暫時附在進度物件上，
 * 匯入時再拆回獨立 key，因此 `jli-progress` 的結構完全不變。
 * 舊存檔碼沒有 `loveProfile` 欄位時 `present` 為 false，代表維持本機既有名片。
 */

import {
  clearLovePlayerProfile,
  getLoveProfileBrowserStorage,
  normalizeLovePlayerProfile,
  readLovePlayerProfile,
  writeLovePlayerProfile,
  type LoveProfileStorageLike,
} from './loveProfileStorage';
import type { LovePlayerProfile } from '../types';

export interface LoveProfileSavePayload {
  loveProfile?: LovePlayerProfile | null;
}

export interface SplitLoveProfileResult {
  rest: Record<string, unknown>;
  profile: LovePlayerProfile | null;
  /** 存檔碼是否帶了 `loveProfile` 欄位；false 時不得覆蓋本機名片。 */
  present: boolean;
}

/** 匯出用：把目前名片附加到任意進度物件上（尚未設定名片時為 null）。 */
export function attachLoveProfileState<T extends object>(
  payload: T,
  storage: LoveProfileStorageLike | null | undefined = getLoveProfileBrowserStorage(),
): T & { loveProfile: LovePlayerProfile | null } {
  return { ...payload, loveProfile: readLovePlayerProfile(storage) };
}

/**
 * 匯入用：把 `loveProfile` 欄位從進度資料中拆出來；其餘欄位原封不動。
 * 欄位存在但格式異常（缺名字等）時視為 `null`，即清除本機名片回到安全預設稱呼。
 */
export function splitLoveProfileState(parsed: unknown): SplitLoveProfileResult {
  if (!parsed || typeof parsed !== 'object') return { rest: {}, profile: null, present: false };
  const { loveProfile, ...rest } = parsed as Record<string, unknown>;
  return {
    rest,
    profile: loveProfile === undefined ? null : normalizeLovePlayerProfile(loveProfile),
    present: loveProfile !== undefined,
  };
}

/** 匯入後寫回獨立 key；`null` 代表清除名片。 */
export function writeLoveProfileState(
  profile: LovePlayerProfile | null,
  storage: LoveProfileStorageLike | null | undefined = getLoveProfileBrowserStorage(),
): boolean {
  if (!profile) {
    clearLovePlayerProfile(storage);
    return true;
  }
  return writeLovePlayerProfile(profile, storage);
}
