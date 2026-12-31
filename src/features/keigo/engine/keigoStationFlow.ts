/**
 * 金澤茶街・站點與題號區間的純邏輯。
 *
 * 五個站點各自只跑自己那一幕的題目：和菓子店 1～2、茶屋 3～4、町家旅館 5～6、
 * 老舖會客席 7～8、河岸佈告欄 9～11。走進哪一家店就只會拿到那一段題目，
 * 不會在同一家店把整條劇本跑完；未解鎖的店面只顯示引導句。
 */
import { KEIGO_ACTS } from '../../../data/keigo';
import type { KeigoActId, KeigoStationId } from '../../../data/keigo';
import { createKeigoState, type KeigoDialogueState } from './keigoDialogue';

export interface KeigoStationRange {
  stationId: KeigoStationId;
  /** 第幾站（1～5），也是街上站點順序。 */
  stationIndex: number;
  actId: KeigoActId;
  /** 跨站總題號（含頭尾），浮層顯示「第 X 題」時共用。 */
  firstQuestion: number;
  lastQuestion: number;
  questionCount: number;
}

export const KEIGO_STATION_ORDER: KeigoStationId[] = KEIGO_ACTS.map((act) => act.stationId);
export const KEIGO_STATION_COUNT = KEIGO_STATION_ORDER.length;

export const KEIGO_STATION_RANGES: KeigoStationRange[] = (() => {
  let cursor = 1;
  return KEIGO_ACTS.map((act, index) => {
    const questionCount = act.questions.length;
    const range: KeigoStationRange = {
      stationId: act.stationId,
      stationIndex: index + 1,
      actId: act.id,
      firstQuestion: cursor,
      lastQuestion: cursor + questionCount - 1,
      questionCount,
    };
    cursor += questionCount;
    return range;
  });
})();

export function keigoStationRange(stationId: KeigoStationId): KeigoStationRange {
  return KEIGO_STATION_RANGES.find((range) => range.stationId === stationId) ?? KEIGO_STATION_RANGES[0];
}

export function keigoStationOfAct(actId: KeigoActId): KeigoStationId {
  return KEIGO_STATION_RANGES.find((range) => range.actId === actId)?.stationId ?? KEIGO_STATION_ORDER[0];
}

/** 跨站總題號落在哪一站；超出範圍回傳 null。 */
export function keigoStationOfQuestion(questionNumber: number): KeigoStationId | null {
  const range = KEIGO_STATION_RANGES.find(
    (entry) => questionNumber >= entry.firstQuestion && questionNumber <= entry.lastQuestion,
  );
  return range ? range.stationId : null;
}

export function keigoNextStationId(stationId: KeigoStationId): KeigoStationId | null {
  const index = KEIGO_STATION_ORDER.indexOf(stationId);
  if (index < 0 || index >= KEIGO_STATION_ORDER.length - 1) return null;
  return KEIGO_STATION_ORDER[index + 1];
}

export function keigoStationCompleted(completed: readonly KeigoStationId[], stationId: KeigoStationId): boolean {
  return completed.includes(stationId);
}

/** 前一站都完成才解鎖；第一站永遠開放。 */
export function keigoStationUnlocked(completed: readonly KeigoStationId[], stationId: KeigoStationId): boolean {
  const index = KEIGO_STATION_ORDER.indexOf(stationId);
  if (index <= 0) return true;
  return KEIGO_STATION_ORDER.slice(0, index).every((entry) => completed.includes(entry));
}

/** 下一個還沒完成的站點：玩家跳站時用來提示該先去哪一家。 */
export function keigoPendingStation(completed: readonly KeigoStationId[]): KeigoStationId | null {
  return KEIGO_STATION_ORDER.find((entry) => !completed.includes(entry)) ?? null;
}

/**
 * 兩階段進度：首輪照 1 → 5 的劇情順序引導，五站全數完成（含第五站佈告欄）後
 * 自動解鎖「全街自由複習」。狀態一律由既有的見習進度推導，不寫入任何存檔。
 */
export function keigoFreeReviewUnlocked(completed: readonly KeigoStationId[]): boolean {
  return KEIGO_STATION_ORDER.every((stationId) => completed.includes(stationId));
}

/**
 * 走進店裡時該給玩家什麼：
 * locked（還沒輪到）→ guided（首輪引導，開本站題目）→ greeting（已完成但還沒通關，只寒暄）
 * → replay（通關後自由複習，重跑該店對話）。
 */
export type KeigoStationEntry = 'locked' | 'guided' | 'greeting' | 'replay';

export function keigoStationEntry(
  completed: readonly KeigoStationId[],
  stationId: KeigoStationId,
): KeigoStationEntry {
  if (!keigoStationUnlocked(completed, stationId)) return 'locked';
  if (!completed.includes(stationId)) return 'guided';
  return keigoFreeReviewUnlocked(completed) ? 'replay' : 'greeting';
}

/** 自由複習模式：任何一家店都可以重新跑一次該店對話。 */
export function keigoStationReplayable(completed: readonly KeigoStationId[], stationId: KeigoStationId): boolean {
  return keigoStationEntry(completed, stationId) === 'replay';
}

/** 開一場只屬於這一站的對話（題號區間固定在本站）。 */
export function startKeigoStation(stationId: KeigoStationId): KeigoDialogueState {
  return createKeigoState(keigoStationRange(stationId).actId);
}

/** 本幕題目跑完了：站點可以結算，對話浮層直接收掉。 */
export function keigoStationDialogueDone(state: KeigoDialogueState): boolean {
  return state.phase === 'act-complete' || state.phase === 'finished';
}
