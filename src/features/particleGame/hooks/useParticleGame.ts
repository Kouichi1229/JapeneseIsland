/**
 * 助詞小遊戲的狀態機。
 *
 * 只處理「待選 → 演出答對／選錯 → 重選或下一題 → 結算」的流程；
 * 抽題、計分與結算規則都在 `../engine/` 的純函式，畫面在
 * `src/components/islands/particle-game/`。
 */

'use client';

import { useCallback, useRef, useState } from 'react';
import {
  PARTICLE_GAME_QUESTIONS,
  type ParticleChoice,
  type ParticleGameSceneId,
} from '../../../data/particleGameQuestions';
import { buildParticleRound, type ParticleRoundQuestion } from '../engine/roundBuilder';
import {
  isParticleChoiceAccepted,
  recordParticleCorrectAnswer,
  type ParticleAnswerRecord,
} from '../engine/scoring';
import {
  buildParticleGrammarHighlights,
  summarizeParticleRound,
  type ParticleGrammarHighlight,
  type ParticleGrammarLookup,
  type ParticleRoundSummary,
} from '../engine/roundResult';

export interface ParticleFeedback {
  choice: ParticleChoice;
  correct: boolean;
  sceneId: ParticleGameSceneId;
  /** 答對時本題拿到的分數（第一次 10、第二次 5）；選錯為 0。 */
  score: number;
  /** 第二次仍錯：公布正解，只能進下一題。 */
  revealAnswer: boolean;
  /** 第一次選錯：可重選一次（重選先回到待選圖）。 */
  canRetry: boolean;
}

export interface UseParticleGameOptions {
  completedGrammarIds: readonly string[];
  lookupGrammar: ParticleGrammarLookup;
  onEarnCoins: (amount: number) => void;
  markGrammar: (id: string) => void;
  random?: () => number;
}

export interface ParticleGameController {
  round: readonly ParticleRoundQuestion[];
  question: ParticleRoundQuestion;
  index: number;
  total: number;
  feedback: ParticleFeedback | null;
  summary: ParticleRoundSummary | null;
  highlights: ParticleGrammarHighlight[];
  records: readonly ParticleAnswerRecord[];
  /** 目前題目已答錯的次數（0 = 還沒錯過）。 */
  wrongAttempts: number;
  selectChoice: (choice: ParticleChoice) => void;
  retry: () => void;
  goNext: () => void;
  restart: () => void;
}

export function useParticleGame({
  completedGrammarIds,
  lookupGrammar,
  onEarnCoins,
  markGrammar,
  random,
}: UseParticleGameOptions): ParticleGameController {
  const [round, setRound] = useState<ParticleRoundQuestion[]>(() =>
    buildParticleRound(PARTICLE_GAME_QUESTIONS, { random }),
  );
  const [index, setIndex] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [feedback, setFeedback] = useState<ParticleFeedback | null>(null);
  const [records, setRecords] = useState<ParticleAnswerRecord[]>([]);
  const [summary, setSummary] = useState<ParticleRoundSummary | null>(null);
  const [highlights, setHighlights] = useState<ParticleGrammarHighlight[]>([]);
  const lockedRef = useRef(false);

  const question = round[index];

  const selectChoice = useCallback((choice: ParticleChoice) => {
    // 演出中或已結算時鎖住選項，避免連點跳過場景或重複計分。
    if (lockedRef.current || summary || feedback || !question) return;
    lockedRef.current = true;

    if (isParticleChoiceAccepted(question, choice)) {
      const record = recordParticleCorrectAnswer(question, choice, wrongAttempts === 0 ? 1 : 2);
      setRecords((current) => [...current, record]);
      setFeedback({
        choice,
        correct: true,
        sceneId: record.sceneId,
        score: record.score,
        revealAnswer: false,
        canRetry: false,
      });
      return;
    }

    if (wrongAttempts === 0 && question.wrongSceneId) {
      setWrongAttempts(1);
      setFeedback({
        choice,
        correct: false,
        sceneId: question.wrongSceneId,
        score: 0,
        revealAnswer: false,
        canRetry: true,
      });
      return;
    }

    const sceneId = question.wrongSceneId ?? question.correctSceneIds[question.answer];
    if (!sceneId) return;
    setFeedback({ choice, correct: false, sceneId, score: 0, revealAnswer: true, canRetry: false });
  }, [feedback, question, summary, wrongAttempts]);

  const retry = useCallback(() => {
    if (!feedback?.canRetry) return;
    lockedRef.current = false;
    setFeedback(null);
  }, [feedback]);

  const goNext = useCallback(() => {
    if (!feedback) return;
    lockedRef.current = false;
    if (index + 1 < round.length) {
      setIndex(index + 1);
      setWrongAttempts(0);
      setFeedback(null);
      return;
    }
    const result = summarizeParticleRound(records, round.length);
    setHighlights(buildParticleGrammarHighlights(result.grammarIds, completedGrammarIds, lookupGrammar));
    setSummary(result);
    setFeedback(null);
    result.grammarIds.forEach((id) => markGrammar(id));
    if (result.coins > 0) onEarnCoins(result.coins);
  }, [
    completedGrammarIds,
    feedback,
    index,
    lookupGrammar,
    markGrammar,
    onEarnCoins,
    records,
    round.length,
  ]);

  const restart = useCallback(() => {
    lockedRef.current = false;
    // 再來一輪沿用本輪題目當「上一輪」，至少換掉 2 題且出題順序不同。
    setRound(buildParticleRound(PARTICLE_GAME_QUESTIONS, {
      random,
      previousQuestionIds: round.map((item) => item.id),
    }));
    setIndex(0);
    setWrongAttempts(0);
    setFeedback(null);
    setRecords([]);
    setSummary(null);
    setHighlights([]);
  }, [random, round]);

  return {
    round,
    question,
    index,
    total: round.length,
    feedback,
    summary,
    highlights,
    records,
    wrongAttempts,
    selectChoice,
    retry,
    goNext,
    restart,
  };
}
