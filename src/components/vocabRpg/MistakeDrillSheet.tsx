'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OptionsGrid } from './OptionsGrid';
import { QuestionCard } from './QuestionCard';
import { ResultSheet } from './ResultSheet';
import type { VrpgT } from './text';
import type { VocabQuestion } from '../../utils/vocabRpg/types';

const DRILL_LIMIT_MS = 10000;

export interface MistakeDrillSheetProps {
  t: VrpgT;
  questions: VocabQuestion[];
  onComplete: (allCorrect: boolean) => void;
  onSkip: () => void;
}

/** 10 秒錯題特訓：全部答對才能領回撤退時保留的另一半獎勵。 */
export const MistakeDrillSheet: React.FC<MistakeDrillSheetProps> = ({ t, questions, onComplete, onSkip }) => {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [wrongCount, setWrongCount] = useState(0);
  const [remaining, setRemaining] = useState(DRILL_LIMIT_MS);
  const startedAt = useRef(Date.now());
  const question = questions[index];

  useEffect(() => {
    startedAt.current = Date.now();
    setRemaining(DRILL_LIMIT_MS);
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, DRILL_LIMIT_MS - (Date.now() - startedAt.current)));
    }, 200);
    return () => window.clearInterval(timer);
  }, [index]);

  const resolved = chosen !== null || remaining <= 0;
  const isLast = index >= questions.length - 1;

  const advance = () => {
    const missed = chosen !== question.answer;
    const nextWrong = wrongCount + (missed ? 1 : 0);
    setWrongCount(nextWrong);
    if (isLast) {
      onComplete(nextWrong === 0);
      return;
    }
    setChosen(null);
    setIndex((value) => value + 1);
  };

  const stats = useMemo(() => [
    { label: t('vrpg.result.drillTitle'), value: t('vrpg.result.drillProgress', { current: index + 1, total: questions.length }) },
    { label: t('vrpg.battle.timeLeft', { sec: Math.ceil(remaining / 1000) }), value: t('vrpg.battle.answerReveal') },
  ], [index, questions.length, remaining, t]);

  if (!question) return null;

  return (
    <ResultSheet
      t={t}
      title={t('vrpg.result.drillTitle')}
      stats={stats}
      actions={
        resolved
          ? [{ label: isLast ? t('vrpg.common.confirm') : t('vrpg.battle.next'), onClick: advance, variant: 'primary' }]
          : [{ label: t('vrpg.result.retreat'), onClick: onSkip }]
      }
    >
      <QuestionCard t={t} question={question} remainingMs={null} />
      <OptionsGrid
        options={question.options}
        revealed={resolved}
        answer={question.answer}
        chosen={chosen}
        disabled={resolved}
        onPick={setChosen}
      />
    </ResultSheet>
  );
};

export default MistakeDrillSheet;
