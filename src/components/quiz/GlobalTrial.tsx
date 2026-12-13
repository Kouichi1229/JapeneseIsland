'use client';

import { useMemo, useState } from 'react';
import type { QuizItem } from '../../types';
import { islands } from '../../data/islands';
import { useProgress } from '../../hooks/useProgress';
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
  const [selected, setSelected] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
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
    setSelected(null);
    setAttempts([]);
    setStarted(true);
  };

  const choose = (choice: string) => {
    if (!current || selected !== null) return;
    const correct = current.item.correctAnswers.includes(choice);
    setSelected(choice);
    setAttempts((previous) => [...previous, { question: current, correct }]);
    markQuiz(current.item.id, correct, current.item.islandId);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setStarted(false);
      return;
    }
    setIndex((previous) => previous + 1);
    setSelected(null);
  };

  const islandName = current ? islands.find((island) => island.id === current.item.islandId)?.name ?? '未知島嶼' : '';
  const isCorrect = current && selected !== null && current.item.correctAnswers.includes(selected);

  return <section className="global-trial">
    <div className="global-trial-heading">
      <div><p className="eyebrow">ARCHIPELAGO EXAM</p><h2>🏆 N1～N5 全域隨機 15 題試煉挑戰</h2><p>每級別均衡抽取 3 題，只使用題庫原有且通過四選一檢查的選擇題。</p></div>
      <button className="trial-start" onClick={start}>{started ? '重新抽題' : attempts.length ? '重新抽題' : '開始挑戰'}</button>
    </div>

    {!started && !attempts.length && <div className="trial-empty">準備好從 N5 一路挑戰到 N1 了嗎？按「開始挑戰」抽取新題組。</div>}

    {started && current && <div className="trial-play">
      <div className="trial-progress-row"><strong>第 {index + 1} / 15 題</strong><span>來自：{islandName} · {current.item.jlptLevel}</span></div>
      <div className="trial-progress-track"><div style={{ width: `${((index + 1) / 15) * 100}%` }} /></div>
      <h3>{current.item.question}</h3>
      <div className="trial-options">{current.options.map((option, optionIndex) => {
        const isAnswer = current.item.correctAnswers.includes(option);
        const chosen = selected === option;
        const resultClass = selected === null ? '' : isAnswer ? 'correct' : chosen ? 'incorrect' : 'muted';
        return <button key={`${option}-${optionIndex}`} className={`trial-option ${resultClass}`} disabled={selected !== null} onClick={() => choose(option)}>
          <span>{String.fromCharCode(65 + optionIndex)}</span>{option}
        </button>;
      })}</div>
      {selected !== null && <div className={`trial-feedback ${isCorrect ? 'correct' : 'incorrect'}`}>
        <strong>{isCorrect ? '答對了！' : `答錯了，正解：${current.item.correctAnswers.join('／')}`}</strong>
        <p>{current.item.explanation}</p>
        <button className="trial-next" onClick={next}>{index === 14 ? '查看成績單' : '下一題 →'}</button>
      </div>}
    </div>}

    {!started && attempts.length === 15 && <div className="trial-results">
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
  </section>;
}
