import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LOVE_DAILY_CHATS, loveDailyChatsFor } from '@/data/love/dailyChats';
import { LOVE_NPC_IDS } from '@/features/love/types';
import {
  LOVE_CHAT_RECENT_LIMIT,
  loveRecentDailyChatIds,
  pickLoveDailyChat,
  withLoveDailyChatSeen,
} from '@/features/love/selectors/loveDailyChats';
import {
  createDefaultLoveState,
  normalizeLoveState,
  readLoveState,
  writeLoveState,
  type LoveStorageLike,
} from '@/features/love/persistence/loveStorage';
import { LOVE_DAILY_OPENERS, LOVE_OPENER_GROUPS, type LoveOpenerSituation } from '@/data/love/dailyOpeners';
import {
  loveOpenerSituationFor,
  loveOpenerSituationForNpc,
  pickLoveDailyOpener,
} from '@/features/love/selectors/loveDailyOpeners';

const TODAY = '2026-05-20';

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

describe('分階日常聊天資料', () => {
  it('六位角色 Lv.1／Lv.2 各 8 組、Lv.3～Lv.5 各 9 組，全島共 258 組且 ID 不重複', () => {
    assert.equal(LOVE_DAILY_CHATS.length, 258);
    const ids = new Set(LOVE_DAILY_CHATS.map((chat) => chat.id));
    assert.equal(ids.size, 258);
    for (const npcId of LOVE_NPC_IDS) {
      const chats = loveDailyChatsFor(npcId);
      assert.equal(chats.length, 43, `${npcId} 不是 43 組`);
      const expected: Record<number, number> = { 1: 8, 2: 8, 3: 9, 4: 9, 5: 9 };
      for (const level of [1, 2, 3, 4, 5] as const) {
        assert.equal(chats.filter((chat) => chat.level === level).length, expected[level], `${npcId} Lv.${level} 組數不符`);
      }
    }
  });

  it('Lv.3～Lv.5 的日常聊天會隨好感度升階解鎖', () => {
    assert.equal(loveDailyChatsFor('haru', 3).length, 25);
    assert.equal(loveDailyChatsFor('haru', 4).length, 34);
    assert.equal(loveDailyChatsFor('haru', 5).length, 43);
  });

  it('每組固定 3 選 1：+15／+5／-5，踩雷附角色專屬吐槽', () => {
    for (const chat of LOVE_DAILY_CHATS) {
      assert.equal(chat.options.length, 3, chat.id);
      const deltas = chat.options.map((option) => option.delta).sort((a, b) => b - a);
      assert.deepEqual(deltas, [15, 5, -5], chat.id);
      const blunder = chat.options.find((option) => option.kind === 'blunder');
      assert.ok(blunder, `${chat.id} 缺少踩雷選項`);
      assert.ok(blunder?.tsukkomiZh && blunder.tsukkomiZh.length > 0, `${chat.id} 缺少吐槽`);
      assert.ok(blunder?.tsukkomiEn && blunder.tsukkomiEn.length > 0, `${chat.id} 缺少英文吐槽`);
      assert.ok(chat.options.some((option) => option.kind === 'big' && option.delta === 15));
      assert.ok(chat.options.every((option) => option.labelJa && option.replyJa));
    }
  });

  it('內容涵蓋生活日文小問答、島上興趣與升階後的親暱關心', () => {
    const topics = LOVE_DAILY_CHATS.map((chat) => chat.topicZh).join('');
    assert.ok(topics.includes('生活日文'));
    for (const npcId of LOVE_NPC_IDS) {
      const lv2 = loveDailyChatsFor(npcId, 2).filter((chat) => chat.level === 2);
      assert.equal(lv2.length, 8);
    }
  });
});

describe('日常聊天不重複輪播', () => {
  it('Lv.1 池子講完一輪（8 句）才重洗，不會提早重複', () => {
    const seen: string[] = [];
    for (let index = 0; index < 8; index += 1) {
      const next = pickLoveDailyChat('haru', 1, seen);
      assert.ok(next);
      assert.equal(seen.includes(next!.id), false, `第 ${index + 1} 句提早重複`);
      seen.unshift(next!.id);
    }
    const again = pickLoveDailyChat('haru', 1, seen);
    assert.ok(again && seen.includes(again.id), '整輪講完後應從已看過的話題重新循環');
  });

  it('每次進場從未看過的話題隨機抽，不再固定照資料順序', () => {
    const first = pickLoveDailyChat('haru', 1, [], () => 0);
    const last = pickLoveDailyChat('haru', 1, [], () => 0.99);
    assert.ok(first && last);
    assert.notEqual(first!.id, last!.id);
  });

  it('升上 Lv.2 後會優先體驗尚未看過的 Lv.2 話題', () => {
    const seen = loveDailyChatsFor('momo', 1).map((chat) => chat.id);
    const next = pickLoveDailyChat('momo', 2, seen);
    assert.ok(next);
    assert.equal(next!.level, 2);
  });

  it('recentDailyChatIds 以最新在前、去重並限制長度', () => {
    let state = createDefaultLoveState(TODAY);
    state = withLoveDailyChatSeen(state, 'ren', 'ren-daily-l1-1');
    state = withLoveDailyChatSeen(state, 'ren', 'ren-daily-l1-2');
    state = withLoveDailyChatSeen(state, 'ren', 'ren-daily-l1-1');
    assert.deepEqual(loveRecentDailyChatIds(state, 'ren'), ['ren-daily-l1-1', 'ren-daily-l1-2']);

    for (let index = 0; index < LOVE_CHAT_RECENT_LIMIT + 4; index += 1) {
      state = withLoveDailyChatSeen(state, 'ren', `chat-${index}`);
    }
    const recent = loveRecentDailyChatIds(state, 'ren');
    assert.equal(recent.length, LOVE_CHAT_RECENT_LIMIT);
    assert.equal(recent[0], `chat-${LOVE_CHAT_RECENT_LIMIT + 3}`);
  });

  it('舊存檔沒有 recentDailyChatIds 時補空陣列，輪播可正常開始', () => {
    const legacy = normalizeLoveState({
      version: 1,
      date: TODAY,
      npcs: { haru: { affection: 30 } },
    }, TODAY);
    assert.deepEqual(legacy.npcs.haru.recentDailyChatIds, []);
    assert.ok(pickLoveDailyChat('haru', 2, legacy.npcs.haru.recentDailyChatIds));
  });

  it('寫入後重新讀取仍保留最近話題', () => {
    const storage = new MemoryStorage();
    let state = createDefaultLoveState(TODAY);
    state = withLoveDailyChatSeen(state, 'kotoha', 'kotoha-daily-l1-3');
    assert.equal(writeLoveState(state, storage, TODAY), true);
    const loaded = readLoveState(storage, TODAY);
    assert.deepEqual(loveRecentDailyChatIds(loaded, 'kotoha'), ['kotoha-daily-l1-3']);
  });
});


