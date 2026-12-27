import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  OKINAWA_JOYSTICK_MAX_WIDTH,
  shouldShowInteractionKeyHint,
  shouldShowVirtualJoystick,
} from '@/features/okinawa/engine/okinawaInputMode';

describe('沖繩旅行島虛擬搖桿顯示判定', () => {
  it('桌面滑鼠環境完全隱藏虛擬搖桿，改顯示鍵盤快捷鍵提示', () => {
    const desktop = {
      coarsePointer: false,
      touchCapable: false,
      viewportWidth: 1440,
      viewportHeight: 900,
    };
    assert.equal(shouldShowVirtualJoystick(desktop), false);
    assert.equal(shouldShowInteractionKeyHint(desktop), true);
  });

  it('手機直向與平板觸控螢幕顯示虛擬搖桿', () => {
    for (const device of [
      { coarsePointer: true, touchCapable: true, viewportWidth: 390, viewportHeight: 844 },
      { coarsePointer: true, touchCapable: true, viewportWidth: 768, viewportHeight: 1024 },
      { coarsePointer: true, touchCapable: true, viewportWidth: OKINAWA_JOYSTICK_MAX_WIDTH, viewportHeight: 768 },
    ]) {
      assert.equal(shouldShowVirtualJoystick(device), true);
      assert.equal(shouldShowInteractionKeyHint(device), false);
    }
  });

  it('手機橫向短螢幕（高度 ≤ 540）即使寬度較大仍顯示搖桿', () => {
    assert.equal(shouldShowVirtualJoystick({
      coarsePointer: true,
      touchCapable: true,
      viewportWidth: 932,
      viewportHeight: 430,
    }), true);
  });

  it('大尺寸觸控桌機視為桌面環境，隱藏搖桿', () => {
    assert.equal(shouldShowVirtualJoystick({
      coarsePointer: false,
      touchCapable: true,
      viewportWidth: 1920,
      viewportHeight: 1080,
    }), false);
  });
});
