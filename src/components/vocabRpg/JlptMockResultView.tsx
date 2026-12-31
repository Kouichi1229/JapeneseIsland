'use client';

import React, { useState } from 'react';
import type { VrpgT } from './text';
import type { VocabRpgLocaleCode } from '../../features/vocabRpg/types';
import type { JlptMockGradeResult, JlptMockLevel } from '../../features/vocabRpg/jlptMockTypes';
import { renderMockPromptJa } from './JlptMockExamView';

export interface JlptMockResultViewProps {
  t: VrpgT;
  lang: VocabRpgLocaleCode;
  result: JlptMockGradeResult;
  onRetry: (level: JlptMockLevel) => void;
  onBackLobby: () => void;
}

/** 和風模擬試卷成績單 ＋ 完整逐題詳解檢視（含全句翻譯與四選項解析）。 */
export const JlptMockResultView: React.FC<JlptMockResultViewProps> = ({
  t,
  lang,
  result,
  onRetry,
  onBackLobby,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');
  const wrongCount = result.reviews.filter((r) => !r.correct).length;
  const visibleReviews = filter === 'wrong'
    ? result.reviews.filter((r) => !r.correct)
    : result.reviews;

  return (
    <main className="vrpg-shell vrpg-mock-result">
      <section className="vrpg-mock-report-card">
        <div className="vrpg-mock-report-head">
          <div>
            <p className="vrpg-eyebrow">{t('vrpg.mock.passRule')}</p>
            <h1 className="vrpg-mock-report-title">
              {t('vrpg.mock.resultTitle', { level: result.level })}
            </h1>
          </div>
          <div className={`vrpg-mock-stamp${result.passed ? ' pass' : ' retry'}`}>
            {t(result.passed ? 'vrpg.mock.stampPass' : 'vrpg.mock.stampRetry')}
          </div>
        </div>

        <div className="vrpg-mock-score-row">
          <div className="vrpg-mock-score-box">
            <span>{t('vrpg.mock.scoreLabel')}</span>
            <strong>{t('vrpg.mock.scoreValue', { score: result.score })}</strong>
          </div>
          <div className="vrpg-mock-score-box">
            <span>{t('vrpg.mock.correctSummary', { correct: result.correctCount, total: result.totalCount })}</span>
            <strong>{t('vrpg.mock.goldReward', { gold: result.goldEarned })}</strong>
          </div>
        </div>

        <p className="vrpg-mock-coin-breakdown">
          {t('vrpg.mock.coinBase', { count: result.correctCount, coins: result.coinBreakdown.baseCoins })}
          {result.coinBreakdown.passBonus > 0
            ? ` ${t('vrpg.mock.coinPassBonus', { coins: result.coinBreakdown.passBonus })}`
            : ''}
          {result.coinBreakdown.timedBonus > 0
            ? ` ${t('vrpg.mock.coinTimedBonus', { coins: result.coinBreakdown.timedBonus })}`
            : ''}
          {` ${t('vrpg.mock.coinTotal', { coins: result.coinBreakdown.totalCoins })}`}
        </p>

        <div className="vrpg-mock-sections">
          <h2>{t('vrpg.mock.sectionBreakdown')}</h2>
          <div className="vrpg-mock-section-list">
            {result.sectionScores.map((sec) => (
              <div key={sec.sectionIndex} className="vrpg-mock-section-row">
                <div className="vrpg-mock-section-row-head">
                  <span>{t(sec.titleKey, { n: sec.sectionIndex })}</span>
                  <strong>{t('vrpg.mock.sectionScore', { correct: sec.correct, total: sec.total, rate: sec.rate })}</strong>
                </div>
                <div className="vrpg-progress-bar">
                  <i style={{ width: `${sec.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="vrpg-mock-sync-note">
          {wrongCount > 0
            ? t('vrpg.mock.wrongSynced', { count: wrongCount })
            : t('vrpg.mock.allCorrectNote')}
        </p>

        <div className="vrpg-mock-report-actions">
          <button
            type="button"
            className="vrpg-btn vrpg-btn-primary"
            onClick={() => onRetry(result.level)}
          >
            {t('vrpg.mock.retrySameLevel')}
          </button>
          <button type="button" className="vrpg-btn" onClick={onBackLobby}>
            {t('vrpg.mock.backLobby')}
          </button>
        </div>
      </section>

      <section className="vrpg-mock-review-section">
        <div className="vrpg-mock-review-head">
          <h2>{t('vrpg.mock.reviewTitle')}</h2>
          <div className="vrpg-mock-filter-tabs">
            <button
              type="button"
              className={`vrpg-mock-filter-btn${filter === 'all' ? ' active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {t('vrpg.mock.filterAll', { count: result.reviews.length })}
            </button>
            <button
              type="button"
              className={`vrpg-mock-filter-btn${filter === 'wrong' ? ' active' : ''}`}
              onClick={() => setFilter('wrong')}
            >
              {t('vrpg.mock.filterWrong', { count: wrongCount })}
            </button>
          </div>
        </div>

        <div className="vrpg-mock-review-list">
          {visibleReviews.map(({ question, chosen, correct }) => {
            const notes = lang === 'en' ? question.optionNotesEn : question.optionNotesZh;
            const translation = lang === 'en' ? question.sentenceEn : question.sentenceZh;
            return (
              <article key={question.id} className={`vrpg-mock-review-item${correct ? ' is-correct' : ' is-wrong'}`}>
                <div className="vrpg-mock-review-item-head">
                  <strong>Q{question.number}</strong>
                  <span className={`vrpg-mock-status-pill${correct ? ' ok' : ' ng'}`}>
                    {correct ? '○' : '✕'}
                  </span>
                </div>
                <p className="vrpg-mock-review-prompt" lang="ja">
                  {renderMockPromptJa(question.promptJa)}
                </p>
                <p className="vrpg-mock-review-translation">
                  <strong>{t('vrpg.mock.translationLabel')}:</strong> {translation}
                </p>
                <div className="vrpg-mock-review-answers">
                  <span>
                    {t('vrpg.mock.yourChoice', { choice: '' })}
                    <span lang={chosen ? 'ja' : undefined}>{chosen ?? t('vrpg.mock.unanswered')}</span>
                  </span>
                  <span>
                    {t('vrpg.mock.correctAnswer', { answer: '' })}
                    <span lang="ja">{question.answer}</span>
                  </span>
                </div>
                <div className="vrpg-mock-options-notes">
                  <p className="vrpg-mock-notes-label">{t('vrpg.mock.optionsAnalysis')}</p>
                  <ul>
                    {question.options.map((opt, idx) => (
                      <li key={opt} className={opt === question.answer ? 'is-answer' : opt === chosen ? 'is-chosen-wrong' : ''}>
                        <span className="vrpg-mock-note-opt" lang="ja">{idx + 1}. {opt}</span>
                        <span className="vrpg-mock-note-desc" lang={lang === 'en' ? 'ja' : undefined}>{notes[opt] ?? ''}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};

export default JlptMockResultView;
