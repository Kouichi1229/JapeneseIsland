/**
 * 助詞小遊戲的舞台：場景、挖空句子、兩個選項與下方解說。
 *
 * 場景與文案全部來自 ParticleGameScenes（站長定案美術），這裡只負責
 * 待選 → 答對／選錯的切換與版面，不在外層疊加 transform 動畫。
 */

'use client';

import { Fragment } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import {
  PARTICLE_SCENE_EXPLANATIONS,
  ParticleScene,
} from './ParticleGameScenes';
import {
  PARTICLE_GROUP_LABEL_EN,
  PARTICLE_SCENE_EXPLANATIONS_EN,
  PARTICLE_SENTENCE_EN,
} from '../../../i18n/content/particleGame.en';
import { useI18n } from '../../../i18n';
import type { ParticleChoice } from '../../../data/particleGameQuestions';
import type { ParticleRoundQuestion } from '../../../features/particleGame/engine/roundBuilder';
import type { ParticleFeedback } from '../../../features/particleGame/hooks/useParticleGame';

const GROUP_LABEL: Record<ParticleRoundQuestion['group'], string> = {
  'wa-ga': '聚光燈 · は／が',
  'ni-de': '場所 · に／で',
  'wo-ga': '對象 · を／が',
  'he-ni': '方向 · へ／に',
};

function SentenceWithBlanks({ japanese, fill }: { japanese: string; fill: ParticleChoice | null }) {
  const { t } = useI18n();
  const parts = japanese.split('＿');
  return <p className="pg-sentence" lang="ja">
    {parts.map((part, index) => <Fragment key={`${index}-${part}`}>
      {part}
      {index < parts.length - 1 && <span className={`pg-blank${fill ? ' is-filled' : ''}`} aria-label={fill ? t('填入 {particle}', { particle: fill }) : t('助詞挖空')}>
        {fill ?? '？'}
      </span>}
    </Fragment>)}
  </p>;
}

export function ParticleGameStage({
  question,
  feedback,
  questionNumber,
  total,
  isLast,
  onSelect,
  onRetry,
  onNext,
}: {
  question: ParticleRoundQuestion;
  feedback: ParticleFeedback | null;
  questionNumber: number;
  total: number;
  isLast: boolean;
  onSelect: (choice: ParticleChoice) => void;
  onRetry: () => void;
  onNext: () => void;
}) {
  const { t, locale } = useI18n();
  const sceneId = feedback?.sceneId ?? question.idleSceneId;
  const explanation = feedback
    ? (locale === 'en' ? PARTICLE_SCENE_EXPLANATIONS_EN[feedback.sceneId] : PARTICLE_SCENE_EXPLANATIONS[feedback.sceneId])
    : undefined;
  const tone = feedback ? (feedback.correct ? 'is-ok' : 'is-ng') : 'is-idle';
  const nextLabel = isLast ? t('看結算') : t('下一題');
  const groupLabel = locale === 'en' ? PARTICLE_GROUP_LABEL_EN[question.group] : GROUP_LABEL[question.group];

  return <section className="pg-stage" aria-label={t('第 {n} 題，共 {total} 題', { n: questionNumber, total })}>
    <div className="pg-stage-head">
      <span className="pg-progress">{t('第 {n} / {total} 題', { n: questionNumber, total })}</span>
      <span className="pg-group-tag">{groupLabel}</span>
    </div>

    <div className="pg-play">
      <div className="pg-scene-column">
        <div className={`pg-scene ${tone}`}>
          <ParticleScene id={sceneId} className="pg-scene-svg" />
        </div>
        {explanation
          ? <p className="pg-explain" role="status">{explanation}</p>
          : <p className="pg-explain is-empty">{t('把助詞放進空格，看看舞台怎麼演。')}</p>}
      </div>

      <div className="pg-answer-column">
        <div className="pg-prompt">
          <SentenceWithBlanks japanese={question.japanese} fill={feedback?.choice ?? null} />
          <p className="pg-translation">{locale === 'en' ? PARTICLE_SENTENCE_EN[question.id] ?? question.chinese : question.chinese}</p>
        </div>

        <div className="pg-choices" role="group" aria-label={t('選一個助詞')}>
          {question.displayChoices.map((choice) => <button
            key={choice}
            type="button"
            lang="ja"
            className={`pg-choice${feedback?.choice === choice ? ' is-picked' : ''}`}
            disabled={feedback !== null}
            onClick={() => onSelect(choice)}
          >{choice}</button>)}
        </div>

        <div className="pg-actions">
          {!feedback && <p className="pg-hint">{t('選錯也沒關係，先看搞笑後果，再選一次。')}</p>}
          {feedback?.canRetry && <>
            <p className="pg-hint is-wrong">{t('這是選錯的畫面，再選一次看看。')}</p>
            <button type="button" className="pg-next" onClick={onRetry}>{t('重選一次')} <GameIcon name="arrowRight" size={13} /></button>
          </>}
          {feedback && !feedback.canRetry && <>
            <p className={`pg-hint ${feedback.correct ? 'is-correct' : 'is-wrong'}`}>
              {feedback.correct
                ? t('答對了！+{score} 分', { score: feedback.score }) + (question.acceptedChoices.length > 1 ? t('（{choices} 都成立）', { choices: question.acceptedChoices.join('／') }) : '')
                : t('公布答案：{answer}', { answer: question.answer })}
            </p>
            <button type="button" className="pg-next" onClick={onNext}>{nextLabel} <GameIcon name="arrowRight" size={13} /></button>
          </>}
        </div>
      </div>
    </div>
  </section>;
}

export default ParticleGameStage;
