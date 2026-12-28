import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_RAIL_AUDIO_PATHS,
  OKINAWA_RAIL_BROADCASTS,
  OKINAWA_RAIL_BROADCAST_IDS,
  isOkinawaRailBroadcastId,
  okinawaRailBroadcast,
} from '@/features/okinawa/engine/okinawaRailBroadcast';
import {
  OKINAWA_RAIL_ARRIVAL_SECONDS,
  OKINAWA_RAIL_BOARDING_SECONDS,
  okinawaRailRideStageAt,
  okinawaRailStageProgress,
  okinawaRailStageWindows,
  okinawaRailTimingPlan,
} from '@/features/okinawa/engine/okinawaRailTimeline';
import {
  OKINAWA_RAIL_TICKET_COINS,
  purchaseOkinawaRailTicket,
} from '@/features/okinawa/engine/okinawaRailTicket';

const ROOT = join(__dirname, '../../..');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/** 本次乘車系統相關檔案一律不得使用瀏覽器機械 TTS。 */
const TTS_FREE_FILES = [
  'src/features/okinawa/engine/okinawaRailBroadcast.ts',
  'src/features/okinawa/engine/okinawaRailTimeline.ts',
  'src/features/okinawa/engine/okinawaRailTicket.ts',
  'src/features/okinawa/audio/okinawaRailBroadcastPlayer.ts',
  'src/features/okinawa/hooks/useOkinawaRailBroadcast.ts',
  'src/components/islands/okinawa/rail/OkinawaRailOverlays.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailLedBoard.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
];

describe('ゆいレール AivisSpeech 廣播對應表', () => {
  it('四個目的地各自對應正確的 audio/okinawa/yui-rail-*.mp3', () => {
    assert.deepEqual(OKINAWA_RAIL_BROADCAST_IDS, ['naha_airport', 'makishi', 'shuri', 'senagajima']);
    assert.equal(OKINAWA_RAIL_AUDIO_PATHS.naha_airport, 'audio/okinawa/yui-rail-naha-airport.mp3');
    assert.equal(OKINAWA_RAIL_AUDIO_PATHS.makishi, 'audio/okinawa/yui-rail-makishi.mp3');
    assert.equal(OKINAWA_RAIL_AUDIO_PATHS.shuri, 'audio/okinawa/yui-rail-shuri.mp3');
    assert.equal(OKINAWA_RAIL_AUDIO_PATHS.senagajima, 'audio/okinawa/yui-rail-senagajima.mp3');
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      assert.equal(okinawaRailBroadcast(id).audioSrc, OKINAWA_RAIL_AUDIO_PATHS[id]);
      assert.equal(isOkinawaRailBroadcastId(id), true);
    }
    assert.equal(isOkinawaRailBroadcastId('naha'), false);
  });

  it('每站都有中日雙語廣播台詞與 LED 跑馬燈站名', () => {
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const broadcast = OKINAWA_RAIL_BROADCASTS[id];
      assert.ok(broadcast.lineJa.length > 0, `${id} 缺少日文廣播`);
      assert.ok(broadcast.lineZh.length > 0, `${id} 缺少中文翻譯`);
      assert.ok(broadcast.ledJa.includes('Next:'), `${id} LED 缺少英文下一站`);
      assert.ok(broadcast.ledJa.length > broadcast.ledEn.length);
    }
    assert.ok(OKINAWA_RAIL_BROADCASTS.makishi.ledJa.includes('牧志'));
    assert.ok(OKINAWA_RAIL_BROADCASTS.naha_airport.lineJa.includes('那覇空港'));
    assert.ok(OKINAWA_RAIL_BROADCASTS.shuri.lineZh.includes('首里'));
    assert.ok(OKINAWA_RAIL_BROADCASTS.senagajima.lineZh.includes('瀬長島'));
  });
});

