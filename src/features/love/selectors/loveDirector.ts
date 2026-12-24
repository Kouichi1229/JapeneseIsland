/**
 * QA 導演模式（劇本重播器）的純邏輯。
 *
 * 開發與驗收時需要反覆複查 30 場心動劇場，因此這裡只依角色與階段直接
 * 取出事件資料，完全不理會好感度門檻、初次見面狀態或 `viewedHeartEventIds`。
 * 是否寫入正式存檔由呼叫端（沙盒）決定，本檔不碰任何狀態。
 */
import {
  LOVE_HEART_EVENTS,
  loveHeartEventsFor,
  type LoveHeartEvent,
} from '../../../data/love/heartEvents';
import type { LoveIntimacyLevel, LoveNpcId } from '../types';

export const LOVE_DIRECTOR_LEVELS: readonly LoveIntimacyLevel[] = [1, 2, 3, 4, 5];

export type LoveDirectorPick = {
  npcId: LoveNpcId;
  level: LoveIntimacyLevel;
  event: LoveHeartEvent;
};

/** 依角色＋階段取出劇場事件；找不到時回傳 null。 */
export function loveDirectorEvent(
  npcId: LoveNpcId,
  level: LoveIntimacyLevel,
): LoveHeartEvent | null {
  return loveHeartEventsFor(npcId).find((event) => event.level === level) ?? null;
}

/** 導演模式選單：六位角色 × 五個階段，固定順序方便 UI 與測試。 */
export function loveDirectorCatalog(): LoveDirectorPick[] {
  const picks: LoveDirectorPick[] = [];
  for (const event of LOVE_HEART_EVENTS) {
    if (!LOVE_DIRECTOR_LEVELS.includes(event.level)) continue;
    picks.push({ npcId: event.npcId, level: event.level, event });
  }
  return picks;
}

export function isLoveDirectorPick(npcId: LoveNpcId, level: number): level is LoveIntimacyLevel {
  return LOVE_DIRECTOR_LEVELS.includes(level as LoveIntimacyLevel)
    && loveDirectorEvent(npcId, level as LoveIntimacyLevel) !== null;
}
