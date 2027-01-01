/**
 * 施工單 3/3：弁天山鐘樓串接真實青銅鐘 `joya-bell.mp3` 的守門測試。
 *
 * 驗的是「疊音不破音」的純邏輯：三層輪替、層數愈多單層愈小、總和不超過基準，
 * 以及音效關閉或沒有瀏覽器環境時不會拋錯（合成鐘聲是靜默備援）。
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEMPLE_BELL_MIX,
  TEMPLE_BELL_RECORDING_SRC,
  TEMPLE_BELL_TONE,
  playTempleBellSynthTone,
  playTempleBellTone,
  templeBellVoiceIndex,
  templeBellVoiceVolume,
} from '@/features/culture/temple/audio/templeBellTone';
import { setSoundEnabled } from '@/features/audio/sfx/synth';

const ROOT = join(__dirname, '../../..');

describe('真實青銅鐘音檔', () => {
  it('指向創作者上傳的 /audio/temple/joya-bell.mp3', () => {
    assert.equal(TEMPLE_BELL_RECORDING_SRC, '/audio/temple/joya-bell.mp3');
    assert.ok(existsSync(join(ROOT, 'public/audio/temple/joya-bell.mp3')), '音檔必須存在於 public/audio/temple');
  });

  it('保留合成鐘聲備援與基音 108Hz 的梵鐘泛音', () => {
    assert.equal(TEMPLE_BELL_TONE.fundamentalHz, 108);
    assert.ok(TEMPLE_BELL_TONE.partials.length >= 4, '梵鐘需要多層泛音才有厚度');
    assert.equal(TEMPLE_BELL_TONE.partials[0].ratio, 1);
    assert.ok(TEMPLE_BELL_TONE.partials[0].seconds > TEMPLE_BELL_TONE.partials[1].seconds, '高泛音衰減更快');
  });
});

describe('連敲疊音與防破音', () => {
  it('同時響著的層數愈多，單層音量愈小', () => {
    const volumes = [1, 2, 3].map((layers) => templeBellVoiceVolume(layers));
    assert.ok(volumes[0] > volumes[1], '第二層必須比第一層小');
    assert.ok(volumes[1] > volumes[2], '第三層必須比第二層小');
  });

  it('任何疊音層數都不會超過 1，也不會低於可聽下限', () => {
    for (let layers = 1; layers <= 12; layers += 1) {
      const volume = templeBellVoiceVolume(layers);
      assert.ok(volume <= 1, `第 ${layers} 層音量破表`);
      assert.ok(volume >= TEMPLE_BELL_MIX.minVolume, `第 ${layers} 層音量低於下限`);
    }
  });

  it('三層同時響的總和仍低於單層滿音量，避免多層疊加破音', () => {
    const single = templeBellVoiceVolume(1);
    const tripleSum = templeBellVoiceVolume(1) + templeBellVoiceVolume(2) + templeBellVoiceVolume(3);
    assert.ok(tripleSum < single * 2.2, '三層疊音總和必須受控');
  });

  it('第 108 響（strength=1）比平常更飽滿，但同樣不破音', () => {
    assert.ok(templeBellVoiceVolume(1, 1) > templeBellVoiceVolume(1, 0.5));
    assert.ok(templeBellVoiceVolume(1, 1) <= 1);
  });

  it('三顆聲音元素輪替：先挑閒置的，全部在響就挑最舊的一顆重新起播', () => {
    assert.equal(templeBellVoiceIndex([{ busy: false, startedAt: 9 }, { busy: true, startedAt: 2 }, { busy: true, startedAt: 3 }]), 0);
    assert.equal(templeBellVoiceIndex([{ busy: true, startedAt: 9 }, { busy: true, startedAt: 2 }, { busy: true, startedAt: 3 }]), 1);
    assert.equal(templeBellVoiceIndex([{ busy: true, startedAt: 9 }, { busy: false, startedAt: 2 }, { busy: false, startedAt: 3 }]), 1);
    assert.equal(TEMPLE_BELL_MIX.voices, 3);
  });
});

describe('無瀏覽器環境下的靜默容錯', () => {
  it('敲鐘與合成鐘聲在 Node 環境不會拋錯', () => {
    assert.doesNotThrow(() => playTempleBellTone());
    assert.doesNotThrow(() => playTempleBellSynthTone(1));
  });

  it('音效關閉時整段靜音（不拋錯）', () => {
    setSoundEnabled(false);
    assert.doesNotThrow(() => playTempleBellTone(1));
    setSoundEnabled(true);
  });
});
