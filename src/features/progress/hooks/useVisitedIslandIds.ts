'use client';

import { useEffect, useState } from 'react';

export const VISITED_ISLANDS_STORAGE_KEY = 'jli-visited-islands';

/** 唯讀既有造訪紀錄，供進度頁的路線區塊顯示造訪狀態。 */
export function useVisitedIslandIds() {
  const [visitedIslandIds, setVisitedIslandIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(VISITED_ISLANDS_STORAGE_KEY) ?? '[]');
      if (Array.isArray(parsed)) {
        setVisitedIslandIds(parsed.filter((id): id is string => typeof id === 'string'));
      }
    } catch {
      /* 損壞或不可用的存檔視為沒有造訪紀錄 */
    }
  }, []);

  return visitedIslandIds;
}
