import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OKINAWA_LEVELS, type OkinawaLevelId } from '@/data/okinawa';
import { OKINAWA_TOUR_ZONES, type OkinawaTourZoneId } from '@/data/okinawa/tourZones';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import {
  OKINAWA_INITIAL_SCENE_MAP,
  OKINAWA_SCENE_MAPS,
  createOkinawaSceneWalkSurface,
  isOkinawaSceneBlocked,
  isPointInOkinawaSceneMap,
  okinawaSceneDestinationLanding,
  okinawaSceneMap,
  okinawaSceneMapSpawn,
  okinawaSceneObstacleBoxes,
  okinawaSceneShuttleAvailable,
  sceneMapForCasualNpc,
  sceneMapForLevel,
  sceneMapForStation,
  sceneMapForZone,
  type OkinawaSceneMapId,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_SCENE_TRAVEL_SECONDS,
  advanceOkinawaSceneTravel,
  beginOkinawaSceneTravel,
  okinawaSceneLevelTravel,
  okinawaSceneTravelArrival,
  okinawaSceneZoneTravel,
} from '@/features/okinawa/engine/okinawaSceneTravel';
import { OKINAWA_ZONE_TELEPORT_BY_ID } from '@/features/okinawa/engine/okinawaRadarTargets';
import { moveAlongOkinawaSurface } from '@/features/okinawa/engine/okinawaLocomotion';
import {
  okinawaDialogueCameraPose,
  okinawaDialogueFocusPoint,
} from '@/features/okinawa/engine/okinawaDialogueFocus';
import {
  OKINAWA_MAX_STEP_RISE,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STAIR_DEPTH,
  OKINAWA_RAIL_STAIR_RISE,
  OKINAWA_RAIL_STAIR_RUN,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  OKINAWA_RAIL_STAIR_RAIL_MARGIN,
  railStationFixtureLocal,
  railStationFrame,
  railStationHeightAt,
  railStationLandingPoint,
  railStationStairFoot,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';

const MAP_IDS: OkinawaSceneMapId[] = ['naha-airport', 'makishi-dori', 'shuri-oldtown', 'senaga-resort'];

describe('沖繩四張獨立分區地圖', () => {
  it('一共四張地圖，ID 不重複，五大觀光區各自只屬於一張地圖', () => {
    assert.equal(OKINAWA_SCENE_MAPS.length, 4);
    assert.deepEqual(OKINAWA_SCENE_MAPS.map((map) => map.id), MAP_IDS);
    for (const zone of OKINAWA_TOUR_ZONES) {
      const owners = OKINAWA_SCENE_MAPS.filter((map) => map.zoneIds.includes(zone.id));
      assert.equal(owners.length, 1, `${zone.id} 必須只屬於一張地圖`);
    }
  });

  it('主線八關 NPC 分佈符合四張地圖設計', () => {
    const expected: Record<OkinawaSceneMapId, OkinawaLevelId[]> = {
      'naha-airport': ['customs', 'yui-rail', 'return'],
      'makishi-dori': ['restaurant', 'shopping'],
      'shuri-oldtown': ['minshuku', 'directions'],
      'senaga-resort': ['sightseeing'],
    };
    for (const level of OKINAWA_LEVELS) {
      assert.equal(sceneMapForLevel(level.id), (Object.keys(expected) as OkinawaSceneMapId[])
        .find((mapId) => expected[mapId].includes(level.id)));
    }
    assert.deepEqual(OKINAWA_LEVELS.map((level) => sceneMapForLevel(level.id)).sort(), [
      'makishi-dori', 'makishi-dori', 'naha-airport', 'naha-airport', 'naha-airport', 'senaga-resort', 'shuri-oldtown', 'shuri-oldtown',
    ]);
  });

  it('三座單軌車站各自落在自己的地圖，度假區沒有車站', () => {
    assert.equal(sceneMapForStation('naha_airport'), 'naha-airport');
    assert.equal(sceneMapForStation('makishi'), 'makishi-dori');
    assert.equal(sceneMapForStation('shuri'), 'shuri-oldtown');
    assert.equal(okinawaSceneMap('senaga-resort').stationId, null);
  });

  it('12 位自由對話 NPC 依 zoneId 分散到所屬地圖', () => {
    const counts = new Map<OkinawaSceneMapId, number>();
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const mapId = sceneMapForCasualNpc(npc.id);
      assert.equal(mapId, sceneMapForZone(npc.zoneId as OkinawaTourZoneId));
      counts.set(mapId, (counts.get(mapId) ?? 0) + 1);
    }
    assert.deepEqual([...counts.entries()].sort(), [
      ['makishi-dori', 4], ['naha-airport', 2], ['senaga-resort', 3], ['shuri-oldtown', 3],
    ]);
  });

  it('每張地圖的可走邊界都涵蓋自己的景點、車站與 NPC 座標', () => {
    for (const map of OKINAWA_SCENE_MAPS) {
      const spawn = okinawaSceneMapSpawn(map.id);
      assert.equal(isPointInOkinawaSceneMap(map.id, spawn.x, spawn.z), true, `${map.id} 出生點在地圖外`);
      assert.equal(isOkinawaSceneBlocked(map.id, spawn.x, spawn.z), false, `${map.id} 出生點卡進設施`);
      for (const zoneId of map.zoneIds) {
        const target = OKINAWA_ZONE_TELEPORT_BY_ID.get(zoneId)!;
        assert.equal(isPointInOkinawaSceneMap(map.id, target.x, target.z), true, `${map.id}/${zoneId} 傳送點在地圖外`);
        assert.equal(isOkinawaSceneBlocked(map.id, target.x, target.z), false, `${map.id}/${zoneId} 傳送點卡進設施`);
      }
      for (const level of OKINAWA_LEVELS.filter((entry) => entry.implemented)) {
        if (sceneMapForLevel(level.id) !== map.id) continue;
        const [x, z] = level.npcPosition;
        assert.equal(isPointInOkinawaSceneMap(map.id, x, z), true, `${map.id}/${level.id} NPC 在地圖外`);
      }
    }
  });

  it('每張地圖只保留自己的建築碰撞箱，不會被別區的隱形牆擋住', () => {
    assert.equal(okinawaSceneObstacleBoxes('naha-airport').every((box) => box.id.startsWith('airport-')), true);
    assert.equal(okinawaSceneObstacleBoxes('makishi-dori').every((box) => box.id.startsWith('kokusai-')), true);
    assert.equal(okinawaSceneObstacleBoxes('shuri-oldtown').every((box) => box.id.startsWith('shuri-')), true);
    assert.equal(okinawaSceneObstacleBoxes('senaga-resort').every((box) => box.id.startsWith('senaga-') || box.id.startsWith('taketomi-')), true);
    // 國際通的牌樓在空港地圖不該有碰撞，否則空地會出現看不見的牆。
    assert.equal(isOkinawaSceneBlocked('naha-airport', 0, 8.6), false);
  });

  it('分區走面沿用全域地形高度，但走出地圖邊界會被擋下', () => {
    const surface = createOkinawaSceneWalkSurface('shuri-oldtown');
    const inside = okinawaSceneMapSpawn('shuri-oldtown');
    assert.equal(surface.heightAt(inside.x, inside.z), okinawaHeightAt(inside.x, inside.z));
    const outsideX = inside.x + 40;
    const blocked = surface.resolve(inside.x, inside.z, outsideX, inside.z);
    assert.ok(Math.hypot(blocked.x - outsideX, blocked.z - inside.z) > 1, '不能走出首里地圖');
    assert.equal(isPointInOkinawaSceneMap('shuri-oldtown', blocked.x, blocked.z), true);
  });

  it('初始地圖是那霸空港', () => {
    assert.equal(OKINAWA_INITIAL_SCENE_MAP, 'naha-airport');
  });
});