describe('ゆいレール 演出時間軸對齊站員廣播', () => {
  it('每一站依廣播長度排關門 → 巡航 → 進站，廣播講完才到站', () => {
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const plan = okinawaRailTimingPlan(id);
      assert.equal(plan.source, 'audio', `${id} 必須用音檔長度排時間軸`);
      assert.equal(plan.boardingSeconds, OKINAWA_RAIL_BOARDING_SECONDS);
      assert.equal(plan.arrivalSeconds, OKINAWA_RAIL_ARRIVAL_SECONDS);
      assert.ok(plan.totalSeconds > plan.broadcastEndSeconds, `${id} 演出比廣播短`);
      assert.ok(plan.arrivingStartSeconds <= plan.broadcastEndSeconds, `${id} 廣播結束時應已進站減速`);
      const windows = okinawaRailStageWindows(plan);
      assert.deepEqual(windows.map((window) => window.stage), ['boarding', 'cruise', 'arriving']);
      const total = windows.reduce((sum, window) => sum + window.seconds, 0);
      assert.ok(Math.abs(total - plan.totalSeconds) < 1e-9, `${id} 時間窗加總 ${total}`);
      for (let index = 1; index < windows.length; index += 1) {
        assert.equal(windows[index].start, windows[index - 1].end);
      }
    }
    // 舊版固定 11.5 秒會把 12～16 秒的廣播切在半句話，這裡守住「最長的一段一定夠長」。
    assert.ok(okinawaRailTimingPlan('naha_airport').totalSeconds >= 15.96);
  });

  it('階段切換點與階段內進度正確（以那霸空港為例）', () => {
    const plan = okinawaRailTimingPlan('naha_airport');
    assert.equal(okinawaRailRideStageAt(0, plan), 'boarding');
    assert.equal(okinawaRailRideStageAt(plan.boardingSeconds - 0.01, plan), 'boarding');
    assert.equal(okinawaRailRideStageAt(plan.boardingSeconds + 0.01, plan), 'cruise');
    assert.equal(okinawaRailRideStageAt(plan.arrivingStartSeconds - 0.01, plan), 'cruise');
    assert.equal(okinawaRailRideStageAt(plan.arrivingStartSeconds, plan), 'arriving');
    assert.equal(okinawaRailRideStageAt(plan.totalSeconds, plan), 'arriving');
    assert.equal(okinawaRailRideStageAt(99, plan), 'arriving');
    assert.ok(Math.abs(okinawaRailStageProgress(plan.boardingSeconds + plan.cruiseSeconds / 4, plan) - 0.25) < 1e-9);
    assert.equal(okinawaRailStageProgress(0, plan), 0);
    assert.equal(okinawaRailStageProgress(plan.totalSeconds, plan), 1);
  });
});

describe('ゆいレール 20 金幣票價與新手免費體驗券', () => {
  it('餘額 ≥ 20 時扣除 20 金幣', () => {
    assert.equal(OKINAWA_RAIL_TICKET_COINS, 20);
    assert.deepEqual(purchaseOkinawaRailTicket(20), { charged: 20, remaining: 0, freePass: false });
    assert.deepEqual(purchaseOkinawaRailTicket(75), { charged: 20, remaining: 55, freePass: false });
  });

  it('餘額 < 20 時啟用免費體驗券，扣款 0 且允許搭乘', () => {
    assert.deepEqual(purchaseOkinawaRailTicket(19), { charged: 0, remaining: 19, freePass: true });
    assert.deepEqual(purchaseOkinawaRailTicket(0), { charged: 0, remaining: 0, freePass: true });
    assert.deepEqual(purchaseOkinawaRailTicket(Number.NaN), { charged: 0, remaining: 0, freePass: true });
  });
});

describe('ゆいレール 廣播不使用瀏覽器機械 TTS', () => {
  it('所有乘車廣播相關檔案都沒有 speechSynthesis', () => {
    for (const path of TTS_FREE_FILES) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      assert.equal(/speechSynthesis|SpeechSynthesisUtterance/.test(code), false, `${path} 使用了瀏覽器 TTS`);
    }
  });

  it('廣播播放器使用 HTMLAudioElement，並靜默捕捉播放錯誤', () => {
    const code = readFileSync(join(ROOT, 'src/features/okinawa/audio/okinawaRailBroadcastPlayer.ts'), 'utf8');
    assert.ok(/new Audio\(/.test(code));
    assert.ok(/BiquadFilterNode|createBiquadFilter/.test(code));
    assert.ok(/\.catch\(\(\) => stop\(\)\)/.test(code));
    assert.ok(/audio\.onerror = stop/.test(code));
  });
});
