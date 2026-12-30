'use client';

/**
 * 戀愛心動島的狀態 Hook：好感度、親密度、每日對話次數與收藏。
 *
 * 所有寫入都會同步到 `jli-love-island`；存檔碼匯入時會發出
 * `jli-love-updated` 事件，讓島上元件立刻換上新存檔。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LOVE_UPDATED_EVENT,
  createDefaultLoveState,
  loveTodayKey,
  readLoveLastVisitDate,
  readLoveState,
  writeLoveState,
} from '../persistence/loveStorage';
import {
  hasLoveMetCharacter,
  loveTalksRemaining,
  withLoveAffection,
  withLoveBottleCollected,
  withLoveFirstMet,
  withLoveGift,
  withLoveNewDay,
  withLoveTalkConsumed,
} from '../selectors/loveProgress';
import { drawLoveFortuneForDate } from '../../../data/love/omikuji';
import { withLoveDailyChatSeen } from '../selectors/loveDailyChats';
import { withLoveHeartEventViewed } from '../selectors/loveHeartEvents';
import { isLoveKeepsakeUnlocked, withLoveKeepsakeUnlocked } from '../selectors/keepsakes';
import {
  resetLoveNpcProgress as resetLoveNpcProgressInStorage,
  setLoveAffectionLevel as setLoveAffectionLevelInStorage,
} from '../persistence/loveDebugStorage';
import type {
  LoveIntimacyLevel,
  LoveNpcId,
  LoveNpcState,
  LoveOmikujiRecord,
  LoveSaveState,
} from '../types';

export type LoveIslandStore = {
  state: LoveSaveState;
  today: string;
  /** 是否已從 LocalStorage 載入完成（避免用預設存檔判斷登島情境）。 */
  loaded: boolean;
  /** 本次載入前的存檔日期，用來判斷隔天／久未回來開場白。 */
  previousVisitDate: string | null;
  /** 記錄今天登島；同一天重複呼叫不寫檔。 */
  markVisit: () => void;
  npcState: (npcId: LoveNpcId) => LoveNpcState;
  remainingTalks: (npcId: LoveNpcId) => number;
  recordTalk: (npcId: LoveNpcId) => boolean;
  /** 是否已跑完該角色的初次見面自我介紹。 */
  hasMet: (npcId: LoveNpcId) => boolean;
  /** 初次見面結束：寫入 metCharacters 並加初識好感度；回傳是否為首次完成。 */
  completeFirstMeeting: (npcId: LoveNpcId) => boolean;
  applyAffection: (npcId: LoveNpcId, delta: number) => void;
  recordGift: (npcId: LoveNpcId, souvenirId: string) => boolean;
  /** 記錄剛看過的日常聊天話題，供不重複輪播使用。 */
  recordDailyChatSeen: (npcId: LoveNpcId, chatId: string) => void;
  /** 記錄已觀看的心動小劇場，避免同階段重複觸發。 */
  markHeartEventViewed: (npcId: LoveNpcId, eventId: string) => void;
  /** Lv.5 告白事件結束時解鎖定情信物；回傳是否為首次解鎖。 */
  unlockKeepsake: (npcId: LoveNpcId) => boolean;
  hasKeepsake: (npcId: LoveNpcId) => boolean;
  collectBottle: (bottleId: string) => boolean;
  drawOmikuji: () => LoveOmikujiRecord | null;
  resetDailyTalks: () => void;
  resetAll: () => void;
  /** 除錯工具：把該角色好感度直接設為指定親密度等級。 */
  setAffectionLevel: (npcId: LoveNpcId, level: LoveIntimacyLevel) => void;
  /** 除錯工具：該角色歸零重測（好感度、今日次數、心動事件與 CG 解鎖）。 */
  resetNpcProgress: (npcId: LoveNpcId) => void;
};

