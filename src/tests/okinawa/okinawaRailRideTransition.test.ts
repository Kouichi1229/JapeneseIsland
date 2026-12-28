import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { okinawaRailTimingPlan } from '@/features/okinawa/engine/okinawaRailTimeline';
import {
  OKINAWA_RAIL_PASSENGER_LOCAL,
  advanceRailTransition,
  beginRailSelection,
  confirmRailBoarding,
  createRailTransitionIdle,
  isRailTransitionComplete,
  railRideInteriorCameraPose,
  railRidePassengerPose,
  railTransitionSway,
  railTransitionTrainTransform,
  skipRailTransition,
} from '@/features/okinawa/engine/okinawaRailRideTransition';
import {
  railStationLandingPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import {
  OKINAWA_RAIL_PLATFORM_Y,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  isOkinawaWalkable,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  isOkinawaSceneBlocked,
  sceneMapForStation,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import { OKINAWA_WALK_SURFACE } from '@/features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_RAIL_STATION_BY_ID } from '@/data/okinawa/railStations';

const STATIONS = ['naha_airport', 'makishi', 'shuri'] as const;

describe('ゆいレール 乘車過場狀態機', () => {
  it('完整流轉：idle → selecting → boarding → riding → arriving', () => {
    const plan = okinawaRailTimingPlan('makishi');
    let state = createRailTransitionIdle();
    assert.equal(state.phase, 'idle');
    assert.equal(state.plan, null);

    state = beginRailSelection(state, 'naha_airport');
    assert.equal(state.phase, 'selecting');
    assert.equal(state.from, 'naha_airport');
    assert.equal(state.to, null);

    state = confirmRailBoarding(state, 'makishi');
    assert.equal(state.phase, 'boarding');
    assert.equal(state.to, 'makishi');
    assert.equal(state.plan?.totalSeconds, plan.totalSeconds);

    state = advanceRailTransition(state, 0.2);
    assert.equal(state.phase, 'boarding');

    state = advanceRailTransition(state, 1.4);
    assert.equal(state.phase, 'riding');
    assert.ok(state.progress > 0 && state.progress < 1);

    state = advanceRailTransition(state, plan.arrivingStartSeconds - state.elapsed);
    assert.equal(state.phase, 'arriving');
    assert.ok(state.elapsed >= plan.arrivingStartSeconds);
    assert.equal(isRailTransitionComplete(state), false);

    state = advanceRailTransition(state, plan.totalSeconds);
    assert.equal(state.phase, 'arriving');
    assert.equal(state.progress, 1);
    assert.ok(Math.abs(state.elapsed - plan.totalSeconds) < 1e-9);
    assert.equal(isRailTransitionComplete(state), true);
    // 停穩的時間點＝廣播講完＋0.4 秒收尾，廣播不會被切在半句話。
    assert.ok(state.elapsed > plan.broadcastEndSeconds);
  });

  it('中途略過動畫會直接跳到進站停穩', () => {
    let state = beginRailSelection(createRailTransitionIdle(), 'shuri');
    state = confirmRailBoarding(state, 'naha_airport');
    state = advanceRailTransition(state, 2.4);
    assert.equal(state.phase, 'riding');

    const skipped = skipRailTransition(state);
    assert.equal(skipped.phase, 'arriving');
    assert.equal(skipped.progress, 1);
    assert.equal(skipped.elapsed, okinawaRailTimingPlan('naha_airport').totalSeconds);
    assert.equal(isRailTransitionComplete(skipped), true);
  });

  it('未選站或選同一站時不會發車，待在安全狀態', () => {
    const idle = createRailTransitionIdle();
    assert.equal(confirmRailBoarding(idle, 'makishi'), idle);
    const selecting = beginRailSelection(idle, 'makishi');
    assert.equal(confirmRailBoarding(selecting, 'makishi'), selecting);
    assert.equal(skipRailTransition(idle), idle);
  });
});

describe('ゆいレール 車內鏡頭與乘客插值', () => {
  function midRideState() {
    let state = beginRailSelection(createRailTransitionIdle(), 'naha_airport');
    state = confirmRailBoarding(state, 'shuri');
    return advanceRailTransition(state, 1.8);
  }

  it('相機會進到前車廂內，高度略高於列車底盤並望向車頭方向', () => {
    const state = midRideState();
    const train = railTransitionTrainTransform(state);
    const pose = railRideInteriorCameraPose(state);
    assert.ok(train && pose);
    const deltaY = pose.y - train.y;
    assert.ok(deltaY > 0.4 && deltaY < 1.2, `車內鏡頭高度差 ${deltaY}`);
    assert.ok(Math.hypot(pose.x - train.x, pose.z - train.z) < 2.4, '鏡頭必須留在車廂內');

    const forwardX = Math.sin(train.heading);
    const forwardZ = Math.cos(train.heading);
    const lookAhead = (pose.lookX - pose.x) * forwardX + (pose.lookZ - pose.z) * forwardZ;
    assert.ok(lookAhead > 0.5, '鏡頭必須望向車頭與車窗外');
  });

  it('乘客坐在前車廂內、位於兩節車廂總長範圍內', () => {
    const state = midRideState();
    const train = railTransitionTrainTransform(state);
    const passenger = railRidePassengerPose(state);
    assert.ok(train && passenger);
    assert.ok(Math.hypot(passenger.x - train.x, passenger.z - train.z) < 2.4);
    assert.ok(Math.abs(OKINAWA_RAIL_PASSENGER_LOCAL.x) < 0.95);
    assert.ok(Math.abs(OKINAWA_RAIL_PASSENGER_LOCAL.z) < 2.33);
  });

  it('車廂晃動只在巡航時出現，進站停穩後歸零', () => {
    const state = midRideState();
    const sway = railTransitionSway(state);
    assert.ok(Math.abs(sway.x) <= 0.02 && Math.abs(sway.y) <= 0.02);

    const stopped = skipRailTransition(state);
    assert.deepEqual(railTransitionSway(stopped), { x: 0, y: 0 });
    assert.deepEqual(railTransitionSway(createRailTransitionIdle()), { x: 0, y: 0 });
  });
});

describe('ゆいレール 到站後的分區地圖與月台落點', () => {
  it('三座車站各自對應正確地圖，落點在月台踏面且可自由行走', () => {
    const expectedMaps = {
      naha_airport: 'naha-airport',
      makishi: 'makishi-dori',
      shuri: 'shuri-oldtown',
    } as const;
    for (const stationId of STATIONS) {
      assert.equal(sceneMapForStation(stationId), expectedMaps[stationId]);
      const landing = railStationLandingPoint(stationId);
      assert.equal(OKINAWA_WALK_SURFACE.heightAt(landing.x, landing.z), OKINAWA_RAIL_PLATFORM_Y);
      assert.equal(isOkinawaWalkable(landing.x, landing.z), true);
      assert.equal(isOkinawaSceneBlocked(sceneMapForStation(stationId), landing.x, landing.z), false);
    }
  });

  it('反向搭乘抵達首里後，列車座標停在首里站月台旁', () => {
    let state = beginRailSelection(createRailTransitionIdle(), 'naha_airport');
    state = confirmRailBoarding(state, 'shuri');
    state = advanceRailTransition(state, okinawaRailTimingPlan('shuri').totalSeconds);
    const train = railTransitionTrainTransform(state);
    const shuri = OKINAWA_RAIL_STATION_BY_ID.get('shuri');
    assert.ok(train && shuri);
    assert.ok(Math.hypot(train.x - shuri.stop.x, train.z - shuri.stop.z) < 1e-6);
    assert.ok(train.y >= OKINAWA_RAIL_PLATFORM_Y);
  });
});
