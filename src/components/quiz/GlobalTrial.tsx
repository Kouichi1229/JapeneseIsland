'use client';

import { useMemo, useState } from 'react';
import type { QuizItem } from '../../types';
import { islands } from '../../data/islands';
import { useProgress } from '../../hooks/useProgress';
import QuizFlashcard from './QuizFlashcard';
import { GameIcon } from '../ui/GameIcons';
import qKana from '../../data/quizzes/kana-island';
import qParticle from '../../data/quizzes/particle-island';
import qVerb from '../../data/quizzes/verb-island';
import qAdjective from '../../data/quizzes/adjective-island';
import qReason from '../../data/quizzes/reason-island';
import qContrast from '../../data/quizzes/contrast-island';
import qTime from '../../data/quizzes/time-island';
import qCondition from '../../data/quizzes/condition-island';
import qConjecture from '../../data/quizzes/conjecture-island';
import qExtent from '../../data/quizzes/extent-island';
import qVoice from '../../data/quizzes/voice-island';
import qOnomatopoeia from '../../data/quizzes/onomatopoeia-island';
import qKeigo from '../../data/quizzes/keigo-island';
import qChallenge from '../../data/quizzes/n1-challenge-island';

const allQuizzes: QuizItem[] = [
  ...qKana.quizzes, ...qParticle.quizzes, ...qVerb.quizzes, ...qAdjective.quizzes,
  ...qReason.quizzes, ...qContrast.quizzes, ...qTime.quizzes, ...qCondition.quizzes,
  ...qConjecture.quizzes, ...qExtent.quizzes, ...qVoice.quizzes, ...qOnomatopoeia.quizzes,
  ...qKeigo.quizzes, ...qChallenge.quizzes,
];
const levels = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;
type Level = typeof levels[number];
type TrialQuestion = { item: QuizItem; options: string[] };
type Attempt = { question: TrialQuestion; correct: boolean };

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isValidMultipleChoice(item: QuizItem): boolean {
  return item.type === 'multiple-choice'
    && item.options?.length === 4
    && new Set(item.options).size === 4
    && item.correctAnswers.length > 0
    && item.options.includes(item.correctAnswers[0]);
}

const invalidMultipleChoiceItems = allQuizzes.filter((item) => item.type === 'multiple-choice' && !isValidMultipleChoice(item));
if (invalidMultipleChoiceItems.length) {
  console.error('Invalid multiple-choice items are excluded from the global trial:', invalidMultipleChoiceItems.map((item) => item.id));
}
const validChoiceBank = allQuizzes.filter(isValidMultipleChoice);

function drawQuestions(): TrialQuestion[] {
  const picked: QuizItem[] = [];
  for (const level of levels) {
    const pool = validChoiceBank.filter((item) => item.jlptLevel === level);
    if (pool.length < 3) throw new Error(`Global trial needs at least 3 valid multiple-choice questions for ${level}.`);
    picked.push(...shuffle(pool).slice(0, 3));
  }
  const selected = shuffle(picked).slice(0, 15);
  if (selected.length !== 15 || selected.some((item) => !isValidMultipleChoice(item))) {
    throw new Error('The global trial question set failed its 15-item choice validation.');
  }
  return selected.map((item) => ({ item, options: shuffle(item.options!) }));
}

