import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_RAIL_STATION_BY_ID } from '@/data/okinawa/railStations';
import {
  OKINAWA_RAIL_ARRIVAL_SECONDS,
  OKINAWA_RAIL_BOARDING_SECONDS,
  okinawaRailRideStageAt,
  okinawaRailTimingPlan,
} from '@/features/okinawa/engine/okinawaRailTimeline';
import { SHURI_CASTLE } from '@/data/okinawa/shuriCastle';
import {
  SHURI_ENGAWA_BENCHES,
  SHURI_MINSHUKU,
  SHURI_MINSHUKU_FRONT_Z,
  SHURI_MINSHUKU_OBSTACLE,
} from '@/data/okinawa/shuriMinshuku';
import { SHURI_STREET_PROPS } from '@/data/okinawa/worldProps';
import { okinawaBenchSpotById } from '@/features/okinawa/engine/okinawaBenchSeat';
import { okinawaSceneShuttleAvailable } from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  SENAGA_PLAZA_BENCHES,
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_ORGANIC,
  SENAGA_PLAZA_PARASOLS,
  SENAGA_PLAZA_TOURISTS,
} from '@/data/okinawa/senagaPlaza';
import {
  SENAGA_PLAZA_BUSKER,
  SENAGA_PLAZA_FOUNTAIN_PALMS,
  SENAGA_PLAZA_PAVILION,
  SENAGA_PLAZA_REST_BENCHES,
  SENAGA_PLAZA_REST_ISLAND,
  SENAGA_PLAZA_STAGE,
} from '@/data/okinawa/senagaPlazaDecor';
import { SENAGA_PLAZA_AVENUE_PARASOLS } from '@/data/okinawa/senagaPlazaAvenue';
import {
  SENAGA_FOUNTAIN_STONE_BENCHES,
  TAKETOMI_BEACH_STONE_BENCHES,
} from '@/data/okinawa/stoneBenches';
import {
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
  OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP,
  shuttleBusDestinationsForMap,
  shuttleBusStopForMap,
} from '@/data/okinawa/shuttleBus';
import {
  OKINAWA_SHUTTLE_BUS_SECONDS,
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isNearOkinawaShuttleBusOnMap,
  shuttleBusInteriorCameraPose,
  shuttleBusLanding,
} from '@/features/okinawa/engine/okinawaShuttleBus';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

describe('首里分區：唯一導覽牌與寫實赤瓦古民家民宿', () => {
  it('首里城公園立牌全區只有入口一塊，且遠離守禮門門洞與匾額', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((sign) => sign.text === '首里城公園');
    assert.equal(signs.length, 1);
    const [sign] = signs;
    const gate = SHURI_CASTLE.gate;
    assert.ok(Math.abs(sign.z - gate.z) > 6, '立牌不可掛在守禮門匾額正下方');
    const overlapsGate = Math.abs(sign.x - gate.x) < gate.halfWidth && Math.abs(sign.z - gate.z) < 1.5;
    assert.equal(overlapsGate, false, '立牌不可擋住守禮門門洞');
    const zones = ['ShuriStreetZone.tsx', 'shuri/ShuriCastleGates.tsx']
      .map((path) => stripComments(read(`src/components/islands/okinawa/zones/${path}`)))
      .join('\n');
    assert.equal(zones.includes('首里城公園'), false, '3D 場景不可再硬寫第二塊首里城公園牌');
  });

  it('美ら島の宿搬到首里站東側空地，建築尺度與緣側座位符合古民家', () => {
    const station = OKINAWA_RAIL_STATION_BY_ID.get('shuri');
    assert.ok(station);
    assert.ok(SHURI_MINSHUKU.x > station.stop.x + 6, '民宿必須在首里站東側');
    assert.ok(SHURI_MINSHUKU.bodyWidth >= 10 && SHURI_MINSHUKU.bodyWidth <= 12);
    assert.ok(SHURI_MINSHUKU.bodyDepth + SHURI_MINSHUKU.engawaDepth >= 7);
    assert.ok(SHURI_MINSHUKU.roofRise > 0.8, '四面斜降屋頂必須有明顯坡度');
    assert.ok(SHURI_MINSHUKU_FRONT_Z >= SHURI_MINSHUKU_OBSTACLE.maxZ - 0.01);
    assert.ok(SHURI_ENGAWA_BENCHES.length >= 2, '緣側左右兩側各一張可坐長椅');
    for (const bench of SHURI_ENGAWA_BENCHES) {
      const spot = okinawaBenchSpotById(bench.id);
      assert.ok(spot, `${bench.id} 未註冊為可坐座`);
      assert.equal(spot?.kind, 'engawa');
      assert.equal(spot?.seatTop, SHURI_MINSHUKU.floorY);
      assert.ok(bench.z > SHURI_MINSHUKU_OBSTACLE.maxZ, '緣側座位要在敞開的走廊上');
    }
    const kominka = stripComments(read('src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx'));
    assert.equal((kominka.match(/<Shisa\s/g) ?? []).length, 2, '屋脊左右必須各一尊對稱風獅爺');
    assert.match(kominka, /text="美ら島の宿"/);
    assert.match(kominka, /EngawaDeck/);
  });
});

