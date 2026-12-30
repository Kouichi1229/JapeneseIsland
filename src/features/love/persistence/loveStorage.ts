/**
 * `jli-love-island` 的 LocalStorage 讀寫與正規化。
 *
 * 本檔是戀愛心動島唯一直接接觸瀏覽器儲存體的模組；不匯入 React。
 * 讀寫失敗（無痕模式、quota、壞資料）一律回退安全值，不拋出例外。
 */

import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import { isLoveFortuneId } from '../../../data/love/omikuji';
import {
  LOVE_DAILY_TALKS,
  LOVE_NPC_IDS,
  type LoveNpcId,
  type LoveNpcState,
  type LoveSaveState,
} from '../types';
import {
  clampLoveAffection,
  createLoveNpcState,
  loveAffectionLevel,
  withLoveNewDay,
} from '../selectors/loveProgress';
import { normalizeLoveKeepsakes } from '../selectors/keepsakes';

export const LOVE_STORAGE_KEY = 'jli-love-island';
/** 存檔碼匯入後通知畫面上的戀愛島元件重新讀取。 */
export const LOVE_UPDATED_EVENT = 'jli-love-updated';

const BOTTLE_IDS = new Set<string>(LOVE_BOTTLE_QUOTES.map((bottle) => bottle.id));
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface LoveStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 以本地時區取得 YYYY-MM-DD，避免 UTC 造成跨日對話次數提早歸零。 */
export function loveTodayKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createMetCharacters(raw: unknown): Record<LoveNpcId, boolean> {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(
    LOVE_NPC_IDS.map((id) => [id, source[id] === true]),
  ) as Record<LoveNpcId, boolean>;
}

export function createDefaultLoveState(today: string = loveTodayKey()): LoveSaveState {
  const npcs = Object.fromEntries(
    LOVE_NPC_IDS.map((id) => [id, createLoveNpcState()]),
  ) as Record<LoveNpcId, LoveNpcState>;
  return {
    version: 1,
    date: today,
    npcs,
    collectedBottleIds: [],
    omikuji: null,
    metCharacters: createMetCharacters(null),
    unlockedKeepsakes: [],
  };
}

function normalizeStringIds(raw: unknown, limit = 64): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string' && id.length > 0))].slice(0, limit);
}

function normalizeNpc(raw: unknown): LoveNpcState {
  if (!raw || typeof raw !== 'object') return createLoveNpcState();
  const source = raw as Partial<LoveNpcState> & Record<string, unknown>;
  const affection = clampLoveAffection(Number(source.affection ?? 0));
  const gifted = normalizeStringIds(source.giftedSouvenirIds);
  const used = Number(source.talksUsedToday ?? 0);
  const talksUsedToday = Number.isFinite(used)
    ? Math.min(LOVE_DAILY_TALKS, Math.max(0, Math.floor(used)))
    : 0;
  return {
    affection,
    level: loveAffectionLevel(affection),
    giftedSouvenirIds: gifted,
    talksUsedToday,
    // 舊存檔沒有這兩個欄位：補空陣列即可，不影響既有好感度與收藏。
    viewedHeartEventIds: normalizeStringIds(source.viewedHeartEventIds),
    recentDailyChatIds: normalizeStringIds(source.recentDailyChatIds, 48),
  };
}

/** 把任何版本的資料正規化；未知 NPC、特產、漂流瓶與籤詩一律丟棄。 */
export function normalizeLoveState(raw: unknown, today: string = loveTodayKey()): LoveSaveState {
  if (!raw || typeof raw !== 'object') return createDefaultLoveState(today);
  const source = raw as Partial<LoveSaveState> & Record<string, unknown>;

  const rawNpcs = (source.npcs ?? {}) as Record<string, unknown>;
  const npcs = Object.fromEntries(
    LOVE_NPC_IDS.map((id) => [id, normalizeNpc(rawNpcs[id])]),
  ) as Record<LoveNpcId, LoveNpcState>;

  const collectedBottleIds = Array.isArray(source.collectedBottleIds)
    ? [...new Set(source.collectedBottleIds.filter((id): id is string => typeof id === 'string' && BOTTLE_IDS.has(id)))]
    : [];

  const rawOmikuji = source.omikuji;
  const omikuji = rawOmikuji
    && typeof rawOmikuji === 'object'
    && typeof (rawOmikuji as { date?: unknown }).date === 'string'
    && DATE_PATTERN.test((rawOmikuji as { date: string }).date)
    && isLoveFortuneId((rawOmikuji as { fortuneId?: unknown }).fortuneId)
    ? { date: (rawOmikuji as { date: string }).date, fortuneId: (rawOmikuji as { fortuneId: string }).fortuneId }
    : null;

  const date = typeof source.date === 'string' && DATE_PATTERN.test(source.date) ? source.date : today;
  // 舊存檔沒有 metCharacters：全部補 false，玩家會重新體驗一次初次見面。
  const metCharacters = createMetCharacters(source.metCharacters);
  // 舊存檔沒有 unlockedKeepsakes：補空陣列，已解鎖的信物不會被誤刪。
  const unlockedKeepsakes = normalizeLoveKeepsakes(source.unlockedKeepsakes);
  return withLoveNewDay({
    version: 1, date, npcs, collectedBottleIds, omikuji, metCharacters, unlockedKeepsakes,
  }, today);
}

export function getLoveBrowserStorage(): LoveStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readLoveState(
  storage: LoveStorageLike | null | undefined = getLoveBrowserStorage(),
  today: string = loveTodayKey(),
): LoveSaveState {
  if (!storage) return createDefaultLoveState(today);
  try {
    const raw = storage.getItem(LOVE_STORAGE_KEY);
    if (!raw) return createDefaultLoveState(today);
    return normalizeLoveState(JSON.parse(raw), today);
  } catch {
    return createDefaultLoveState(today);
  }
}

/** 讀取既有存檔的 `date`（最後一次寫入日期）；不新增欄位或 key。 */
export function readLoveLastVisitDate(
  storage: LoveStorageLike | null | undefined = getLoveBrowserStorage(),
): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LOVE_STORAGE_KEY);
    if (!raw) return null;
    const date = (JSON.parse(raw) as { date?: unknown }).date;
    return typeof date === 'string' && DATE_PATTERN.test(date) ? date : null;
  } catch {
    return null;
  }
}

/** 寫入存檔；失敗回傳 false，呼叫端仍可沿用記憶體狀態。 */
export function writeLoveState(
  state: LoveSaveState,
  storage: LoveStorageLike | null | undefined = getLoveBrowserStorage(),
  today: string = loveTodayKey(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOVE_STORAGE_KEY, JSON.stringify(normalizeLoveState(state, today)));
    return true;
  } catch {
    return false;
  }
}

export function clearLoveState(storage: LoveStorageLike | null | undefined = getLoveBrowserStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(LOVE_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode errors */
  }
}
