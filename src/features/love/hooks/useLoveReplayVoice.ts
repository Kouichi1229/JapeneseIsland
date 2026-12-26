'use client';

/**
 * 對話框「重聽語音」的狀態封裝：收集各模式目前顯示的台詞，再交由純函式解析目標。
 *
 * 純閒聊模式只認 `LoveCasualChatPanel` 回報的那一句，因此每日對話次數用完後
 * 即使快取仍留著舊 dailyChats／情境 ID，也不會播錯語音。
 */

import { useCallback, useState } from 'react';
import {
  resolveLoveReplayTarget,
  type LoveReplayMode,
  type LoveSpokenLine,
} from '../selectors/loveReplayVoice';
import { playLoveVoice } from '../audio/loveVoicePlayer';
import { resolveLovePlayerText } from '../persistence/loveProfileStorage';
import type { LoveNpcId, LovePlayerProfile } from '../types';

/** 情境模式目前顯示的台詞（已套用玩家稱呼的文字）。 */
export type LoveScenarioVoiceLine = { id: string; text: string } | null;

export type LoveReplayVoiceApi = {
  /** 純閒聊面板回報目前顯示的台詞；`null` 代表面板已卸載。 */
  setCasualLine: (line: LoveSpokenLine | null) => void;
  /** 日常閒聊面板回報目前顯示的台詞。 */
  setDailyLine: (line: LoveSpokenLine | null) => void;
  /** 面板可帶入自己「目前顯示的那一句」；純閒聊模式只認這一句。 */
  onReplayVoice: (line?: LoveSpokenLine) => void;
};

export function useLoveReplayVoice({
  npcId,
  mode,
  casualMode,
  scenarioLine,
  playerProfile = null,
}: {
  npcId: LoveNpcId;
  mode: LoveReplayMode;
  /** 今日 3 次好感對話用完、畫面由純閒聊接手時為 true。 */
  casualMode: boolean;
  scenarioLine: LoveScenarioVoiceLine;
  playerProfile?: LovePlayerProfile | null;
}): LoveReplayVoiceApi {
  const [casualLine, setCasualLine] = useState<LoveSpokenLine | null>(null);
  const [dailyLine, setDailyLine] = useState<LoveSpokenLine | null>(null);

  const onReplayVoice = useCallback((line?: LoveSpokenLine) => {
    const target = resolveLoveReplayTarget({
      npcId,
      mode: casualMode ? 'casual' : mode,
      casualLineId: line?.id ?? casualLine?.id,
      dailyLineId: line?.id ?? dailyLine?.id,
      scenarioLineId: scenarioLine?.id,
    });
    if (!target) return;
    if (target.source === 'scenario') {
      playLoveVoice(target.npcId, target.lineId, scenarioLine?.text ?? '');
      return;
    }
    // 面板帶進來的那一句最準；回報狀態只是沒有直接傳參時的後備。
    const spoken = line ?? (target.source === 'casual' ? casualLine : dailyLine);
    playLoveVoice(target.npcId, target.lineId, resolveLovePlayerText(spoken?.lineJa ?? '', playerProfile));
  }, [casualLine, casualMode, dailyLine, mode, npcId, playerProfile, scenarioLine]);

  return { setCasualLine, setDailyLine, onReplayVoice };
}
