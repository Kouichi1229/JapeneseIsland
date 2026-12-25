'use client';

import { useEffect, useState } from 'react';
import { VISITED_ISLANDS_STORAGE_KEY, readVisitedIslandIds } from '../persistence/visitedIslandsStorage';

export { VISITED_ISLANDS_STORAGE_KEY };

/** 唯讀既有造訪紀錄，供進度頁的路線區塊顯示造訪狀態。 */
export function useVisitedIslandIds() {
  const [visitedIslandIds, setVisitedIslandIds] = useState<string[]>([]);

  useEffect(() => {
    setVisitedIslandIds(readVisitedIslandIds());
  }, []);

  return visitedIslandIds;
}