export default function GlobalTrial() {
  const [questions, setQuestions] = useState<TrialQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answeredIndexes, setAnsweredIndexes] = useState<number[]>([]);
  const [reviewQueue, setReviewQueue] = useState<number[]>([]);
  const [pendingFinish, setPendingFinish] = useState<number[] | null>(null);
  const [started, setStarted] = useState(false);
  const { markQuiz } = useProgress();
  const current = questions[index];
  const correctCount = attempts.filter((attempt) => attempt.correct).length;
  const score = Math.round((correctCount / 15) * 100);
  const levelStats = useMemo(() => Object.fromEntries(levels.map((level) => {
    const entries = attempts.filter((attempt) => attempt.question.item.jlptLevel === level);
    return [level, { correct: entries.filter((entry) => entry.correct).length, total: entries.length }];
  })) as Record<Level, { correct: number; total: number }>, [attempts]);
  const title = score === 100 ? 'N1 殿堂大師' : score >= 80 ? '語感達人' : score >= 60 ? '進階航海家' : '初出茅廬';

  const start = () => {
    setQuestions(drawQuestions());
    setIndex(0);
    setAttempts([]);
    setAnsweredIndexes([]);
    setReviewQueue([]);
    setPendingFinish(null);
    setStarted(true);
  };

  const recordAnswer = (correct: boolean) => {
    if (!current || answeredIndexes.includes(index)) return;
    setAttempts((previous) => [...previous, { question: current, correct }]);
    setAnsweredIndexes((previous) => (previous.includes(index) ? previous : [...previous, index]));
    markQuiz(current.item.id, correct, current.item.islandId);
  };

  /** 結束本單元前先檢查是否有跳過未作答的題目。 */
  const requestFinish = () => {
    const unanswered = questions
      .map((_, questionIndex) => questionIndex)
      .filter((questionIndex) => !answeredIndexes.includes(questionIndex));
    if (unanswered.length > 0) {
      setPendingFinish(unanswered);
      return;
    }
    setStarted(false);
  };

  /** 下一題；複習漏題時依序走訪待補題目。 */
  const advance = () => {
    if (reviewQueue.length > 0) {
      const [nextIndex, ...rest] = reviewQueue;
      setReviewQueue(rest);
      setIndex(nextIndex);
      return;
    }
    if (index + 1 >= questions.length) {
      requestFinish();
      return;
    }
    setIndex((previous) => previous + 1);
  };

  const back = () => {
    if (index <= 0) return;
    setReviewQueue([]);
    setIndex((previous) => previous - 1);
  };

  const returnToUnanswered = () => {
    if (!pendingFinish?.length) return;
    const [first, ...rest] = pendingFinish;
    setIndex(first);
    setReviewQueue(rest);
    setPendingFinish(null);
  };

  const leaveNow = () => {
    setPendingFinish(null);
    setReviewQueue([]);
    setStarted(false);
  };

  const islandName = current ? islands.find((island) => island.id === current.item.islandId)?.name ?? '未知島嶼' : '';

  return <section className={`global-trial ${started ? 'is-running' : ''}`}>
    <div className="global-trial-heading">
      <div><p className="eyebrow">ARCHIPELAGO EXAM</p><h2 className="inline-flex items-center gap-2"><GameIcon name="medal" size={20} />N1～N5 全域隨機 15 題試煉挑戰</h2><p>每級別均衡抽取 3 題，只使用題庫原有且通過四選一檢查的選擇題。</p></div>
      <button className="trial-start" onClick={start}>{started ? '重新抽題' : attempts.length ? '重新抽題' : '開始挑戰'}</button>
    </div>

    {!started && !attempts.length && <div className="trial-empty">準備好從 N5 一路挑戰到 N1 了嗎？按「開始挑戰」抽取新題組。</div>}

    {started && current && <div className="trial-play">
      <div className="trial-progress-row"><strong>第 {index + 1} / 15 題</strong><span>來自：{islandName} · {current.item.jlptLevel}</span></div>
      <div className="trial-progress-track"><div style={{ width: `${((index + 1) / 15) * 100}%` }} /></div>
      <QuizFlashcard
        key={`${current.item.id}-${index}`}
        quiz={current.item}
        options={current.options}
        index={index}
        total={15}
        variant="trial"
        sourceLabel={islandName}
        allowRetry={false}
        showCoinReward={false}
        onAnswer={(correct) => recordAnswer(correct)}
        onNext={advance}
        onPrev={index > 0 ? back : undefined}
        onSkip={advance}
        nextLabel={index === 14 ? '查看成績單' : '下一題'}
        backNextLabel={index === 14 ? '查看成績單' : '記住了，下一題'}
      />
    </div>}

    {!started && attempts.length > 0 && <div className="trial-results">
      <div className="trial-score"><strong>{score} 分</strong><span>答對 {correctCount} / 15 題</span><b>{title}</b></div>
      <h3>各級別答對率</h3>
      <div className="trial-level-stats">{levels.map((level) => {
        const stats = levelStats[level];
        const rate = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
        return <div key={level}><span className={`jlpt-badge jlpt-${level.toLowerCase()}`}>{level}</span><b>{stats.correct} / {stats.total}</b><div className="trial-progress-track"><div style={{ width: `${rate}%` }} /></div></div>;
      })}</div>
      <p className="section-hint">答錯的題目已自動加入錯題複習本。</p>
      <button className="trial-start" onClick={start}>重新抽題</button>
    </div>}

    {pendingFinish && <div className="trial-finish-backdrop" role="presentation">
      <section className="trial-finish-dialog" role="dialog" aria-modal="true" aria-labelledby="trial-finish-title">
        <p className="eyebrow">UNANSWERED CARDS</p>
        <h3 id="trial-finish-title">還有 {pendingFinish.length} 題尚未作答</h3>
        <p>（第 {pendingFinish.map((questionIndex) => questionIndex + 1).join('、')} 題），要回到這些題目繼續練習嗎？</p>
        <div className="trial-finish-actions">
          <button type="button" className="trial-finish-return" onClick={returnToUnanswered}><GameIcon name="pencil" size={14} /> 回到未作答題目</button>
          <button type="button" className="trial-finish-leave" onClick={leaveNow}><GameIcon name="arrowLeft" size={14} /> 直接離開</button>
        </div>
      </section>
    </div>}
  </section>;
}
