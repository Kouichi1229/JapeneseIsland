/**
 * `jli_love_scenario_progress_v1` 的 LocalStorage 讀寫。
 *
 * 情境練習的「今天練過了沒」與已學習清單與好感度存檔 `jli-love-island`
 * 完全分離：不動既有 key、也不改既有存檔結構，舊存檔（含 `JLI1-` 存檔碼）
 * 讀取後就是「一組都還沒學」，玩家可以從第一天重新開始練。
 * 壞資料、無痕模式與 quota 一律回退安全預設值。
 */

import { LOVE_NPC_IDS, type LoveNpcId } from '../types';
import {
  createEmptyLoveScenarioProgress,
  normalizeLoveScenarioLearnedIds,
  type LoveScenarioNpcProgress,
  type LoveScenarioProgress,
} from '../selectors/loveScenarioPractice';
import { loveTodayKey } from './loveStorage';

export const LOVE_SCENARIO_STORAGE_KEY = 'jli_love_scenario_progress_v1';
export const LOVE_SCENARIO_UPDATED_EVENT = 'jli-love-scenario-updated';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface LoveScenarioStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function normalizeNpc(raw: unknown, npcId: LoveNpcId): LoveScenarioNpcProgress | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Partial<LoveScenarioNpcProgress> & Record<string, unknown>;
  const learnedIds = normalizeLoveScenarioLearnedIds(npcId, source.learnedIds);
  const practicedDate = typeof source.practicedDate === 'string' && DATE_PATTERN.test(source.practicedDate)
    ? source.practicedDate
    : '';
  if (learnedIds.length === 0 && !practicedDate) return null;
  return { learnedIds, practicedDate };
}

/** 把任何版本的資料正規化；未知角色與不存在的題目 ID 一律丟棄。 */
export function normalizeLoveScenarioProgress(
  raw: unknown,
  today: string = loveTodayKey(),
): LoveScenarioProgress {
  if (!raw || typeof raw !== 'object') return createEmptyLoveScenarioProgress(today);
  const source = raw as Partial<LoveScenarioProgress> & Record<string, unknown>;
  const rawNpcs = (source.npcs ?? {}) as Record<string, unknown>;
  const npcs: Partial<Record<LoveNpcId, LoveScenarioNpcProgress>> = {};
  for (const npcId of LOVE_NPC_IDS) {
    const npc = normalizeNpc(rawNpcs[npcId], npcId);
    if (npc) npcs[npcId] = npc;
  }
  const date = typeof source.date === 'string' && DATE_PATTERN.test(source.date) ? source.date : today;
  return { version: 1, date, npcs };
}

export function getLoveScenarioBrowserStorage(): LoveScenarioStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readLoveScenarioProgress(
  storage: LoveScenarioStorageLike | null | undefined = getLoveScenarioBrowserStorage(),
  today: string = loveTodayKey(),
): LoveScenarioProgress {
  if (!storage) return createEmptyLoveScenarioProgress(today);
  try {
    const raw = storage.getItem(LOVE_SCENARIO_STORAGE_KEY);
    if (!raw) return createEmptyLoveScenarioProgress(today);
    return normalizeLoveScenarioProgress(JSON.parse(raw), today);
  } catch {
    return createEmptyLoveScenarioProgress(today);
  }
}

export function writeLoveScenarioProgress(
  progress: LoveScenarioProgress,
  storage: LoveScenarioStorageLike | null | undefined = getLoveScenarioBrowserStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOVE_SCENARIO_STORAGE_KEY, JSON.stringify(normalizeLoveScenarioProgress(progress, progress.date)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(LOVE_SCENARIO_UPDATED_EVENT));
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * 除錯工具用：清掉單一角色的情境學習紀錄（含「今天已練過」）。
 * 走同一顆 key 與更新事件，畫面上的面板會立刻重讀。
 */
export function resetLoveScenarioProgressForNpc(
  npcId: LoveNpcId,
  today: string = loveTodayKey(),
  storage: LoveScenarioStorageLike | null | undefined = getLoveScenarioBrowserStorage(),
): LoveScenarioProgress {
  const current = readLoveScenarioProgress(storage, today);
  const { [npcId]: _removed, ...rest } = current.npcs;
  const next: LoveScenarioProgress = { version: 1, date: today, npcs: rest };
  writeLoveScenarioProgress(next, storage);
  return next;
}

export function clearLoveScenarioProgress(
  storage: LoveScenarioStorageLike | null | undefined = getLoveScenarioBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(LOVE_SCENARIO_STORAGE_KEY);
  } catch {
    /* ignore private mode / quota errors */
  }
}