describe('分區地圖切換狀態機', () => {
  it('搭ゆいレール到首里會卸載舊地圖並落在首里月台出口', () => {
    const travel = beginOkinawaSceneTravel('makishi-dori', { kind: 'station', stationId: 'shuri' });
    assert.equal(travel.fromMap, 'makishi-dori');
    assert.equal(travel.toMap, 'shuri-oldtown');
    assert.equal(travel.phase, 'boarding');
    assert.equal(okinawaSceneTravelArrival(travel), null, '過場未播完不能換圖');

    let state = travel;
    for (let elapsed = 0; elapsed < OKINAWA_SCENE_TRAVEL_SECONDS; elapsed += 0.2) {
      state = advanceOkinawaSceneTravel(state, 0.2);
    }
    assert.equal(state.phase, 'arrived');
    assert.equal(state.progress, 1);
    const landing = okinawaSceneTravelArrival(state)!;
    const expected = railStationLandingPoint('shuri');
    assert.equal(landing.mapId, 'shuri-oldtown');
    assert.ok(Math.hypot(landing.x - expected.x, landing.z - expected.z) < 1e-9);
    assert.equal(isOkinawaSceneBlocked(landing.mapId, landing.x, landing.z), false);
  });

  it('行進比例單調遞增，關門階段列車還沒開始移動', () => {
    let state = beginOkinawaSceneTravel('naha-airport', { kind: 'station', stationId: 'makishi' });
    let previous = -1;
    for (let step = 0; step < 20; step += 1) {
      state = advanceOkinawaSceneTravel(state, 0.1);
      assert.ok(state.progress >= previous);
      previous = state.progress;
    }
    const boarding = advanceOkinawaSceneTravel(beginOkinawaSceneTravel('naha-airport', { kind: 'station', stationId: 'makishi' }), 0.2);
    assert.equal(boarding.phase, 'boarding');
    assert.equal(boarding.progress, 0);
  });

  it('接駁巴士只在牧志與首里站提供，空港站必須先搭一站轉乘', () => {
    assert.equal(okinawaSceneShuttleAvailable('makishi'), true);
    assert.equal(okinawaSceneShuttleAvailable('shuri'), true);
    assert.equal(okinawaSceneShuttleAvailable('naha_airport'), false);
  });

  it('接駁到瀬長島度假區會落在白色露台前的安全平地', () => {
    const travel = beginOkinawaSceneTravel('shuri-oldtown', { kind: 'resort' });
    assert.equal(travel.toMap, 'senaga-resort');
    const landing = okinawaSceneDestinationLanding({ kind: 'resort' });
    assert.equal(landing.mapId, 'senaga-resort');
    assert.equal(okinawaHeightAt(landing.x, landing.z), 0);
    assert.equal(isPointInOkinawaSceneMap('senaga-resort', landing.x, landing.z), true);
    assert.equal(isOkinawaSceneBlocked('senaga-resort', landing.x, landing.z), false);
  });

  it('導覽雷達跨圖快傳：每個景點與關卡都會切到正確地圖的安全落點', () => {
    for (const zone of OKINAWA_TOUR_ZONES) {
      const landing = okinawaSceneZoneTravel(zone.id)!;
      assert.equal(landing.mapId, sceneMapForZone(zone.id));
      assert.equal(isPointInOkinawaSceneMap(landing.mapId, landing.x, landing.z), true);
      assert.equal(isOkinawaSceneBlocked(landing.mapId, landing.x, landing.z), false);
    }
    for (const level of OKINAWA_LEVELS) {
      const landing = okinawaSceneLevelTravel(level.id)!;
      assert.equal(landing.mapId, sceneMapForLevel(level.id));
      assert.equal(isOkinawaSceneBlocked(landing.mapId, landing.x, landing.z), false);
    }
  });
});

