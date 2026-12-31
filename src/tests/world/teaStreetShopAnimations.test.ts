import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEA_STREET } from '@/features/world/engine/teaStreetLayout';
import {
  TEA_STREET_SHOP_ACTORS,
  TEA_STREET_SHOP_ANIMATION,
  TEA_STREET_SHOP_PREVIEW,
  handoverPose,
  idleHeadYaw,
  lookAtYaw,
  nodAngle,
  pourPose,
  shakeAngle,
  shopReaction,
  stampPose,
} from '@/features/world/engine/teaStreetShopAnimations';

const ROOT = join(__dirname, '../../..');
const lines = (path: string) => readFileSync(join(ROOT, path), 'utf8').split('\n').length;

describe('金澤茶街・店家互動動畫', () => {
  it('四間店面的店員都站在店面開口、可行走走廊之外', () => {
    assert.deepEqual(TEA_STREET_SHOP_ACTORS.map((actor) => actor.station), ['wagashi', 'tea-house', 'inn', 'meeting']);
    for (const actor of TEA_STREET_SHOP_ACTORS) {
      assert.ok(actor.x > TEA_STREET.walkMaxX, `${actor.station} 店員擋在走廊上`);
      assert.ok(actor.x < 2.2, `${actor.station} 店員站進町家牆裡`);
      assert.ok(actor.z < TEA_STREET.startZ && actor.z > TEA_STREET.endZ);
      assert.equal(actor.facing, -Math.PI / 2);
      assert.ok(['stand', 'kneel'].includes(actor.pose));
    }
  });

  it('答對點頭、答錯搖頭，尚未作答不演反應', () => {
    assert.equal(shopReaction('correct'), 'nod');
    assert.equal(shopReaction('knowledge'), 'nod');
    assert.equal(shopReaction('wrong'), 'shake');
    assert.equal(shopReaction(null), null);
  });

  it('點頭只往低頭方向擺動，時間到就歸零', () => {
    const { nodSeconds, nodAmplitude } = TEA_STREET_SHOP_ANIMATION;
    assert.equal(nodAngle(0), 0);
    assert.equal(nodAngle(nodSeconds), 0);
    let peak = 0;
    for (let t = 0.02; t < nodSeconds; t += 0.02) {
      const value = nodAngle(t);
      assert.ok(value >= 0, '點頭不該抬頭');
      assert.ok(value <= nodAmplitude + 1e-9);
      peak = Math.max(peak, value);
    }
    assert.ok(peak > nodAmplitude * 0.6, '點頭幅度太小看不出來');
  });

  it('搖頭左右來回、幅度遞減，時間到就歸零', () => {
    const { shakeSeconds, shakeAmplitude } = TEA_STREET_SHOP_ANIMATION;
    assert.equal(shakeAngle(0), 0);
    assert.equal(shakeAngle(shakeSeconds), 0);
    let left = 0;
    let right = 0;
    for (let t = 0.02; t < shakeSeconds; t += 0.02) {
      const value = shakeAngle(t);
      assert.ok(Math.abs(value) <= shakeAmplitude + 1e-9);
      if (value > 0.01) right += 1;
      if (value < -0.01) left += 1;
    }
    assert.ok(left > 5 && right > 5, '搖頭沒有來回擺動');
  });

  it('待機擺頭與看玩家都不會把頭轉到反方向', () => {
    const { idleSwayAmplitude, lookAtRange, lookAtMaxYaw } = TEA_STREET_SHOP_ANIMATION;
    for (let t = 0; t < 12; t += 0.4) {
      assert.ok(Math.abs(idleHeadYaw(t)) <= idleSwayAmplitude + 1e-9);
    }
    assert.equal(lookAtYaw(lookAtRange + 0.5, 1.2), 0);
    assert.equal(lookAtYaw(0.4, 3), lookAtMaxYaw);
    assert.equal(lookAtYaw(0.4, -3), -lookAtMaxYaw);
    assert.ok(Math.abs(lookAtYaw(lookAtRange - 0.1, 0.5)) < lookAtMaxYaw);
  });

  it('和菓子遞交會托起、往前送、再收回', () => {
    const { handoverPeriod, handoverSeconds, handoverLift, handoverReach } = TEA_STREET_SHOP_ANIMATION;
    assert.deepEqual(handoverPose(0), { lift: 0, reach: 0 });
    assert.deepEqual(handoverPose(handoverSeconds + 0.5), { lift: 0, reach: 0 });
    const mid = handoverPose(handoverSeconds / 2);
    assert.ok(Math.abs(mid.lift - handoverLift) < 1e-9);
    assert.ok(Math.abs(mid.reach - handoverReach) < 1e-9);
    for (let t = 0; t < handoverPeriod; t += 0.05) {
      const pose = handoverPose(t);
      assert.ok(pose.lift >= 0 && pose.lift <= handoverLift + 1e-9);
      assert.ok(pose.reach >= 0 && pose.reach <= handoverReach + 1e-9);
    }
    assert.deepEqual(handoverPose(handoverPeriod - 0.1), { lift: 0, reach: 0 });
  });

  it('倒茶會舉壺、出水、注滿，收壺後歸零', () => {
    const { pourSeconds, pourTilt, pourLift } = TEA_STREET_SHOP_ANIMATION;
    assert.deepEqual(pourPose(0), { tilt: 0, lift: 0, stream: 0, fill: 0 });
    assert.deepEqual(pourPose(pourSeconds + 0.4), { tilt: 0, lift: 0, stream: 0, fill: 0 });
    const mid = pourPose(pourSeconds / 2);
    assert.ok(Math.abs(mid.tilt - pourTilt) < 1e-9);
    assert.ok(Math.abs(mid.lift - pourLift) < 1e-9);
    assert.equal(mid.stream, 1);
    assert.ok(mid.fill > 0.2 && mid.fill < 0.9, '茶碗注水量不合理');
    for (let t = 0; t < pourSeconds; t += 0.05) {
      const pose = pourPose(t);
      assert.ok(pose.tilt >= 0 && pose.tilt <= pourTilt + 1e-9);
      assert.ok(pose.fill >= 0 && pose.fill <= 1 + 1e-9);
    }
  });

  it('公告蓋章：印章下壓、紅印浮現、抬起收走', () => {
    const { stampSeconds, stampStartY, stampPressY } = TEA_STREET_SHOP_ANIMATION;
    assert.equal(stampPose(0).y, stampStartY);
    assert.equal(stampPose(0).seal, 0);
    const pressed = stampPose(stampSeconds * 0.4);
    assert.ok(Math.abs(pressed.y - stampPressY) < 1e-9);
    assert.equal(pressed.seal, 1);
    assert.equal(pressed.visible, true);
    const after = stampPose(stampSeconds + 0.2);
    assert.equal(after.visible, false);
    assert.equal(after.seal, 1);
    assert.equal(after.y, stampStartY);
  });

  it('截圖凍結時刻都停在互動最明顯的一格', () => {
    const handover = handoverPose(TEA_STREET_SHOP_PREVIEW.handover);
    const pour = pourPose(TEA_STREET_SHOP_PREVIEW.pour);
    const stamp = stampPose(TEA_STREET_SHOP_PREVIEW.stamp);
    assert.ok(handover.lift > 0.2 && handover.reach > 0.5);
    assert.ok(pour.stream === 1 && pour.fill > 0.2);
    assert.ok(stamp.y > TEA_STREET_SHOP_ANIMATION.stampPressY + 0.15, '印章還壓在紅印上，截圖看不到章');
    assert.ok(stamp.y < TEA_STREET_SHOP_ANIMATION.stampStartY);
    assert.equal(stamp.seal, 1);
    assert.equal(stamp.visible, true);
  });

  it('動畫模組與 3D 元件都守在 400 行以內', () => {
    for (const path of [
      'src/features/world/engine/teaStreetShopAnimations.ts',
      'src/features/world/engine/teaStreetBridge.ts',
      'src/components/world/tea-street/TeaStreetShopActors.tsx',
      'src/components/world/tea-street/TeaStreetBridge.tsx',
      'src/components/world/tea-street/TeaStreetStations.tsx',
      'src/components/world/tea-street/TeaStreetScene.tsx',
      'src/components/world/tea-street/TeaStreetGround.tsx',
      'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
      'src/components/world/tea-street/KeigoDialogueOverlay.tsx',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行`);
    }
  });
});
