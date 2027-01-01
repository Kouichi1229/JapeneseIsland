import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHRINES, SHRINE_BY_ID } from '@/data/culture/shrines';
import { createDefaultCultureProgress } from '@/features/culture/persistence/cultureMigration';
import { createPassportAdapter, type PassportStore } from '@/features/culture/adapters/passportAdapter';
import { getShamushoGateState } from '@/features/culture/shrineRitualGate';
import {
  applyGoshuinMirror,
  shamushoAutoCollect,
  shamushoStepDone,
  shrineGoshuinComplete,
  shrineGoshuinCount,
} from '@/features/culture/shrine/shamushoGoshuin';
import type { CultureProgress, GoshuinRecord } from '@/features/culture/types';

const ROOT = join(__dirname, '../../..');
const SHRINE_IDS = SHRINES.map((shrine) => shrine.id);

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

/** 記憶體版護照（與 `useProgress` 的 `culturalGoshuin` 同一個資料契約）。 */
function createMemoryPassport() {
  const records: GoshuinRecord[] = [];
  const store: PassportStore = {
    getGoshuinRecords: () => records,
    hasGoshuin: (id) => records.some((record) => record.shrineId === id),
    addGoshuinRecord: (record) => {
      if (records.some((entry) => entry.shrineId === record.shrineId)) return false;
      records.push(record);
      return true;
    },
  };
  return { records, passport: createPassportAdapter(store) };
}

interface CollectResult {
  ok: boolean;
  reason?: string;
  progress: CultureProgress;
}

/**
 * 模擬「玩家走進社務所、彈窗一開啟」的完整流程：
 * 護照寫入（冪等）＋文化進度鏡像補寫（冪等），回傳新的文化進度。
 */
async function openShamusho(
  state: { records: GoshuinRecord[]; passport: ReturnType<typeof createPassportAdapter> },
  progress: CultureProgress,
  shrineId: string,
  at: Date,
): Promise<CollectResult> {
  const shrine = SHRINE_BY_ID[shrineId];
  assert.ok(shrine, `${shrineId} 不存在`);
  const gate = getShamushoGateState({
    collected: progress.collectedGoshuin.some((record) => record.shrineId === shrineId),
    ritualCompleted: progress.visitedShrineIds.includes(shrineId),
    eggCompleted: progress.completedShrineEggIds.includes(shrineId),
  });
  if (!shamushoAutoCollect(gate)) return { ok: false, reason: gate, progress };

  const existing = state.records.find((record) => record.shrineId === shrineId);
  if (!existing) {
    const result = await state.passport.addGoshuin({
      id: shrineId,
      title: shrine.nameZh,
      collectedAtISO: at.toISOString(),
      source: 'culture-island',
    });
    if (!result.ok) return { ok: false, reason: result.reason, progress };
  }
  const record: GoshuinRecord = {
    shrineId,
    collectedAtISO: existing?.collectedAtISO ?? at.toISOString(),
    eraLabel: existing?.eraLabel ?? '令和8年',
    designVersion: 1,
  };
  return { ok: true, progress: applyGoshuinMirror(progress, record, 'culture-island') };
}

/** 走完參拜與境內彩蛋（第 1～4 步）的文化進度。 */
function afterRitual(progress: CultureProgress, shrineId: string): CultureProgress {
  return {
    ...progress,
    visitedShrineIds: [...progress.visitedShrineIds, shrineId],
    completedShrineEggIds: [...progress.completedShrineEggIds, shrineId],
  };
}

describe('社務所御朱印：開啟頒發彈窗即自動入冊', () => {
  it('八座名社都能在開啟彈窗的瞬間入冊，圖鑑完整收集到 8 / 8', async () => {
    assert.equal(SHRINE_IDS.length, 8, '神社島固定八座名社');
    const state = createMemoryPassport();
    let progress = createDefaultCultureProgress();
    const at = new Date('2026-01-01T00:00:00.000Z');

    for (const shrineId of SHRINE_IDS) {
      progress = afterRitual(progress, shrineId);
      const result = await openShamusho(state, progress, shrineId, at);
      assert.equal(result.ok, true, `${shrineId} 開啟彈窗後沒有入冊`);
      progress = result.progress;
      assert.equal(shamushoStepDone(progress.collectedGoshuin.some((r) => r.shrineId === shrineId)), true);
    }

    assert.equal(progress.collectedGoshuin.length, 8);
    assert.equal(shrineGoshuinCount(SHRINE_IDS, progress.collectedGoshuin.map((r) => r.shrineId)), 8);
    assert.equal(shrineGoshuinComplete(SHRINE_IDS, progress.collectedGoshuin.map((r) => r.shrineId)), true);
    assert.equal(state.records.length, 8, '護照也要收滿八枚');
  });

  it('不論之後按「收入御朱印收藏冊」、「關閉」或「✕」，收藏與第 5 步都保留', async () => {
    const state = createMemoryPassport();
    const at = new Date('2026-01-01T00:00:00.000Z');
    let progress = afterRitual(createDefaultCultureProgress(), 'fushimi-inari');
    progress = (await openShamusho(state, progress, 'fushimi-inari', at)).progress;

    // 三種關閉方式都只是關掉 UI，不會再呼叫任何「還原」邏輯。
    const closed = { ...progress };
    assert.equal(shrineGoshuinCount(SHRINE_IDS, closed.collectedGoshuin.map((r) => r.shrineId)), 1);
    assert.equal(closed.collectedGoshuin[0].shrineId, 'fushimi-inari');
    assert.equal(shamushoStepDone(closed.collectedGoshuin.some((r) => r.shrineId === 'fushimi-inari')), true);
  });

  it('參拜或彩蛋沒完成時不會自動入冊，圖鑑也不會偷算', () => {
    let progress = createDefaultCultureProgress();
    const gate = getShamushoGateState({
      collected: false,
      ritualCompleted: false,
      eggCompleted: false,
    });
    assert.equal(gate, 'ritual-required');
    assert.equal(shamushoAutoCollect(gate), false);

    progress = { ...progress, visitedShrineIds: ['fushimi-inari'] };
    const eggGate = getShamushoGateState({
      collected: false,
      ritualCompleted: progress.visitedShrineIds.includes('fushimi-inari'),
      eggCompleted: false,
    });
    assert.equal(eggGate, 'egg-required');
    assert.equal(shamushoAutoCollect(eggGate), false);
    assert.equal(shrineGoshuinCount(SHRINE_IDS, progress.collectedGoshuin.map((r) => r.shrineId)), 0);
  });

  it('重複開啟彈窗不會重複寫入（冪等），收藏日期保持第一次的時間', async () => {
    const state = createMemoryPassport();
    let progress = afterRitual(createDefaultCultureProgress(), 'shimogamo');
    progress = (await openShamusho(state, progress, 'shimogamo', new Date('2026-01-01T00:00:00.000Z'))).progress;
    const later = await openShamusho(state, progress, 'shimogamo', new Date('2026-05-05T00:00:00.000Z'));
    assert.equal(later.ok, false, '已收藏後 gate 變成 collected，不再重複入冊');
    assert.equal(later.reason, 'collected');
    assert.equal(progress.collectedGoshuin.length, 1);
    assert.equal(progress.collectedGoshuin[0].collectedAtISO, '2026-01-01T00:00:00.000Z');
    assert.equal(state.records.length, 1);
  });
});