describe('三座車站月台階梯與分區走面', () => {
  const STATIONS = ['naha_airport', 'makishi', 'shuri'] as const;

  it('階梯每一階的引擎高度與 3D 階梯尺寸完全重合（起點、寬度、斜率一致）', () => {
    for (const stationId of STATIONS) {
      const frame = railStationFrame(stationId);
      const station = frame.station;
      const centerV = station.platformInset + station.platformWidth / 2;
      for (let index = 0; index < OKINAWA_RAIL_STAIR_RUN / OKINAWA_RAIL_STAIR_DEPTH; index += 1) {
        const expected = OKINAWA_RAIL_PLATFORM_Y - (index + 1) * OKINAWA_RAIL_STAIR_RISE;
        const u = station.stairEnd * (station.platformLength / 2 + (index + 0.5) * OKINAWA_RAIL_STAIR_DEPTH);
        const point = railStationWorldPoint(frame, u, centerV);
        assert.equal(railStationHeightAt(frame, point.x, point.z), expected, `${stationId} 第 ${index + 1} 階高度不符`);
        // 可站立寬度比 3D 階梯略窄，兩側護欄不會被角色穿過。
        const walkableHalf = station.stairWidth / 2 - OKINAWA_RAIL_STAIR_RAIL_MARGIN;
        const edge = railStationWorldPoint(frame, u, centerV + walkableHalf - 0.01);
        assert.equal(railStationHeightAt(frame, edge.x, edge.z), expected, `${stationId} 第 ${index + 1} 階可站立邊緣高度不符`);
        const railEdge = railStationWorldPoint(frame, u, centerV + station.stairWidth / 2 + 0.02);
        assert.equal(railStationHeightAt(frame, railEdge.x, railEdge.z), 0, `${stationId} 階梯護欄外不該有踏面高度`);
      }
    }
  });

  it('用滑鼠點擊或鍵盤從階梯底一路走到月台中心都不會被分區碰撞箱卡住', () => {
    for (const stationId of STATIONS) {
      const mapId = sceneMapForStation(stationId);
      const surface = createOkinawaSceneWalkSurface(mapId);
      const frame = railStationFrame(stationId);
      const station = frame.station;
      const centerV = station.platformInset + station.platformWidth / 2;
      const foot = railStationStairFoot(stationId);
      assert.equal(surface.heightAt(foot.x, foot.z), 0, `${stationId} 階梯底不在平地`);
      assert.equal(isOkinawaSceneBlocked(mapId, foot.x, foot.z), false, `${stationId} 階梯底被設施擋住`);

      let current = { x: foot.x, z: foot.z };
      const startU = station.stairEnd * (station.platformLength / 2 + OKINAWA_RAIL_STAIR_RUN + 0.55);
      const steps = Math.ceil((OKINAWA_RAIL_STAIR_RUN + 2) / 0.12);
      let previous = surface.heightAt(current.x, current.z);
      for (let step = 1; step <= steps; step += 1) {
        const ratio = step / steps;
        const target = railStationWorldPoint(
          frame,
          startU + (0 - startU) * ratio,
          centerV,
        );
        const next = surface.resolve(current.x, current.z, target.x, target.z);
        assert.ok(Math.hypot(next.x - target.x, next.z - target.z) < 1e-6, `${stationId} 第 ${step} 小步被卡住`);
        current = next;
        const height = surface.heightAt(current.x, current.z);
        assert.ok(height - previous <= OKINAWA_MAX_STEP_RISE + 1e-9, `${stationId} 階差超過可跨越高度`);
        previous = height;
      }
      assert.equal(previous, OKINAWA_RAIL_PLATFORM_Y, `${stationId} 沒走到月台頂面`);
      const landing = railStationLandingPoint(stationId);
      assert.equal(isOkinawaSceneBlocked(mapId, landing.x, landing.z), false, `${stationId} 月台出口被設施擋住`);
    }
  });

  it('月台長椅與站名門柱不會蓋在階梯正中央，玩家仍可穿過門柱中間', () => {
    for (const stationId of STATIONS) {
      const mapId = sceneMapForStation(stationId);
      const frame = railStationFrame(stationId);
      const station = frame.station;
      const fixture = railStationFixtureLocal(stationId);
      const centerV = station.platformInset + station.platformWidth / 2;
      const gateCenter = railStationWorldPoint(frame, fixture.signGateU, centerV);
      assert.equal(isOkinawaSceneBlocked(mapId, gateCenter.x, gateCenter.z), false, `${stationId} 站名門柱擋住出口`);
      const benchCenter = railStationWorldPoint(frame, fixture.bench.u, fixture.bench.v);
      assert.equal(isOkinawaSceneBlocked(mapId, benchCenter.x, benchCenter.z), true, `${stationId} 長椅必須有碰撞箱`);
      const stairTop = railStationWorldPoint(frame, station.stairEnd * (station.platformLength / 2 + 0.2), centerV);
      assert.equal(isOkinawaSceneBlocked(mapId, stairTop.x, stairTop.z), false, `${stationId} 階梯頂被設施擋住`);
    }
  });
});


