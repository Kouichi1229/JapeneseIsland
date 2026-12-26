'use client';

/**
 * 夜海星光舞台「星光 Live 模式」的三個觸發入口與收尾規則。
 *
 * - 對話點歌：`request('dialog')`（Reina 親密度需達 Lv.5，或已通過 Lv.5 告白事件）
 * - 夜間走上舞台：由 LoveIslandScene 的 `onEnterStageZone` 呼叫 `enterStageZone()`
 * - Reina Lv.5 告白事件：劇場完全結束後才由沙盒呼叫 `afterHeartEvent(event)`
 *   排入待辦，等劇場關閉、祝賀彈窗與其他前景都收乾淨才自動開唱。
 *
 * 定情信物祝賀彈窗或任何前景開啟時不得開唱；心動劇場播放期間同樣嚴禁開唱，
 * 歌詞條不會提前疊在 CG 畫面上。祝賀彈窗一出現、離開島嶼時一律停止演唱並把
 * BGM 淡回原本音量。應援（打 Call）狀態也由這裡管理，讓沙盒只訂閱
 * `cheering` 與呼叫 `cheer()`。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LOVE_CHEER_DURATION_MS,
  LOVE_CHEER_IDLE,
  withLoveCheerStarted,
  withLoveCheerStopped,
  type LoveCheerState,
} from '../selectors/loveCheer';
import { isReinaLiveUnlockEvent, isReinaLiveUnlocked } from '../selectors/loveLiveUnlock';
import type { LoveIntimacyLevel, LoveNpcId, LoveSaveState } from '../types';
import { useLoveLiveShow, type LoveLiveShowStore, type LoveLiveSource } from './useLoveLiveShow';

type LoveLiveStageOptions = {
  night: boolean;
  /** 獲得定情信物祝賀彈窗是否開啟：開啟期間不得開唱。 */
  keepsakeOpen: boolean;
  /** 其他前景（對話／雷達／御神籤／漂流瓶／名片／劇場）是否開啟。 */
  blocked: boolean;
  /** 心動劇場是否仍在播放：播放期間嚴禁啟動主題曲與卡拉 OK 歌詞條。 */
  heartEventOpen: boolean;
  /** 戀愛島存檔：用來判斷 Reina 親密度是否已達 Lv.5（或已通過告白事件）。 */
  state: LoveSaveState;
  /** 唱歌開始時外層要顯示的提示（例如「レイナ站上麥克風前」）。 */
  onStarted?: (source: LoveLiveSource) => void;
  /** 親密度未達 Lv.5 就想點歌時，外層顯示的解鎖提示。 */
  onLocked?: () => void;
};

export type LoveLiveStageStore = LoveLiveShowStore & {
  /** 由對話視窗點歌時呼叫；受事件佇列互斥與 Lv.5 解鎖條件保護。 */
  request: (source: LoveLiveSource) => void;
  /** 玩家走進舞台時呼叫；夜間、已解鎖且佇列乾淨才會觸發一次。 */
  enterStageZone: () => void;
  /** 心動劇場完全關閉時呼叫；Reina Lv.5 會排入「結束後自動開唱」待辦。 */
  afterHeartEvent: (event: { npcId: LoveNpcId; level: LoveIntimacyLevel }) => void;
  /** 是否已有劇場結束後的開唱待辦（事件佇列必須視為前景，避免插播下一場劇場）。 */
  pendingEncore: boolean;
  /** Reina 是否已達點歌門檻：親密度 Lv.5，或已通過 Lv.5 告白事件。 */
  unlocked: boolean;
  /** 是否正在舉手揮舞紫光螢光棒打 Call。 */
  cheering: boolean;
  /** 點擊「✨ 揮舞星光應援」：啟動或延長 6 秒應援。 */
  cheer: () => void;
};

export function useLoveLiveStage({
  night, keepsakeOpen, blocked, heartEventOpen, state, onStarted, onLocked,
}: LoveLiveStageOptions): LoveLiveStageStore {
  const live = useLoveLiveShow();
  const { active, start, stop } = live;
  const stagePlayed = useRef(false);
  const startedCallback = useRef(onStarted);
  startedCallback.current = onStarted;
  const lockedCallback = useRef(onLocked);
  lockedCallback.current = onLocked;
  const unlocked = isReinaLiveUnlocked(state);
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;

  const [cheer, setCheer] = useState<LoveCheerState>(LOVE_CHEER_IDLE);
  const [pendingEncore, setPendingEncore] = useState(false);
  const cheerTimer = useRef<number | null>(null);

  const clearCheerTimer = useCallback(() => {
    if (cheerTimer.current === null) return;
    window.clearTimeout(cheerTimer.current);
    cheerTimer.current = null;
  }, []);

  const cheerNow = useCallback(() => {
    // 只有演唱中才能打 Call；結束演唱後不該留下高舉的手臂。
    if (!active) return;
    clearCheerTimer();
    setCheer(withLoveCheerStarted(Date.now()));
    cheerTimer.current = window.setTimeout(() => {
      cheerTimer.current = null;
      setCheer(withLoveCheerStopped());
    }, LOVE_CHEER_DURATION_MS);
  }, [active, clearCheerTimer]);

  const request = useCallback((source: LoveLiveSource) => {
    // 心動劇場播放期間與祝賀彈窗開啟時一律不得開唱。
    if (keepsakeOpen || heartEventOpen) return;
    if (!unlockedRef.current) {
      lockedCallback.current?.();
      return;
    }
    start(source);
    startedCallback.current?.(source);
  }, [heartEventOpen, keepsakeOpen, start]);

  const enterStageZone = useCallback(() => {
    if (!night || stagePlayed.current || active || keepsakeOpen || blocked) return;
    // 未解鎖時每次走進舞台都給一次優雅提示，但不消耗「本場只自動開唱一次」的額度。
    if (!unlockedRef.current) {
      lockedCallback.current?.();
      return;
    }
    stagePlayed.current = true;
    request('stage');
  }, [active, blocked, keepsakeOpen, night, request]);

  const afterHeartEvent = useCallback((event: { npcId: LoveNpcId; level: LoveIntimacyLevel }) => {
    // 只有 Reina Lv.5 告白劇場會在完全結束後接上主題曲，其餘劇場維持原樣。
    if (!isReinaLiveUnlockEvent(event.npcId, event.level)) return;
    setPendingEncore(true);
  }, []);

  useEffect(() => {
    if (!pendingEncore || heartEventOpen || keepsakeOpen || blocked) return;
    setPendingEncore(false);
    // 已經在演唱中（例如玩家同時點歌）就不重複開場。
    if (active) return;
    start('heart-event');
    startedCallback.current?.('heart-event');
  }, [active, blocked, heartEventOpen, keepsakeOpen, pendingEncore, start]);

  useEffect(() => {
    if (keepsakeOpen) stop();
  }, [keepsakeOpen, stop]);

  useEffect(() => {
    if (active) return;
    clearCheerTimer();
    setCheer(withLoveCheerStopped());
  }, [active, clearCheerTimer]);

  useEffect(() => () => {
    clearCheerTimer();
    stop();
  }, [clearCheerTimer, stop]);

  return {
    ...live,
    request,
    enterStageZone,
    afterHeartEvent,
    pendingEncore,
    unlocked,
    cheering: cheer.active,
    cheer: cheerNow,
  };
}
