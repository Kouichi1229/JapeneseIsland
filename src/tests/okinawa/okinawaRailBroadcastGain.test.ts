import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_RAIL_BROADCAST_GAIN,
  okinawaRailBroadcastGain,
} from '@/features/okinawa/audio/okinawaRailBroadcastGain';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

describe('ゆいレール 站員廣播音量增益', () => {
  it('GainNode 補償倍率至少 2.5，主音量全開時為 2.8', () => {
    assert.ok(OKINAWA_RAIL_BROADCAST_GAIN >= 2.5);
    assert.equal(OKINAWA_RAIL_BROADCAST_GAIN, 2.8);
    assert.equal(okinawaRailBroadcastGain({ volume: 1 }), 2.8);
  });

  it('搭配全站主音量倍率放大，但只放大不衰減到負值', () => {
    assert.equal(okinawaRailBroadcastGain({ volume: 0.5 }), 1.4);
    assert.equal(okinawaRailBroadcastGain({ volume: 1.8 }), 2.8);
    assert.equal(okinawaRailBroadcastGain({ volume: -1 }), 0);
    assert.equal(okinawaRailBroadcastGain({ volume: Number.NaN }), 0);
  });

  it('全站靜音（音效關閉或主音量 0）時增益歸零', () => {
    assert.equal(okinawaRailBroadcastGain({ enabled: false, volume: 1 }), 0);
    assert.equal(okinawaRailBroadcastGain({ enabled: true, volume: 0 }), 0);
    assert.equal(okinawaRailBroadcastGain({ enabled: false, volume: 0.6 }), 0);
  });

  it('播放器使用 GainNode → DynamicsCompressorNode，且元素音量維持 1.0', () => {
    const player = stripComments(read('src/features/okinawa/audio/okinawaRailBroadcastPlayer.ts'));
    assert.match(player, /audio\.volume = 1\b/, 'HTMLAudioElement.volume 必須是 1.0');
    assert.match(player, /createGain\(\)/, '必須建立 GainNode');
    assert.match(player, /okinawaRailBroadcastGain\(/, 'Gain 值必須來自增益補償函式');
    assert.match(player, /createDynamicsCompressor\(\)/, '必須串接 DynamicsCompressorNode 防破音');
    assert.match(
      player,
      /source\.connect\(filter\)[\s\S]*filter\.connect\(gain\)[\s\S]*gain\.connect\(compressor\)[\s\S]*compressor\.connect\(context\.destination\)/,
      '音訊鏈路必須是 source → filter → gain → compressor → destination',
    );
  });
});
