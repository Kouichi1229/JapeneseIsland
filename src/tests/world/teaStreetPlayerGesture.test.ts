import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  TEA_STREET_BOW,
  TEA_STREET_STATION_PROPS,
  bowLift,
  bowProgress,
  bowReach,
  bowTilt,
  teaStreetHandPropForStation,
} from '@/features/world/engine/teaStreetPlayerGesture';
import { SHOP_INTERIOR_IDS } from '@/features/world/engine/teaStreetShopInteriors';

const degrees = (radians: number) => (radians * 180) / Math.PI;

describe('金澤茶街・玩家手持道具與答對禮儀動作', () => {
  it('和菓子店端托盤、茶屋捧抹茶碗、老舖拿禮盒，旅館與佈告欄空手', () => {
    assert.equal(teaStreetHandPropForStation('wagashi'), 'wagashi-tray');
    assert.equal(teaStreetHandPropForStation('tea-house'), 'matcha-bowl');
    assert.equal(teaStreetHandPropForStation('meeting'), 'gift-box');
    assert.equal(teaStreetHandPropForStation('inn'), null);
    assert.equal(teaStreetHandPropForStation(null), null);
    assert.equal(teaStreetHandPropForStation(undefined), null);
    // 前四間店面都有明確答案，不會漏掛或亂掛。
    for (const id of SHOP_INTERIOR_IDS) {
      const prop = teaStreetHandPropForStation(id);
      assert.ok(prop === null || Object.values(TEA_STREET_STATION_PROPS).includes(prop), `${id} 道具對應要有效`);
    }
  });

  it('答對瞬間前傾鞠躬 15°，約 2 秒後自然回正', () => {
    assert.equal(TEA_STREET_BOW.seconds, 2);
    assert.equal(TEA_STREET_BOW.tiltDegrees, 15);
    assert.equal(bowTilt(0), 0);
    assert.equal(bowTilt(-1), 0);
    assert.equal(bowTilt(TEA_STREET_BOW.seconds), 0);
    assert.equal(bowTilt(TEA_STREET_BOW.seconds + 5), 0);
    assert.ok(Math.abs(degrees(bowTilt(1)) - 15) < 1e-9, '中段維持 15° 鞠躬');
    let highest = 0;
    for (let t = 0; t <= TEA_STREET_BOW.seconds; t += 0.01) {
      const tilt = degrees(bowTilt(t));
      assert.ok(tilt >= -1e-9 && tilt <= 15 + 1e-9, `t=${t.toFixed(2)} 角度爆表`);
      highest = Math.max(highest, tilt);
    }
    assert.ok(Math.abs(highest - 15) < 1e-9);
  });

  it('抬手 → 捧高致意 → 回正的曲線連續，遞出與抬升同步', () => {
    let previous = 0;
    for (let t = 0; t < TEA_STREET_BOW.seconds; t += 0.01) {
      const progress = bowProgress(t);
      assert.ok(progress >= -1e-9 && progress <= 1 + 1e-9);
      assert.ok(Math.abs(progress - previous) < 0.12, '動作不能跳格');
      previous = progress;
      assert.ok(bowReach(t) <= TEA_STREET_BOW.reach + 1e-9);
      assert.ok(bowLift(t) <= TEA_STREET_BOW.liftY + 1e-9);
    }
    assert.ok(Math.abs(bowReach(1) - TEA_STREET_BOW.reach) < 1e-9, '捧到定位時雙手遞到最前面');
    assert.ok(Math.abs(bowLift(1) - TEA_STREET_BOW.liftY) < 1e-9, '同時捧高致意');
    assert.equal(bowReach(TEA_STREET_BOW.seconds), 0);
    assert.equal(bowLift(TEA_STREET_BOW.seconds), 0);
  });
});
