/**
 * 情境開場白的判斷與抽句（純函式）。
 *
 * `lastVisitDate` 取自既有 `jli-love-island` 存檔，不新增任何 LocalStorage key。
 * 情境優先序：久未回來（3 天以上）→ 隔天回來 → 晚上／早上。
 */
import {
  LOVE_DAILY_OPENERS,
  type LoveDailyOpener,
  type LoveOpenerSituation,
} from '../../../data/love/dailyOpeners';
import type { LoveNpcId } from '../types';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

function dayNumber(date: string): number | null {
  if (!DATE_PATTERN.test(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

/** 以本地日期差判斷造訪情境；無法解析最後造訪日時改用時段。 */
export function loveOpenerSituationFor({
  today,
  hour,
  lastVisitDate,
}: {
  today: string;
  hour: number;
  lastVisitDate?: string | null;
}): LoveOpenerSituation {
  const current = dayNumber(today);
  const previous = lastVisitDate ? dayNumber(lastVisitDate) : null;
  if (current !== null && previous !== null) {
    const gap = Math.max(0, current - previous);
    if (gap >= 3) return 'long-absence';
    if (gap === 1) return 'next-day';
  }
  return hour >= 17 || hour < 5 ? 'evening' : 'morning';
}

/** 從該角色、該情境的兩句開場白中抽一句；沒有資料時回傳 null。 */
export function pickLoveDailyOpener(
  npcId: LoveNpcId,
  situation: LoveOpenerSituation,
  random: () => number = Math.random,
): LoveDailyOpener | null {
  const pool = LOVE_DAILY_OPENERS[npcId].filter((opener) => opener.situation === situation);
  if (pool.length === 0) return null;
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}
