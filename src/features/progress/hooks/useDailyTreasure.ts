'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { localDateKey } from '../../../utils/dailyTreasure';
import { DAILY_TREASURE_UPDATED_EVENT } from '../constants';
import { readTreasureIds, writeTreasureIds } from '../persistence/progressStorage';

/**
 * 每日尋寶狀態。進度存在獨立 key（jli-daily-treasure:YYYY-MM-DD），
 * 不寫入 `jli-progress`，因此不影響既有存檔結構。
 */
export function useDailyTreasure() {
  const [date, setDate] = useState('');
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const dateRef = useRef('');
  const collectedRef = useRef<string[]>([]);

  useEffect(() => {
    const today = localDateKey();
    dateRef.current = today;
    const stored = readTreasureIds(today);
    collectedRef.current = stored;
    setDate(today);
    setCollectedIds(stored);
  }, []);

  useEffect(() => {
    const sync = () => {
      if (!dateRef.current) return;
      const stored = readTreasureIds(dateRef.current);
      collectedRef.current = stored;
      setCollectedIds(stored);
    };
    const checkRollover = () => {
      const today = localDateKey();
      if (today === dateRef.current) return;
      dateRef.current = today;
      const stored = readTreasureIds(today);
      collectedRef.current = stored;
      setDate(today);
      setCollectedIds(stored);
    };
    window.addEventListener('storage', sync);
    window.addEventListener(DAILY_TREASURE_UPDATED_EVENT, sync);
    const timer = window.setInterval(checkRollover, 60_000);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(DAILY_TREASURE_UPDATED_EVENT, sync);
      window.clearInterval(timer);
    };
  }, []);

  const collect = useCallback((id: string) => {
    if (!dateRef.current || collectedRef.current.includes(id)) return;
    const next = [...collectedRef.current, id];
    collectedRef.current = next;
    writeTreasureIds(dateRef.current, next);
    setCollectedIds(next);
    window.dispatchEvent(new Event(DAILY_TREASURE_UPDATED_EVENT));
  }, []);

  return { date, collectedIds, collect };
}
