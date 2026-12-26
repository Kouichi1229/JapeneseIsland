'use client';

/**
 * 心動劇場播放工作階段（QA 導演模式、相簿重溫與相簿重新挑戰共用）。
 *
 * - `play()`：QA 導演模式／相簿「▶ 播放重溫」。只取出劇本，不寫入好感度或
 *   `viewedHeartEventIds`；相簿重溫會帶 `cgReplay`，高潮必定播放已解鎖的 CG。
 * - `challenge()`：相簿「重新挑戰解鎖 CG」。走正式劇場流程，選到最心動選項
 *   才會解鎖 CG，因此不能標記成導演模式。
 * `activeRef` 供事件回呼同步判斷，避免 React state 尚未更新時誤寫存檔。
 */
import { useCallback, useRef, useState } from 'react';
import { loveDirectorEvent } from '../selectors/loveDirector';
import type { LoveHeartEvent } from '../../../data/love/heartEvents';
import type { LoveIntimacyLevel, LoveNpcId } from '../types';

export type LoveDirectorReplayStore = {
  active: boolean;
  activeRef: { current: boolean };
  /** 相簿重溫：不寫存檔也不重新解鎖，但高潮一定播放該張 CG。 */
  cgReplay: boolean;
  play: (npcId: LoveNpcId, level: LoveIntimacyLevel, cgReplay?: boolean) => LoveHeartEvent | null;
  /** 正式重新挑戰：好感度、已觀看紀錄與 CG 解鎖都照正常劇場規則寫入。 */
  challenge: (npcId: LoveNpcId, level: LoveIntimacyLevel) => LoveHeartEvent | null;
  finish: () => void;
};

export function useLoveDirectorReplay(): LoveDirectorReplayStore {
  const [active, setActive] = useState(false);
  const [cgReplay, setCgReplay] = useState(false);
  const activeRef = useRef(false);

  const play = useCallback((npcId: LoveNpcId, level: LoveIntimacyLevel, replayCg = false) => {
    const event = loveDirectorEvent(npcId, level);
    if (!event) return null;
    activeRef.current = true;
    setActive(true);
    setCgReplay(replayCg);
    return event;
  }, []);

  const challenge = useCallback((npcId: LoveNpcId, level: LoveIntimacyLevel) => {
    const event = loveDirectorEvent(npcId, level);
    if (!event) return null;
    activeRef.current = false;
    setActive(false);
    setCgReplay(false);
    return event;
  }, []);

  const finish = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    setCgReplay(false);
  }, []);

  return { active, activeRef, cgReplay, play, challenge, finish };
}
