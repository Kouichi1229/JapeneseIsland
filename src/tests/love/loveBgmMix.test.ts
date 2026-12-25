import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_BGM_DUCK_RATIO,
  clampLoveBgmVolume,
  isLoveBgmAutoplayBlocked,
  loveBgmChannelVolume,
  loveBgmEffectiveVolume,
  loveBgmShouldResume,
  loveBgmShouldSuspend,
  loveBgmSynthVolume,
} from '@/features/love/audio/bgm/loveBgmMix';

const ISLAND = { isIslandChannel: true, eventStarted: false };
const ISLAND_DURING_EVENT = { isIslandChannel: true, eventStarted: true };
const EVENT = { isIslandChannel: false, eventStarted: true };
const IDLE = { volume: 0.4, ducked: false, liveSilenced: false };

describe('BGM 音量與讓位規則', () => {
  it('設定音量鉗制在 0～1，非有限數值視為 0', () => {
    assert.equal(clampLoveBgmVolume(-0.2), 0);
    assert.equal(clampLoveBgmVolume(1.8), 1);
    assert.equal(clampLoveBgmVolume(0.35), 0.35);
    assert.equal(clampLoveBgmVolume(Number.NaN), 0);
  });

  it('語音播放時 duck 到 30%', () => {
    assert.equal(loveBgmEffectiveVolume(IDLE), 0.4);
    assert.equal(loveBgmEffectiveVolume({ ...IDLE, ducked: true }), 0.4 * LOVE_BGM_DUCK_RATIO);
  });

  it('劇場期間日常軌靜音、劇場軌照常播放', () => {
    assert.equal(loveBgmChannelVolume(IDLE, ISLAND), 0.4);
    assert.equal(loveBgmChannelVolume(IDLE, ISLAND_DURING_EVENT), 0);
    assert.equal(loveBgmChannelVolume(IDLE, EVENT), 0.4);
  });

  it('星光 Live 期間兩軌都靜音（合成軌保留極小值避免 gain 為 0）', () => {
    const live = { ...IDLE, liveSilenced: true };
    assert.equal(loveBgmChannelVolume(live, EVENT), 0);
    assert.equal(loveBgmSynthVolume(live, EVENT), 0.0001);
  });

  it('合成軌音量比音檔軌低 28%', () => {
    assert.equal(loveBgmSynthVolume(IDLE, ISLAND), 0.4 * 0.72);
    assert.equal(loveBgmSynthVolume(IDLE, ISLAND_DURING_EVENT), 0.0001);
  });

  it('切分頁暫停與續播的條件', () => {
    assert.equal(loveBgmShouldSuspend({ started: true, suspended: false }), true);
    assert.equal(loveBgmShouldSuspend({ started: true, suspended: true }), false);
    assert.equal(loveBgmShouldSuspend({ started: false, suspended: false }), false);
    assert.equal(loveBgmShouldResume({ started: true, enabled: true, suspended: true }), true);
    assert.equal(loveBgmShouldResume({ started: true, enabled: false, suspended: true }), false);
    assert.equal(loveBgmShouldResume({ started: true, enabled: true, suspended: false }), false);
  });

  it('iOS 手勢未解鎖（NotAllowedError／InvalidStateError）不視為音檔損壞', () => {
    assert.equal(isLoveBgmAutoplayBlocked({ name: 'NotAllowedError' }), true);
    assert.equal(isLoveBgmAutoplayBlocked({ name: 'InvalidStateError' }), true);
    assert.equal(isLoveBgmAutoplayBlocked({ name: 'NotSupportedError' }), false);
    assert.equal(isLoveBgmAutoplayBlocked(null), false);
  });
});
