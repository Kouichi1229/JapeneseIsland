'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createBattleState,
  healInBattle,
  isUltimateReady,
  resolveAnswer,
  resolveUltimate,
  reviveBattle,
  usePurifyingWhisk,
} from '../../../utils/vocabRpg/battleEngine';
import type {
  VocabQuestion,
  VocabRpgAnswerResolution,
  VocabRpgBattleSetup,
  VocabRpgBattleState,
} from '../../../utils/vocabRpg/types';

export interface BattleFeedback {
  chosen: string | null;
  correct: boolean;
  timedOut: boolean;
  resolution: VocabRpgAnswerResolution | null;
  ultimate: boolean;
}

export interface DamagePopup {
  id: number;
  value: number;
  kind: 'damage' | 'crit' | 'taken';
  side: 'player' | 'enemy';
}

interface UseVocabRpgBattleArgs {
  setup: VocabRpgBattleSetup;
  questions: VocabQuestion[];
  /** 每題限時（毫秒）；Boss 戰 8000，其餘 0 代表不限時。 */
  timeLimitMs?: number;
  onWrongWord?: (wordId: string) => void;
}

export function useVocabRpgBattle({ setup, questions, timeLimitMs = 0, onWrongWord }: UseVocabRpgBattleArgs) {
  const [state, setState] = useState<VocabRpgBattleState>(() => createBattleState(setup));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<BattleFeedback | null>(null);
  const [damagePopups, setDamagePopups] = useState<DamagePopup[]>([]);
  const [attackPulse, setAttackPulse] = useState(0);
  const [hitPulse, setHitPulse] = useState(0);
  const [ultimatePulse, setUltimatePulse] = useState(0);
  const [wrongPulse, setWrongPulse] = useState(0);
  const [lastCrit, setLastCrit] = useState(false);
  const [remainingMs, setRemainingMs] = useState(timeLimitMs);
  const questionStart = useRef(0);
  const popupId = useRef(0);
  const locked = useRef(false);

  const question = questions.length > 0 ? questions[index % questions.length] : null;
  const ultimateReady = isUltimateReady(state, setup);
  const fever = state.combo >= 3;

  const pushPopup = useCallback((value: number, kind: DamagePopup['kind'], side: DamagePopup['side']) => {
    popupId.current += 1;
    const popup: DamagePopup = { id: popupId.current, value, kind, side };
    setDamagePopups((current) => [...current, popup]);
    window.setTimeout(() => {
      setDamagePopups((current) => current.filter((entry) => entry.id !== popup.id));
    }, 1000);
  }, []);

  const resetQuestionClock = useCallback(() => {
    questionStart.current = Date.now();
    locked.current = false;
    setRemainingMs(timeLimitMs);
  }, [timeLimitMs]);

  useEffect(() => {
    resetQuestionClock();
  }, [index, resetQuestionClock]);

  const answer = useCallback((option: string | null, timedOut = false) => {
    if (!question || locked.current || feedback || state.status !== 'active') return;
    locked.current = true;
    const correct = option !== null && option === question.answer;
    const elapsedMs = Date.now() - questionStart.current;
    const resolution = resolveAnswer(state, setup, {
      correct,
      elapsedMs,
      wordId: question.wordId,
      timedOut,
    });
    setState(resolution.state);
    setFeedback({ chosen: option, correct, timedOut, resolution, ultimate: false });
    if (correct) {
      setAttackPulse((value) => value + 1);
      setHitPulse((value) => value + 1);
      setLastCrit(resolution.critical);
      pushPopup(resolution.damageDealt, resolution.critical ? 'crit' : 'damage', 'enemy');
    } else {
      if (!resolution.substituteConsumed) pushPopup(resolution.playerDamage, 'taken', 'player');
      setWrongPulse((value) => value + 1);
      onWrongWord?.(question.wordId);
    }
  }, [feedback, onWrongWord, pushPopup, question, setup, state]);

  const next = useCallback(() => {
    if (!feedback) return;
    setFeedback(null);
    setIndex((value) => value + 1);
  }, [feedback]);

  const castUltimate = useCallback(() => {
    if (!isUltimateReady(state, setup)) return;
    const resolution = resolveUltimate(state, setup);
    setState(resolution.state);
    setHitPulse((value) => value + 1);
    setUltimatePulse((value) => value + 1);
    pushPopup(resolution.damageDealt, 'crit', 'enemy');
    setFeedback((current) => current ?? {
      chosen: null,
      correct: true,
      timedOut: false,
      resolution: null,
      ultimate: true,
    });
  }, [pushPopup, setup, state]);

  const removeOption = useCallback(() => {
    setState((current) => usePurifyingWhisk(current, setup));
  }, [setup]);

  const drinkDaifuku = useCallback((amount: number) => {
    setState((current) => healInBattle(current, setup, amount));
  }, [setup]);

  const revive = useCallback(() => {
    setState((current) => reviveBattle(current, setup));
    resetQuestionClock();
  }, [resetQuestionClock, setup]);

  // Boss 戰倒數：以 200ms 更新剩餘秒數，歸零自動判為答錯。
  useEffect(() => {
    if (!timeLimitMs || state.status !== 'active') return;
    const timer = window.setInterval(() => {
      const left = timeLimitMs - (Date.now() - questionStart.current);
      setRemainingMs(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(timer);
        answer(null, true);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [answer, index, state.status, timeLimitMs]);

  const progress = useMemo(() => ({
    current: Math.min(index + 1, questions.length),
    total: questions.length,
  }), [index, questions.length]);

  return {
    state,
    question,
    feedback,
    damagePopups,
    attackPulse,
    hitPulse,
    ultimatePulse,
    wrongPulse,
    lastCrit,
    remainingMs,
    ultimateReady,
    fever,
    progress,
    answer,
    next,
    castUltimate,
    removeOption,
    drinkDaifuku,
    revive,
  };
}
