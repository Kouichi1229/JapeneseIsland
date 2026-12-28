import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_BROADCAST_MIN_SECONDS,
  OKINAWA_BROADCAST_TAIL_SECONDS,
  broadcastRideProgressAt,
  broadcastRideVelocityAt,
  estimateBroadcastSeconds,
  planBroadcastRide,
} from '@/features/okinawa/engine/okinawaBroadcastTiming';
import { mp3DurationSeconds } from '@/features/okinawa/engine/okinawaBroadcastAudioLength';
import {
  OKINAWA_RAIL_AUDIO_PATHS,
  OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS,
  OKINAWA_RAIL_BROADCAST_IDS,
  okinawaRailBroadcast,
} from '@/features/okinawa/engine/okinawaRailBroadcast';
import {
  OKINAWA_RAIL_ARRIVAL_SECONDS,
  OKINAWA_RAIL_BOARDING_SECONDS,
  OKINAWA_RAIL_MIN_CRUISE_SECONDS,
  okinawaRailRideProgressAt,
  okinawaRailRideStageAt,
  okinawaRailStageProgress,
  okinawaRailStageWindows,
  okinawaRailTimingPlan,
} from '@/features/okinawa/engine/okinawaRailTimeline';
import { advanceRailRide, createRailRide } from '@/features/okinawa/engine/okinawaYuiRailRide';
import {
  advanceRailTransition,
  beginRailSelection,
  confirmRailBoarding,
  createRailTransitionIdle,
  isRailTransitionComplete,
} from '@/features/okinawa/engine/okinawaRailRideTransition';
import {
  OKINAWA_SHUTTLE_BUS_AUDIO_PATHS,
  OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS,
  type OkinawaShuttleBusAudioId,
} from '@/data/okinawa/shuttleBus';
import {
  OKINAWA_SHUTTLE_BUS_ARRIVAL_SECONDS,
  OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS,
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isShuttleBusRideComplete,
  okinawaShuttleBusTimingPlan,
} from '@/features/okinawa/engine/okinawaShuttleBus';

const SHUTTLE_AUDIO_IDS = Object.keys(OKINAWA_SHUTTLE_BUS_AUDIO_PATHS) as OkinawaShuttleBusAudioId[];
/** ゆいレール 實際能到的三座車站（瀬長島是接駁巴士路線的廣播，不是車站）。 */
const RAIL_RIDE_TARGETS = ['naha_airport', 'makishi', 'shuri'] as const;
const MEASURE_TOLERANCE_SECONDS = 0.06;

function publicPath(relative: string): string {
  return join(process.cwd(), 'public', relative);
}

describe('沖繩車內廣播長度量測', () => {
  it('程式內的秒數表與 public/ 的實際 MP3 長度一致', () => {
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const path = publicPath(OKINAWA_RAIL_AUDIO_PATHS[id]);
      assert.ok(existsSync(path), `缺少廣播音檔 ${path}`);
      const measured = mp3DurationSeconds(new Uint8Array(readFileSync(path)));
      assert.ok(measured > 0, `${id} 音檔無法解析長度`);
      assert.ok(
        Math.abs(measured - OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS[id]) <= MEASURE_TOLERANCE_SECONDS,
        `${id} 秒數表 ${OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS[id]} 與實測 ${measured.toFixed(2)} 不符`,
      );
    }
    for (const id of SHUTTLE_AUDIO_IDS) {
      const path = publicPath(OKINAWA_SHUTTLE_BUS_AUDIO_PATHS[id]);
      assert.ok(existsSync(path), `缺少接駁巴士音檔 ${path}`);
      const measured = mp3DurationSeconds(new Uint8Array(readFileSync(path)));
      assert.ok(measured > 0, `${id} 接駁巴士音檔無法解析長度`);
      assert.ok(
        Math.abs(measured - OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS[id]) <= MEASURE_TOLERANCE_SECONDS,
        `${id} 接駁巴士秒數表 ${OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS[id]} 與實測 ${measured.toFixed(2)} 不符`,
      );
    }
  });

  it('無法解析的音檔回傳 0，讓呼叫端改用字幕估算', () => {
    assert.equal(mp3DurationSeconds(new Uint8Array([0, 1, 2, 3, 4, 5])), 0);
    assert.equal(mp3DurationSeconds(new Uint8Array()), 0);
  });
});

