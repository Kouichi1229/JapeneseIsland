/**
 * 「心動相簿」CG 解鎖狀態的 LocalStorage 讀寫（獨立 key：`jli_love_unlocked_cgs_v1`）。
 *
 * 本檔是 CG 解鎖唯一直接接觸瀏覽器儲存體的模組；不匯入 React。
 * CG 一律由「選到最心動選項」的劇場高潮明確解鎖；舊存檔（瀏覽器尚未建立
 * 本 key）只在第一次讀取時，依好感度已達的階段一次性補上對應 CG，
 * 之後完全以實際解鎖紀錄為準，選普通／扣分選項不會被誤判為已解鎖。
 * 無痕模式／壞 JSON／quota 一律回退安全值，不拋出例外。
 */

import { LOVE_CG_BY_ID, LOVE_CG_HEART_LEVELS, LOVE_CG_IDS, loveCgId } from '../../../data/love/loveCgs';
import { LOVE_NPC_IDS, type LoveCgSaveState, type LoveNpcId, type LoveSaveState } from '../types';
import { readLoveState } from './loveStorage';

export const LOVE_CG_STORAGE_KEY = 'jli_love_unlocked_cgs_v1';
/** CG 解鎖狀態變動時通知相簿與徽章重新讀取。 */
export const LOVE_CG_UPDATED_EVENT = 'jli-love-cg-updated';

export interface LoveCgStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function getLoveCgBrowserStorage(): LoveCgStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function dispatchLoveCgUpdated(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(LOVE_CG_UPDATED_EVENT));
}

/** 只保留合法 CG ID，去重並依相簿固定順序排序。 */
export function normalizeUnlockedCgIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set(
    raw.filter((id): id is string => typeof id === 'string' && LOVE_CG_BY_ID.has(id)),
  );
  return LOVE_CG_IDS.filter((id) => unique.has(id));
}

/** 把任何版本的資料正規化；未知／壞資料一律丟棄，合法資料原樣保留。 */
export function normalizeLoveCgSaveState(raw: unknown): LoveCgSaveState {
  const source = raw && typeof raw === 'object' ? raw as { unlockedCgIds?: unknown } : {};
  return { version: 1, unlockedCgIds: normalizeUnlockedCgIds(source.unlockedCgIds) };
}

/**
 * 舊存檔一次性遷移：只依「好感度已達 Lv.2～Lv.5」補上對應 CG。
 *
 * 絕對不看 `viewedHeartEventIds`：看過事件不代表走過最心動選項，
 * 若以已觀看推導就會把普通／扣分選項的劇場誤判成已解鎖。
 */
export function loveStateUnlockedCgIds(loveState: LoveSaveState | null | undefined): string[] {
  if (!loveState) return [];
  const ids: string[] = [];
  for (const npcId of LOVE_NPC_IDS as readonly LoveNpcId[]) {
    const npc = loveState.npcs?.[npcId];
    if (!npc) continue;
    for (const level of LOVE_CG_HEART_LEVELS) {
      if (npc.level >= level) ids.push(loveCgId(npcId, level));
    }
  }
  return normalizeUnlockedCgIds(ids);
}

function mergeCgIds(primary: readonly string[], extra: readonly string[]): string[] {
  return normalizeUnlockedCgIds([...primary, ...extra]);
}

function resolveLoveState(
  storage: LoveCgStorageLike | null | undefined,
  loveState: LoveSaveState | null | undefined,
): LoveSaveState | null {
  if (loveState !== undefined) return loveState;
  return readLoveState(storage);
}

function resolveStorage(storage: LoveCgStorageLike | null | undefined): LoveCgStorageLike | null {
  return storage === undefined ? getLoveCgBrowserStorage() : storage;
}

/**
 * 讀取 CG 解鎖狀態。
 *
 * 只有「尚未建立本 key」的舊存檔會在第一次讀取時依好感度遷移一次，
 * 並立刻把結果（即使為空）寫回；之後的讀取一律以實際解鎖紀錄為準。
 * 傳入 `loveState: null` 可停用遷移，適合純讀取／單元測試。
 */
export function readLoveCgSaveState(
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): LoveCgSaveState {
  const target = resolveStorage(storage);
  let raw: string | null = null;
  let stored: LoveCgSaveState = { version: 1, unlockedCgIds: [] };
  if (target) {
    try {
      raw = target.getItem(LOVE_CG_STORAGE_KEY);
      if (raw) stored = normalizeLoveCgSaveState(JSON.parse(raw));
    } catch {
      stored = { version: 1, unlockedCgIds: [] };
    }
  }
  const legacy = raw === null
    ? loveStateUnlockedCgIds(resolveLoveState(storage, loveState))
    : [];
  const synced = mergeCgIds(stored.unlockedCgIds, legacy);
  if (target && (raw === null || synced.length !== stored.unlockedCgIds.length)) {
    try {
      target.setItem(LOVE_CG_STORAGE_KEY, JSON.stringify({ version: 1, unlockedCgIds: synced }));
    } catch {
      /* 無痕模式／quota：仍回傳記憶體結果 */
    }
  }
  return { version: 1, unlockedCgIds: synced };
}

export function getUnlockedLoveCgs(
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): string[] {
  return readLoveCgSaveState(storage, loveState).unlockedCgIds;
}

export function writeLoveCgState(
  value: LoveCgSaveState | null,
  storage?: LoveCgStorageLike | null,
): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    if (!value) {
      target.removeItem(LOVE_CG_STORAGE_KEY);
      return true;
    }
    target.setItem(LOVE_CG_STORAGE_KEY, JSON.stringify(normalizeLoveCgSaveState(value)));
    return true;
  } catch {
    return false;
  }
}

export function clearLoveCgState(storage?: LoveCgStorageLike | null): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.removeItem(LOVE_CG_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode errors */
  }
}

/** 解鎖單張 CG；回傳是否為首次解鎖（已解鎖或非法 ID 皆回傳 false）。 */
export function unlockLoveCg(
  cgId: string,
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): boolean {
  if (!LOVE_CG_BY_ID.has(cgId)) return false;
  const current = readLoveCgSaveState(storage, loveState);
  if (current.unlockedCgIds.includes(cgId)) return false;
  writeLoveCgState({ version: 1, unlockedCgIds: [...current.unlockedCgIds, cgId] }, storage);
  dispatchLoveCgUpdated();
  return true;
}

export function isLoveCgUnlocked(
  cgId: string,
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): boolean {
  return getUnlockedLoveCgs(storage, loveState).includes(cgId);
}

/**
 * 除錯用：清除單一角色 Lv.2～Lv.5 的 CG 解鎖紀錄，讓該角色能從頭重看心動劇場。
 *
 * 呼叫端必須傳入「已重置」的戀愛存檔，否則 `readLoveCgSaveState` 會依舊好感度
 * 把剛刪掉的 CG 自動補回來。回傳清除後仍保留的 CG 清單。
 */
export function removeLoveNpcUnlockedCgs(
  npcId: LoveNpcId,
  storage?: LoveCgStorageLike | null,
  loveState?: LoveSaveState | null,
): string[] {
  const current = readLoveCgSaveState(storage, loveState).unlockedCgIds;
  const npcCgIds = new Set<string>(LOVE_CG_HEART_LEVELS.map((level) => loveCgId(npcId, level)));
  const kept = current.filter((id) => !npcCgIds.has(id));
  if (kept.length === current.length) return current;
  writeLoveCgState({ version: 1, unlockedCgIds: kept }, storage);
  dispatchLoveCgUpdated();
  return kept;
}
