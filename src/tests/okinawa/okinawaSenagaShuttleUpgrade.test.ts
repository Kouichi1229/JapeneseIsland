import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TAKETOMI_PROPS, OKINAWA_OBSTACLE_BOXES } from '@/data/okinawa/worldProps';
import {
  OKINAWA_SHUTTLE_BUS_DESTINATION_IDS,
  OKINAWA_SHUTTLE_BUS_FARE_COINS,
  OKINAWA_SHUTTLE_BUS_ROAD,
  OKINAWA_SHUTTLE_BUS_DOOR,
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
} from '@/data/okinawa/shuttleBus';
import {
  OKINAWA_STONE_BENCH_SEAT_TOP,
  SENAGA_FOUNTAIN_STONE_BENCHES,
  TAKETOMI_BEACH_STONE_BENCHES,
} from '@/data/okinawa/stoneBenches';
import { SENAGA_PLAZA_BENCHES } from '@/data/okinawa/senagaPlaza';
import { SENAGA_PLAZA_REST_BENCHES, SENAGA_PLAZA_REST_ISLAND } from '@/data/okinawa/senagaPlazaDecor';
import {
  OKINAWA_BENCH_SPOTS,
  nextOkinawaBenchId,
  okinawaBenchExit,
  okinawaBenchSceneMap,
  okinawaBenchSpotById,
} from '@/features/okinawa/engine/okinawaBenchSeat';
import { isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_SHUTTLE_BUS_SECONDS,
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isShuttleBusRideComplete,
  purchaseOkinawaShuttleBusTicket,
  shuttleBusInteriorCameraPose,
  shuttleBusLanding,
  shuttleBusSway,
  skipShuttleBusRide,
  okinawaShuttleBusTimingPlan,
} from '@/features/okinawa/engine/okinawaShuttleBus';
import { sceneMapForStation } from '@/features/okinawa/engine/okinawaSceneMaps';
import { getOkinawaShuttleBusCopy } from '@/components/islands/okinawa/senaga/okinawaShuttleBusCopy';
import { OKINAWA_TAKETOMI_ISLET } from '@/features/okinawa/engine/okinawaWalkSurface';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const HAN = /[\u3400-\u9fff]/;

describe('瀬長島水牛車清理：只保留星砂沙洲上的一組', () => {
  it('跨海木橋這一側的海灘不再組裝水牛車與木牌', () => {
    const beach = stripComments(read(
      'src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx',
    ));
    assert.equal(/BuffaloCart/.test(beach), false, '木橋側海灘仍有水牛車');
  });

  it('星砂沙洲恰好一組水牛車＋一塊「水牛車 のりば」木牌', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/TaketomiBeachZone.tsx'));
    assert.equal((zone.match(/<BuffaloCart\s/g) ?? []).length, 1);
    assert.equal((zone.match(/<BuffaloCartSign\s/g) ?? []).length, 1);
    assert.equal(TAKETOMI_PROPS.buffaloSign ? 1 : 0, 1);
    assert.equal(TAKETOMI_PROPS.signs.length, 0, '沙洲不應再有第二塊重複木牌');
  });

  it('水牛車木牌位在沙洲內，且不與白色石椅重疊', () => {
    const sign = TAKETOMI_PROPS.buffaloSign;
    const signDistance = Math.hypot(sign.x - OKINAWA_TAKETOMI_ISLET.x, sign.z - OKINAWA_TAKETOMI_ISLET.z);
    assert.ok(signDistance < OKINAWA_TAKETOMI_ISLET.radius);
    for (const bench of TAKETOMI_BEACH_STONE_BENCHES) {
      const gap = Math.hypot(sign.x - bench.x, sign.z - bench.z);
      assert.ok(gap > bench.width / 2 + 0.8, `${bench.id} 與水牛車木牌重疊`);
    }
  });
});

