import { describe, expect, it } from 'vitest';
import { dailyBottleIndex, shouldRemindDailyBottle } from '../../features/daily/dailyBottle';

describe('今日漂流瓶抽題', () => {
  it('59 題連續 59 天不重複，之後才輪迴', () => {
    const seen = new Set<number>();
    const start = Date.UTC(2026, 11, 13);
    for (let offset = 0; offset < 59; offset += 1) {
      const date = new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
      seen.add(dailyBottleIndex(date, 59));
    }
    expect(seen.size).toBe(59);
  });

  it('同一天永遠同一題，跨月不跳號重複', () => {
    expect(dailyBottleIndex('2026-12-27', 59)).toBe(dailyBottleIndex('2026-12-27', 59));
    expect(dailyBottleIndex('2026-12-31', 59)).not.toBe(dailyBottleIndex('2027-01-01', 59));
    expect(dailyBottleIndex('2026-12-13', 59)).not.toBe(dailyBottleIndex('2026-12-22', 59));
  });

  it('題庫為空時回傳 0 不崩潰', () => {
    expect(dailyBottleIndex('2026-12-27', 0)).toBe(0);
  });
});

describe('每日第一次登入提醒', () => {
  it('今天第一次登入且未領取時提醒', () => {
    expect(shouldRemindDailyBottle({ lastOpenedDate: '2026-12-26', claimedDate: '2026-12-26' }, '2026-12-27')).toBe(true);
    expect(shouldRemindDailyBottle({ lastOpenedDate: '', claimedDate: '' }, '2026-12-27')).toBe(true);
  });

  it('今天已登入過或已領取時不提醒', () => {
    expect(shouldRemindDailyBottle({ lastOpenedDate: '2026-12-27', claimedDate: '' }, '2026-12-27')).toBe(false);
    expect(shouldRemindDailyBottle({ lastOpenedDate: '2026-12-26', claimedDate: '2026-12-27' }, '2026-12-27')).toBe(false);
  });
});
