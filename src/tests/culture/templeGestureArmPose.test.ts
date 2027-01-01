import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  TEMPLE_ARM_REST,
  TEMPLE_GESTURES,
  templeGestureArmAngles,
  templeGestureFrame,
  templeHandSlerp,
} from '@/features/culture/temple/engine/templeGesture';
import type { TempleGestureId } from '@/data/culture/templePilgrimage';

/** 由肩膀角度還原手掌方向，驗證 3D 層（`limb.side * armAngle`）實際長出來的姿態。 */
function handFromAngles(armAngle: number, armForward: number) {
  return {
    x: Math.cos(armAngle),
    y: Math.sin(armAngle) * Math.cos(armForward),
    z: Math.sin(armAngle) * Math.sin(armForward),
  };
}

/** 資料層的手掌方向只需給出方向，長度統一正規化後再比對。 */
function unit(direction: { x: number; y: number; z: number }) {
  const length = Math.hypot(direction.x, direction.y, direction.z);
  return { x: direction.x / length, y: direction.y / length, z: direction.z / length };
}

/** 整段動作時間取樣：手掌高度與方向都不能跳出預期範圍。 */
function sample(id: TempleGestureId, steps = 40) {
  const spec = TEMPLE_GESTURES[id];
  return Array.from({ length: steps + 1 }, (_, index) => templeGestureFrame(id, (spec.seconds * index) / steps));
}

describe('3D 禮儀動作：大本堂合掌不再高舉雙手', () => {
  it('合掌時雙臂往中線內收、掌心在胸口正前方相貼', () => {
    const gassho = templeGestureFrame('gassho', TEMPLE_GESTURES.gassho.riseSeconds * 1.5);
    const hand = handFromAngles(gassho.armAngle, gassho.armForward);
    assert.ok(hand.x < -0.15, `手掌要收過身體中線（x=${hand.x.toFixed(2)}）`);
    assert.ok(hand.z > 0.7, `手掌要落在胸口前方（z=${hand.z.toFixed(2)}）`);
    assert.ok(hand.y < 0, `手掌高度必須在肩線以下（y=${hand.y.toFixed(2)}）`);
    assert.ok(Math.abs(hand.x - gassho.hand.x) < 1e-6 && Math.abs(hand.z - gassho.hand.z) < 1e-6);
  });

  it('合掌全程雙手都不會抬到肩膀以上（0～2.6 秒逐幀檢查）', () => {
    for (const frame of sample('gassho')) {
      const hand = handFromAngles(frame.armAngle, frame.armForward);
      assert.ok(hand.y <= 0.02, `第 ${frame.elapsed.toFixed(2)} 秒手掌抬到肩線以上（y=${hand.y.toFixed(2)}）`);
      assert.ok(hand.z >= -0.1, `第 ${frame.elapsed.toFixed(2)} 秒手掌跑到身體後方`);
    }
  });

  it('上半身微微前傾 15° 靜靜一禮，不擺動', () => {
    const gassho = templeGestureFrame('gassho', TEMPLE_GESTURES.gassho.riseSeconds * 1.5);
    assert.ok(Math.abs((gassho.bodyPitch * 180) / Math.PI - 15) < 0.01, '合掌要前傾 15°');
    assert.ok(gassho.headPitch > 0, '合掌要微微低頭');
    assert.equal(TEMPLE_GESTURES.gassho.sweeps, 0);
    const before = templeGestureFrame('gassho', 1.2);
    const after = templeGestureFrame('gassho', 1.8);
    assert.ok(Math.abs(before.armAngle - after.armAngle) < 1e-9, '合掌是靜靜的，手臂不可擺動');
  });
});