describe('全島白色石長椅都納入坐下互動清冊', () => {
  const stoneIds = [
    ...SENAGA_PLAZA_BENCHES.map((bench) => bench.id),
    ...SENAGA_FOUNTAIN_STONE_BENCHES.map((bench) => bench.id),
    ...TAKETOMI_BEACH_STONE_BENCHES.map((bench) => bench.id),
  ];

  it('海邊、噴水池與星砂沙灘石椅全部註冊為 stone 座椅', () => {
    for (const id of stoneIds) {
      const spot = okinawaBenchSpotById(id);
      assert.ok(spot, `${id} 不在坐下清冊`);
      assert.equal(spot?.kind, 'stone', `${id} 不是石椅`);
      assert.equal(spot?.seatTop, OKINAWA_STONE_BENCH_SEAT_TOP);
    }
    assert.ok(stoneIds.length >= 5);
  });

  it('石椅坐下、移動自動起身、按鈕起身的狀態機都能流轉', () => {
    const id = SENAGA_FOUNTAIN_STONE_BENCHES[0].id;
    assert.equal(nextOkinawaBenchId(null, { type: 'sit', benchId: id }), id);
    assert.equal(nextOkinawaBenchId(id, { type: 'sit', benchId: id }), id);
    assert.equal(nextOkinawaBenchId(id, { type: 'move' }), null);
    assert.equal(nextOkinawaBenchId(id, { type: 'stand' }), null);
    assert.equal(nextOkinawaBenchId(id, { type: 'sit', benchId: 'missing' }), id);
  });

  it('每張石椅的起身出口都在無碰撞的可行走地面', () => {
    const stones = OKINAWA_BENCH_SPOTS.filter((spot) => spot.kind === 'stone');
    assert.ok(stones.length >= stoneIds.length);
    for (const spot of stones) {
      const mapId = okinawaBenchSceneMap(spot);
      const exit = okinawaBenchExit(spot, (x, z) => isOkinawaSceneBlocked(mapId, x, z, 0.32));
      assert.equal(
        isOkinawaSceneBlocked(mapId, exit.x, exit.z, 0.32),
        false,
        `${spot.id} 起身點被阻擋`,
      );
    }
  });

  it('3D 海景長椅已改為共用白色石椅，點擊熱區不排除任何座椅種類', () => {
    const plaza = read('src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx');
    assert.match(plaza, /<StoneBench/);
    const hitboxes = read('src/components/islands/okinawa/OkinawaBenchHitboxes.tsx');
    assert.equal(/kind\s*===/.test(hitboxes), false);
    assert.match(hitboxes, /benches\.map/);
  });
});

describe('瀬長島接駁巴士：目的地、票價與對齊廣播的車內動畫', () => {
  it('瀬長島只開往那霸空港駅與牧志駅，票價與單軌同為 20 金幣', () => {
    assert.deepEqual([...OKINAWA_SHUTTLE_BUS_DESTINATION_IDS], ['naha_airport', 'makishi']);
    assert.equal(OKINAWA_SHUTTLE_BUS_DESTINATION_IDS.includes('shuri'), false, '首里沒有接駁巴士');
    assert.equal(OKINAWA_SHUTTLE_BUS_FARE_COINS, 20);
    const paid = purchaseOkinawaShuttleBusTicket(20);
    assert.equal(paid.freePass, false);
    assert.equal(paid.charged, 20);
    const free = purchaseOkinawaShuttleBusTicket(0);
    assert.equal(free.freePass, true);
    assert.equal(free.charged, 0);
  });

  it('站牌、車門與道路都位在廣場入口路邊，提示可從廣場邊緣觸發', () => {
    assert.equal(OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA, 'シャトルバス乗り場');
    assert.ok(OKINAWA_SHUTTLE_BUS_DOOR.x < OKINAWA_SHUTTLE_BUS_ROAD.x);
    assert.ok(Math.abs(OKINAWA_SHUTTLE_BUS_DOOR.z - OKINAWA_SHUTTLE_BUS_ROAD.z) < 1.2);
    const busBox = OKINAWA_OBSTACLE_BOXES.find((box) => box.id === 'senaga-shuttle-bus');
    assert.ok(busBox, '巴士缺少碰撞箱');
    assert.ok(busBox!.minX >= OKINAWA_SHUTTLE_BUS_ROAD.x - OKINAWA_SHUTTLE_BUS_ROAD.width);
  });

  it('時間軸依序經過 boarding → riding → arriving，長度對齊車內廣播', () => {
    const plan = okinawaShuttleBusTimingPlan('makishi');
    assert.equal(plan.source, 'audio');
    assert.ok(plan.totalSeconds > plan.broadcastEndSeconds, '車程必須長於廣播');
    assert.ok(plan.arrivingStartSeconds <= plan.broadcastEndSeconds, '廣播結束時應已進站減速');
    // 相容常數是最長的一趟，推進這個秒數必定到站。
    assert.ok(OKINAWA_SHUTTLE_BUS_SECONDS >= plan.totalSeconds);

    let state = confirmShuttleBusBoarding(createShuttleBusIdle(), 'makishi', 'senaga-resort', plan);
    assert.equal(state.phase, 'boarding');
    state = advanceShuttleBusRide(state, 0.5);
    assert.equal(state.phase, 'boarding');
    state = advanceShuttleBusRide(state, plan.cruiseSeconds / 2);
    assert.equal(state.phase, 'riding');
    state = advanceShuttleBusRide(state, plan.broadcastEndSeconds - state.elapsed);
    assert.equal(state.phase, 'arriving');
    assert.equal(isShuttleBusRideComplete(state), false, '巴士不可在廣播播完前到站');
    state = advanceShuttleBusRide(state, plan.totalSeconds);
    assert.equal(isShuttleBusRideComplete(state), true);
    assert.equal(state.progress, 1);
    const landing = shuttleBusLanding(state);
    assert.ok(landing);
    assert.equal(landing!.mapId, sceneMapForStation('makishi'));
  });

  it('略過動畫直接停在進站終點，仍會回傳目的地落點', () => {
    const riding = advanceShuttleBusRide(
      confirmShuttleBusBoarding(createShuttleBusIdle(), 'naha_airport'),
      2.0,
    );
    const skipped = skipShuttleBusRide(riding);
    assert.equal(isShuttleBusRideComplete(skipped), true);
    assert.equal(skipped.progress, 1);
    assert.equal(shuttleBusLanding(skipped)!.mapId, sceneMapForStation('naha_airport'));
  });

  it('車內鏡頭望向藍色座椅與前擋風玻璃，車身中段有輕微上下律動', () => {
    const state = advanceShuttleBusRide(
      confirmShuttleBusBoarding(createShuttleBusIdle(), 'makishi'),
      2.8,
    );
    const pose = shuttleBusInteriorCameraPose(state);
    assert.ok(pose);
    assert.ok(pose!.y > 1.3 && pose!.y < 1.8);
    assert.ok(pose!.lookZ > pose!.z, '鏡頭應朝車頭方向');
    const sway = shuttleBusSway(state);
    assert.ok(Math.abs(sway.y) > 0);
    assert.equal(shuttleBusSway(createShuttleBusIdle()).y, 0);
    assert.equal(shuttleBusSway(skipShuttleBusRide(state)).y, 0);
  });

  it('英文介面文案零繁體中文殘留，日文站名保留為語言學習內容', () => {
    const copy = getOkinawaShuttleBusCopy('en');
    const strings = [
      copy.title, copy.subtitle, copy.prompt, copy.stopLabel, copy.panelTitle,
      copy.fareLabel, copy.fareCoins(20), copy.coinsLabel(20), copy.buy, copy.close,
      copy.boarding, copy.rideBadge, copy.skip, copy.phraseLabel, copy.freePassNotice,
      copy.destinationLabel,
    ];
    for (const value of strings) assert.equal(HAN.test(value), false, `${value} 夾帶中文`);
    assert.match(copy.skip, /skip/i);
  });

  it('車內字幕英文模式以日文主行搭配英文副行，中文模式保留中文到站詞', () => {
    const overlay = read('src/components/islands/okinawa/senaga/SenagaShuttleBusOverlay.tsx');
    assert.match(overlay, /destination\.announcementZh/);
    assert.match(overlay, /destination\.announcementJa/);
    assert.match(overlay, /destination\.announcementEn/);
    assert.match(overlay, /copy\.skip/);
  });
});

