/**
 * `jli_love_casual_chat_history_v1` 的 LocalStorage 讀寫與跨日輪替。
 *
 * 與好感度存檔 `jli-love-island` 完全分離：純閒聊不消耗每日對話次數、
 * 也不寫入既有存檔結構，壞資料或無痕模式一律回退安全預設值。
 * 元件只能經由本模組讀寫，不得直接碰 `localStorage`。
 */
import { LOVE_NPC_IDS, type LoveNpcId } from '../types';
import type { LoveCasualChatHistory, LoveCasualChatNpcHistory } from '../types';
import { loveTodayKey } from './loveStorage';
import { LOVE_CASUAL_TODAY_LIMIT, loveCasualDayDiff } from '../selectors/casualChatSelector';

export const LOVE_CASUAL_STORAGE_KEY = 'jli_love_casual_chat_history_v1';
export const LOVE_CASUAL_UPDATED_EVENT = 'jli-love-casual-updated';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface LoveCasualStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function normalizeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string' && id.length > 0))]
    .slice(0, LOVE_CASUAL_TODAY_LIMIT);
}

function normalizeNpc(raw: unknown): LoveCasualChatNpcHistory | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Partial<LoveCasualChatNpcHistory> & Record<string, unknown>;
  const lastSeenDate = typeof source.lastSeenDate === 'string' && DATE_PATTERN.test(source.lastSeenDate)
    ? source.lastSeenDate
    : '';
  const lastId = typeof source.lastId === 'string' ? source.lastId : '';
  const todayIds = normalizeIds(source.todayIds);
  const yesterdayIds = normalizeIds(source.yesterdayIds);
  if (!lastId && todayIds.length === 0 && !lastSeenDate) return null;
  const streak = Number(source.streak);
  return {
    lastId,
    todayIds,
    yesterdayIds,
    streak: Number.isFinite(streak) ? Math.min(3650, Math.max(0, Math.floor(streak))) : 0,
    lastSeenDate,
  };
}

export function createEmptyLoveCasualHistory(today: string = loveTodayKey()): LoveCasualChatHistory {
  return { version: 1, date: today, npcs: {} };
}

/** 把任何版本的資料正規化；未知角色與重複句子一律丟棄。 */
export function normalizeLoveCasualHistory(
  raw: unknown,
  today: string = loveTodayKey(),
): LoveCasualChatHistory {
  if (!raw || typeof raw !== 'object') return createEmptyLoveCasualHistory(today);
  const source = raw as Partial<LoveCasualChatHistory> & Record<string, unknown>;
  const rawNpcs = (source.npcs ?? {}) as Record<string, unknown>;
  const npcs: Partial<Record<LoveNpcId, LoveCasualChatNpcHistory>> = {};
  for (const npcId of LOVE_NPC_IDS) {
    const history = normalizeNpc(rawNpcs[npcId]);
    if (history) npcs[npcId] = history;
  }
  const date = typeof source.date === 'string' && DATE_PATTERN.test(source.date) ? source.date : today;
  return { version: 1, date, npcs };
}

export function getLoveCasualBrowserStorage(): LoveCasualStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readLoveCasualHistory(
  storage: LoveCasualStorageLike | null | undefined = getLoveCasualBrowserStorage(),
  today: string = loveTodayKey(),
): LoveCasualChatHistory {
  if (!storage) return createEmptyLoveCasualHistory(today);
  try {
    const raw = storage.getItem(LOVE_CASUAL_STORAGE_KEY);
    if (!raw) return createEmptyLoveCasualHistory(today);
    return normalizeLoveCasualHistory(JSON.parse(raw), today);
  } catch {
    return createEmptyLoveCasualHistory(today);
  }
}

export function writeLoveCasualHistory(
  history: LoveCasualChatHistory,
  storage: LoveCasualStorageLike | null | undefined = getLoveCasualBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOVE_CASUAL_STORAGE_KEY, JSON.stringify(normalizeLoveCasualHistory(history, history.date)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(LOVE_CASUAL_UPDATED_EVENT));
    }
    return true;
  } catch {
    return false;
  }
}

export function clearLoveCasualHistory(
  storage: LoveCasualStorageLike | null | undefined = getLoveCasualBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(LOVE_CASUAL_STORAGE_KEY);
  } catch {
    /* ignore private mode / quota errors */
  }
}

/**
 * 跨日輪替：把昨天的今日紀錄搬到 `yesterdayIds`（嚴格排除用），清空 `todayIds`。
 * 隔了兩天以上才回來時，舊紀錄沒有排除價值，直接清空。
 */
function rolloverToToday(history: LoveCasualChatHistory, today: string): LoveCasualChatHistory {
  if (history.date === today) return history;
  const carryOver = loveCasualDayDiff(history.date, today) === 1;
  const npcs: Partial<Record<LoveNpcId, LoveCasualChatNpcHistory>> = {};
  for (const [npcId, npc] of Object.entries(history.npcs)) {
    if (!npc) continue;
    npcs[npcId as LoveNpcId] = {
      ...npc,
      todayIds: [],
      yesterdayIds: carryOver ? npc.todayIds : [],
    };
  }
  return { version: 1, date: today, npcs };
}

/** 連續登入天數：同一天重複聊天不累加，隔天報到 +1，斷線後重新從 1 起算。 */
function nextStreak(previous: LoveCasualChatNpcHistory | undefined, today: string): number {
  if (!previous) return 1;
  if (previous.lastSeenDate === today) return Math.max(1, previous.streak);
  return loveCasualDayDiff(previous.lastSeenDate, today) === 1
    ? Math.max(1, previous.streak) + 1
    : 1;
}

/** 記錄剛顯示的一句；回傳新紀錄，不修改輸入。 */
export function recordLoveCasualChatSeen(
  history: LoveCasualChatHistory,
  npcId: LoveNpcId,
  chatId: string,
  today: string = loveTodayKey(),
): LoveCasualChatHistory {
  if (!chatId) return history;
  const rolled = rolloverToToday(history, today);
  const previous = rolled.npcs[npcId];
  const next: LoveCasualChatNpcHistory = {
    lastId: chatId,
    todayIds: [chatId, ...(previous?.todayIds ?? []).filter((id) => id !== chatId)]
      .slice(0, LOVE_CASUAL_TODAY_LIMIT),
    yesterdayIds: previous?.yesterdayIds ?? [],
    streak: nextStreak(previous, today),
    lastSeenDate: today,
  };
  return { version: 1, date: rolled.date, npcs: { ...rolled.npcs, [npcId]: next } };
}
