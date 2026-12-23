import React from 'react';
import type { VocabQuestion } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

const PROMPT_KEY: Record<VocabQuestion['kind'], string> = {
  meaning: 'vrpg.prompt.meaning',
  reading: 'vrpg.prompt.reading',
  example: 'vrpg.prompt.example',
  boss_reverse: 'vrpg.prompt.bossReverse',
};

export interface QuestionCardProps {
  t: VrpgT;
  question: VocabQuestion;
  /** 振假名放大鏡：一般關卡在漢字單字上方顯示讀音。 */
  reading?: string | null;
  remainingMs?: number | null;
}

/** 題目卡：固定放在 3D 戰場正下方，兩行內自動縮放，不撐高擠壓其他區塊。 */
export const QuestionCard: React.FC<QuestionCardProps> = ({ t, question, reading, remainingMs }) => (
  <div className="vrpg-question-card vrpg-card">
    <p className="vrpg-eyebrow">{t(PROMPT_KEY[question.kind])}</p>
    {reading ? <p className="vrpg-question-sub">{reading}</p> : null}
    <p className="vrpg-question-prompt" lang="ja">{question.prompt}</p>
    {question.promptSub ? <p className="vrpg-question-sub">{question.promptSub}</p> : null}
    {typeof remainingMs === 'number' ? (
      <p className="vrpg-question-sub" role="timer">{t('vrpg.battle.timeLeft', { sec: Math.ceil(remainingMs / 1000) })}</p>
    ) : null}
  </div>
);
