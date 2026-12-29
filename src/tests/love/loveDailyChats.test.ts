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

const TODAY = '2026-05-20';

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

describe('分階日常聊天資料', () => {
  it('六位角色 Lv.1～Lv.5 各三組，全島共 90 組且 ID 不重複', () => {
    assert.equal(LOVE_DAILY_CHATS.length, 90);
    const ids = new Set(LOVE_DAILY_CHATS.map((chat) => chat.id));
    assert.equal(ids.size, 90);
    for (const npcId of LOVE_NPC_IDS) {
      const chats = loveDailyChatsFor(npcId);
      assert.equal(chats.length, 15, `${npcId} 不是 15 組`);
      for (const level of [1, 2, 3, 4, 5] as const) {
        assert.equal(chats.filter((chat) => chat.level === level).length, 3, `${npcId} Lv.${level} 不是 3 組`);
      }
    }
  });

  it('Lv.3～Lv.5 的日常聊天會隨好感度升階解鎖', () => {
    assert.equal(loveDailyChatsFor('haru', 3).length, 9);
    assert.equal(loveDailyChatsFor('haru', 4).length, 12);
    assert.equal(loveDailyChatsFor('haru', 5).length, 15);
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
      assert.equal(lv2.length, 3);
    }
  });
});

describe('日常聊天不重複輪播', () => {
  it('Lv.1 連續三次必為三個不同話題，第四次才回到第一組', () => {
    const first = pickLoveDailyChat('haru', 1, []);
    assert.ok(first);
    const second = pickLoveDailyChat('haru', 1, [first!.id]);
    assert.ok(second && second.id !== first!.id);
    const third = pickLoveDailyChat('haru', 1, [second!.id, first!.id]);
    assert.ok(third && ![first!.id, second!.id].includes(third!.id));
    const again = pickLoveDailyChat('haru', 1, [third!.id, second!.id, first!.id]);
    assert.equal(again?.id, first!.id);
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
