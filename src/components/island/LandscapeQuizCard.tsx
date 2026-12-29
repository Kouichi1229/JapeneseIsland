'use client';

import { useEffect, useMemo, useState } from 'react';
import type { QuizItem } from '../../types';
import { deterministicShuffle } from '../../utils/shuffle';
import { parseQuizQuestion, splitExplanation } from '../../utils/quizQuestion';
import { playKarutaMiss, playStampSound } from '../../utils/soundEffects';
import { JLPT_TONE } from '../../features/study/catalog';
import { localizeQuiz, useI18n } from '../../i18n';
import { GameIcon } from '../ui/GameIcons';

interface LandscapeQuizCardProps {
  quiz: QuizItem;
  index: number;
  total: number;
  mastered: boolean;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
}

/** 手機橫向單屏測驗卡：左欄題目、右欄四選項，作答後在原位顯示解析。 */
export default function LandscapeQuizCard({ quiz: sourceQuiz, index, total, mastered, onAnswer, onNext }: LandscapeQuizCardProps) {
  const { t, locale } = useI18n();
  const quiz = useMemo(() => localizeQuiz(sourceQuiz, locale), [sourceQuiz, locale]);
  const [phase, setPhase] = useState<'front' | 'correct' | 'wrong'>('front');
  const [selected, setSelected] = useState('');
  const [input, setInput] = useState('');
  const parts = useMemo(() => parseQuizQuestion(quiz.question), [quiz.question]);
  const explanation = useMemo(() => splitExplanation(quiz.explanation), [quiz.explanation]);
  const choices = useMemo(() => deterministicShuffle(quiz.options ?? [], quiz.id), [quiz.id, quiz.options]);
  const isFillIn = quiz.type === 'fill-in';

  useEffect(() => {
    setPhase('front');
    setSelected('');
    setInput('');
  }, [quiz.id]);

  const finish = (ok: boolean, chosen: string) => {
    if (phase !== 'front') return;
    setSelected(chosen);
    setPhase(ok ? 'correct' : 'wrong');
    if (ok) playStampSound();
    else playKarutaMiss();
    onAnswer(ok);
  };

  const submitFillIn = () => {
    if (!input.trim()) return;
    const ok = quiz.correctAnswers.some((answer) => answer.trim() === input.trim());
    finish(ok, input.trim());
  };

  return <article className={`landscape-quiz-card is-${phase}`}>
    <section className="lqc-panel lqc-question">
      <header className="lqc-head">
        <span className="lqc-index">{t('測驗 {n} / {total}', { n: index + 1, total })}</span>
        <span className={`jlpt-badge jlpt-${JLPT_TONE[quiz.jlptLevel]}`}>{quiz.jlptLevel}</span>
        {mastered && <span className="lqc-mastered inline-flex items-center gap-1"><GameIcon name="check" size={12} />已掌握</span>}
      </header>
      {parts.titleTag && <p lang={locale === 'en' ? 'en' : 'ja'} className={`lqc-title-tag ${locale === 'en' ? '' : 'font-jp'}`.trim()}>{parts.titleTag.replace(/[【】]/g, '')}</p>}
      {parts.contextHint && <p className="lqc-context"><GameIcon name="face" size={12} /> {parts.contextHint}</p>}
      {parts.jaSentence && <p lang="ja" className="font-jp lqc-sentence">{parts.jaSentence}</p>}
      {parts.zhHint && <p className="lqc-zh"><GameIcon name="face" size={12} /> {parts.zhHint}</p>}
      {parts.instruction && <p className="lqc-instruction">{parts.instruction}</p>}
    </section>

    <section className="lqc-panel lqc-choices">
      {isFillIn
        ? <form className="lqc-fill" onSubmit={(event) => { event.preventDefault(); submitFillIn(); }}>
          <label htmlFor={`lqc-input-${quiz.id}`}>請輸入答案</label>
          <input
            id={`lqc-input-${quiz.id}`}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={phase !== 'front'}
            autoComplete="off"
            lang="ja"
            className="font-jp"
          />
          <button type="submit" disabled={phase !== 'front' || !input.trim()}>送出答案</button>
        </form>
        : <div className="lqc-options">
          {choices.map((choice, optionIndex) => {
            const isAnswer = quiz.correctAnswers.includes(choice);
            const state = phase === 'front'
              ? ''
              : isAnswer
                ? 'is-correct'
                : choice === selected
                  ? 'is-wrong'
                  : 'is-muted';
            return <button
              key={`${choice}-${optionIndex}`}
              type="button"
              className={`lqc-option ${state}`}
              disabled={phase !== 'front'}
              onClick={() => finish(isAnswer, choice)}
            >
              <span className="lqc-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
              <span lang="ja" className="font-jp">{choice}</span>
            </button>;
          })}
        </div>}

      {phase !== 'front' && <div className={`lqc-feedback ${phase === 'correct' ? 'is-correct' : 'is-wrong'}`} role="status">
        <strong className="inline-flex items-center gap-1">{phase === 'correct' ? <><GameIcon name="check" size={13} /> 正解！</> : '再記一次，下次就會了。'}</strong>
        {isFillIn && phase === 'wrong' && <p>{t('正確答案：')}<b lang="ja" className="font-jp">{quiz.correctAnswers.join('／')}</b></p>}
        <p>{explanation.lead || explanation.raw}</p>
        {(explanation.keyPoint || explanation.comparison) && <p>{explanation.keyPoint || explanation.comparison}</p>}
        <button type="button" onClick={onNext}>下一題 <GameIcon name="arrowRight" size={13} /></button>
      </div>}
    </section>
  </article>;
}
