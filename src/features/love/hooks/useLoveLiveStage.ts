'use client';

/**
 * 夜海星光舞台「星光 Live 模式」的三個觸發入口與收尾規則。
 *
 * - 對話點歌：`request('dialog')`（需先通過 Reina Lv.5 告白事件）
 * - 夜間走上舞台：由 LoveIslandScene 的 `onEnterStageZone` 呼叫 `enterStageZone()`
 * - Reina Lv.5 告白事件：偵測到事件層級自動開唱（事件本身就是解鎖演出）
 *
 * 定情信物祝賀彈窗或任何前景開啟時不得開唱；祝賀彈窗一出現、離開島嶼時
 * 一律停止演唱並把 BGM 淡回原本音量。應援（打 Call）狀態也由這裡管理，
 * 讓沙盒只訂閱 `cheering` 與呼叫 `cheer()`。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LOVE_CHEER_DURATION_MS,
  LOVE_CHEER_IDLE,
  withLoveCheerStarted,
  withLoveCheerStopped,
  type LoveCheerState,
} from '../selectors/loveCheer';
import { isReinaLiveUnlocked } from '../selectors/loveLiveUnlock';
import type { LoveSaveState } from '../types';
import { useLoveLiveShow, type LoveLiveShowStore, type LoveLiveSource } from './useLoveLiveShow';

type LoveLiveStageOptions = {
  night: boolean;
  /** 獲得定情信物祝賀彈窗是否開啟：開啟期間不得開唱。 */
  keepsakeOpen: boolean;
  /** 其他前景（對話／雷達／御神籤／漂流瓶／名片／劇場）是否開啟。 */
  blocked: boolean;
  /** 戀愛島存檔：用來判斷 Reina Lv.5 告白事件是否已通關。 */
  state: LoveSaveState;
  heartEventNpcId?: string | null;
  heartEventLevel?: number;
  /** 唱歌開始時外層要顯示的提示（例如「レイナ站上麥克風前」）。 */
  onStarted?: (source: LoveLiveSource) => void;
  /** 尚未通關 Lv.5 就想點歌時，外層顯示的解鎖提示。 */
  onLocked?: () => void;
};

export type LoveLiveStageStore = LoveLiveShowStore & {
  /** 由對話視窗點歌時呼叫；受事件佇列互斥與 Lv.5 解鎖條件保護。 */
  request: (source: LoveLiveSource) => void;
  /** 玩家走進舞台時呼叫；夜間、已解鎖且佇列乾淨才會觸發一次。 */
  enterStageZone: () => void;
  /** Reina Lv.5 告白事件是否已通關（決定能否重複點歌）。 */
  unlocked: boolean;
  /** 是否正在舉手揮舞紫光螢光棒打 Call。 */
  cheering: boolean;
  /** 點擊「✨ 揮舞星光應援」：啟動或延長 6 秒應援。 */
  cheer: () => void;
};

export function useLoveLiveStage({
  night, keepsakeOpen, blocked, state, heartEventNpcId = null, heartEventLevel = 0, onStarted, onLocked,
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
    if (keepsakeOpen) return;
    if (!unlockedRef.current) {
      lockedCallback.current?.();
      return;
    }
    start(source);
    startedCallback.current?.(source);
  }, [keepsakeOpen, start]);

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

  useEffect(() => {
    if (heartEventNpcId !== 'reina' || heartEventLevel !== 5) return;
    // 告白劇場內部事件：不受前景佇列與解鎖檢查限制，直接開唱。
    start('heart-event');
  }, [heartEventLevel, heartEventNpcId, start]);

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
    unlocked,
    cheering: cheer.active,
    cheer: cheerNow,
  };
}