describe('滑鼠點擊移動與對話鏡頭', () => {
  it('點擊月台上方時，一次大位移會自動拆成小步爬完 8 階梯', () => {
    for (const stationId of ['naha_airport', 'makishi', 'shuri'] as const) {
      const mapId = sceneMapForStation(stationId);
      const surface = createOkinawaSceneWalkSurface(mapId);
      const frame = railStationFrame(stationId);
      const centerV = frame.station.platformInset + frame.station.platformWidth / 2;
      const foot = railStationStairFoot(stationId);
      const target = railStationWorldPoint(frame, 0, centerV);
      const step = moveAlongOkinawaSurface(surface, foot.x, foot.z, target.x, target.z);
      assert.equal(step.blocked, false, `${stationId} 點擊月台時卡在階梯`);
      assert.equal(okinawaHeightAt(step.x, step.z), OKINAWA_RAIL_PLATFORM_Y, `${stationId} 沒有走到月台頂面`);
    }
  });

  it('對話鏡頭看向人物腳下，NPC 會落在畫面上半部而不被底部對話框蓋住', () => {
    const focus = okinawaDialogueFocusPoint('pokago-grandma', 0)!;
    assert.ok(focus.lookY < focus.groundY, '鏡頭必須看向人物腳下，把人物推往畫面上半部');
    const pose = okinawaDialogueCameraPose(focus, focus.x - 2.4, focus.z);
    assert.ok(Math.abs(pose.lookX - focus.x) < 1e-9);
    assert.ok(pose.y > focus.groundY + 2, '對話鏡頭必須略高於人物');
    assert.ok(Math.hypot(pose.x - focus.x, pose.z - focus.z) > 4, '對話鏡頭必須退到能看見完整人物的距離');
  });
});
