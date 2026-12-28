import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  OKINAWA_RAIL_STATIONS,
  OKINAWA_RAIL_STATION_BY_ID,
  OKINAWA_RAIL_STATION_IDS,
  okinawaRailDestinations,
  okinawaRailFare,
  type OkinawaRailStationId,
} from '@/data/okinawa/railStations';
import { OKINAWA_NPC_POSITIONS } from '@/data/okinawaRoute';
import { OKINAWA_ZONE_TELEPORTS, OKINAWA_NPC_TELEPORTS } from '@/features/okinawa/engine/okinawaRadarTargets';
import {
  OKINAWA_RAIL_LENGTH,
  OKINAWA_RAIL_PATH,
  OKINAWA_RAIL_STATION_PROGRESS,
  angleDelta,
  railBeamHeightAt,
  railPathPointAt,
} from '@/features/okinawa/engine/okinawaYuiRailPath';
import {
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STAIR_RUN,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  isOnAnyRailPlatform,
  railStationBoardPoint,
  railStationFrame,
  railStationLandingPoint,
  railStationStairFoot,
  railStationTicketPoint,
  railStationWorldPoint,
  railPlatformHeightAt,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import {
  advanceRailRide,
  createRailRide,
  railRideAlignmentError,
  railRidePathProgress,
  railRideTrainTransform,
} from '@/features/okinawa/engine/okinawaYuiRailRide';
import { okinawaRailTimingPlan } from '@/features/okinawa/engine/okinawaRailTimeline';
import {
  OKINAWA_MAX_STEP_RISE,
  OKINAWA_WALK_SURFACE,
  isOkinawaWalkable,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  createOkinawaSceneWalkSurface,
  isOkinawaSceneBlocked,
  sceneMapForStation,
} from '@/features/okinawa/engine/okinawaSceneMaps';

const STATIONS = ['naha_airport', 'makishi', 'shuri'] as const;

/** 沿月台本地座標走一段：每一步都用該車站分區地圖的走面模擬玩家移動。 */
function walkLocal(stationId: OkinawaRailStationId, from: { u: number; v: number }, to: { u: number; v: number }, steps = 90) {
  const frame = railStationFrame(stationId);
  const surface = createOkinawaSceneWalkSurface(sceneMapForStation(stationId));
  let current = railStationWorldPoint(frame, from.u, from.v);
  const heights = [okinawaHeightAt(current.x, current.z)];
  let blocked = false;
  for (let index = 1; index <= steps; index += 1) {
    const ratio = index / steps;
    const target = railStationWorldPoint(
      frame,
      from.u + (to.u - from.u) * ratio,
      from.v + (to.v - from.v) * ratio,
    );
    const next = surface.resolve(current.x, current.z, target.x, target.z);
    if (Math.hypot(next.x - target.x, next.z - target.z) > 1e-6) blocked = true;
    current = next;
    heights.push(okinawaHeightAt(next.x, next.z));
  }
  return { blocked, end: current, heights };
}

describe('ゆいレール 三座真實車站資料', () => {
  it('站名與順序符合沖繩單軌真實路線（那霸空港 → 牧志 → 首里）', () => {
    assert.deepEqual(OKINAWA_RAIL_STATION_IDS, [...STATIONS]);
    assert.equal(OKINAWA_RAIL_STATIONS.length, 3);
    assert.deepEqual(OKINAWA_RAIL_STATIONS.map((station) => station.nameJa), ['那覇空港駅', '牧志駅', '首里駅']);
    assert.deepEqual(OKINAWA_RAIL_STATIONS.map((station) => station.kana), ['なはくうこうえき', 'まきしえき', 'しゅりえき']);
    for (const id of STATIONS) assert.equal(OKINAWA_RAIL_STATION_BY_ID.get(id)?.id, id);
  });

  it('票價只有 230 円與 300 円兩種級距，且兩站之間雙向同價', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const destinations = okinawaRailDestinations(station.id);
      assert.equal(destinations.length, 2);
      for (const destination of destinations) {
        const fare = okinawaRailFare(station.id, destination.id);
        assert.ok([230, 300].includes(fare), `${station.id} → ${destination.id} 票價 ${fare}`);
        assert.equal(fare, okinawaRailFare(destination.id, station.id));
      }
    }
    assert.equal(okinawaRailFare('naha_airport', 'makishi'), 300);
    assert.equal(okinawaRailFare('makishi', 'shuri'), 230);
    assert.equal(okinawaRailFare('shuri', 'shuri'), 0);
  });

  it('每站都有實用乘車句型與車內日文廣播', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      assert.ok(station.phraseJa.length > 0 && station.phraseZh.length > 0);
      assert.ok(station.announcementJa.includes(station.nameJa.replace('駅', '')), `${station.id} 廣播沒有站名`);
      assert.ok(station.announcementZh.length > 0);
    }
    assert.equal(OKINAWA_RAIL_STATION_BY_ID.get('naha_airport')?.phraseJa, '牧志駅まで行きたいのですが。');
    assert.equal(OKINAWA_RAIL_STATION_BY_ID.get('shuri')?.phraseJa, '首里駅まで大人一枚お願いします。');
  });
});

