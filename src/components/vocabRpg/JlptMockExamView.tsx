'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { VrpgT } from './text';
import type { JlptMockExam } from '../../features/vocabRpg/jlptMockTypes';
import { formatExamClock, isTimerUrgent } from '../../features/vocabRpg/engine/jlptMockTimerAndCoins';

export interface JlptMockExamViewProps {
  t: VrpgT;
  exam: JlptMockExam;
  onSubmit: (answers: Record<string, string>) => void;
  onExit: () => void;
}

/** 安全解析 `<u>...</u>` 標記為日檢官方底線高亮。 */
export function renderMockPromptJa(text: string): React.ReactNode {
  const segments = text.split(/(<u>.*?<\/u>)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith('<u>') && seg.endsWith('</u>')) {
      return (
        <u key={idx} className="vrpg-mock-underline">
          {seg.slice(3, -4)}
        </u>
      );
    }
    return <React.Fragment key={idx}>{seg}</React.Fragment>;
  });
}

/** 和風擬真試卷作答介面：暖米色和紙質感、頂部大題標題與跳題導覽列、支援計時自動交卷。 */
export const JlptMockExamView: React.FC<JlptMockExamViewProps> = ({
  t,
  exam,
  onSubmit,
  onExit,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.timeLimitSec);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [locked, setLocked] = useState(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittedRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (exam.timed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            setLocked(true);
            if (!submittedRef.current) {
              submittedRef.current = true;
              onSubmit(answersRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      } else {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam.timed, onSubmit]);

  const question = exam.questions[currentIdx];
  const section = useMemo(
    () => exam.sections.find((s) => s.index === question.sectionIndex) ?? exam.sections[0],
    [exam.sections, question.sectionIndex],
  );
  const answeredCount = Object.keys(answers).length;
  const totalCount = exam.questions.length;
  const selected = answers[question.id] ?? null;

  const handleSelect = (option: string) => {
    if (locked || submittedRef.current) return;
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
  };

  const handleSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setLocked(true);
    onSubmit(answers);
  };

  const urgent = exam.timed && isTimerUrgent(secondsLeft);

  return (
    <main className="vrpg-shell vrpg-mock-exam">
      <header className="vrpg-mock-exam-top">
        <div className="vrpg-mock-exam-meta">
          <span className="vrpg-mock-level-badge">JLPT {exam.level}</span>
          <strong className="vrpg-mock-section-title">
            {t(section.titleKey, { n: section.index })}
          </strong>
          <span className="vrpg-mock-progress-text">
            {t('vrpg.mock.answeredCount', { answered: answeredCount, total: totalCount })}
          </span>
        </div>
        <div className="vrpg-mock-exam-clock">
          {exam.timed ? (
            <span className={`vrpg-mock-timer-badge${urgent ? ' urgent' : ''}`} role="timer">
              {t('vrpg.mock.timeLeft', { time: formatExamClock(secondsLeft) })}
            </span>
          ) : (
            <span className="vrpg-mock-timer-badge is-free" role="timer">
              {t('vrpg.mock.elapsedTime', { time: formatExamClock(elapsedSec) })}
            </span>
          )}
        </div>
        <div className="vrpg-mock-exam-actions">
          <button type="button" className="vrpg-btn vrpg-mock-exit-btn" onClick={onExit}>
            {t('vrpg.mock.backLobby')}
          </button>
          <button type="button" className="vrpg-btn vrpg-btn-primary" disabled={locked} onClick={handleSubmit}>
            {t('vrpg.mock.submitExam')}
          </button>
        </div>
      </header>

      <nav className="vrpg-mock-jump-bar" aria-label={t('vrpg.mock.questionProgress', { current: currentIdx + 1, total: totalCount })}>
        {exam.questions.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isAnswered = Boolean(answers[q.id]);
          return (
            <button
              key={q.id}
              type="button"
              className={`vrpg-mock-jump-pill${isCurrent ? ' current' : ''}${isAnswered ? ' answered' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => setCurrentIdx(idx)}
            >
              {q.number}
            </button>
          );
        })}
      </nav>

      <section className="vrpg-mock-paper">
        <div className="vrpg-mock-paper-head">
          <span className="vrpg-mock-qnum">
            {t('vrpg.mock.questionProgress', { current: question.number, total: totalCount })}
          </span>
          <p className="vrpg-mock-instruction">{t(section.instructionKey)}</p>
        </div>

        <p className="vrpg-mock-prompt" lang="ja">
          {renderMockPromptJa(question.promptJa)}
        </p>

        <div className={`vrpg-mock-options${question.kind === 'usage' ? ' is-usage' : ''}`}>
          {question.options.map((option, idx) => {
            const active = selected === option;
            return (
              <button
                key={option}
                type="button"
                disabled={locked}
                className={`vrpg-mock-option${active ? ' selected' : ''}`}
                onClick={() => handleSelect(option)}
              >
                <span className="vrpg-mock-option-index">{idx + 1}</span>
                <span className="vrpg-mock-option-text" lang="ja">{option}</span>
              </button>
            );
          })}
        </div>

        <footer className="vrpg-mock-paper-foot">
          <button
            type="button"
            className="vrpg-btn"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            {t('vrpg.mock.prevQuestion')}
          </button>
          {currentIdx < totalCount - 1 ? (
            <button
              type="button"
              className="vrpg-btn vrpg-btn-primary"
              onClick={() => setCurrentIdx((i) => Math.min(totalCount - 1, i + 1))}
            >
              {t('vrpg.mock.nextQuestion')}
            </button>
          ) : (
            <button
              type="button"
              className="vrpg-btn vrpg-btn-primary"
              onClick={handleSubmit}
            >
              {t('vrpg.mock.submitExam')}
            </button>
          )}
        </footer>
      </section>
    </main>
  );
};

export default JlptMockExamView;
