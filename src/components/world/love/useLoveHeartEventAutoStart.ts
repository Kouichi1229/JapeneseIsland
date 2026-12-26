'use client';

/**
 * 心動劇場自動排程：畫面完全乾淨且主人翁名片已建立時，
 * 自動排入下一個「好感度已達、尚未看過」的心動事件。
 *
 * 同時回傳 `restoreRef`（玩家原本的天色與座標），劇場結束後由沙盒
 * 還原天色與位置；把這段排隊邏輯獨立出來，讓沙盒維持在 400 行以內。
 */
import { useEffect, useRef } from 'react';
import type { LoveHeartEvent } from '../../../data/love/heartEvents';
import { loveNextPendingHeartEvent } from '../../../features/love/selectors/loveHeartEvents';
import type { LoveSaveState } from '../../../features/love/types';
import type { WorldTheme } from '../WorldScene';

type LoveHeartEventAutoStartOptions = {
  /** 事件佇列是否允許觸發下一場劇場（有任何前景遮罩時為 false）。 */
  canStart: boolean;
  profileReady: boolean;
  state: LoveSaveState;
  theme: WorldTheme;
  playerPosition: { x: number; z: number };
  onStart: (event: LoveHeartEvent) => void;
};

export function useLoveHeartEventAutoStart({
  canStart,
  profileReady,
  state,
  theme,
  playerPosition,
  onStart,
}: LoveHeartEventAutoStartOptions): { current: { theme: WorldTheme; x: number; z: number } } {
  const restoreRef = useRef({ theme, x: playerPosition.x, z: playerPosition.z });

  useEffect(() => {
    if (!canStart || !profileReady) return;
    const pending = loveNextPendingHeartEvent(state);
    if (!pending) return;
    // 記住玩家原本所在位置與天色，劇場結束後平滑返回。
    restoreRef.current = { theme, x: playerPosition.x, z: playerPosition.z };
    onStart(pending.event);
  }, [canStart, onStart, playerPosition.x, playerPosition.z, profileReady, state, theme]);

  return restoreRef;
}
