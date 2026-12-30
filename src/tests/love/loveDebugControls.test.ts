import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_DEBUG_AFFECTION_BY_LEVEL } from '@/features/love/constants';
import { readLoveState, writeLoveState, createDefaultLoveState, LOVE_STORAGE_KEY } from '@/features/love/persistence/loveStorage';
import {
  resetLoveNpcProgress,
  setLoveAffectionLevel,
  type LoveDebugStorageLike,
} from '@/features/love/persistence/loveDebugStorage';
import { getUnlockedLoveCgs, LOVE_CG_STORAGE_KEY } from '@/features/love/persistence/loveCgStorage';
import { loveTalksRemaining } from '@/features/love/selectors/loveProgress';
import { createLoveNpcState } from '@/features/love/selectors/loveProgress';
import { LOVE_NPC_IDS, type LoveIntimacyLevel, type LoveNpcId, type LoveSaveState } from '@/features/love/types';

const TODAY = '2026-06-01';

function createMemoryStorage(): LoveDebugStorageLike & { snapshot: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
    snapshot: () => Object.fromEntries(map),
  };
}

function seedState(overrides: Partial<LoveSaveState> = {}): LoveSaveState {
  return { ...createDefaultLoveState(TODAY), ...overrides };
}

describe('setLoveAffectionLevel（除錯用好感等級直達）', () => {
  it('Lv.1～Lv.5 分別寫入 0／100／200／300／450 分並同步更新等級', () => {
    const expected: Record<LoveIntimacyLevel, number> = { 1: 0, 2: 100, 3: 200, 4: 300, 5: 450 };
    assert.deepEqual({ ...LOVE_DEBUG_AFFECTION_BY_LEVEL }, expected);

    for (const level of [1, 2, 3, 4, 5] as LoveIntimacyLevel[]) {
      const storage = createMemoryStorage();
      writeLoveState(seedState(), storage, TODAY);
      const next = setLoveAffectionLevel('haru', level, storage, TODAY);
      assert.ok(next, `Lv.${level} 應回傳新狀態`);
      assert.equal(next.npcs.haru.affection, expected[level]);
      assert.equal(next.npcs.haru.level, level);
      // 寫入的存檔必須與回傳狀態一致，重新載入也要拿到相同等級。
      const stored = readLoveState(storage, TODAY);
      assert.equal(stored.npcs.haru.affection, expected[level]);
      assert.equal(stored.npcs.haru.level, level);
    }
  });

  it('只改指定角色，其他角色與送禮紀錄、今日次數完全保留', () => {
    const storage = createMemoryStorage();
    const seeded = seedState();
    seeded.npcs.haru = {
      ...createLoveNpcState(30),
      giftedSouvenirIds: ['souvenir:kitsune-senbei'],
      talksUsedToday: 2,
      viewedHeartEventIds: ['haru-heart-lv2'],
    };
    writeLoveState(seeded, storage, TODAY);

    const next = setLoveAffectionLevel('haru', 4, storage, TODAY);
    assert.ok(next);
    assert.equal(next.npcs.haru.giftedSouvenirIds.length, 1);
    assert.equal(next.npcs.haru.talksUsedToday, 2);
    // 跳級會把低於 Lv.4 的前置事件補記為已看過，避免下一次被 Lv.1 劇場卡住；
    // 原本已看過的事件與其他角色完全不變。
    assert.ok(next.npcs.haru.viewedHeartEventIds.includes('haru-heart-lv2'));
    for (const id of ['haru-heart-lv1', 'haru-heart-lv3']) {
      assert.ok(next.npcs.haru.viewedHeartEventIds.includes(id), `${id} 應標記為已看過`);
    }
    assert.equal(next.npcs.haru.viewedHeartEventIds.includes('haru-heart-lv4'), false);
    assert.equal(next.npcs.haru.viewedHeartEventIds.includes('haru-heart-lv5'), false);
    assert.equal(next.npcs.momo.affection, 0);
    assert.equal(next.npcs.momo.level, 1);
    assert.deepEqual(next.npcs.momo.viewedHeartEventIds, []);
  });

  it('未知角色回傳 null 且不改動既有存檔', () => {
    const storage = createMemoryStorage();
    writeLoveState(seedState(), storage, TODAY);
    const before = storage.snapshot()[LOVE_STORAGE_KEY];
    const next = setLoveAffectionLevel('nobody' as LoveNpcId, 5, storage, TODAY);
    assert.equal(next, null);
    assert.equal(storage.snapshot()[LOVE_STORAGE_KEY], before);
  });
});