describe('ゆいレール 軌道路徑插值', () => {
  it('曲線穿過三座車站停車點，並以弧長比例定位', () => {
    assert.ok(OKINAWA_RAIL_LENGTH > 15);
    for (const station of OKINAWA_RAIL_STATIONS) {
      const progress = OKINAWA_RAIL_STATION_PROGRESS[station.id];
      const point = railPathPointAt(progress);
      assert.ok(Math.hypot(point.x - station.stop.x, point.z - station.stop.z) < 1e-6, `${station.id} 軌道沒有穿過停車點`);
    }
    assert.equal(OKINAWA_RAIL_STATION_PROGRESS.naha_airport, 0);
    assert.equal(OKINAWA_RAIL_STATION_PROGRESS.shuri, 1);
    assert.ok(OKINAWA_RAIL_STATION_PROGRESS.makishi > 0 && OKINAWA_RAIL_STATION_PROGRESS.makishi < 1);
  });

  it('取樣點弧長單調遞增、切線方向連續，沿線不會突然轉向', () => {
    for (let index = 1; index < OKINAWA_RAIL_PATH.length; index += 1) {
      assert.ok(OKINAWA_RAIL_PATH[index].s > OKINAWA_RAIL_PATH[index - 1].s);
      const turn = Math.abs(angleDelta(OKINAWA_RAIL_PATH[index - 1].heading, OKINAWA_RAIL_PATH[index].heading));
      assert.ok(turn < 0.4, `第 ${index} 段切線跳動 ${turn.toFixed(3)} rad`);
    }
  });

  it('軌道樑進站降到月台高度、行駛段升回高架高度', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const height = railBeamHeightAt(OKINAWA_RAIL_STATION_PROGRESS[station.id]);
      assert.ok(Math.abs(height - OKINAWA_RAIL_PLATFORM_Y) < 0.05, `${station.id} 進站高度 ${height}`);
    }
    let highest = 0;
    for (let t = 0; t <= 1; t += 0.01) highest = Math.max(highest, railBeamHeightAt(t));
    assert.ok(highest > OKINAWA_RAIL_PLATFORM_Y + 1.5, `行駛段最高只有 ${highest.toFixed(2)}m`);
  });
});