describe('3D 禮儀動作：納經所領印改為胸前捧接', () => {
  it('雙臂往前平伸於胸腹高度，掌心朝上捧接御朱印帳', () => {
    const seal = templeGestureFrame('receiveSeal', TEMPLE_GESTURES.receiveSeal.riseSeconds * 1.5);
    const hand = handFromAngles(seal.armAngle, seal.armForward);
    assert.ok(hand.z > 0.75, `雙手要往前伸（z=${hand.z.toFixed(2)}）`);
    assert.ok(hand.y < -0.2 && hand.y > -0.7, `雙手要停在胸腹高度（y=${hand.y.toFixed(2)}）`);
    assert.ok(Math.abs(hand.x) < 0.3, `雙手捧在身體正前方（x=${hand.x.toFixed(2)}）`);
  });

  it('領印全程雙手都不會舉高（0～2.2 秒逐幀檢查）', () => {
    for (const frame of sample('receiveSeal')) {
      const hand = handFromAngles(frame.armAngle, frame.armForward);
      assert.ok(hand.y <= 0.02, `第 ${frame.elapsed.toFixed(2)} 秒雙手舉高（y=${hand.y.toFixed(2)}）`);
    }
    assert.ok(templeGestureFrame('receiveSeal', TEMPLE_GESTURES.receiveSeal.riseSeconds * 1.5).bodyPitch > 0, '領印要微微點頭致意');
  });
});

describe('3D 禮儀動作：手掌方向的球面插值', () => {
  it('權重 0 時手臂回到身體兩側、權重 1 時停在目標方向', () => {
    const rest = templeGestureFrame('gassho', 0);
    assert.ok(Math.abs(rest.armAngle * (180 / Math.PI) - (-45)) < 0.01, '收手後手臂要垂回身側');
    assert.ok(Math.abs(rest.armForward) < 0.01);
    const settled = templeGestureFrame('gassho', TEMPLE_GESTURES.gassho.riseSeconds);
    const target = unit(TEMPLE_GESTURES.gassho.hand);
    assert.ok(Math.abs(settled.hand.x - target.x) < 1e-6);
    assert.ok(Math.abs(settled.hand.y - target.y) < 1e-6);
    assert.ok(Math.abs(settled.hand.z - target.z) < 1e-6);
  });

  it('插值後的方向維持單位長度，且不會跳到身體後方', () => {
    for (const id of Object.keys(TEMPLE_GESTURES) as TempleGestureId[]) {
      for (const frame of sample(id)) {
        const length = Math.hypot(frame.hand.x, frame.hand.y, frame.hand.z);
        assert.ok(Math.abs(length - 1) < 1e-6, `${id} 的手掌方向不是單位向量`);
        const hand = handFromAngles(frame.armAngle, frame.armForward);
        assert.ok(hand.z > -0.4, `${id} 第 ${frame.elapsed.toFixed(2)} 秒手臂甩到背後`);
      }
    }
  });

  it('手掌方向與肩膀角度可以互相還原（右臂以 side 鏡像）', () => {
    for (const id of Object.keys(TEMPLE_GESTURES) as TempleGestureId[]) {
      const frame = templeGestureFrame(id, TEMPLE_GESTURES[id].riseSeconds * 1.5);
      const angles = templeGestureArmAngles(frame.hand);
      const hand = handFromAngles(angles.armAngle, angles.armForward);
      assert.ok(Math.abs(hand.x - frame.hand.x) < 1e-6, `${id} x 軸還原失敗`);
      assert.ok(Math.abs(hand.y - frame.hand.y) < 1e-6, `${id} y 軸還原失敗`);
      assert.ok(Math.abs(hand.z - frame.hand.z) < 1e-6, `${id} z 軸還原失敗`);
    }
    assert.ok(TEMPLE_ARM_REST.x > 0 && TEMPLE_ARM_REST.y < 0, '靜止時手臂垂在身體兩側');
    const slerped = templeHandSlerp(TEMPLE_ARM_REST, TEMPLE_GESTURES.gassho.hand, 1);
    const length = Math.hypot(slerped.x, slerped.y, slerped.z);
    assert.ok(Math.abs(length - 1) < 1e-6, '插值結果必須是單位向量');
    assert.ok(Math.abs(slerped.x - unit(TEMPLE_GESTURES.gassho.hand).x) < 1e-6, '權重 1 要停在合掌的目標方向');
  });
});