describe('瀬長島：白石長椅清冊與方正海濱大廣場', () => {
  it('海邊、噴水池、星砂沙灘與首里緣側的座椅都能坐下休息', () => {
    const seats = [
      ...SENAGA_PLAZA_BENCHES,
      ...SENAGA_FOUNTAIN_STONE_BENCHES,
      ...TAKETOMI_BEACH_STONE_BENCHES,
    ];
    assert.ok(seats.length >= 5);
    for (const bench of seats) {
      const spot = okinawaBenchSpotById(bench.id);
      assert.ok(spot, `${bench.id} 不在坐下清冊`);
      assert.equal(spot?.kind, 'stone');
    }
    for (const bench of SHURI_ENGAWA_BENCHES) {
      assert.ok(okinawaBenchSpotById(bench.id));
    }
  });

  it('廣場改為有機橢圓鋪面＋草地/沙灘漸層，灰色矩形地板已移除', () => {
    assert.ok(SENAGA_PLAZA_EAST_PLAIN.width >= 28, '可走碎石平原的資料邊界仍需涵蓋設施');
    assert.ok(SENAGA_PLAZA_EAST_PLAIN.depth >= 24);
    assert.ok(SENAGA_PLAZA_ORGANIC.radiusX > 8 && SENAGA_PLAZA_ORGANIC.radiusZ > 4);
    assert.ok(SENAGA_PLAZA_ORGANIC.blendSteps >= 4);
    const plaza = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx'));
    const paving = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx'));
    assert.equal(
      /<planeGeometry args=\{\[SENAGA_PLAZA_EAST_PLAIN\.width, SENAGA_PLAZA_EAST_PLAIN\.depth\]\}/.test(plaza),
      false,
      '灰色矩形地板必須移除',
    );
    assert.match(plaza, /GroundBlendBands/);
    assert.match(plaza, /SENAGA_PLAZA_ORGANIC/);
    assert.equal(/Math\.PI \/ (3|4|6)/.test(plaza + paving), false, '廣場鋪面不可再有斜向石板');
    for (const bench of [...SENAGA_PLAZA_BENCHES, ...SENAGA_PLAZA_REST_BENCHES]) {
      assert.ok(Math.abs(bench.x - SENAGA_PLAZA_EAST_PLAIN.x) <= SENAGA_PLAZA_EAST_PLAIN.width / 2);
      assert.ok(Math.abs(bench.z - SENAGA_PLAZA_EAST_PLAIN.z) <= SENAGA_PLAZA_EAST_PLAIN.depth / 2);
    }
    assert.ok(SENAGA_PLAZA_REST_ISLAND.radius >= 1.5);
  });

  it('廣場中央有噴水池花鐘，並配置涼亭、舞台、遮陽傘與 3 位觀光客', () => {
    assert.ok(SENAGA_PLAZA_FOUNTAIN_PALMS.length >= 2);
    assert.ok(SENAGA_PLAZA_REST_BENCHES.length >= 1);
    assert.ok(SENAGA_PLAZA_PAVILION.width >= 3);
    assert.ok(SENAGA_PLAZA_STAGE.width >= 1.5);
    assert.ok(SENAGA_PLAZA_BUSKER.x === SENAGA_PLAZA_STAGE.x);
    assert.ok(SENAGA_PLAZA_PARASOLS.length + SENAGA_PLAZA_AVENUE_PARASOLS.length >= 4);
    assert.equal(SENAGA_PLAZA_TOURISTS.length, 3);
  });
});

describe('ゆいレール 演出長度對齊站員廣播', () => {
  it('關門 1.5 秒＋巡航＋進站 1.8 秒，整段至少涵蓋 16 秒的那霸空港廣播', () => {
    const plan = okinawaRailTimingPlan('naha_airport');
    assert.equal(plan.boardingSeconds, OKINAWA_RAIL_BOARDING_SECONDS);
    assert.equal(plan.arrivalSeconds, OKINAWA_RAIL_ARRIVAL_SECONDS);
    assert.equal(plan.source, 'audio');
    assert.ok(plan.totalSeconds >= 16, `演出只有 ${plan.totalSeconds} 秒，播不完廣播`);
    assert.ok(plan.totalSeconds - plan.broadcastEndSeconds >= 0.3, '收尾留白不足');
    assert.ok(plan.arrivingStartSeconds <= plan.broadcastEndSeconds, '廣播結束時必須已在進站減速');
    assert.equal(okinawaRailRideStageAt(0.2, plan), 'boarding');
    assert.equal(okinawaRailRideStageAt(2.0, plan), 'cruise');
    assert.equal(okinawaRailRideStageAt(plan.arrivingStartSeconds - 0.01, plan), 'cruise');
    assert.equal(okinawaRailRideStageAt(plan.arrivingStartSeconds, plan), 'arriving');
    assert.equal(okinawaRailRideStageAt(plan.totalSeconds, plan), 'arriving');
  });
});