describe('resetLoveNpcProgress（除錯用歸零重測）', () => {
  function seedProgress() {
    const storage = createMemoryStorage();
    const seeded = seedState({ metCharacters: { haru: true, momo: true } as Record<LoveNpcId, boolean> });
    seeded.npcs.haru = {
      affection: 500,
      level: 5,
      giftedSouvenirIds: ['souvenir:kitsune-senbei'],
      talksUsedToday: 2,
      viewedHeartEventIds: ['haru-heart-lv2', 'haru-heart-lv5'],
      recentDailyChatIds: ['haru-daily-1'],
    };
    seeded.npcs.momo = {
      affection: 300,
      level: 4,
      giftedSouvenirIds: [],
      talksUsedToday: 1,
      viewedHeartEventIds: ['momo-heart-lv4'],
      recentDailyChatIds: [],
    };
    storage.setItem(LOVE_STORAGE_KEY, JSON.stringify(seeded));
    storage.setItem(LOVE_CG_STORAGE_KEY, JSON.stringify({
      version: 1,
      unlockedCgIds: ['haru_heart2', 'haru_heart5', 'momo_heart2', 'momo_heart4'],
    }));
    return { storage, seeded };
  }

  it('好感度歸零、今日次數回到 3/3、清空心動事件與日常輪替紀錄', () => {
    const { storage } = seedProgress();
    const next = resetLoveNpcProgress('haru', storage, TODAY);
    assert.ok(next);
    const haru = next.npcs.haru;
    assert.equal(haru.affection, 0);
    assert.equal(haru.level, 1);
    assert.equal(haru.talksUsedToday, 0);
    assert.equal(loveTalksRemaining(haru), 3);
    assert.deepEqual(haru.viewedHeartEventIds, []);
    assert.deepEqual(haru.recentDailyChatIds, []);
    // 送禮紀錄與初次見面狀態保留，才能不重跑初見直接驗收 1～5 心劇情。
    assert.deepEqual(haru.giftedSouvenirIds, ['souvenir:kitsune-senbei']);
    assert.equal(next.metCharacters.haru, true);

    const stored = readLoveState(storage, TODAY);
    assert.equal(stored.npcs.haru.affection, 0);
    assert.equal(stored.npcs.haru.talksUsedToday, 0);
    assert.deepEqual(stored.npcs.haru.viewedHeartEventIds, []);
  });

  it('其他角色完全不受影響', () => {
    const { storage } = seedProgress();
    const next = resetLoveNpcProgress('haru', storage, TODAY);
    assert.ok(next);
    assert.equal(next.npcs.momo.affection, 300);
    assert.equal(next.npcs.momo.level, 4);
    assert.equal(next.npcs.momo.talksUsedToday, 1);
    assert.deepEqual(next.npcs.momo.viewedHeartEventIds, ['momo-heart-lv4']);
  });

  it('清除該角色 Lv.2～Lv.5 的 CG 解鎖，其他角色的 CG 仍保留', () => {
    const { storage } = seedProgress();
    const next = resetLoveNpcProgress('haru', storage, TODAY);
    assert.ok(next);
    const cgs = getUnlockedLoveCgs(storage, next);
    assert.equal(cgs.some((id) => id.startsWith('haru_heart')), false);
    assert.ok(cgs.includes('momo_heart4'));

    const raw = JSON.parse(storage.snapshot()[LOVE_CG_STORAGE_KEY]) as { unlockedCgIds: string[] };
    assert.equal(raw.unlockedCgIds.some((id) => id.startsWith('haru_')), false);
  });

  it('未知角色回傳 null', () => {
    const { storage } = seedProgress();
    assert.equal(resetLoveNpcProgress('nobody' as LoveNpcId, storage, TODAY), null);
  });

  it('CG 解鎖 Hook 以存檔為準，避免歸零後被舊好感度把 CG 補回來', () => {
    const hook = readFileSync(join(__dirname, '../../features/love/hooks/useLoveCgUnlocked.ts'), 'utf8');
    assert.match(hook, /getUnlockedLoveCgs\(undefined, readLoveState\(\)\)/);
  });
});


describe('六位角色逐一歸零重測（Shion 迴歸）', () => {
  it('任一位角色重置都不崩潰，且只清除該角色的好感、事件與 CG', () => {
    for (const target of LOVE_NPC_IDS) {
      const storage = createMemoryStorage();
      const seeded = seedState();
      seeded.metCharacters = Object.fromEntries(LOVE_NPC_IDS.map((id) => [id, true])) as Record<LoveNpcId, boolean>;
      seeded.unlockedKeepsakes = [...LOVE_NPC_IDS];
      for (const id of LOVE_NPC_IDS) {
        seeded.npcs[id] = {
          affection: 500,
          level: 5,
          giftedSouvenirIds: [`souvenir:${id}`],
          talksUsedToday: 2,
          viewedHeartEventIds: [`${id}-heart-lv1`, `${id}-heart-lv2`, `${id}-heart-lv3`, `${id}-heart-lv4`, `${id}-heart-lv5`],
          recentDailyChatIds: [`${id}-daily-l5-1`],
        };
      }
      writeLoveState(seeded, storage, TODAY);
      storage.setItem(LOVE_CG_STORAGE_KEY, JSON.stringify({
        version: 1,
        unlockedCgIds: LOVE_NPC_IDS.flatMap((id) => [2, 3, 4, 5].map((level) => `${id}_heart${level}`)),
      }));

      const next = resetLoveNpcProgress(target, storage, TODAY);
      assert.ok(next, `${target} 重置應回傳新狀態`);
      assert.equal(next.npcs[target].affection, 0);
      assert.equal(next.npcs[target].level, 1);
      assert.deepEqual(next.npcs[target].viewedHeartEventIds, []);
      assert.deepEqual(next.npcs[target].recentDailyChatIds, []);
      assert.deepEqual(next.npcs[target].giftedSouvenirIds, [`souvenir:${target}`]);
      assert.equal(next.metCharacters[target], true);
      assert.ok(next.unlockedKeepsakes.includes(target), '定情信物不應被重置清除');

      const cgs = getUnlockedLoveCgs(storage, next);
      assert.equal(cgs.some((id) => id.startsWith(`${target}_heart`)), false, `${target} 的 CG 應清除`);
      for (const other of LOVE_NPC_IDS) {
        if (other === target) continue;
        assert.equal(next.npcs[other].affection, 500, `${other} 好感度不應被 ${target} 重置影響`);
        assert.equal(next.npcs[other].level, 5);
        assert.ok(cgs.includes(`${other}_heart5`), `${other} 的 CG 不應被 ${target} 重置影響`);
      }
    }
  });
});
