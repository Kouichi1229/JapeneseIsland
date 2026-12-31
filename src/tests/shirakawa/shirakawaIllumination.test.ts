import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SHIRAKAWA_ILLUMINATION_PLAN,
  SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS,
  shirakawaHouseGlow,
  shirakawaIlluminationOrder,
  shirakawaIlluminationProgress,
} from '@/features/shirakawa/engine/shirakawaIllumination';

describe('相逢橋全村點燈預覽', () => {
  it('兩岸合掌屋依「近到遠」排序亮起', () => {
    const distances = SHIRAKAWA_ILLUMINATION_PLAN.map((step) => step.distance);
    assert.deepEqual(distances, [...distances].sort((a, b) => a - b));
    assert.ok(SHIRAKAWA_ILLUMINATION_PLAN.length >= 5);
    const delays = SHIRAKAWA_ILLUMINATION_PLAN.map((step) => step.delay);
    assert.deepEqual(delays, [...delays].sort((a, b) => a - b));
    assert.ok(SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS > 1);
  });

  it('點燈關閉時窗光全暗，點燈完成時全亮', () => {
    const ids = shirakawaIlluminationOrder();
    for (const id of ids) {
      assert.equal(shirakawaHouseGlow(id, 0, false), 0);
      assert.equal(shirakawaHouseGlow(id, SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS, true), 1);
    }
  });

  it('近岸第一棟比對岸最後一棟先亮', () => {
    const ids = shirakawaIlluminationOrder();
    const first = ids[0];
    const last = ids[ids.length - 1];
    assert.ok(shirakawaHouseGlow(first, 0.8, true) > 0);
    assert.equal(shirakawaHouseGlow(last, 0.8, true), 0);
    assert.equal(shirakawaIlluminationProgress(0), 0);
    assert.equal(shirakawaIlluminationProgress(SHIRAKAWA_ILLUMINATION_TOTAL_SECONDS), 1);
  });
});
