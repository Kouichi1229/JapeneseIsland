"use client";

/**
 * 108 除夜鐘的 UI 狀態封裝：快問快答、親手連敲、撞鐘音效與百八紀念獎勵。
 *
 * 規則全部在 `../engine/templeBellQuest`（純函式），這裡只負責把新狀態寫回
 * React state、播放青銅鐘聲，並把「親手連敲滿 108 下」的金幣獎勵交給頁面。
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { playTempleBellTone, primeTempleBellRecording } from "../audio/templeBellTone";
import {
  advanceTempleBellQuestion,
  answerTempleBellQuestion,
  claimTempleBellHandReward,
  createTempleBellQuestState,
  prepareTempleBellQuizOnOpen,
  restartTempleBellQuiz,
  setTempleBellMode,
  strikeTempleBellByHand,
  strikeTempleBellFinal,
  type TempleBellMode,
  type TempleBellQuestState,
} from "../engine/templeBellQuest";

export interface TempleBellQuestApi {
  bellState: TempleBellQuestState;
  answerBell: (optionId: string) => void;
  advanceBell: () => void;
  finalStrike: () => void;
  handStrike: () => void;
  changeBellMode: (mode: TempleBellMode) => void;
  /** 每次開啟面板時重抽十題並打散選項（半途的進度不受影響）。 */
  refreshBellQuiz: () => void;
  /** 淨化完成後再抽一輪新的十題。 */
  replayBellQuiz: () => void;
}

export function useTempleBellQuest({ addCoins }: { addCoins: (amount: number) => void }): TempleBellQuestApi {
  const [bellState, setBellState] = useState<TempleBellQuestState>(createTempleBellQuestState);

  // 鐘樓一進場就預載真實青銅鐘聲，第一次敲鐘不必等音檔。
  useEffect(() => {
    primeTempleBellRecording();
  }, []);

  const answerBell = useCallback((optionId: string) => {
    setBellState((previous) => {
      const result = answerTempleBellQuestion(previous, optionId);
      if (result.struck) playTempleBellTone(result.state.awaitingFinalStrike ? 0.95 : 0.8);
      return result.state;
    });
  }, []);

  const advanceBell = useCallback(() => {
    setBellState((previous) => advanceTempleBellQuestion(previous));
  }, []);

  const finalStrike = useCallback(() => {
    setBellState((previous) => {
      if (!previous.awaitingFinalStrike) return previous;
      playTempleBellTone(1);
      return strikeTempleBellFinal(previous);
    });
  }, []);

  const handStrike = useCallback(() => {
    setBellState((previous) => {
      const next = strikeTempleBellByHand(previous);
      playTempleBellTone(Math.min(1, 0.55 + next.handStrikes / 260));
      const reward = claimTempleBellHandReward(next);
      if (reward.coins > 0) addCoins(reward.coins);
      return reward.state;
    });
  }, [addCoins]);

  const changeBellMode = useCallback((next: TempleBellMode) => {
    setBellState((previous) => setTempleBellMode(previous, next));
  }, []);

  const refreshBellQuiz = useCallback(() => {
    setBellState((previous) => prepareTempleBellQuizOnOpen(previous));
  }, []);

  const replayBellQuiz = useCallback(() => {
    setBellState((previous) => restartTempleBellQuiz(previous));
  }, []);

  return useMemo(() => ({
    bellState,
    answerBell,
    advanceBell,
    finalStrike,
    handStrike,
    changeBellMode,
    refreshBellQuiz,
    replayBellQuiz,
  }), [bellState, answerBell, advanceBell, finalStrike, handStrike, changeBellMode, refreshBellQuiz, replayBellQuiz]);
}
