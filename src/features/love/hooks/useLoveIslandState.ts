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
  readLoveState,
  writeLoveState,
} from '../persistence/loveStorage';
import {
  loveTalksRemaining,
  withLoveAffection,
  withLoveBottleCollected,
  withLoveGift,
  withLoveNewDay,
  withLoveTalkConsumed,
} from '../selectors/loveProgress';
import { drawLoveFortuneForDate } from '../../../data/love/omikuji';
import type { LoveNpcId, LoveNpcState, LoveOmikujiRecord, LoveSaveState } from '../types';

export type LoveIslandStore = {
  state: LoveSaveState;
  today: string;
  npcState: (npcId: LoveNpcId) => LoveNpcState;
  remainingTalks: (npcId: LoveNpcId) => number;
  recordTalk: (npcId: LoveNpcId) => boolean;
  applyAffection: (npcId: LoveNpcId, delta: number) => void;
  recordGift: (npcId: LoveNpcId, souvenirId: string) => boolean;
  collectBottle: (bottleId: string) => boolean;
  drawOmikuji: () => LoveOmikujiRecord | null;
  resetDailyTalks: () => void;
  resetAll: () => void;
};

export function useLoveIslandState(): LoveIslandStore {
  const [today] = useState(() => loveTodayKey());
  const [state, setState] = useState<LoveSaveState>(() => createDefaultLoveState(today));
  const stateRef = useRef(state);

  const commit = useCallback((next: LoveSaveState) => {
    const normalized = withLoveNewDay(next, today);
    stateRef.current = normalized;
    setState(normalized);
    writeLoveState(normalized, undefined, today);
  }, [today]);

  useEffect(() => {
    const load = () => {
      const stored = readLoveState(undefined, today);
      stateRef.current = stored;
      setState(stored);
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

  const applyAffection = useCallback((npcId: LoveNpcId, delta: number) => {
    commit(withLoveAffection(stateRef.current, npcId, delta));
  }, [commit]);

  const recordGift = useCallback((npcId: LoveNpcId, souvenirId: string) => {
    const npc = stateRef.current.npcs[npcId];
    if (!npc || npc.giftedSouvenirIds.includes(souvenirId)) return false;
    commit(withLoveGift(stateRef.current, npcId, souvenirId));
    return true;
  }, [commit]);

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

  return {
    state,
    today,
    npcState,
    remainingTalks,
    recordTalk,
    applyAffection,
    recordGift,
    collectBottle,
    drawOmikuji,
    resetDailyTalks,
    resetAll,
  };
}