export function useLoveIslandState(): LoveIslandStore {
  const [today] = useState(() => loveTodayKey());
  const [state, setState] = useState<LoveSaveState>(() => createDefaultLoveState(today));
  const [loaded, setLoaded] = useState(false);
  const [previousVisitDate, setPreviousVisitDate] = useState<string | null>(null);
  const stateRef = useRef(state);

  const commit = useCallback((next: LoveSaveState) => {
    const normalized = withLoveNewDay(next, today);
    stateRef.current = normalized;
    setState(normalized);
    writeLoveState(normalized, undefined, today);
  }, [today]);

  useEffect(() => {
    const load = () => {
      const lastVisit = readLoveLastVisitDate();
      const stored = readLoveState(undefined, today);
      stateRef.current = stored;
      setState(stored);
      setPreviousVisitDate(lastVisit);
      setLoaded(true);
    };
    load();
    const onUpdated = () => load();
    window.addEventListener(LOVE_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      window.removeEventListener(LOVE_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, [today]);

  const markVisit = useCallback(() => {
    if (!previousVisitDate || previousVisitDate === today) return;
    commit({ ...stateRef.current, date: today });
  }, [commit, previousVisitDate, today]);

  const npcState = useCallback((npcId: LoveNpcId) => state.npcs[npcId], [state]);

  const remainingTalks = useCallback(
    (npcId: LoveNpcId) => loveTalksRemaining(state.npcs[npcId]),
    [state],
  );

  const recordTalk = useCallback((npcId: LoveNpcId) => {
    if (loveTalksRemaining(stateRef.current.npcs[npcId]) <= 0) return false;
    commit(withLoveTalkConsumed(stateRef.current, npcId));
    return true;
  }, [commit]);

  const hasMet = useCallback(
    (npcId: LoveNpcId) => hasLoveMetCharacter(state, npcId),
    [state],
  );

  const completeFirstMeeting = useCallback((npcId: LoveNpcId) => {
    if (hasLoveMetCharacter(stateRef.current, npcId)) return false;
    commit(withLoveFirstMet(stateRef.current, npcId));
    return true;
  }, [commit]);

  const applyAffection = useCallback((npcId: LoveNpcId, delta: number) => {
    commit(withLoveAffection(stateRef.current, npcId, delta));
  }, [commit]);

  const recordGift = useCallback((npcId: LoveNpcId, souvenirId: string) => {
    const npc = stateRef.current.npcs[npcId];
    if (!npc || npc.giftedSouvenirIds.includes(souvenirId)) return false;
    commit(withLoveGift(stateRef.current, npcId, souvenirId));
    return true;
  }, [commit]);

  const recordDailyChatSeen = useCallback((npcId: LoveNpcId, chatId: string) => {
    commit(withLoveDailyChatSeen(stateRef.current, npcId, chatId));
  }, [commit]);

  const markHeartEventViewed = useCallback((npcId: LoveNpcId, eventId: string) => {
    commit(withLoveHeartEventViewed(stateRef.current, npcId, eventId));
  }, [commit]);

  const unlockKeepsake = useCallback((npcId: LoveNpcId) => {
    if (isLoveKeepsakeUnlocked(stateRef.current, npcId)) return false;
    commit(withLoveKeepsakeUnlocked(stateRef.current, npcId));
    return true;
  }, [commit]);

  const hasKeepsake = useCallback(
    (npcId: LoveNpcId) => isLoveKeepsakeUnlocked(state, npcId),
    [state],
  );

  const collectBottle = useCallback((bottleId: string) => {
    if (stateRef.current.collectedBottleIds.includes(bottleId)) return false;
    commit(withLoveBottleCollected(stateRef.current, bottleId));
    return true;
  }, [commit]);

  const drawOmikuji = useCallback((): LoveOmikujiRecord | null => {
    if (stateRef.current.omikuji?.date === today) return stateRef.current.omikuji;
    const fortune = drawLoveFortuneForDate(today);
    const record: LoveOmikujiRecord = { date: today, fortuneId: fortune.id };
    commit({ ...stateRef.current, omikuji: record });
    return record;
  }, [commit, today]);

  const resetDailyTalks = useCallback(() => {
    commit({ ...stateRef.current, date: '' });
  }, [commit]);

  const resetAll = useCallback(() => {
    commit(createDefaultLoveState(today));
  }, [commit, today]);

  /** 除錯操作已即時寫入存檔，這裡直接採用回傳狀態，避免多繞一次 storage 讀取。 */
  const adopt = useCallback((next: LoveSaveState | null) => {
    if (!next) return;
    stateRef.current = next;
    setState(next);
  }, []);

  const setAffectionLevel = useCallback((npcId: LoveNpcId, level: LoveIntimacyLevel) => {
    adopt(setLoveAffectionLevelInStorage(npcId, level, undefined, today));
  }, [adopt, today]);

  const resetNpcProgress = useCallback((npcId: LoveNpcId) => {
    adopt(resetLoveNpcProgressInStorage(npcId, undefined, today));
  }, [adopt, today]);

  return {
    state,
    today,
    loaded,
    previousVisitDate,
    markVisit,
    npcState,
    remainingTalks,
    recordTalk,
    hasMet,
    completeFirstMeeting,
    applyAffection,
    recordGift,
    recordDailyChatSeen,
    markHeartEventViewed,
    unlockKeepsake,
    hasKeepsake,
    collectBottle,
    drawOmikuji,
    resetDailyTalks,
    resetAll,
    setAffectionLevel,
    resetNpcProgress,
  };
}
