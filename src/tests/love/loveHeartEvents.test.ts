import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  LOVE_HEART_EVENTS,
  loveHeartEventById,
  loveHeartEventsFor,
} from '@/data/love/heartEvents';
import { LOVE_NPC_IDS, type LoveNpcId } from '@/features/love/types';
import {
  hasLoveViewedHeartEvent,
  loveHeartEventScene,
  loveNextPendingHeartEvent,
  lovePendingHeartEvent,
  loveViewedHeartEventIds,
  withLoveHeartEventViewed,
} from '@/features/love/selectors/loveHeartEvents';
import {
  createDefaultLoveState,
  normalizeLoveState,
  readLoveState,
  writeLoveState,
  type LoveStorageLike,
} from '@/features/love/persistence/loveStorage';
import { withLoveAffection, withLoveFirstMet } from '@/features/love/selectors/loveProgress';

const TODAY = '2026-05-20';
const EXPECTED: Record<LoveNpcId, { time: 'day' | 'night'; label: string }> = {
  haru: { time: 'day', label: '花田涼亭' },
  momo: { time: 'day', label: '跨運河紅橋' },
  ren: { time: 'day', label: '風鈴工坊' },
  kotoha: { time: 'night', label: '紅結神社' },
  reina: { time: 'night', label: '夜海星光舞台' },
  shion: { time: 'night', label: '海邊靜謐長椅' },
};

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

function metState(npcId: LoveNpcId, affection = 0) {
  return withLoveFirstMet(withLoveAffection(createDefaultLoveState(TODAY), npcId, affection), npcId);
}

describe('30 場心動小劇場資料', () => {
  it('六位角色各有 Lv.1～Lv.5 五場，共 30 場且 ID 不重複', () => {
    assert.equal(LOVE_HEART_EVENTS.length, 30);
    assert.equal(new Set(LOVE_HEART_EVENTS.map((event) => event.id)).size, 30);
    for (const npcId of LOVE_NPC_IDS) {
      const events = loveHeartEventsFor(npcId);
      assert.equal(events.length, 5, `${npcId} 不是五場`);
      assert.deepEqual(events.map((event) => event.level).sort(), [1, 2, 3, 4, 5]);
    }
  });

  it('只有 Lv.5 告白事件頒發對應角色的定情信物', () => {
    const rewardEvents = LOVE_HEART_EVENTS.filter((event) => event.rewardKeepsake);
    assert.equal(rewardEvents.length, 6);
    for (const event of rewardEvents) {
      assert.equal(event.level, 5, `${event.id} 不是 Lv.5`);
      assert.equal(event.rewardKeepsake, event.npcId);
    }
  });

  it('每場 6 句主線、3 選 1（+15／+5／-10）與 1 句收尾', () => {
    for (const event of LOVE_HEART_EVENTS) {
      assert.equal(event.lines.length, 6, `${event.id} 主線不是 6 句`);
      assert.deepEqual(event.options.map((option) => option.delta).sort((a, b) => b - a), [15, 5, -10]);
      assert.ok(event.options.every((option) => option.labelJa && option.replyJa));
      assert.ok(event.closing.ja.length > 0);
      assert.ok(event.lines.every((line) => line.ja.length > 0 && line.zh.length > 0 && line.en.length > 0));
    }
  });

  it('每場都有專屬浪漫地點與晝夜設定', () => {
    for (const event of LOVE_HEART_EVENTS) {
      const expected = EXPECTED[event.npcId];
      assert.equal(event.timeOfDay, expected.time, `${event.id} 天色不符`);
      assert.equal(event.location.label, expected.label, `${event.id} 地點不符`);
      assert.ok(Number.isFinite(event.location.x) && Number.isFinite(event.location.z));
    }
    const nightLabels = new Set(
      LOVE_HEART_EVENTS.filter((event) => event.timeOfDay === 'night').map((event) => event.location.label),
    );
    assert.deepEqual([...nightLabels].sort(), ['夜海星光舞台', '紅結神社', '海邊靜謐長椅'].sort());
  });

  it('可用 id 取得單場事件', () => {
    assert.equal(loveHeartEventById('haru-heart-lv2')?.npcId, 'haru');
    assert.equal(loveHeartEventById('not-exist'), null);
  });
});

