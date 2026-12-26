import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_HEART_EVENTS } from '@/data/love/heartEvents';
import { loveCgForEvent, loveCgId } from '@/data/love/loveCgs';
import { LOVE_CG_STORAGE_KEY, getUnlockedLoveCgs, type LoveCgStorageLike } from '@/features/love/persistence/loveCgStorage';
import { setLoveAffectionLevel, type LoveDebugStorageLike } from '@/features/love/persistence/loveDebugStorage';
import { createDefaultLoveState, writeLoveState } from '@/features/love/persistence/loveStorage';
import { lovePendingHeartEvent } from '@/features/love/selectors/loveHeartEvents';
import type { LoveIntimacyLevel, LoveNpcId } from '@/features/love/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const TODAY = '2026-12-26';

class MemoryStorage implements LoveDebugStorageLike, LoveCgStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

/** 模擬島上 CG hook 先讀一次：建立空白解鎖紀錄，不會被好感度遷移補發。 */
function seedStorage(metHaru = true) {
  const storage = new MemoryStorage();
  const love = createDefaultLoveState(TODAY);
  if (metHaru) love.metCharacters.haru = true;
  writeLoveState(love, storage, TODAY);
  getUnlockedLoveCgs(storage, love);
  return storage;
}

describe('除錯面板跳級：Lv.4 直接觸發 Lv.4 心動劇場', () => {
  it('跳級會把 Lv.1～Lv.3 事件標記為已看過，下一個待演事件立刻是 Lv.4', () => {
    const storage = seedStorage();
    const next = setLoveAffectionLevel('haru', 4, storage, TODAY);
    assert.ok(next);
    assert.equal(next.npcs.haru.level, 4);

    const pending = lovePendingHeartEvent(next, 'haru');
    assert.ok(pending, '跳級後應有可演出的心動劇場');
    assert.equal(pending.level, 4);
    assert.equal(pending.id, 'haru-heart-lv4');
  });

  it('跳級不會預先解鎖任何前置 CG', () => {
    const storage = seedStorage();
    const next = setLoveAffectionLevel('haru', 4, storage, TODAY);
    assert.ok(next);
    assert.deepEqual(getUnlockedLoveCgs(storage, next), []);
    assert.equal(storage.getItem(LOVE_CG_STORAGE_KEY), JSON.stringify({ version: 1, unlockedCgIds: [] }));
  });

  it('Lv.2～Lv.5 每一階跳級都能精準排到該階事件與對應 CG', () => {
    const levels: LoveIntimacyLevel[] = [2, 3, 4, 5];
    for (const level of levels) {
      const storage = seedStorage();
      const next = setLoveAffectionLevel('haru', level, storage, TODAY);
      assert.ok(next);
      const pending = lovePendingHeartEvent(next, 'haru');
      assert.ok(pending);
      assert.equal(pending.level, level, `Lv.${level} 跳級後排到 Lv.${pending.level}`);
      assert.equal(loveCgForEvent('haru', pending.level)?.id, loveCgId('haru', level as 2 | 3 | 4 | 5));
    }
  });

  it('跳級只影響指定角色，其他角色仍在 Lv.1 等初見', () => {
    const storage = seedStorage();
    const next = setLoveAffectionLevel('haru', 5, storage, TODAY);
    assert.ok(next);
    const momo = next.npcs.momo as { level: LoveIntimacyLevel; viewedHeartEventIds: string[] };
    assert.equal(momo.level, 1);
    assert.deepEqual(momo.viewedHeartEventIds, []);
    assert.equal(lovePendingHeartEvent(next, 'momo' as LoveNpcId), null);
  });
});

describe('CG 精準綁定正在播放事件的 heartLevel', () => {
  it('劇場以 event.level 取 CG，24 張 CG 與事件一一對應', () => {
    const cutscene = read('src/components/world/love/HeartEventCutscene.tsx');
    assert.match(cutscene, /const cgMeta = loveCgForEvent\(npc\.id, event\.level\);/);
    for (const event of LOVE_HEART_EVENTS) {
      if (event.level === 1) {
        assert.equal(loveCgForEvent(event.npcId, event.level), null);
        continue;
      }
      const cg = loveCgForEvent(event.npcId, event.level);
      assert.equal(cg?.id, loveCgId(event.npcId, event.level));
      assert.equal(cg?.eventId, event.id);
    }
  });

  it('跳級後在 Lv.4 事件裡解鎖的是 haru_heart4，不是 Lv.1 或 Lv.3', () => {
    const storage = seedStorage();
    const next = setLoveAffectionLevel('haru', 4, storage, TODAY);
    assert.ok(next);
    const pending = lovePendingHeartEvent(next, 'haru');
    assert.ok(pending);
    const cg = loveCgForEvent(pending.npcId, pending.level);
    assert.equal(cg?.id, 'haru_heart4');
  });
});
