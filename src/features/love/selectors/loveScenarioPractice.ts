/**
 * 戀愛心動島「情境練習」的學習進度純函式。
 *
 * 規則：每位角色每天只能練一組**新**情境（答完才領好感度）；練過的情境
 * 移入「已學習」清單，可以無限重看，但重看不給好感度；六組全部學完即完成。
 * 這裡不碰 LocalStorage，也不引入 React，存檔讀寫由 persistence 層負責。
 */

import { LOVE_SCENARIO_BY_ID, loveScenariosForNpc, type LoveScenario } from '../../../data/love/dialogues';
import { LOVE_NPC_IDS, type LoveNpcId } from '../types';

/** 每位角色一天可以練習的新情境數量。 */
export const LOVE_SCENARIO_DAILY_LIMIT = 1;

/** 單一角色的情境學習進度。 */
export type LoveScenarioNpcProgress = {
  /** 已學過的情境 ID（依學習順序；重看不重複記錄）。 */
  learnedIds: string[];
  /** 最後一次練「新」情境的本地日期（YYYY-MM-DD）；同一天不再給好感度。 */
  practicedDate: string;
};

/** 情境學習進度存檔，獨立於 `jli-love-island`。 */
export type LoveScenarioProgress = {
  version: 1;
  /** `practicedDate` 比對用的本地日期。 */
  date: string;
  npcs: Partial<Record<LoveNpcId, LoveScenarioNpcProgress>>;
};

export function createEmptyLoveScenarioProgress(today: string): LoveScenarioProgress {
  return { version: 1, date: today, npcs: {} };
}

/** 該角色題庫中合法且存在的情境 ID（依資料順序）。 */
export function loveScenarioIdsForNpc(npcId: LoveNpcId): string[] {
  return loveScenariosForNpc(npcId).map((scenario) => scenario.id);
}

/** 把任意來源的 ID 清單收斂成「該角色真正有、且不重複」的學習紀錄。 */
export function normalizeLoveScenarioLearnedIds(npcId: LoveNpcId, raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(loveScenarioIdsForNpc(npcId));
  const seen = new Set<string>();
  const learned: string[] = [];
  for (const id of raw) {
    if (typeof id !== 'string' || !valid.has(id) || seen.has(id)) continue;
    seen.add(id);
    learned.push(id);
  }
  return learned;
}

function npcProgress(progress: LoveScenarioProgress, npcId: LoveNpcId): LoveScenarioNpcProgress | null {
  return progress.npcs[npcId] ?? null;
}

export function loveScenarioLearnedIds(progress: LoveScenarioProgress, npcId: LoveNpcId): string[] {
  return npcProgress(progress, npcId)?.learnedIds ?? [];
}

export function isLoveScenarioLearned(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
  scenarioId: string,
): boolean {
  return loveScenarioLearnedIds(progress, npcId).includes(scenarioId);
}

/** 今天是否還能練一組新情境（同一天只給一次好感度）。 */
export function canPracticeLoveScenarioToday(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
  today: string,
): boolean {
  if (npcProgress(progress, npcId)?.practicedDate === today) return false;
  return unlearnedLoveScenarios(progress, npcId).length > 0;
}

/** 尚未學過的情境（依題庫順序）。 */
export function unlearnedLoveScenarios(progress: LoveScenarioProgress, npcId: LoveNpcId): LoveScenario[] {
  const learned = new Set(loveScenarioLearnedIds(progress, npcId));
  return loveScenariosForNpc(npcId).filter((scenario) => !learned.has(scenario.id));
}

/** 下一組要學的情境；全部學完時回傳 `null`。 */
export function nextLoveScenarioToLearn(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
): LoveScenario | null {
  return unlearnedLoveScenarios(progress, npcId)[0] ?? null;
}

/** 已學習清單中的下一組（循環），供「下一組情境」在複習模式輪播。 */
export function nextLearnedLoveScenario(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
  currentId: string | null,
): LoveScenario | null {
  const learned = loveScenarioLearnedIds(progress, npcId);
  if (learned.length === 0) return null;
  const index = currentId ? learned.indexOf(currentId) : -1;
  const id = learned[(index + 1) % learned.length];
  return LOVE_SCENARIO_BY_ID.get(id) ?? null;
}

export function loveScenarioSummary(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
): { learnedCount: number; total: number; complete: boolean } {
  const total = loveScenarioIdsForNpc(npcId).length;
  const learnedCount = loveScenarioLearnedIds(progress, npcId).length;
  return { learnedCount, total, complete: total > 0 && learnedCount >= total };
}

/**
 * 記錄一組情境已學會，並把 `practicedDate` 標成今天。
 * 已經學過的情境（複習）不會重複記錄，也不會更新練習日期。
 */
export function withLoveScenarioLearned(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
  scenarioId: string,
  today: string,
): LoveScenarioProgress {
  if (!loveScenarioIdsForNpc(npcId).includes(scenarioId)) return progress;
  const previous = npcProgress(progress, npcId);
  if (previous?.learnedIds.includes(scenarioId)) return progress;
  const learnedIds = [...(previous?.learnedIds ?? []), scenarioId];
  return {
    version: 1,
    date: today,
    npcs: {
      ...progress.npcs,
      [npcId]: { learnedIds, practicedDate: today },
    },
  };
}

/** 除錯工具：清空單一角色的情境學習紀錄。 */
export function withoutLoveScenarioNpc(
  progress: LoveScenarioProgress,
  npcId: LoveNpcId,
  today: string,
): LoveScenarioProgress {
  const { [npcId]: _removed, ...rest } = progress.npcs;
  return { version: 1, date: today, npcs: rest };
}