describe('情境開場白與文字欄位完整性', () => {
  it('六位角色各 8 句開場白，白天組早上／白天、晚上組晚上／深夜各 2 句，隔天／久未各 2 句', () => {
    const expected: Record<string, Record<string, number>> = {
      daytime: { morning: 2, daytime: 2, 'next-day': 2, 'long-absence': 2 },
      night: { evening: 2, 'late-night': 2, 'next-day': 2, 'long-absence': 2 },
    };
    for (const npcId of LOVE_NPC_IDS) {
      const openers = LOVE_DAILY_OPENERS[npcId];
      assert.equal(openers.length, 8, `${npcId} 開場白不是 8 句`);
      const counts: Record<string, number> = {};
      for (const opener of openers) {
        counts[opener.situation] = (counts[opener.situation] ?? 0) + 1;
        assert.ok(opener.lineJa && opener.lineZh && opener.lineEn, `${opener.id} 三語不齊`);
      }
      assert.deepEqual(counts, expected[LOVE_OPENER_GROUPS[npcId]], `${npcId} 時段組句數不符`);
      for (const situation of Object.keys(expected[LOVE_OPENER_GROUPS[npcId]])) {
        const picked = pickLoveDailyOpener(npcId, situation as LoveOpenerSituation, () => 0);
        assert.equal(picked?.situation, situation);
      }
    }
  });

  it('白天組不會抽到晚上／深夜句，晚上組不會抽到早上／白天句', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const group = LOVE_OPENER_GROUPS[npcId];
      const requests = group === 'daytime'
        ? ['evening', 'late-night'] as const
        : ['morning', 'daytime'] as const;
      for (const requested of requests) {
        const resolved = loveOpenerSituationForNpc(npcId, requested);
        const picked = pickLoveDailyOpener(npcId, requested, () => 0);
        assert.equal(picked?.situation, resolved);
        if (group === 'daytime') {
          assert.notEqual(picked?.situation, 'evening');
          assert.notEqual(picked?.situation, 'late-night');
          assert.doesNotMatch(picked?.lineJa ?? '', /こんばんは|おやすみ/);
        } else {
          assert.notEqual(picked?.situation, 'morning');
          assert.notEqual(picked?.situation, 'daytime');
          assert.doesNotMatch(picked?.lineJa ?? '', /おはよう|こんにちは/);
        }
      }
    }
  });

  it('所有日常聊天三語欄位都存在，缺欄位不會在重置後渲染成 undefined', () => {
    for (const chat of LOVE_DAILY_CHATS) {
      for (const key of ['topicZh', 'topicEn', 'lineJa', 'lineZh', 'lineEn'] as const) {
        assert.equal(typeof chat[key], 'string', `${chat.id}.${key}`);
        assert.ok(chat[key].length > 0, `${chat.id}.${key} 為空`);
      }
      for (const option of chat.options) {
        for (const key of ['labelJa', 'labelZh', 'labelEn', 'replyJa', 'replyZh', 'replyEn'] as const) {
          assert.equal(typeof option[key], 'string', `${option.id}.${key}`);
          assert.ok(option[key].length > 0, `${option.id}.${key} 為空`);
        }
      }
    }
  });

  it('依最後造訪日判斷情境：隔天、久未（3 天以上），其餘依時段', () => {
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 9, lastVisitDate: '2026-06-09' }), 'next-day');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 9, lastVisitDate: '2026-06-07' }), 'long-absence');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 9, lastVisitDate: '2026-06-10' }), 'morning');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 14, lastVisitDate: '2026-06-10' }), 'daytime');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 21, lastVisitDate: '2026-06-10' }), 'evening');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 2, lastVisitDate: '2026-06-10' }), 'late-night');
    assert.equal(loveOpenerSituationFor({ today: '2026-06-10', hour: 9, lastVisitDate: null }), 'morning');
  });
});