describe('ゆいレール 乘車狀態機', () => {
  it('演出長度跟著目的地廣播走：關門 → 巡航 → 進站，廣播講完才到站', () => {
    const plan = okinawaRailTimingPlan('makishi');
    assert.ok(plan.totalSeconds > plan.broadcastEndSeconds);
    let state = createRailRide('naha_airport', 'makishi');
    assert.equal(state.plan.totalSeconds, plan.totalSeconds);
    assert.equal(state.phase, 'boarding');
    assert.equal(state.progress, 0);
    state = advanceRailRide(state, 0.2);
    assert.equal(state.phase, 'boarding');
    state = advanceRailRide(state, 1.4);
    assert.equal(state.phase, 'riding');
    assert.ok(state.progress > 0 && state.progress < 1);
    const halfway = advanceRailRide(state, 4.2);
    assert.ok(halfway.progress > state.progress, '列車必須持續前進');
    const atBroadcastEnd = advanceRailRide(createRailRide('naha_airport', 'makishi'), plan.broadcastEndSeconds);
    assert.equal(atBroadcastEnd.phase, 'riding', '廣播還沒播完不可到站');
    const arrived = advanceRailRide(halfway, plan.totalSeconds);
    assert.equal(arrived.phase, 'arrived');
    assert.equal(arrived.progress, 1);
    assert.ok(Math.abs(arrived.elapsed - plan.totalSeconds) < 1e-9);
  });

  it('列車沿軌道切線轉向，並在目標站停穩', () => {
    const plan = okinawaRailTimingPlan('shuri');
    let state = createRailRide('naha_airport', 'shuri');
    for (let step = 0; step < Math.ceil(plan.totalSeconds / 0.1) + 1; step += 1) {
      state = advanceRailRide(state, 0.1);
      assert.ok(railRideAlignmentError(state) < 1e-6, '車頭必須沿軌道切線');
    }
    const transform = railRideTrainTransform(state);
    const shuri = OKINAWA_RAIL_STATION_BY_ID.get('shuri');
    assert.ok(shuri);
    assert.ok(Math.hypot(transform.x - shuri.stop.x, transform.z - shuri.stop.z) < 1e-6);
  });

  it('反向搭乘（首里 → 那霸空港）同樣沿軌道前進並停在那霸空港', () => {
    let state = createRailRide('shuri', 'naha_airport');
    const startProgress = railRidePathProgress(state);
    state = advanceRailRide(state, 2.0);
    const midProgress = railRidePathProgress(state);
    assert.ok(midProgress < startProgress, '反向搭乘的弧長比例必須遞減');
    state = advanceRailRide(state, okinawaRailTimingPlan('naha_airport').totalSeconds);
    assert.equal(state.phase, 'arrived');
    const transform = railRideTrainTransform(state);
    const airport = OKINAWA_RAIL_STATION_BY_ID.get('naha_airport');
    assert.ok(airport);
    assert.ok(Math.hypot(transform.x - airport.stop.x, transform.z - airport.stop.z) < 1e-6);
    assert.ok(transform.y > OKINAWA_RAIL_PLATFORM_Y, '列車底盤必須停在月台高度之上');
  });
});

