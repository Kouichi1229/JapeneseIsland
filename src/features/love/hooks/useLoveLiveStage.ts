'use client';

/**
 * 夜海星光舞台「星光 Live 模式」的三個觸發入口與收尾規則。
 *
 * - 對話點歌：`request('dialog')`
 * - 夜間走上舞台：由 LoveIslandScene 的 `onEnterStageZone` 呼叫 `enterStageZone()`
 * - Reina Lv.5 告白事件：偵測到事件層級自動開唱
 *
 * 定情信物祝賀彈窗或任何前景開啟時不得開唱；祝賀彈窗一出現、離開島嶼時
 * 一律停止演唱並把 BGM 淡回原本音量。
 */
import { useCallback, useEffect, useRef } from 'react';
import { useLoveLiveShow, type LoveLiveShowStore, type LoveLiveSource } from './useLoveLiveShow';

type LoveLiveStageOptions = {
  night: boolean;
  /** 獲得定情信物祝賀彈窗是否開啟：開啟期間不得開唱。 */
  keepsakeOpen: boolean;
  /** 其他前景（對話／雷達／御神籤／漂流瓶／名片／劇場）是否開啟。 */
  blocked: boolean;
  heartEventNpcId?: string | null;
  heartEventLevel?: number;
  /** 唱歌開始時外層要顯示的提示（例如「レイナ站上麥克風前」）。 */
  onStarted?: (source: LoveLiveSource) => void;
};

export type LoveLiveStageStore = LoveLiveShowStore & {
  /** 由對話視窗點歌時呼叫；受事件佇列互斥保護。 */
  request: (source: LoveLiveSource) => void;
  /** 玩家走進舞台時呼叫；夜間且佇列乾淨才會觸發一次。 */
  enterStageZone: () => void;
};

export function useLoveLiveStage({
  night, keepsakeOpen, blocked, heartEventNpcId = null, heartEventLevel = 0, onStarted,
}: LoveLiveStageOptions): LoveLiveStageStore {
  const live = useLoveLiveShow();
  const { active, start, stop } = live;
  const stagePlayed = useRef(false);
  const startedCallback = useRef(onStarted);
  startedCallback.current = onStarted;

  const request = useCallback((source: LoveLiveSource) => {
    if (keepsakeOpen) return;
    start(source);
    startedCallback.current?.(source);
  }, [keepsakeOpen, start]);

  const enterStageZone = useCallback(() => {
    if (!night || stagePlayed.current || active || keepsakeOpen || blocked) return;
    stagePlayed.current = true;
    request('stage');
  }, [active, blocked, keepsakeOpen, night, request]);

  useEffect(() => {
    if (heartEventNpcId !== 'reina' || heartEventLevel !== 5) return;
    // 告白劇場內部事件：不受前景佇列限制，直接開唱。
    start('heart-event');
  }, [heartEventLevel, heartEventNpcId, start]);

  useEffect(() => {
    if (keepsakeOpen) stop();
  }, [keepsakeOpen, stop]);

  useEffect(() => () => stop(), [stop]);

  return { ...live, request, enterStageZone };
}
