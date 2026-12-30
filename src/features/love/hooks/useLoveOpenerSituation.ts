'use client';

import { useEffect, useRef, useState } from 'react';
import type { LoveOpenerSituation } from '../../../data/love/dailyOpeners';
import { loveOpenerSituationFor } from '../selectors/loveDailyOpeners';
import type { LoveIslandStore } from './useLoveIslandState';

/** 登島時依既有存檔的最後造訪日決定開場白情境，再把今天寫回存檔。 */
export function useLoveOpenerSituation(love: LoveIslandStore): LoveOpenerSituation {
  const [situation, setSituation] = useState<LoveOpenerSituation>('morning');
  const marked = useRef(false);

  useEffect(() => {
    if (!love.loaded || marked.current) return;
    marked.current = true;
    setSituation(loveOpenerSituationFor({
      today: love.today,
      hour: new Date().getHours(),
      lastVisitDate: love.previousVisitDate,
    }));
    love.markVisit();
  }, [love.loaded, love.previousVisitDate, love.markVisit, love.today]);

  return situation;
}
