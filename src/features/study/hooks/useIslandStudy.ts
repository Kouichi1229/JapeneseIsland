'use client';

import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import type { GrammarItem, QuizItem, UserProgress } from '../../../types';
import type { ActiveLocale } from '../../../i18n/types';
import { localizeGrammars } from '../../../i18n/localize';
import { markIslandVisited } from '../../progress/persistence/visitedIslandsStorage';
import { filterGrammarByLevel, grammarsForIsland, quizzesForIsland } from '../catalog';

export type IslandTab =
  | 'learn'
  | 'quiz'
  | 'secret'
  | 'openjlpt'
  | 'karuta'
  | 'paper-plane'
  | 'particle-game'
  | 'kana-chart'
  | 'kana-practice';

export interface UseIslandStudyOptions {
  islandId: string;
  progress: UserProgress;
  markQuiz: (id: string, correct: boolean, island: string) => void;
  locale: ActiveLocale;
}

/**
 * 島嶼學習頁的狀態機：程度篩選、字卡／測驗索引、目錄開關與造訪紀錄。
 *
 * 只保留 React 狀態與事件處理，題庫索引在 `catalog.ts`、造訪紀錄在
 * `features/progress/persistence/visitedIslandsStorage.ts`。
 */
export function useIslandStudy({ islandId, progress, markQuiz, locale }: UseIslandStudyOptions) {
  const [tab, setTab] = useState<IslandTab>('learn');
  const [practiceKana, setPracticeKana] = useState('あ');
  const [level, setLevel] = useState('all');
  const [deckIndex, setDeckIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [visibleVerbCount, setVisibleVerbCount] = useState(24);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const grammars = useMemo(
    () => localizeGrammars(grammarsForIsland(islandId), locale),
    [islandId, locale],
  );
  const quizzes = quizzesForIsland(islandId);
  const visible = filterGrammarByLevel(grammars, level);
  const masteredCount = quizzes.filter((quiz) => progress.completedQuizIds.includes(quiz.id)).length;

  useEffect(() => {
    setDeckIndex((value) => Math.min(value, Math.max(0, visible.length - 1)));
  }, [visible.length]);

  useEffect(() => {
    setQuizIndex((value) => Math.min(value, Math.max(0, quizzes.length - 1)));
  }, [quizzes.length]);

  useEffect(() => {
    markIslandVisited(islandId);
  }, [islandId]);

  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    setLevel('all');
    setTab('learn');
    const targetIndex = grammars.findIndex((grammar) => grammar.id === id);
    if (targetIndex >= 0) setDeckIndex(targetIndex);
    const timer = setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('grammar-highlight');
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [islandId]);

  const answer = (quiz: QuizItem, ok: boolean) => {
    markQuiz(quiz.id, ok, islandId);
  };

  const focusQuizCard = (targetIndex: number) => {
    const target = quizzes[targetIndex] ? document.getElementById(`quiz-card-${quizzes[targetIndex].id}`) : null;
    const fallback = document.getElementById('quiz-section');
    const element = target ?? fallback;
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    element.classList.add('flashcard-focus');
    window.setTimeout(() => element.classList.remove('flashcard-focus'), 1500);
  };

  const openKarutaDojo = () => {
    setTab('karuta');
    window.setTimeout(() => {
      document.getElementById('karuta-dojo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  const changeDeck = (delta: number) => {
    if (!visible.length) return;
    setDeckIndex((value) => (value + delta + visible.length) % visible.length);
  };

  const changeQuiz = (delta: number) => {
    if (!quizzes.length) return;
    setQuizIndex((value) => (value + delta + quizzes.length) % quizzes.length);
  };

  const onSwipeStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    swipeStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onSwipeEnd = (event: TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
    if (tab === 'quiz') changeQuiz(dx < 0 ? 1 : -1);
    else changeDeck(dx < 0 ? 1 : -1);
  };

  const showMoreVerbs = () => setVisibleVerbCount((count) => count + 24);

  return {
    tab,
    setTab,
    practiceKana,
    setPracticeKana,
    level,
    setLevel,
    deckIndex,
    setDeckIndex,
    quizIndex,
    directoryOpen,
    setDirectoryOpen,
    visibleVerbCount,
    showMoreVerbs,
    grammars,
    quizzes,
    visible,
    masteredCount,
    answer,
    focusQuizCard,
    openKarutaDojo,
    changeDeck,
    changeQuiz,
    onSwipeStart,
    onSwipeEnd,
  };
}

export type IslandStudy = ReturnType<typeof useIslandStudy>;

export type IslandStudyCatalog = { visible: GrammarItem[]; quizzes: QuizItem[] };
