import React from 'react';
import type { VocabQuestion } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

const PROMPT_KEY: Record<VocabQuestion['kind'], string> = {
  reading: 'vrpg.prompt.reading',
  kanji_reverse: 'vrpg.prompt.kanji',
  example: 'vrpg.prompt.example',
};

export interface QuestionCardProps {
  t: VrpgT;
  question: VocabQuestion;
  remainingMs?: number | null;
}

/** 題目卡：純日語題幹大字（text-4xl），置於 3D 戰場正下方。 */
export const QuestionCard: React.FC<QuestionCardProps> = ({ t, question, remainingMs }) => (
  <div className="vrpg-question-card vrpg-card">
    <p className="vrpg-eyebrow">{t(PROMPT_KEY[question.kind])}</p>
    <p className="vrpg-question-prompt text-2xl md:text-4xl" lang="ja">{question.prompt}</p>
    {question.kind === 'example' && question.clue ? (
      <p className="vrpg-clue-badge">{t('vrpg.battle.clue', { clue: question.clue })}</p>
    ) : null}
    {typeof remainingMs === 'number' ? (
      <p className="vrpg-question-sub" role="timer">{t('vrpg.battle.timeLeft', { sec: Math.ceil(remainingMs / 1000) })}</p>
    ) : null}
  </div>
);

export default QuestionCard;