describe('ゆいレール 演出長度對齊車內廣播', () => {
  it('每一站都在廣播講完之後才進站停穩', () => {
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const plan = okinawaRailTimingPlan(id);
      assert.equal(plan.source, 'audio', `${id} 應使用音檔長度`);
      assert.equal(plan.boardingSeconds, OKINAWA_RAIL_BOARDING_SECONDS);
      assert.equal(plan.arrivalSeconds, OKINAWA_RAIL_ARRIVAL_SECONDS);
      assert.ok(plan.totalSeconds > plan.broadcastEndSeconds, `${id} 演出比廣播短`);
      assert.ok(
        plan.totalSeconds >= plan.broadcastEndSeconds + OKINAWA_BROADCAST_TAIL_SECONDS - 0.05,
        `${id} 收尾留白不足`,
      );
      assert.ok(
        plan.arrivingStartSeconds <= plan.broadcastEndSeconds,
        `${id} 廣播結束時應已在進站減速段`,
      );
      assert.equal(okinawaRailRideStageAt(plan.broadcastEndSeconds, plan), 'arriving');
    }
  });

  it('三段時間窗連續且加總等於演出長度，減速段永遠是最後 1.8 秒', () => {
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const plan = okinawaRailTimingPlan(id);
      const windows = okinawaRailStageWindows(plan);
      assert.deepEqual(windows.map((entry) => entry.stage), ['boarding', 'cruise', 'arriving']);
      assert.equal(windows[0].start, 0);
      assert.equal(windows[windows.length - 1].end, plan.totalSeconds);
      for (let index = 1; index < windows.length; index += 1) {
        assert.equal(windows[index].start, windows[index - 1].end);
      }
      const total = windows.reduce((sum, entry) => sum + entry.seconds, 0);
      assert.ok(Math.abs(total - plan.totalSeconds) < 1e-9, `${id} 時間窗加總 ${total}`);
      assert.equal(windows[2].seconds, OKINAWA_RAIL_ARRIVAL_SECONDS);
      assert.ok(plan.cruiseSeconds >= OKINAWA_RAIL_MIN_CRUISE_SECONDS);
    }
  });

  it('列車到站前確實減速，停穩那一刻才 progress = 1', () => {
    const plan = okinawaRailTimingPlan('naha_airport');
    const cruiseMid = plan.boardingSeconds + plan.cruiseSeconds / 2;
    assert.ok(broadcastRideVelocityAt(cruiseMid, plan) > 0.9, '巡航段應維持全速');
    assert.ok(broadcastRideVelocityAt(plan.arrivingStartSeconds, plan) > 0.9);
    assert.ok(broadcastRideVelocityAt(plan.broadcastEndSeconds, plan) < 0.3, '廣播結束時應明顯減速');
    assert.ok(broadcastRideVelocityAt(plan.totalSeconds - 1e-9, plan) <= 1e-9, '停穩速度必須歸零');

    assert.equal(okinawaRailRideProgressAt(plan.broadcastEndSeconds, plan) < 1, true);
    assert.equal(okinawaRailRideProgressAt(plan.totalSeconds, plan), 1);
    let previous = 0;
    for (let elapsed = 0; elapsed <= plan.totalSeconds + 0.1; elapsed += 0.05) {
      const progress = okinawaRailRideProgressAt(elapsed, plan);
      assert.ok(progress >= previous - 1e-9, `列車在 ${elapsed.toFixed(2)}s 倒退`);
      previous = progress;
    }
    assert.equal(okinawaRailStageProgress(plan.totalSeconds, plan), 1);
  });

  it('乘車狀態機在演出長度才切到到站，廣播結束時尚未抵達', () => {
    for (const id of RAIL_RIDE_TARGETS) {
      const plan = okinawaRailTimingPlan(id);
      const atBroadcastEnd = advanceRailRide(createRailRide('naha_airport', id), plan.broadcastEndSeconds);
      assert.equal(atBroadcastEnd.phase, 'riding', `${id} 廣播還沒播完就到站`);
      assert.ok(atBroadcastEnd.progress < 1);
      const arrived = advanceRailRide(createRailRide('naha_airport', id), plan.totalSeconds + 1);
      assert.equal(arrived.phase, 'arrived');
      assert.equal(arrived.progress, 1);
      assert.equal(arrived.elapsed, plan.totalSeconds);
    }
  });

  it('沒有音檔時改用字幕估算，演出照樣跑完', () => {
    for (const id of RAIL_RIDE_TARGETS) {
      const audioPlan = okinawaRailTimingPlan(id);
      const subtitlePlan = okinawaRailTimingPlan(id, { audio: false });
      assert.equal(subtitlePlan.source, 'subtitle', `${id} 應改用字幕估算`);
      assert.ok(subtitlePlan.broadcastSeconds >= OKINAWA_BROADCAST_MIN_SECONDS);
      assert.ok(subtitlePlan.broadcastSeconds > 0);
      assert.ok(
        subtitlePlan.totalSeconds >= OKINAWA_RAIL_BOARDING_SECONDS
          + OKINAWA_RAIL_MIN_CRUISE_SECONDS
          + OKINAWA_RAIL_ARRIVAL_SECONDS,
        `${id} 無音檔時演出太短`,
      );
      assert.ok(
        Math.abs(subtitlePlan.totalSeconds - audioPlan.totalSeconds) <= 2.5,
        `${id} 字幕估算 ${subtitlePlan.totalSeconds}s 與音檔 ${audioPlan.totalSeconds}s 差太多`,
      );
      const arrived = advanceRailRide(createRailRide('naha_airport', id, subtitlePlan), subtitlePlan.totalSeconds);
      assert.equal(arrived.phase, 'arrived');
    }
    assert.ok(estimateBroadcastSeconds(okinawaRailBroadcast('makishi').lineJa) > 5);
    assert.ok(estimateBroadcastSeconds('') >= OKINAWA_BROADCAST_MIN_SECONDS);
  });

  it('壞資料（NaN／負值／空字幕）一律回退到安全時間軸，不會卡住', () => {
    const base = {
      subtitle: '次は、牧志です。',
      boardingSeconds: OKINAWA_RAIL_BOARDING_SECONDS,
      arrivalSeconds: OKINAWA_RAIL_ARRIVAL_SECONDS,
      minCruiseSeconds: OKINAWA_RAIL_MIN_CRUISE_SECONDS,
    };
    for (const audioSeconds of [Number.NaN, -3, Number.POSITIVE_INFINITY, 0]) {
      const plan = planBroadcastRide({ ...base, audioSeconds });
      assert.equal(plan.source, 'subtitle');
      assert.ok(Number.isFinite(plan.totalSeconds) && plan.totalSeconds > 0);
      assert.ok(Number.isFinite(plan.arrivingStartSeconds) && plan.arrivingStartSeconds > 0);
    }
    const empty = planBroadcastRide({ ...base, audioSeconds: null, subtitle: '' });
    assert.ok(empty.totalSeconds >= OKINAWA_BROADCAST_MIN_SECONDS);
    assert.equal(broadcastRideProgressAt(Number.NaN, empty), 0);
  });

  it('乘車過場換成較短的計畫時保留已跑秒數，車不會卡在半路', () => {
    const audioPlan = okinawaRailTimingPlan('naha_airport');
    const subtitlePlan = okinawaRailTimingPlan('naha_airport', { audio: false });
    let state = confirmRailBoarding(beginRailSelection(createRailTransitionIdle(), 'shuri'), 'naha_airport', audioPlan);
    state = advanceRailTransition(state, 6);
    assert.equal(state.phase, 'riding');
    const retimed = advanceRailTransition(
      confirmRailBoarding(beginRailSelection(createRailTransitionIdle(), 'shuri'), 'naha_airport', subtitlePlan),
      state.elapsed,
    );
    assert.equal(retimed.plan, subtitlePlan);
    assert.ok(retimed.elapsed >= 6 - 1e-9);
    assert.equal(isRailTransitionComplete(retimed), false, '換計畫不應直接跳到站');
    const done = advanceRailTransition(retimed, subtitlePlan.totalSeconds);
    assert.equal(isRailTransitionComplete(done), true);
    assert.equal(done.elapsed, subtitlePlan.totalSeconds);
  });
});

