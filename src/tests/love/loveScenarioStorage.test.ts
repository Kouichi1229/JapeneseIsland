import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loveScenariosForNpc } from '@/data/love/dialogues';
import {
  LOVE_SCENARIO_STORAGE_KEY,
  clearLoveScenarioProgress,
  normalizeLoveScenarioProgress,
  readLoveScenarioProgress,
  resetLoveScenarioProgressForNpc,
  writeLoveScenarioProgress,
  type LoveScenarioStorageLike,
} from '@/features/love/persistence/loveScenarioStorage';
import {
  createEmptyLoveScenarioProgress,
  loveScenarioLearnedIds,
  withLoveScenarioLearned,
} from '@/features/love/selectors/loveScenarioPractice';

const DAY1 = '2026-05-20';
const DAY2 = '2026-05-21';

class MemoryStorage implements LoveScenarioStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

describe('戀愛島情境練習存檔', () => {
  it('沒有存檔時回傳空白進度，不會誤判今天練過', () => {
    const storage = new MemoryStorage();
    const progress = readLoveScenarioProgress(storage, DAY1);
    assert.deepEqual(progress.npcs, {});
    assert.equal(progress.date, DAY1);
  });

  it('寫入後可以完整讀回，並使用獨立 key（不動 jli-love-island）', () => {
    const storage = new MemoryStorage();
    const scenario = loveScenariosForNpc('haru')[0];
    const progress = withLoveScenarioLearned(createEmptyLoveScenarioProgress(DAY1), 'haru', scenario.id, DAY1);

    assert.equal(writeLoveScenarioProgress(progress, storage), true);
    assert.ok(storage.getItem(LOVE_SCENARIO_STORAGE_KEY));
    assert.equal(storage.getItem('jli-love-island'), null);

    const restored = readLoveScenarioProgress(storage, DAY2);
    assert.deepEqual(loveScenarioLearnedIds(restored, 'haru'), [scenario.id]);
    assert.equal(restored.npcs.haru?.practicedDate, DAY1);
  });

  it('壞資料、未知角色與不存在的題目 ID 一律回到安全預設值', () => {
    const bad = normalizeLoveScenarioProgress({
      version: 1,
      date: 'not-a-date',
      npcs: {
        haru: { learnedIds: ['haru-cafe', 'nope', 'haru-cafe', 42], practicedDate: 'bad-date' },
        ghost: { learnedIds: ['x'], practicedDate: DAY1 },
      },
    }, DAY2);
    assert.deepEqual(bad.npcs.haru?.learnedIds, ['haru-cafe']);
    assert.equal(bad.npcs.haru?.practicedDate, '');
    assert.equal((bad.npcs as Record<string, unknown>).ghost, undefined);
    assert.equal(bad.date, DAY2);

    const broken = normalizeLoveScenarioProgress('broken', DAY2);
    assert.deepEqual(broken.npcs, {});
    assert.equal(broken.date, DAY2);
  });

  it('壞 JSON 不會拋出例外，直接回空白進度', () => {
    const storage = new MemoryStorage();
    storage.setItem(LOVE_SCENARIO_STORAGE_KEY, '{not json');
    const progress = readLoveScenarioProgress(storage, DAY1);
    assert.deepEqual(progress.npcs, {});
  });

  it('除錯重設只清單一角色，其他角色保留', () => {
    const storage = new MemoryStorage();
    const haru = loveScenariosForNpc('haru')[0];
    const momo = loveScenariosForNpc('momo')[0];
    let progress = createEmptyLoveScenarioProgress(DAY1);
    progress = withLoveScenarioLearned(progress, 'haru', haru.id, DAY1);
    progress = withLoveScenarioLearned(progress, 'momo', momo.id, DAY1);
    writeLoveScenarioProgress(progress, storage);

    const next = resetLoveScenarioProgressForNpc('haru', DAY2, storage);
    assert.equal(next.npcs.haru, undefined);
    assert.deepEqual(loveScenarioLearnedIds(next, 'momo'), [momo.id]);
    assert.deepEqual(loveScenarioLearnedIds(readLoveScenarioProgress(storage, DAY2), 'haru'), []);
  });

  it('清除整份情境進度後回到全新狀態', () => {
    const storage = new MemoryStorage();
    const scenario = loveScenariosForNpc('haru')[0];
    writeLoveScenarioProgress(
      withLoveScenarioLearned(createEmptyLoveScenarioProgress(DAY1), 'haru', scenario.id, DAY1),
      storage,
    );
    clearLoveScenarioProgress(storage);
    assert.equal(storage.getItem(LOVE_SCENARIO_STORAGE_KEY), null);
    assert.deepEqual(readLoveScenarioProgress(storage, DAY2).npcs, {});
  });
});
