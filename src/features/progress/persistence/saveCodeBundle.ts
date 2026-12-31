/**
 * `JLI1-` 存檔碼的領域 adapter 組裝層。
 *
 * 各領域狀態（沖繩、戀愛、名片、文化、單字 RPG）仍存在各自的 LocalStorage key；
 * 這裡只負責在匯出時把選填欄位掛上、匯入時拆回各自 key。`jli-progress` 的
 * 核心結構完全不變，因此舊存檔與舊存檔碼都能照常讀取。
 *
 * 所有函式皆可注入 storage，方便在 node 環境以記憶體儲存體做單元測試。
 */

import {
  attachVocabRpgState,
  splitVocabRpgState,
  writeVocabRpgState,
} from '../../vocabRpg/persistence/saveCodeAdapter';
import type { VocabRpgStorageLike } from '../../vocabRpg/persistence/storageAccess';
import type { VocabRpgSaveData } from '../../vocabRpg/types';
import { attachCultureState, splitCultureState, writeCultureState } from '../../culture/adapters/saveCodeAdapter';
import type { CultureStorageLike } from '../../culture/persistence/cultureStorage';
import type { CultureProgress } from '../../culture/types';
import { attachLoveState, splitLoveState } from '../../love/persistence/loveSaveAdapter';
import {
  attachLoveCgState,
  splitLoveCgState,
  writeLoveCgState,
} from '../../love/persistence/loveCgSaveAdapter';
import {
  LOVE_CG_UPDATED_EVENT,
  type LoveCgStorageLike,
} from '../../love/persistence/loveCgStorage';
import {
  attachLoveProfileState,
  splitLoveProfileState,
  writeLoveProfileState,
} from '../../love/persistence/loveProfileSaveAdapter';
import type { LoveProfileStorageLike } from '../../love/persistence/loveProfileStorage';
import { LOVE_UPDATED_EVENT, writeLoveState, type LoveStorageLike } from '../../love/persistence/loveStorage';
import type { LoveCgSaveState, LovePlayerProfile, LoveSaveState } from '../../love/types';
import { attachOkinawaState, splitOkinawaState } from '../../okinawa/adapters/saveCodeAdapter';
import { OKINAWA_UPDATED_EVENT } from '../../okinawa/constants';
import { writeOkinawaState, type OkinawaStorageLike } from '../../okinawa/persistence/okinawaStorage';
import type { OkinawaSaveState } from '../../okinawa/types';

export interface SaveCodeStorages {
  okinawa?: OkinawaStorageLike | null;
  love?: LoveStorageLike | null;
  loveProfile?: LoveProfileStorageLike | null;
  loveCgs?: LoveCgStorageLike | null;
  culture?: CultureStorageLike | null;
  vocabRpg?: VocabRpgStorageLike | null;
}

export interface SplitModuleStates {
  rest: Record<string, unknown>;
  okinawa: OkinawaSaveState | null;
  love: LoveSaveState | null;
  loveProfile: LovePlayerProfile | null;
  loveProfilePresent: boolean;
  loveCgs: LoveCgSaveState | null;
  loveCgsPresent: boolean;
  culture: CultureProgress | null;
  vocabRpg: VocabRpgSaveData | null;
}

function dispatch(eventName: string): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(eventName));
}

/** 匯出用：依序把各領域狀態附在進度物件上（選填欄位，不寫入 `jli-progress`）。 */
export function attachAllModuleStates<T extends object>(
  payload: T,
  storages: SaveCodeStorages = {},
): T & {
  okinawa: OkinawaSaveState;
  love: LoveSaveState;
  loveProfile: LovePlayerProfile | null;
  loveCgs: LoveCgSaveState;
  culture: CultureProgress;
  vocabRpg: VocabRpgSaveData;
} {
  const withOkinawa = attachOkinawaState(payload, storages.okinawa);
  const withLove = attachLoveState(withOkinawa, storages.love);
  const withProfile = attachLoveProfileState(withLove, storages.loveProfile);
  const withCgs = attachLoveCgState(withProfile, storages.loveCgs);
  const withCulture = attachCultureState(withCgs, storages.culture);
  return attachVocabRpgState(withCulture, storages.vocabRpg);
}

/** 匯入用：把各領域選填欄位從進度資料中拆出來；缺欄位時對應值為 `null`。 */
export function splitAllModuleStates(parsed: unknown): SplitModuleStates {
  const okinawaSplit = splitOkinawaState(parsed);
  const loveSplit = splitLoveState(okinawaSplit.rest);
  const profileSplit = splitLoveProfileState(loveSplit.rest);
  const cgSplit = splitLoveCgState(profileSplit.rest);
  const cultureSplit = splitCultureState(cgSplit.rest);
  const vocabSplit = splitVocabRpgState(cultureSplit.rest);
  return {
    rest: vocabSplit.rest,
    okinawa: okinawaSplit.okinawa,
    love: loveSplit.love,
    loveProfile: profileSplit.profile,
    loveProfilePresent: profileSplit.present,
    loveCgs: cgSplit.cgs,
    loveCgsPresent: cgSplit.present,
    culture: cultureSplit.culture,
    vocabRpg: vocabSplit.vocabRpg,
  };
}

/**
 * 匯入後寫回各自獨立 key（覆蓋模式）。
 * 缺欄位的舊存檔碼不會覆蓋本機既有資料；壞資料已在 split 階段回到安全預設值。
 */
export function persistSplitModuleStates(
  states: SplitModuleStates,
  storages: SaveCodeStorages = {},
): void {
  if (states.okinawa) {
    writeOkinawaState(states.okinawa, storages.okinawa);
    dispatch(OKINAWA_UPDATED_EVENT);
  }
  if (states.love) {
    writeLoveState(states.love, storages.love);
    dispatch(LOVE_UPDATED_EVENT);
  }
  if (states.loveProfilePresent) {
    writeLoveProfileState(states.loveProfile, storages.loveProfile);
  }
  if (states.loveCgsPresent) {
    writeLoveCgState(states.loveCgs, storages.loveCgs);
    dispatch(LOVE_CG_UPDATED_EVENT);
  }
  if (states.culture) {
    writeCultureState(states.culture, storages.culture);
  }
  if (states.vocabRpg) {
    writeVocabRpgState(states.vocabRpg, storages.vocabRpg);
  }
}
