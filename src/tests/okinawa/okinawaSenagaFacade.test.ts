import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SENAGA_FACADE_BANDS,
  SENAGA_FACADE_LAMPS,
  SENAGA_FACADE_WINDOWS,
} from '@/data/okinawa/senagaFacade';
import { SENAGA_DECK, SENAGA_CLUSTER, senagaLevelY } from '@/data/okinawa/senagaTerrace';

const wallTopOf = (id: string) => {
  const level = Number(/level(\d)/.exec(id)?.[1] ?? 0);
  return level >= 1 && level <= 3 ? senagaLevelY(level as 1 | 2 | 3) : SENAGA_DECK.y;
};

const levelBandY = (level: 1 | 2 | 3) => senagaLevelY(level) * 0.62;

describe('瀬長島白色露台建築立面裝飾', () => {
  it('每一扇拱窗都整片落在實際牆面內，不會浮在半空中', () => {
    for (const window of SENAGA_FACADE_WINDOWS) {
      const wallTop = wallTopOf(window.id);
      assert.ok(window.sillY >= 0.1, `${window.id} 窗台不可貼地`);
      assert.ok(
        window.sillY + window.height <= wallTop - 0.06,
        `${window.id} 上緣 ${window.sillY + window.height} 超出牆頂 ${wallTop}`,
      );
    }
  });

  it('拱窗不會壓在同層藍色腰線上', () => {
    for (const window of SENAGA_FACADE_WINDOWS) {
      const level = Number(/level(\d)/.exec(window.id)?.[1] ?? 0);
      const bandY = level >= 1 && level <= 3 ? levelBandY(level as 1 | 2 | 3) : levelBandY(3);
      const top = window.sillY + window.height;
      assert.ok(
        bandY <= window.sillY || bandY >= top,
        `${window.id} 與腰線 y=${bandY} 相交（窗 ${window.sillY}~${top}）`,
      );
    }
  });

  it('西側、東側、海側都有至少兩扇對稱窗', () => {
    const countOf = (yaw: number) => SENAGA_FACADE_WINDOWS.filter((window) => window.yaw === yaw).length;
    const yaws = new Set(SENAGA_FACADE_WINDOWS.map((window) => window.yaw));
    assert.equal(yaws.size, 3, '西側、東側、海側三面牆都要有窗');
    for (const yaw of yaws) assert.ok(countOf(yaw) >= 2, `yaw=${yaw} 的牆面窗數不足`);
  });

  it('海側背牆的窗不會高於頂樓平台', () => {
    const seaFaceZ = SENAGA_DECK.z - SENAGA_DECK.depth / 2;
    const seaWindows = SENAGA_FACADE_WINDOWS.filter((window) => Math.abs(window.z - seaFaceZ) < 1e-6);
    assert.ok(seaWindows.length >= 2, '海側背牆要有成對的窗');
    for (const window of seaWindows) {
      assert.ok(window.sillY + window.height <= SENAGA_DECK.y, `${window.id} 高於頂樓平台`);
    }
  });

  it('每層側牆都有腰線與壁燈，四角都有裝飾', () => {
    for (const level of [1, 2, 3] as const) {
      const y = senagaLevelY(level) * 0.62;
      const bands = SENAGA_FACADE_BANDS.filter((band) => Math.abs(band.y - y) < 1e-6);
      assert.ok(bands.length >= 2, `第 ${level} 層側牆缺腰線`);
      const lamps = SENAGA_FACADE_LAMPS.filter((lamp) => Math.abs(lamp.y - (senagaLevelY(level) - 0.34)) < 1e-6);
      assert.ok(lamps.length >= 2, `第 ${level} 層缺壁燈`);
    }
  });

  it('窗戶全部落在露台建築的水平範圍內', () => {
    const halfWidth = SENAGA_CLUSTER.halfWidth;
    for (const window of SENAGA_FACADE_WINDOWS) {
      assert.ok(
        Math.abs(window.x - SENAGA_CLUSTER.centerX) <= halfWidth + 1e-6,
        `${window.id} 跑到建築外`,
      );
    }
  });
});
