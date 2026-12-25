import React from 'react';
import type { VocabQuestion, VocabWordPos } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

const PROMPT_KEY: Record<VocabQuestion['kind'], string> = {
  reading: 'vrpg.prompt.reading',
  kanji_reverse: 'vrpg.prompt.kanji',
  example: 'vrpg.prompt.example',
};

const POS_KEY: Record<VocabWordPos, string> = {
  noun: 'vrpg.pos.noun',
  verb: 'vrpg.pos.verb',
  transitive_verb: 'vrpg.pos.transitive_verb',
  intransitive_verb: 'vrpg.pos.intransitive_verb',
  i_adjective: 'vrpg.pos.i_adjective',
  na_adjective: 'vrpg.pos.na_adjective',
  adverb: 'vrpg.pos.adverb',
};

export interface QuestionCardProps {
  t: VrpgT;
  question: VocabQuestion;
  remainingMs?: number | null;
  /** 振假名放大鏡提供的平假名讀音；神域盲測時上層傳 null。 */
  furigana?: string | null;
}

/** 題目卡：純日語題幹大字（text-4xl），置於 3D 戰場正下方。 */
export const QuestionCard: React.FC<QuestionCardProps> = ({ t, question, remainingMs, furigana }) => (
  <div className="vrpg-question-card vrpg-card">
    <p className="vrpg-eyebrow">{t(PROMPT_KEY[question.kind])}</p>
    {furigana ? (
      <p className="vrpg-question-furigana" lang="ja">{furigana}</p>
    ) : null}
    <p className="vrpg-question-prompt text-2xl md:text-4xl" lang="ja">{question.prompt}</p>
    {question.contextSentence ? (
      <div className="vrpg-context-clue">
        <span className="vrpg-context-clue-label">{t('vrpg.battle.contextClue')}</span>
        <p className="vrpg-context-clue-sentence" lang="ja">{question.contextSentence}</p>
      </div>
    ) : null}
    {question.pos ? (
      <p className="vrpg-clue-badge">{t(POS_KEY[question.pos])}</p>
    ) : null}
    {question.clue ? (
      <p className="vrpg-clue-badge">{t('vrpg.battle.clue', { clue: question.clue })}</p>
    ) : null}
    {typeof remainingMs === 'number' ? (
      <p className="vrpg-question-sub" role="timer">{t('vrpg.battle.timeLeft', { sec: Math.ceil(remainingMs / 1000) })}</p>
    ) : null}
  </div>
);

export default QuestionCard;
