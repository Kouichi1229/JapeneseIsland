import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_SHUTTLE_BUS_AUDIO_PATHS,
  okinawaShuttleBusAudioSrc,
} from '@/data/okinawa/shuttleBus';
import {
  OKINAWA_SHUTTLE_BUS_BROADCAST_GAIN,
  okinawaShuttleBusBroadcastGain,
} from '@/features/okinawa/audio/okinawaShuttleBusBroadcastGain';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const PLAYER = 'src/features/okinawa/audio/okinawaShuttleBusBroadcastPlayer.ts';
const FEATURE = 'src/components/islands/okinawa/senaga/SenagaShuttleBusFeature.tsx';
const OVERLAY = 'src/components/islands/okinawa/senaga/SenagaShuttleBusOverlay.tsx';

describe('接駁巴士三目的地 AivisSpeech 廣播', () => {
  it('瀬長島、那霸空港、牧志各自對應正確的 shuttle-bus MP3', () => {
    assert.deepEqual(OKINAWA_SHUTTLE_BUS_AUDIO_PATHS, {
      senagajima: 'audio/okinawa/shuttle-bus-senagajima.mp3',
      naha_airport: 'audio/okinawa/shuttle-bus-naha-airport.mp3',
      makishi: 'audio/okinawa/shuttle-bus-makishi.mp3',
    });
    for (const [id, path] of Object.entries(OKINAWA_SHUTTLE_BUS_AUDIO_PATHS)) {
      assert.equal(okinawaShuttleBusAudioSrc(id as keyof typeof OKINAWA_SHUTTLE_BUS_AUDIO_PATHS), path);
      assert.ok(existsSync(join(ROOT, 'public', path)), `${id} 的音檔不存在：${path}`);
    }
  });

  it('首里沒有接駁巴士，因此沒有廣播音檔', () => {
    assert.equal(okinawaShuttleBusAudioSrc('shuri'), null);
  });

  it('高增益補償搭配主音量，全站靜音時歸零', () => {
    assert.equal(OKINAWA_SHUTTLE_BUS_BROADCAST_GAIN, 2.8);
    assert.equal(okinawaShuttleBusBroadcastGain({ volume: 1 }), 2.8);
    assert.equal(okinawaShuttleBusBroadcastGain({ volume: 0.5 }), 1.4);
    assert.equal(okinawaShuttleBusBroadcastGain({ volume: 1.8 }), 2.8);
    assert.equal(okinawaShuttleBusBroadcastGain({ volume: -1 }), 0);
    assert.equal(okinawaShuttleBusBroadcastGain({ volume: Number.NaN }), 0);
    assert.equal(okinawaShuttleBusBroadcastGain({ enabled: false, volume: 1 }), 0);
    assert.equal(okinawaShuttleBusBroadcastGain({ enabled: true, volume: 0 }), 0);
  });

  it('播放器以 GainNode → DynamicsCompressorNode 防破音，元素音量維持 1.0', () => {
    const player = stripComments(read(PLAYER));
    assert.match(player, /new Audio\(/);
    assert.match(player, /audio\.volume = 1\b/);
    assert.match(player, /createGain\(\)/);
    assert.match(player, /okinawaShuttleBusBroadcastGain\(/);
    assert.match(player, /createDynamicsCompressor\(\)/);
    assert.match(
      player,
      /source\.connect\(filter\)[\s\S]*filter\.connect\(gain\)[\s\S]*gain\.connect\(compressor\)[\s\S]*compressor\.connect\(context\.destination\)/,
    );
  });

  it('404 或被 Autoplay 擋下時靜默降級，字幕照常顯示', () => {
    const player = stripComments(read(PLAYER));
    assert.match(player, /audio\.onerror = stop/);
    assert.match(player, /\.catch\(\(\) => stop\(\)\)/);
    assert.match(player, /handlers\.onError\?\.\('missing'\)/);
    assert.match(player, /handlers\.onError\?\.\('blocked'\)/);
    const overlay = stripComments(read(OVERLAY));
    assert.match(overlay, /destination\.announcementZh/);
    assert.match(overlay, /destination\.announcementEn/);
  });

  it('在點擊「上車出發」的同一手勢中同步播放，再啟動乘車動畫', () => {
    const feature = stripComments(read(FEATURE));
    const buy = feature.slice(feature.indexOf('const buy = useCallback'));
    const body = buy.slice(0, buy.indexOf('}, ['));
    assert.match(body, /startOkinawaShuttleBusBroadcast\(destination\)/);
    assert.ok(
      body.indexOf('startOkinawaShuttleBusBroadcast(destination)') < body.indexOf('bus.start(destination, mapId'),
      '必須先在手勢內開播，再啟動乘車動畫',
    );
    assert.match(body, /okinawaShuttleBusTimingPlan\(destination, \{ audio: Boolean\(playback\) \}\)/,
      '車程長度必須依廣播是否真的開播來決定');
    assert.equal(/useEffect\([^)]*startOkinawaShuttleBusBroadcast/.test(feature), false, '不可只在 useEffect 裡播放');
  });

  it('接駁巴士廣播相關檔案都不使用瀏覽器 speechSynthesis', () => {
    for (const path of [PLAYER, FEATURE, 'src/data/okinawa/shuttleBus.ts']) {
      const code = stripComments(read(path));
      assert.equal(/speechSynthesis|SpeechSynthesisUtterance/.test(code), false, `${path} 使用了瀏覽器 TTS`);
    }
  });
});
