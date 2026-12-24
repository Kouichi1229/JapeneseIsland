'use client';

/**
 * QA 導演模式工作階段。
 *
 * `play()` 只負責取出劇本並標記「這是測試重播」，不寫入任何好感度或
 * `viewedHeartEventIds`；沙盒在劇場結束時呼叫 `finish()` 收尾。
 * `activeRef` 供事件回呼同步判斷，避免 React state 尚未更新時誤寫存檔。
 */
import { useCallback, useRef, useState } from 'react';
import { loveDirectorEvent } from '../selectors/loveDirector';
import type { LoveHeartEvent } from '../../../data/love/heartEvents';
import type { LoveIntimacyLevel, LoveNpcId } from '../types';

export type LoveDirectorReplayStore = {
  active: boolean;
  activeRef: { current: boolean };
  play: (npcId: LoveNpcId, level: LoveIntimacyLevel) => LoveHeartEvent | null;
  finish: () => void;
};

export function useLoveDirectorReplay(): LoveDirectorReplayStore {
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);

  const play = useCallback((npcId: LoveNpcId, level: LoveIntimacyLevel) => {
    const event = loveDirectorEvent(npcId, level);
    if (!event) return null;
    activeRef.current = true;
    setActive(true);
    return event;
  }, []);

  const finish = useCallback(() => {
    activeRef.current = false;
    setActive(false);
  }, []);

  return { active, activeRef, play, finish };
}
