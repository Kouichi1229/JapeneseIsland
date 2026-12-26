/**
 * 戀愛心動島的純計算：親密度換算、對話次數與好感度增減。
 *
 * 全部函式皆回傳新物件、不修改輸入，方便存檔正規化與單元測試重用。
 */

import {
  LOVE_AFFECTION_MAX,
  LOVE_DAILY_TALKS,
  LOVE_FIRST_MEETING_BONUS,
  LOVE_LEVEL_META,
  LOVE_LEVEL_THRESHOLDS,
  LOVE_NPC_IDS,
  type LoveIntimacyLevel,
  type LoveLevelMeta,
  type LoveNpcId,
  type LoveNpcState,
  type LoveSaveState,
} from '../types';
import { LOVE_DEBUG_AFFECTION_BY_LEVEL } from '../constants';

export function clampLoveAffection(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(LOVE_AFFECTION_MAX, Math.max(0, Math.round(value)));
}

/** 0–99：Lv.1、100–199：Lv.2、200–299：Lv.3、300–399：Lv.4、400–500：Lv.5。 */
export function loveAffectionLevel(affection: number): LoveIntimacyLevel {
  const value = clampLoveAffection(affection);
  let level: LoveIntimacyLevel = 1;
  for (let index = 0; index < LOVE_LEVEL_THRESHOLDS.length; index += 1) {
    if (value >= LOVE_LEVEL_THRESHOLDS[index]) level = (index + 1) as LoveIntimacyLevel;
  }
  return level;
}

/** 取得指定階段的愛心圖示、名稱與門檻（`LOVE_LEVEL_META` 為 0-based）。 */
export function loveLevelMeta(level: LoveIntimacyLevel): LoveLevelMeta {
  return LOVE_LEVEL_META[Math.min(LOVE_LEVEL_META.length, Math.max(1, level)) - 1];
}

export function createLoveNpcState(affection = 0): LoveNpcState {
  const value = clampLoveAffection(affection);
  return {
    affection: value,
    level: loveAffectionLevel(value),
    giftedSouvenirIds: [],
    talksUsedToday: 0,
    viewedHeartEventIds: [],
    recentDailyChatIds: [],
  };
}

export function loveTalksRemaining(npc: LoveNpcState): number {
  return Math.max(0, LOVE_DAILY_TALKS - npc.talksUsedToday);
}

export function withLoveTalkConsumed(state: LoveSaveState, npcId: LoveNpcId): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc || loveTalksRemaining(npc) <= 0) return state;
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: { ...npc, talksUsedToday: Math.min(LOVE_DAILY_TALKS, npc.talksUsedToday + 1) },
    },
  };
}

export function withLoveAffection(state: LoveSaveState, npcId: LoveNpcId, delta: number): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc || !Number.isFinite(delta) || delta === 0) return state;
  const affection = clampLoveAffection(npc.affection + delta);
  if (affection === npc.affection) return state;
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: { ...npc, affection, level: loveAffectionLevel(affection) },
    },
  };
}

/**
 * 除錯用：把指定角色直接跳到某個親密度等級。
 *
 * 只覆寫好感度與等級，送禮紀錄、今日次數與已看事件全部保留，
 * 讓開發者能安心來回切換 Lv.1～Lv.5 驗收各層台詞。
 */
export function withLoveAffectionLevel(
  state: LoveSaveState,
  npcId: LoveNpcId,
  level: LoveIntimacyLevel,
): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc) return state;
  const affection = clampLoveAffection(LOVE_DEBUG_AFFECTION_BY_LEVEL[level] ?? 0);
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: { ...npc, affection, level: loveAffectionLevel(affection) },
    },
  };
}

/**
 * 除錯用：把單一角色歸零重測。
 *
 * 好感度歸零、今日對話次數回到 3/3、清空心動事件與日常輪替紀錄；
 * 送禮紀錄與「已見過面」狀態保留，才不用重跑初次見面就能重看 1～5 心劇情。
 */
export function withLoveNpcProgressReset(state: LoveSaveState, npcId: LoveNpcId): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc) return state;
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: {
        ...npc,
        affection: 0,
        level: 1,
        talksUsedToday: 0,
        viewedHeartEventIds: [],
        recentDailyChatIds: [],
      },
    },
  };
}

/** 同一件特產只記錄一次；重複贈送回傳原狀態，避免無限刷好感度。 */
export function withLoveGift(state: LoveSaveState, npcId: LoveNpcId, souvenirId: string): LoveSaveState {
  const npc = state.npcs[npcId];
  if (!npc || !souvenirId || npc.giftedSouvenirIds.includes(souvenirId)) return state;
  return {
    ...state,
    npcs: {
      ...state.npcs,
      [npcId]: { ...npc, giftedSouvenirIds: [...npc.giftedSouvenirIds, souvenirId] },
    },
  };
}

/** 是否已跑完初次見面自我介紹；沒有欄位的舊資料一律視為尚未見面。 */
export function hasLoveMetCharacter(state: LoveSaveState, npcId: LoveNpcId): boolean {
  return state.metCharacters?.[npcId] === true;
}

/**
 * 初次見面完成：標記 `metCharacters[npcId]` 並給予初識好感度加分。
 * 已見過面的角色重複呼叫會回傳原狀態，避免反覆刷好感度。
 */
export function withLoveFirstMet(
  state: LoveSaveState,
  npcId: LoveNpcId,
  bonus: number = LOVE_FIRST_MEETING_BONUS,
): LoveSaveState {
  if (!state.npcs[npcId] || hasLoveMetCharacter(state, npcId)) return state;
  const rewarded = withLoveAffection(state, npcId, bonus);
  return {
    ...rewarded,
    metCharacters: { ...(rewarded.metCharacters ?? {}), [npcId]: true } as Record<LoveNpcId, boolean>,
  };
}

export function withLoveBottleCollected(state: LoveSaveState, bottleId: string): LoveSaveState {
  if (!bottleId || state.collectedBottleIds.includes(bottleId)) return state;
  return { ...state, collectedBottleIds: [...state.collectedBottleIds, bottleId] };
}

/** 跨日時只歸零對話次數，好感度、送禮紀錄與收藏都會保留。 */
export function withLoveNewDay(state: LoveSaveState, today: string): LoveSaveState {
  if (state.date === today) return state;
  const npcs = Object.fromEntries(
    LOVE_NPC_IDS.map((id) => [id, { ...state.npcs[id], talksUsedToday: 0 }]),
  ) as Record<LoveNpcId, LoveNpcState>;
  return { ...state, date: today, npcs };
}

export function isLoveOmikujiForDate(state: LoveSaveState, today: string): boolean {
  return state.omikuji?.date === today;
}