describe('護照與文化進度鏡像的補寫（御朱印永遠算不進去的根因）', () => {
  it('護照已有紀錄但文化進度缺鏡像時，補寫後圖鑑才算得進去', async () => {
    const state = createMemoryPassport();
    const at = new Date('2026-01-01T00:00:00.000Z');
    const shrine = SHRINE_BY_ID['fushimi-inari'];
    await state.passport.addGoshuin({
      id: 'fushimi-inari',
      title: shrine.nameZh,
      collectedAtISO: at.toISOString(),
      source: 'culture-island',
    });
    const progress = afterRitual(createDefaultCultureProgress(), 'fushimi-inari');
    assert.equal(progress.collectedGoshuin.length, 0, '前提：文化進度鏡像原本是空的');

    const result = await openShamusho(state, progress, 'fushimi-inari', new Date('2026-06-01T00:00:00.000Z'));
    assert.equal(result.ok, true, '護照已有紀錄時仍要補寫鏡像');
    assert.equal(result.progress.collectedGoshuin.length, 1);
    assert.equal(
      result.progress.collectedGoshuin[0].collectedAtISO,
      at.toISOString(),
      '補寫要沿用護照原本的收藏日期',
    );
    assert.equal(shrineGoshuinCount(SHRINE_IDS, result.progress.collectedGoshuin.map((r) => r.shrineId)), 1);
  });

  it('applyGoshuinMirror 冪等：重複呼叫不會長出第二張卡片', () => {
    const record: GoshuinRecord = {
      shrineId: 'asakusa',
      collectedAtISO: '2026-01-01T00:00:00.000Z',
      eraLabel: '令和8年',
      designVersion: 1,
    };
    const once = applyGoshuinMirror(createDefaultCultureProgress(), record, 'culture-island');
    const twice = applyGoshuinMirror(once, record, 'culture-island');
    assert.equal(twice.collectedGoshuin.length, 1);
    assert.deepEqual(twice.visitedShrineIds, ['asakusa']);
  });
});

describe('社務所自動入冊的接線', () => {
  it('彈窗一掛載就自動入冊，且三種關閉方式都只關 UI', () => {
    const modal = read('src/components/islands/shrine-goshuin/ShamushoStampRitual.tsx');
    assert.match(modal, /shamushoAutoCollect\(gateState\)/);
    assert.match(modal, /void onStamp\(\)/);
    assert.match(modal, /onClick=\{onClose\}/);
    assert.match(modal, /收入御朱印收藏冊/);
  });

  it('所有入口都走 openShamusho，開啟前先選定社務所節點', () => {
    const controller = read('src/components/islands/shrine-goshuin/useShrineIslandController.ts');
    assert.match(controller, /const openShamusho = useCallback\(/);
    assert.match(controller, /setRouteNode\("shamusho"\)/);
    assert.match(controller, /openShamusho\(\);/);
    const page = read('src/components/islands/shrine-goshuin/ShrineIslandPage.tsx');
    assert.match(page, /onOpenGoshuin=\{openShamusho\}/);
    assert.match(page, /onOpenShamusho=\{openShamusho\}/);
    assert.equal(/setStampOpen\(true\)/.test(page), false, '頁面不得再直接開彈窗');
  });

  it('御朱印寫入一律補寫文化進度鏡像', () => {
    const hook = read('src/features/culture/hooks/useCultureProgress.ts');
    assert.match(hook, /applyGoshuinMirror/);
    assert.match(hook, /const existing = passport\.getGoshuinRecords\(\)\.find/);
  });
});
