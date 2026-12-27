/**
 * 今日漂流瓶的抽題與提醒邏輯（純函式，不依賴 React / three）。
 *
 * 舊版用日期字串字元編碼加總取餘數，連續日期的加總只小幅跳動，
 * 造成每 9 天重複一輪、59 題永遠只抽到約 9 題。
 * 改用「自 epoch 起的總天數」取餘數後，一天一題、整輪不重複。
 */

const DAY_MS = 86_400_000;

/** 以本地日期字串（YYYY-MM-DD）計算當日題目索引；同一天永遠同一題。 */
export function dailyBottleIndex(date: string, questionCount: number): number {
  if (questionCount <= 0) return 0;
  const [year, month, day] = date.split('-').map(Number);
  const epochDays = Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
  return ((epochDays % questionCount) + questionCount) % questionCount;
}

/**
 * 是否要在今天第一次登入時提醒作答：
 * 今天還沒登入過（lastOpenedDate 不是今天）且今天的瓶子還沒領取。
 * 登入後 lastOpenedDate 會被寫成今天，所以同一天重新整理不會重複提醒。
 */
export function shouldRemindDailyBottle(
  previous: { lastOpenedDate: string; claimedDate: string },
  today: string,
): boolean {
  return previous.lastOpenedDate !== today && previous.claimedDate !== today;
}