describe('接駁巴士 演出長度對齊車內廣播', () => {
  it('每個目的地的車程都比廣播長，且廣播結束時已在減速進站', () => {
    for (const destination of SHUTTLE_AUDIO_IDS) {
      const plan = okinawaShuttleBusTimingPlan(destination);
      assert.equal(plan.source, 'audio', `${destination} 應使用音檔長度`);
      assert.equal(plan.boardingSeconds, OKINAWA_SHUTTLE_BUS_BOARDING_SECONDS);
      assert.equal(plan.arrivalSeconds, OKINAWA_SHUTTLE_BUS_ARRIVAL_SECONDS);
      assert.ok(plan.totalSeconds > plan.broadcastEndSeconds, `${destination} 車程比廣播短`);
      assert.ok(plan.arrivingStartSeconds <= plan.broadcastEndSeconds);
    }
  });

  it('巴士在演出長度才到站，廣播結束時還沒下車', () => {
    for (const destination of SHUTTLE_AUDIO_IDS) {
      const plan = okinawaShuttleBusTimingPlan(destination);
      let state = confirmShuttleBusBoarding(createShuttleBusIdle(), destination, 'senaga-resort');
      state = advanceShuttleBusRide(state, plan.broadcastEndSeconds);
      assert.equal(state.phase, 'arriving', `${destination} 廣播結束時應已進站減速`);
      assert.equal(isShuttleBusRideComplete(state), false, `${destination} 廣播還沒播完就到站`);
      assert.ok(state.progress < 1);
      state = advanceShuttleBusRide(state, plan.totalSeconds);
      assert.equal(isShuttleBusRideComplete(state), true);
      assert.equal(state.progress, 1);
    }
  });

  it('巴士沒有音檔時改用字幕估算，車程仍會結束', () => {
    for (const destination of SHUTTLE_AUDIO_IDS) {
      const plan = okinawaShuttleBusTimingPlan(destination, { audio: false });
      assert.equal(plan.source, 'subtitle');
      assert.ok(plan.totalSeconds > OKINAWA_SHUTTLE_BUS_ARRIVAL_SECONDS);
      let state = confirmShuttleBusBoarding(createShuttleBusIdle(), destination, 'makishi-dori', plan);
      state = advanceShuttleBusRide(state, plan.broadcastEndSeconds);
      assert.equal(isShuttleBusRideComplete(state), false);
      state = advanceShuttleBusRide(state, plan.totalSeconds);
      assert.equal(isShuttleBusRideComplete(state), true);
    }
  });
});
