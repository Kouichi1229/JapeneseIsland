import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEA_STREET_SHOP_ANIMATION,
  TEA_STREET_SHOP_PREVIEW,
  bowAngle,
  idleHeadYaw,
  lookDownAngle,
  lookAtYaw,
  nodAngle,
  shakeAngle,
  shopReaction,
  stampPose,
} from '@/features/world/engine/teaStreetShopAnimations';

const ROOT = join(__dirname, '../../..');
const lines = (path: string) => readFileSync(join(ROOT, path), 'utf8').split('\n').length;

describe('金澤茶街・店家互動動畫', () => {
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

  it('鞠躬與低頭看腳都從 0 開始、時間到歸零，幅度不會超過設定值', () => {
    const {
      bowSeconds, bowAmplitude,
      lookDownInterval, lookDownSeconds, lookDownAmplitude,
    } = TEA_STREET_SHOP_ANIMATION;
    assert.equal(bowAngle(0), 0);
    assert.equal(bowAngle(bowSeconds), 0);
    let bowPeak = 0;
    for (let t = 0.02; t < bowSeconds; t += 0.02) {
      const value = bowAngle(t);
      assert.ok(value >= 0 && value <= bowAmplitude + 1e-9, '鞠躬只往前傾，幅度不得超標');
      bowPeak = Math.max(bowPeak, value);
    }
    assert.ok(bowPeak > bowAmplitude * 0.9, '鞠躬幅度太小看不出來');

    assert.equal(lookDownAngle(0), 0);
    assert.equal(lookDownAngle(lookDownSeconds + 0.4), 0, '低頭看腳結束就抬回來');
    const firstLook = lookDownAngle(lookDownSeconds / 2);
    assert.ok(firstLook > 0 && firstLook <= lookDownAmplitude + 1e-9);
    assert.ok(
      Math.abs(lookDownAngle(lookDownInterval + lookDownSeconds / 2) - firstLook) < 1e-9,
      '低頭看腳必須是固定間隔的待機循環',
    );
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
    const stamp = stampPose(TEA_STREET_SHOP_PREVIEW.stamp);
    assert.ok(stamp.y > TEA_STREET_SHOP_ANIMATION.stampPressY + 0.15, '印章還壓在紅印上，截圖看不到章');
    assert.ok(stamp.y < TEA_STREET_SHOP_ANIMATION.stampStartY);
    assert.equal(stamp.seal, 1);
    assert.equal(stamp.visible, true);
  });

  it('動畫模組與 3D 元件都守在 400 行以內', () => {
    for (const path of [
      'src/features/world/engine/teaStreetShopAnimations.ts',
      'src/features/world/engine/teaStreetBackdrop.ts',
      'src/features/world/engine/teaStreetShopFronts.ts',
      'src/features/world/engine/teaStreetGuideArrow.ts',
      'src/features/world/engine/teaStreetBoardFocus.ts',
      'src/components/world/tea-street/TeaStreetBackdrop.tsx',
      'src/components/world/tea-street/TeaStreetStations.tsx',
      'src/components/world/tea-street/TeaStreetShopFronts.tsx',
      'src/components/world/tea-street/TeaStreetGuideArrow.tsx',
      'src/components/world/tea-street/TeaStreetRiversideBoard.tsx',
      'src/components/world/tea-street/TeaStreetFriend.tsx',
      'src/components/world/tea-street/TeaStreetStreetProps.tsx',
      'src/components/world/tea-street/teaStreetBoardCameraRig.ts',
      'src/components/world/tea-street/TeaStreetScene.tsx',
      'src/components/world/tea-street/TeaStreetGround.tsx',
      'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
      'src/components/world/tea-street/KeigoDialogueOverlay.tsx',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行`);
    }
  });
});