describe('本次瀬長島升級的檔案規模與分層', () => {
  const senagaDir = 'src/components/islands/okinawa/senaga';
  const senagaBusFiles = readdirSync(join(ROOT, senagaDir))
    .filter((name) => /^SenagaShuttleBus.*\.(ts|tsx)$/.test(name) || name === 'okinawaShuttleBusCopy.ts')
    .map((name) => `${senagaDir}/${name}`);
  const files = [
    'src/data/okinawa/shuttleBus.ts',
    'src/data/okinawa/stoneBenches.ts',
    'src/data/okinawa/senagaPlazaAvenue.ts',
    'src/data/okinawa/benchSpots.ts',
    'src/data/okinawa/worldProps.ts',
    'src/features/okinawa/engine/okinawaShuttleBus.ts',
    'src/features/okinawa/hooks/useOkinawaShuttleBus.ts',
    'src/features/okinawa/hooks/useOkinawaShuttleBusProximity.ts',
    'src/components/islands/okinawa/zones/okinawaStoneBench.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx',
    'src/components/islands/okinawa/OkinawaIslandPage.tsx',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    ...senagaBusFiles,
  ];

  it('所有新增與修改的檔案都不超過 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('接駁巴士的純邏輯留在 engine，不引入 three 或 React', () => {
    const engine = stripComments(read('src/features/okinawa/engine/okinawaShuttleBus.ts'));
    assert.equal(/from\s+['"](three|react|@react-three)/.test(engine), false);
    const data = stripComments(read('src/data/okinawa/shuttleBus.ts'));
    assert.equal(/from\s+['"](three|react|@react-three)/.test(data), false);
    assert.equal(/document\.|window\./.test(data), false);
  });

  it('廣場布局仍保留足夠的噴水池花圃與休憩島半徑', () => {
    assert.ok(SENAGA_PLAZA_REST_ISLAND.radius >= 1.5);
    assert.ok(SENAGA_PLAZA_REST_BENCHES.length >= 1);
  });
});