describe('那霸空港與牧志國際通的瀬長島接駁巴士', () => {
  for (const mapId of ['naha-airport', 'makishi-dori'] as const) {
    it(`${mapId} 有站牌、可互動車門，且只開往瀬長島`, () => {
      const stop = shuttleBusStopForMap(mapId);
      assert.ok(stop);
      assert.equal(stop?.labelJa, OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA);
      assert.equal(isNearOkinawaShuttleBusOnMap(mapId, stop!.door.x, stop!.door.z), true);
      const ids = shuttleBusDestinationsForMap(mapId).map((destination) => destination.id);
      assert.deepEqual([...ids], ['senagajima'], `${mapId} 只能開往瀬長島`);
      assert.equal(ids.includes('shuri'), false, `${mapId} 不可出現首里接駁`);
      assert.deepEqual(
        OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP[mapId].map((destination) => destination.id),
        ['senagajima'],
      );
    });
  }

  it('只有空港與牧志站外能搭接駁巴士，首里沒有接駁', () => {
    assert.equal(okinawaSceneShuttleAvailable('naha_airport'), true);
    assert.equal(okinawaSceneShuttleAvailable('makishi'), true);
    assert.equal(okinawaSceneShuttleAvailable('shuri'), false);
  });

  it('從那霸或牧志上車，車內過場（對齊廣播長度）後都落在瀬長島', () => {
    for (const fromMapId of ['naha-airport', 'makishi-dori'] as const) {
      let state = confirmShuttleBusBoarding(createShuttleBusIdle(), 'senagajima', fromMapId);
      const pose = shuttleBusInteriorCameraPose(state);
      assert.ok(pose, `${fromMapId} 缺少車內鏡頭`);
      const stop = shuttleBusStopForMap(fromMapId)!;
      assert.ok(Math.hypot(pose!.x - stop.park.x, pose!.z - stop.park.z) < 3);
      state = advanceShuttleBusRide(state, OKINAWA_SHUTTLE_BUS_SECONDS);
      const landing = shuttleBusLanding(state);
      assert.ok(landing);
      assert.equal(landing!.mapId, 'senaga-resort');
    }
  });

  it('空港與牧志的 3D 場景都掛上同一組站牌與藍白車體', () => {
    for (const zone of ['NahaAirportZone.tsx', 'KokusaiDoriZone.tsx']) {
      const source = read(`src/components/islands/okinawa/zones/${zone}`);
      assert.match(source, /<SenagaShuttleBusStop\s+mapId=\{mapId\}/);
      assert.match(source, /onSelectShuttleBus/);
    }
  });
});

describe('本次追加檔案的規模與分層', () => {
  const files = [
    'src/data/okinawa/shuriMinshuku.ts',
    'src/data/okinawa/shuttleBus.ts',
    'src/data/okinawa/senagaPlaza.ts',
    'src/data/okinawa/senagaPlazaDecor.ts',
    'src/data/okinawa/senagaPlazaAvenue.ts',
    'src/data/okinawa/stoneBenches.ts',
    'src/data/okinawa/benchSpots.ts',
    'src/data/okinawa/worldProps.ts',
    'src/features/okinawa/engine/okinawaRailTimeline.ts',
    'src/features/okinawa/engine/okinawaRailRideTransition.ts',
    'src/features/okinawa/engine/okinawaYuiRailRide.ts',
    'src/features/okinawa/engine/okinawaShuttleBus.ts',
    'src/features/okinawa/engine/okinawaSceneMaps.ts',
    'src/features/okinawa/hooks/useOkinawaShuttleBus.ts',
    'src/features/okinawa/hooks/useOkinawaShuttleBusProximity.ts',
    'src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx',
    'src/components/islands/okinawa/zones/shuri/shuriHipRoof.ts',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx',
    'src/components/islands/okinawa/zones/NahaAirportZone.tsx',
    'src/components/islands/okinawa/zones/KokusaiDoriZone.tsx',
    'src/components/islands/okinawa/OkinawaIslandPage.tsx',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  ];

  it('所有新增與修改的檔案都 ≤ 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('引擎與資料層維持純邏輯，不引入 three、React 或瀏覽器 API', () => {
    for (const path of files.filter((file) => /src\/(features\/okinawa\/engine|data\/okinawa)\//.test(file))) {
      const source = stripComments(read(path));
      assert.equal(/from\s+['"](three|react|@react-three)/.test(source), false, `${path} 引入 UI 套件`);
      assert.equal(/document\.|globalThis\.(window|document)|typeof window/.test(source), false, `${path} 使用瀏覽器 API`);
    }
  });
});