describe('ゆいレール 月台登車高度與到站落地安全', () => {
  it('三座月台踏面都固定在 2m，且列入 OKINAWA_WALK_SURFACE 高度', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const frame = railStationFrame(station.id);
      const center = railStationWorldPoint(frame, 0, station.platformInset + station.platformWidth / 2);
      assert.equal(railPlatformHeightAt(center.x, center.z), OKINAWA_RAIL_PLATFORM_Y);
      assert.equal(OKINAWA_WALK_SURFACE.heightAt(center.x, center.z), OKINAWA_RAIL_PLATFORM_Y);
      assert.equal(isOnAnyRailPlatform(center.x, center.z), true);
    }
  });

  it('登車點、售票機與到站落地點都在月台上且無碰撞', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      for (const spot of [railStationBoardPoint(station.id), railStationTicketPoint(station.id), railStationLandingPoint(station.id)]) {
        assert.equal(OKINAWA_WALK_SURFACE.heightAt(spot.x, spot.z), OKINAWA_RAIL_PLATFORM_Y, `${station.id} 落點不在月台踏面`);
        assert.equal(isOkinawaWalkable(spot.x, spot.z), true, `${station.id} 落點在海裡`);
        assert.equal(isOkinawaSceneBlocked(sceneMapForStation(station.id), spot.x, spot.z), false, `${station.id} 落點卡進建築`);
        assert.equal(isOnAnyRailPlatform(spot.x, spot.z), true);
      }
    }
  });

  it('階梯底部是地面、沿階梯可以一路走到月台（8 階、每階低於可跨越高度）', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const foot = railStationStairFoot(station.id);
      assert.equal(okinawaHeightAt(foot.x, foot.z), 0);
      assert.equal(isOkinawaWalkable(foot.x, foot.z), true);
      assert.equal(isOkinawaSceneBlocked(sceneMapForStation(station.id), foot.x, foot.z), false);
      const frame = railStationFrame(station.id);
      const v = station.platformInset + station.platformWidth / 2;
      const from = { u: station.stairEnd * (station.platformLength / 2 + OKINAWA_RAIL_STAIR_RUN + 0.3), v };
      const to = { u: 0, v };
      const walk = walkLocal(station.id, from, to);
      assert.equal(walk.blocked, false, `${station.id} 階梯走到一半被擋住`);
      assert.equal(Math.max(...walk.heights), OKINAWA_RAIL_PLATFORM_Y);
      assert.ok(Math.max(...walk.heights) - Math.min(...walk.heights) <= OKINAWA_RAIL_PLATFORM_Y);
      assert.ok(frame.heading === frame.heading);
    }
  });

  it('月台側面與背面是護欄：直接從踏面往外走會被高度差擋下（不會墜落）', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const frame = railStationFrame(station.id);
      const v = station.platformInset + station.platformWidth / 2;
      const outward = { u: 0, v: station.platformInset + station.platformWidth + 0.7 };
      const walk = walkLocal(station.id, { u: 0, v }, outward, 16);
      assert.equal(walk.blocked, true, `${station.id} 月台側面可以直接走出去`);
      assert.equal(okinawaHeightAt(walk.end.x, walk.end.z), OKINAWA_RAIL_PLATFORM_Y);
      const towardTrack = { u: 0, v: station.platformInset - 0.7 };
      const trackWalk = walkLocal(station.id, { u: 0, v }, towardTrack, 16);
      assert.equal(trackWalk.blocked, true, `${station.id} 月台可以走到軌道上`);
      assert.ok(frame.side === 1 || frame.side === -1);
    }
  });

  it('月台高度差維持在引擎可跨越的階差內，玩家不會被卡在半階', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const frame = railStationFrame(station.id);
      const v = station.platformInset + station.platformWidth / 2;
      let previous = OKINAWA_RAIL_PLATFORM_Y;
      for (let step = 0; step <= 40; step += 1) {
        const u = station.stairEnd * (station.platformLength / 2 - 0.15 + (OKINAWA_RAIL_STAIR_RUN + 0.15) * (step / 40));
        const point = railStationWorldPoint(frame, u, v);
        const height = okinawaHeightAt(point.x, point.z);
        assert.ok(Math.abs(height - previous) <= OKINAWA_MAX_STEP_RISE + 1e-9, `${station.id} 階差過大`);
        previous = height;
      }
    }
  });

  it('村民、導覽雷達傳送點與月台互不重疊', () => {
    for (const [id, [x, z]] of Object.entries(OKINAWA_NPC_POSITIONS)) {
      assert.equal(isOnAnyRailPlatform(x, z), false, `村民 ${id} 站在月台上`);
    }
    for (const teleport of OKINAWA_ZONE_TELEPORTS) {
      assert.equal(isOnAnyRailPlatform(teleport.x, teleport.z), false, `景點傳送點 ${teleport.id} 落在月台`);
    }
    for (const [id, teleport] of Object.entries(OKINAWA_NPC_TELEPORTS)) {
      assert.equal(isOnAnyRailPlatform(teleport.x, teleport.z), false, `村民傳送點 ${id} 落在月台`);
    }
  });

  it('到站落地座標面向站外街區，且落地後可以自由往前走', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const landing = railStationLandingPoint(station.id);
      const forwardX = Math.sin(landing.yaw);
      const forwardZ = Math.cos(landing.yaw);
      const surface = createOkinawaSceneWalkSurface(sceneMapForStation(station.id));
      const next = surface.resolve(
        landing.x,
        landing.z,
        landing.x + forwardX * 0.25,
        landing.z + forwardZ * 0.25,
      );
      assert.ok(Math.hypot(next.x - landing.x, next.z - landing.z) > 1e-6, `${station.id} 落地後動不了`);
      assert.ok(Math.abs(landing.yaw) <= Math.PI * 2);
    }
  });
});
