import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SHIRAKAWA_BUS_RIDE_SECONDS,
  advanceShirakawaBusRide,
  beginShirakawaBusRide,
  createShirakawaBusIdle,
  isShirakawaBusArrived,
  shirakawaBusProgress,
} from '@/features/shirakawa/engine/shirakawaBusRide';

describe('白川鄉接駁巴士乘車狀態機', () => {
  it('轉場固定 3.4 秒，同站不發車', () => {
    assert.equal(SHIRAKAWA_BUS_RIDE_SECONDS, 3.4);
    assert.equal(beginShirakawaBusRide('wada_village', 'wada_village').phase, 'idle');
    assert.equal(createShirakawaBusIdle().phase, 'idle');
  });

  it('依序經過關門、巡航、進站與抵達', () => {
    let state = beginShirakawaBusRide('bus_observatory', 'deai_bridge');
    assert.equal(state.phase, 'boarding');
    state = advanceShirakawaBusRide(state, 0.7);
    assert.equal(state.phase, 'riding');
    state = advanceShirakawaBusRide(state, 2.1);
    assert.equal(state.phase, 'arriving');
    state = advanceShirakawaBusRide(state, 1);
    assert.equal(state.phase, 'arrived');
    assert.equal(isShirakawaBusArrived(state), true);
    assert.equal(state.elapsed, SHIRAKAWA_BUS_RIDE_SECONDS);
  });

  it('行進比例由 0 單調爬升到 1', () => {
    let state = beginShirakawaBusRide('wada_village', 'shrine_three_houses');
    assert.equal(shirakawaBusProgress(state), 0);
    let previous = 0;
    for (let step = 0; step < 12; step += 1) {
      state = advanceShirakawaBusRide(state, 0.3);
      const progress = shirakawaBusProgress(state);
      assert.ok(progress >= previous, '行進比例不可倒退');
      previous = progress;
    }
    assert.equal(previous, 1);
  });

  it('抵達後再推進仍保持 arrived，不會重新發車', () => {
    let state = beginShirakawaBusRide('bus_observatory', 'wada_village');
    state = advanceShirakawaBusRide(state, 10);
    const next = advanceShirakawaBusRide(state, 10);
    assert.equal(next.phase, 'arrived');
    assert.equal(next.elapsed, SHIRAKAWA_BUS_RIDE_SECONDS);
  });
});
