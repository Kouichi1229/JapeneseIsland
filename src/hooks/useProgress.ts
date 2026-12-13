'use client';
import { useCallback, useEffect, useState } from 'react';
import type { UserProgress } from '../types';

const initial: UserProgress = { completedGrammarIds: [], completedQuizIds: [], incorrectQuizIds: [], earnedBadgeIslandIds: [], updatedAt: new Date().toISOString() };

export function useProgress() {
  const [progress, set] = useState(initial);
  useEffect(() => {
    try {
      const stored = localStorage.getItem('jli-progress');
      if (stored) set({ ...initial, ...JSON.parse(stored) });
    } catch { /* use a clean local progress state if storage is unavailable */ }
  }, []);
  const save = useCallback((update: (value: UserProgress) => UserProgress) => set((current) => {
    const next = { ...update(current), updatedAt: new Date().toISOString() };
    localStorage.setItem('jli-progress', JSON.stringify(next));
    return next;
  }), []);

  return {
    progress,
    markGrammar: (id: string) => save((value) => ({ ...value, completedGrammarIds: [...new Set([...value.completedGrammarIds, id])] })),
    markQuiz: (id: string, correct: boolean, island: string) => save((value) => ({
      ...value,
      completedQuizIds: correct ? [...new Set([...value.completedQuizIds, id])] : value.completedQuizIds,
      incorrectQuizIds: correct ? value.incorrectQuizIds.filter((entry) => entry !== id) : [...new Set([...value.incorrectQuizIds, id])],
      earnedBadgeIslandIds: correct ? [...new Set([...value.earnedBadgeIslandIds, island])] : value.earnedBadgeIslandIds,
    })),
    importProgress: (json: string) => save(() => ({ ...initial, ...JSON.parse(json) })),
    exportProgress: () => JSON.stringify(progress, null, 2),
  };
}