describe('心動小劇場觸發規則', () => {
  it('尚未初次見面時不觸發', () => {
    const state = withLoveAffection(createDefaultLoveState(TODAY), 'haru', 45);
    assert.equal(lovePendingHeartEvent(state, 'haru'), null);
    assert.equal(loveNextPendingHeartEvent(state), null);
  });

  it('初次見面後先觸發 Lv.1，看完才輪到 Lv.2', () => {
    const state = metState('haru');
    const lv1 = lovePendingHeartEvent(state, 'haru');
    assert.equal(lv1?.id, 'haru-heart-lv1');

    const viewed = withLoveHeartEventViewed(state, 'haru', 'haru-heart-lv1');
    assert.equal(hasLoveViewedHeartEvent(viewed, 'haru', 'haru-heart-lv1'), true);
    // 好感度未滿 Lv.2 時第二場還不會排隊。
    assert.equal(lovePendingHeartEvent(viewed, 'haru'), null);

    const leveled = withLoveAffection(viewed, 'haru', 115);
    assert.equal(leveled.npcs.haru.level, 2);
    assert.equal(lovePendingHeartEvent(leveled, 'haru')?.id, 'haru-heart-lv2');
  });

  it('全島依角色順序找出下一個待演出事件', () => {
    let state = createDefaultLoveState(TODAY);
    for (const npcId of LOVE_NPC_IDS) state = withLoveFirstMet(state, npcId);
    const next = loveNextPendingHeartEvent(state);
    assert.equal(next?.npcId, 'haru');
    assert.equal(next?.event.id, 'haru-heart-lv1');
  });

  it('已觀看的事件不會重複觸發', () => {
    let state = metState('reina');
    state = withLoveHeartEventViewed(state, 'reina', 'reina-heart-lv1');
    state = withLoveAffection(state, 'reina', 120);
    state = withLoveHeartEventViewed(state, 'reina', 'reina-heart-lv2');
    assert.equal(lovePendingHeartEvent(state, 'reina'), null);
    assert.deepEqual(loveViewedHeartEventIds(state, 'reina'), ['reina-heart-lv1', 'reina-heart-lv2']);
  });
});

describe('劇場晝夜與地點切換狀態', () => {
  it('白天與夜晚事件各自回傳正確 theme 與傳送座標', () => {
    const haru = loveHeartEventById('haru-heart-lv1')!;
    const haruScene = loveHeartEventScene(haru);
    assert.equal(haruScene.theme, 'day');
    assert.equal(haruScene.x, haru.location.player.x);
    assert.equal(haruScene.z, haru.location.player.z);
    assert.equal(haruScene.label, '花田涼亭');

    const kotoha = loveHeartEventById('kotoha-heart-lv1')!;
    const kotohaScene = loveHeartEventScene(kotoha);
    assert.equal(kotohaScene.theme, 'night');
    assert.equal(kotohaScene.label, '紅結神社');
  });

  it('沙盒在劇場開始前記錄原始天色與位置，結束時還原', () => {
    const sandbox = readFileSync(join(process.cwd(), 'src/components/world/love/LoveIslandSandbox.tsx'), 'utf8');
    assert.match(sandbox, /heartRestoreRef\.current = \{ theme, x: playerPosition\.x, z: playerPosition\.z \}/);
    assert.match(sandbox, /onSetTheme\(heartRestoreRef\.current\.theme\)/);
    assert.match(sandbox, /handleTeleport\(heartRestoreRef\.current\.x, heartRestoreRef\.current\.z/);
    assert.match(sandbox, /love\.markHeartEventViewed\(event\.npcId, event\.id\)/);
  });
});

describe('新欄位向下相容', () => {
  it('舊存檔沒有 viewedHeartEventIds 時補空陣列', () => {
    const legacy = normalizeLoveState({
      version: 1,
      date: TODAY,
      npcs: { haru: { affection: 42 } },
      metCharacters: { haru: true },
    }, TODAY);
    assert.deepEqual(legacy.npcs.haru.viewedHeartEventIds, []);
    assert.equal(lovePendingHeartEvent(legacy, 'haru')?.id, 'haru-heart-lv1');
  });

  it('已觀看事件與好感度寫入後可完整讀回', () => {
    const storage = new MemoryStorage();
    let state = metState('shion');
    state = withLoveHeartEventViewed(state, 'shion', 'shion-heart-lv1');
    assert.equal(writeLoveState(state, storage, TODAY), true);
    const loaded = readLoveState(storage, TODAY);
    assert.deepEqual(loveViewedHeartEventIds(loaded, 'shion'), ['shion-heart-lv1']);
    assert.equal(loaded.npcs.shion.affection, state.npcs.shion.affection);
    assert.equal(hasLoveViewedHeartEvent(loaded, 'shion', 'shion-heart-lv1'), true);
  });
});
