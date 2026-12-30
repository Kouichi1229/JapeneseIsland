/**
 * 情境開場白的判斷與抽句（純函式）。
 *
 * `lastVisitDate` 取自既有 `jli-love-island` 存檔，不新增任何 LocalStorage key。
 * 情境優先序：久未回來（3 天以上）→ 隔天回來 → 深夜／晚上／白天／早上。
 * 抽句前再依角色的時段組收斂：白天組不會拿到晚上或深夜句，晚上組不會拿到早上或白天句。
 */
import {
  LOVE_DAILY_OPENERS,
  LOVE_OPENER_GROUPS,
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
  if (hour >= 23 || hour < 5) return 'late-night';
  if (hour >= 17) return 'evening';
  if (hour >= 11) return 'daytime';
  return 'morning';
}

/** 依角色時段組收斂情境，避免白天組講晚安、晚上組講早安。 */
export function loveOpenerSituationForNpc(
  npcId: LoveNpcId,
  situation: LoveOpenerSituation,
): LoveOpenerSituation {
  if (situation === 'next-day' || situation === 'long-absence') return situation;
  if (LOVE_OPENER_GROUPS[npcId] === 'daytime') {
    return situation === 'morning' ? 'morning' : 'daytime';
  }
  return situation === 'late-night' ? 'late-night' : 'evening';
}

/** 從該角色、該情境的兩句開場白中抽一句；沒有資料時回傳 null。 */
export function pickLoveDailyOpener(
  npcId: LoveNpcId,
  situation: LoveOpenerSituation,
  random: () => number = Math.random,
): LoveDailyOpener | null {
  const resolved = loveOpenerSituationForNpc(npcId, situation);
  const pool = LOVE_DAILY_OPENERS[npcId].filter((opener) => opener.situation === resolved);
  if (pool.length === 0) return null;
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}
