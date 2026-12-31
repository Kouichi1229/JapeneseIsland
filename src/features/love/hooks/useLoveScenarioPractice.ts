'use client';

/**
 * 情境練習學習進度的狀態 Hook。
 *
 * 初值一律是空的（伺服器端與使用者端首次渲染一致），實際進度在 effect 內
 * 從 `jli_love_scenario_progress_v1` 讀取；其他分頁或除錯工具寫入時
 * 透過更新事件重讀。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { LoveNpcId } from '../types';
import { loveTodayKey } from '../persistence/loveStorage';
import {
  LOVE_SCENARIO_UPDATED_EVENT,
  readLoveScenarioProgress,
  writeLoveScenarioProgress,
} from '../persistence/loveScenarioStorage';
import {
  createEmptyLoveScenarioProgress,
  canPracticeLoveScenarioToday,
  isLoveScenarioLearned,
  loveScenarioLearnedIds,
  loveScenarioSummary,
  nextLoveScenarioToLearn,
  withLoveScenarioLearned,
  type LoveScenarioProgress,
} from '../selectors/loveScenarioPractice';
import type { LoveScenario } from '../../../data/love/dialogues';

export type LoveScenarioPracticeStore = {
  progress: LoveScenarioProgress;
  loaded: boolean;
  learnedIds: string[];
  /** 今天還能練一組新情境（題庫沒學完、且今天還沒練過）。 */
  canPracticeNew: boolean;
  /** 下一組要學的情境；全部學完時為 `null`。 */
  nextScenario: LoveScenario | null;
  summary: { learnedCount: number; total: number; complete: boolean };
  isLearned: (scenarioId: string) => boolean;
  /** 記錄學會一組新情境（同一天只會生效一次，由呼叫端先判斷好感度）。 */
  learn: (scenarioId: string) => void;
};

export function useLoveScenarioPractice(npcId: LoveNpcId): LoveScenarioPracticeStore {
  const [today] = useState(() => loveTodayKey());
  const [progress, setProgress] = useState<LoveScenarioProgress>(() => (
    createEmptyLoveScenarioProgress(today)
  ));
  const [loaded, setLoaded] = useState(false);
  const progressRef = useRef(progress);

  const adopt = useCallback((next: LoveScenarioProgress) => {
    progressRef.current = next;
    setProgress(next);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = () => {
      if (!alive) return;
      adopt(readLoveScenarioProgress(undefined, today));
      setLoaded(true);
    };
    load();
    const onUpdated = () => load();
    window.addEventListener(LOVE_SCENARIO_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      alive = false;
      window.removeEventListener(LOVE_SCENARIO_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, [adopt, today]);

  const learn = useCallback((scenarioId: string) => {
    const next = withLoveScenarioLearned(progressRef.current, npcId, scenarioId, today);
    if (next === progressRef.current) return;
    adopt(next);
    writeLoveScenarioProgress(next);
  }, [adopt, npcId, today]);

  const isLearned = useCallback(
    (scenarioId: string) => isLoveScenarioLearned(progress, npcId, scenarioId),
    [npcId, progress],
  );

  return {
    progress,
    loaded,
    learnedIds: loveScenarioLearnedIds(progress, npcId),
    canPracticeNew: loaded && canPracticeLoveScenarioToday(progress, npcId, today),
    nextScenario: nextLoveScenarioToLearn(progress, npcId),
    summary: loveScenarioSummary(progress, npcId),
    isLearned,
    learn,
  };
}
