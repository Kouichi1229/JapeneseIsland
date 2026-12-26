import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_LEVEL_META,
  LOVE_LEVEL_THRESHOLDS,
  LOVE_NPC_IDS,
} from '@/features/love/types';
import {
  createLoveNpcState,
  loveAffectionLevel,
  loveLevelMeta,
  withLoveAffection,
} from '@/features/love/selectors/loveProgress';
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

describe('五階好感度進度條', () => {
  it('門檻為 0／100／200／300／400，換算 Lv.1～Lv.5', () => {
    assert.deepEqual([...LOVE_LEVEL_THRESHOLDS], [0, 100, 200, 300, 400]);
    const cases: Array<[number, number]> = [
      [0, 1], [99, 1], [100, 2], [199, 2], [200, 3],
      [299, 3], [300, 4], [399, 4], [400, 5], [500, 5],
    ];
    for (const [affection, level] of cases) {
      assert.equal(loveAffectionLevel(affection), level, `affection ${affection}`);
    }
  });

  it('五階愛心圖示依序為白心、粉心、雙粉心、閃耀心、滿溢紅心', () => {
    assert.deepEqual(LOVE_LEVEL_META.map((meta) => meta.heart), ['♡', '🩷', '💕', '💖', '❤️‍🔥']);
    assert.equal(loveLevelMeta(1).labelZh, '白心初識');
    assert.equal(loveLevelMeta(5).labelZh, '滿溢紅心');
  });

  it('新建角色狀態含五階所需的新欄位', () => {
    const npc = createLoveNpcState(250);
    assert.equal(npc.affection, 250);
    assert.equal(npc.level, 3);
    assert.deepEqual(npc.viewedHeartEventIds, []);
    assert.deepEqual(npc.recentDailyChatIds, []);
  });
});

describe('好感度升降與扣分下限保護', () => {
  it('升到 Lv.5 後仍夾在 500，扣分不會低於 0', () => {
    let state = createDefaultLoveState(TODAY);
    state = withLoveAffection(state, 'haru', 495);
    assert.equal(state.npcs.haru.level, 5);
    state = withLoveAffection(state, 'haru', 50);
    assert.equal(state.npcs.haru.affection, 500);
    assert.equal(state.npcs.haru.level, 5);

    state = withLoveAffection(state, 'haru', -900);
    assert.equal(state.npcs.haru.affection, 0);
    assert.equal(state.npcs.haru.level, 1);
    // 已在 0 再扣分時回傳原物件，避免無意義寫入。
    assert.equal(withLoveAffection(state, 'haru', -5), state);
  });

  it('降階會即時反映在 level 上（例如 205 → 195 由 Lv.3 變 Lv.2）', () => {
    let state = withLoveAffection(createDefaultLoveState(TODAY), 'momo', 205);
    assert.equal(state.npcs.momo.level, 3);
    state = withLoveAffection(state, 'momo', -10);
    assert.equal(state.npcs.momo.affection, 195);
    assert.equal(state.npcs.momo.level, 2);
  });

  it('非有限數值不會破壞好感度', () => {
    const state = createDefaultLoveState(TODAY);
    assert.equal(withLoveAffection(state, 'ren', Number.NaN), state);
    assert.equal(withLoveAffection(state, 'ren', Infinity), state);
  });
});

describe('舊存檔向下相容', () => {
  it('舊版四階 level 欄位會被忽略，依 affection 重新換算五階', () => {
    const legacy = normalizeLoveState({
      version: 1,
      date: TODAY,
      npcs: {
        haru: { affection: 142, level: 2, giftedSouvenirIds: ['souvenir:a'], talksUsedToday: 1 },
        reina: { affection: 480, level: 4 },
      },
      collectedBottleIds: ['bottle-1'],
      omikuji: null,
    }, TODAY);
    assert.equal(legacy.npcs.haru.level, 2);
    assert.equal(legacy.npcs.reina.level, 5);
    assert.equal(legacy.npcs.haru.affection, 142);
    assert.deepEqual(legacy.npcs.haru.giftedSouvenirIds, ['souvenir:a']);
    assert.equal(legacy.npcs.haru.talksUsedToday, 1);
    // 舊存檔沒有新欄位：補空陣列且不影響收藏。
    for (const npcId of LOVE_NPC_IDS) {
      assert.deepEqual(legacy.npcs[npcId].viewedHeartEventIds, []);
      assert.deepEqual(legacy.npcs[npcId].recentDailyChatIds, []);
    }
    assert.deepEqual(legacy.collectedBottleIds, ['bottle-1']);
  });

  it('舊存檔經寫入再讀取後，好感度與五階等級保持一致', () => {
    const storage = new MemoryStorage();
    storage.setItem('jli-love-island', JSON.stringify({
      version: 1,
      date: TODAY,
      npcs: { kotoha: { affection: 265, level: 3, giftedSouvenirIds: [], talksUsedToday: 0 } },
    }));
    const loaded = readLoveState(storage, TODAY);
    assert.equal(loaded.npcs.kotoha.affection, 265);
    assert.equal(loaded.npcs.kotoha.level, 3);
    assert.equal(writeLoveState(loaded, storage, TODAY), true);
    const again = readLoveState(storage, TODAY);
    assert.equal(again.npcs.kotoha.level, 3);
    assert.equal(again.npcs.kotoha.affection, 265);
  });
});
