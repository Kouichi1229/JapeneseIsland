import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP,
  OKINAWA_SHUTTLE_BUS_LIGHTBOX,
  OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES,
  OKINAWA_SHUTTLE_BUS_ROOF_TOP,
  OKINAWA_SHUTTLE_BUS_SIZE,
  OKINAWA_SHUTTLE_BUS_STOPS,
  shuttleBusDestinationsForMap,
  shuttleBusStopForMap,
} from '@/data/okinawa/shuttleBus';
import { OKINAWA_EXTRA_SEAT_SPOTS } from '@/data/okinawa/seatRegistry';
import { SENAGA_PLAZA_PARASOLS } from '@/data/okinawa/senagaPlaza';
import { SENAGA_PLAZA_AVENUE_PARASOLS } from '@/data/okinawa/senagaPlazaAvenue';
import { SENAGA_PLAZA_PAVILION } from '@/data/okinawa/senagaPlazaDecor';
import { SENAGA_CAFE_TABLES, SENAGA_CLUSTER, SENAGA_DECK } from '@/data/okinawa/senagaTerrace';
import {
  SHURI_MINSHUKU_FRONT_STOOL,
  SHURI_MINSHUKU_GARDEN,
} from '@/data/okinawa/shuriMinshuku';
import { NAHA_AIRPORT_PROPS } from '@/data/okinawa/worldProps';
import {
  OKINAWA_BENCH_SPOTS,
  okinawaBenchExit,
  okinawaBenchSceneMap,
  okinawaBenchSeatPose,
  okinawaBenchSpotById,
} from '@/features/okinawa/engine/okinawaBenchSeat';
import {
  isOkinawaSceneBlocked,
  okinawaSceneShuttleAvailable,
} from '@/features/okinawa/engine/okinawaSceneMaps';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

interface Box { minX: number; maxX: number; minZ: number; maxZ: number }
const intersects = (a: Box, b: Box) => a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
const boxGap = (a: Box, b: Box) => Math.hypot(
  Math.max(b.minX - a.maxX, a.minX - b.maxX, 0),
  Math.max(b.minZ - a.maxZ, a.minZ - b.maxZ, 0),
);

const SEAT_MAP: Record<string, string[]> = {
  'senaga-resort': ['naha_airport', 'makishi'],
  'naha-airport': ['senagajima'],
  'makishi-dori': ['senagajima'],
};

describe('接駁巴士路線守門：首里沒有接駁，空港／牧志只開往瀬長島', () => {
  it('首里地圖沒有接駁巴士站牌、車體或碰撞箱', () => {
    assert.equal(shuttleBusStopForMap('shuri-oldtown'), null);
    assert.equal(shuttleBusStopForMap('shuri'), null);
    assert.equal(okinawaSceneShuttleAvailable('shuri'), false);
    assert.deepEqual(
      OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.filter((box) => box.id.startsWith('shuri')),
      [],
    );
    const shuriZone = stripComments(read('src/components/islands/okinawa/zones/ShuriStreetZone.tsx'));
    assert.equal(/SenagaShuttleBus/.test(shuriZone), false, '首里不可組裝接駁巴士');
    const shuriMap = stripComments(read('src/features/okinawa/engine/okinawaSceneMaps.ts'));
    assert.match(shuriMap, /stationId: 'shuri'/);
  });

  it('單軌選單不再提供「從首里站轉乘接駁巴士」的過時文案', () => {
    const railCopy = stripComments(read('src/components/islands/okinawa/rail/okinawaRailCopy.ts'));
    assert.equal(/從牧志站或首里站轉乘/.test(railCopy), false);
    assert.equal(/from Makishi or Shuri station/i.test(railCopy), false);
    const shuttleCopy = stripComments(read('src/components/islands/okinawa/senaga/okinawaShuttleBusCopy.ts'));
    assert.equal(/可直達牧志駅、那霸空港駅與首里駅/.test(shuttleCopy), false);
    assert.match(shuttleCopy, /首里沒有接駁/);
  });

  it('那霸空港與牧志只提供瀬長島單一目的地', () => {
    for (const mapId of ['naha-airport', 'makishi-dori']) {
      const ids = shuttleBusDestinationsForMap(mapId).map((destination) => destination.id);
      assert.deepEqual([...ids], ['senagajima'], `${mapId} 只能開往瀬長島`);
      assert.deepEqual(
        OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP[mapId as keyof typeof OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP]
          .map((destination) => destination.id),
        ['senagajima'],
      );
    }
  });

  it('瀬長島只提供那霸空港與牧志兩個目的地，絕不含首里', () => {
    const ids = shuttleBusDestinationsForMap('senaga-resort').map((destination) => destination.id);
    assert.deepEqual([...ids], SEAT_MAP['senaga-resort']);
    assert.equal(ids.includes('shuri'), false, '瀬長島不可出現首里接駁');
    for (const stop of OKINAWA_SHUTTLE_BUS_STOPS) {
      assert.equal(
        shuttleBusDestinationsForMap(stop.mapId).some((destination) => destination.id === 'shuri'),
        false,
        `${stop.mapId} 出現首里目的地`,
      );
    }
  });
});

describe('接駁巴士車頂燈箱與站牌位置', () => {
  it('燈箱下緣高於最高車頂，文字完整露出不穿模', () => {
    const bottom = OKINAWA_SHUTTLE_BUS_LIGHTBOX.y - OKINAWA_SHUTTLE_BUS_LIGHTBOX.height / 2;
    assert.ok(bottom >= OKINAWA_SHUTTLE_BUS_ROOF_TOP, `燈箱下緣 ${bottom} 低於車頂 ${OKINAWA_SHUTTLE_BUS_ROOF_TOP}`);
    assert.ok(OKINAWA_SHUTTLE_BUS_ROOF_TOP > 2.4);
    const model = stripComments(read('src/components/islands/okinawa/senaga/SenagaShuttleBusModel.tsx'));
    assert.match(model, /OKINAWA_SHUTTLE_BUS_LIGHTBOX/);
    assert.match(model, /OKINAWA_SHUTTLE_BUS_ROOF_TOP/);
    assert.match(model, /text="シャトルバス"/);
  });

  it('白色站牌立在車頭前側路邊，與車身至少淨空 1.5m 且不重疊', () => {
    for (const stop of OKINAWA_SHUTTLE_BUS_STOPS) {
      const prefix = stop.mapId === 'senaga-resort' ? 'senaga' : stop.mapId === 'naha-airport' ? 'airport' : 'kokusai';
      const bus = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.find((box) => box.id === `${prefix}-shuttle-bus`)!;
      const sign = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.find((box) => box.id === `${prefix}-shuttle-bus-sign`)!;
      assert.equal(intersects(bus, sign), false, `${stop.mapId} 站牌與車身重疊`);
      assert.ok(boxGap(bus, sign) >= 1.5, `${stop.mapId} 站牌與車身淨空不足 1.5m`);
      const noseZ = stop.park.z + OKINAWA_SHUTTLE_BUS_SIZE.length / 2;
      assert.ok(stop.sign.z >= noseZ - 0.5, `${stop.mapId} 站牌不在車頭前側`);
    }
  });
});

describe('全島椅子 100% 可坐守門', () => {
  const extraIds = OKINAWA_EXTRA_SEAT_SPOTS.map((seat) => seat.id);

  it('3D 場景每一張椅子都補進集中座標清冊', () => {
    const expected = 1 // 空港巴士站候車椅
      + 2 // 古民家庭院木桌椅
      + 1 // 古民家正前方無椅背白石凳
      + 2 // 涼亭南北長凳
      + 2 // 山頂木棧觀景台躺椅
      + (SENAGA_PLAZA_PARASOLS.length + SENAGA_PLAZA_AVENUE_PARASOLS.length) * 2
      + SENAGA_CAFE_TABLES.length * 2;
    assert.equal(OKINAWA_EXTRA_SEAT_SPOTS.length, expected);
    assert.equal(new Set(extraIds).size, extraIds.length, '座椅 ID 重複');
  });

  it('每張新增椅子都已註冊成可坐座，座面高度與朝向有效', () => {
    for (const seat of OKINAWA_EXTRA_SEAT_SPOTS) {
      const spot = okinawaBenchSpotById(seat.id);
      assert.ok(spot, `${seat.id} 不在坐下清冊`);
      assert.equal(spot!.x, seat.x);
      assert.equal(spot!.z, seat.z);
      assert.equal(spot!.seatTop, seat.seatTop);
      assert.ok(spot!.seatTop > 0 && spot!.seatTop < 4, `${seat.id} 座面高度不合理`);
      assert.ok(spot!.width > 0.3, `${seat.id} 座寬不足`);
      assert.ok(Number.isFinite(spot!.rotation), `${seat.id} 朝向無效`);
    }
  });

  it('座標與 3D 幾何完全對齊（巴士站、古民家、涼亭、傘座與咖啡座）', () => {
    const airport = okinawaBenchSpotById('airport-bus-stop-bench')!;
    assert.equal(airport.x, NAHA_AIRPORT_PROPS.busStop.x);
    assert.equal(airport.z, NAHA_AIRPORT_PROPS.busStop.z + 0.25);

    const table = SHURI_MINSHUKU_GARDEN.table;
    assert.equal(okinawaBenchSpotById('shuri-garden-bench-south')!.z, table.z - SHURI_MINSHUKU_GARDEN.benchOffset);
    assert.equal(okinawaBenchSpotById('shuri-garden-bench-north')!.z, table.z + SHURI_MINSHUKU_GARDEN.benchOffset);
    const stool = okinawaBenchSpotById('shuri-minshuku-front-stone-stool')!;
    assert.equal(stool.x, SHURI_MINSHUKU_FRONT_STOOL.x);
    assert.equal(stool.z, SHURI_MINSHUKU_FRONT_STOOL.z);
    assert.equal(stool.seatTop, SHURI_MINSHUKU_FRONT_STOOL.seatTop);

    assert.equal(okinawaBenchSpotById('senaga-pavilion-bench-north')!.z, SENAGA_PLAZA_PAVILION.z + 0.68);
    assert.equal(okinawaBenchSpotById('senaga-pavilion-bench-south')!.z, SENAGA_PLAZA_PAVILION.z - 0.68);

    assert.equal(okinawaBenchSpotById('senaga-deck-lounger-west')!.x, SENAGA_CLUSTER.centerX - 1.7);
    assert.equal(okinawaBenchSpotById('senaga-deck-lounger-east')!.x, SENAGA_CLUSTER.centerX + 1.7);
    assert.equal(okinawaBenchSpotById('senaga-deck-lounger-east')!.z, SENAGA_DECK.z + 0.2);

    const parasols = [...SENAGA_PLAZA_PARASOLS, ...SENAGA_PLAZA_AVENUE_PARASOLS];
    parasols.forEach((parasol, index) => {
      for (const side of [-1, 1]) {
        const seat = okinawaBenchSpotById(`senaga-parasol-chair-${index}-${side < 0 ? 'a' : 'b'}`)!;
        assert.ok(Math.abs(seat.x - (parasol.x + Math.sin(parasol.rotation) * side * 0.74)) < 1e-9);
        assert.ok(Math.abs(seat.z - (parasol.z + Math.cos(parasol.rotation) * side * 0.74)) < 1e-9);
      }
    });
    SENAGA_CAFE_TABLES.forEach((cafe, index) => {
      for (const side of [-1, 1]) {
        const seat = okinawaBenchSpotById(`senaga-cafe-chair-${index}-${side < 0 ? 'a' : 'b'}`)!;
        assert.ok(Math.abs(seat.z - (cafe.z + side * 0.72)) < 1e-9);
        assert.equal(seat.baseY, cafe.y);
        assert.equal(seat.seatTop, cafe.y + 0.25);
      }
    });
  });

  it('全島每一張椅子都能坐下並在無碰撞地面起身', () => {
    for (const spot of OKINAWA_BENCH_SPOTS) {
      const mapId = okinawaBenchSceneMap(spot);
      const pose = okinawaBenchSeatPose(spot);
      assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.z) && Number.isFinite(pose.y));
      const exit = okinawaBenchExit(spot, (x, z) => isOkinawaSceneBlocked(mapId, x, z, 0.32));
      assert.equal(
        isOkinawaSceneBlocked(mapId, exit.x, exit.z, 0.32),
        false,
        `${spot.id} 起身點被阻擋`,
      );
      assert.ok(Math.hypot(exit.x - pose.x, exit.z - pose.z) >= 1.1, `${spot.id} 起身距離不足`);
    }
  });

  it('3D 場景直接引用同一份座椅資料，不再另外硬寫座標', () => {
    const plaza = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx'));
    assert.match(plaza, /SENAGA_PLAZA_PARASOLS\.map/);
    assert.match(plaza, /SENAGA_PLAZA_AVENUE_PARASOLS\.map/);
    const shops = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaShops.tsx'));
    assert.match(shops, /SENAGA_CAFE_TABLES\.map/);
    const airport = stripComments(read('src/components/islands/okinawa/zones/NahaAirportZone.tsx'));
    assert.match(airport, /function BusStop/);
    const kominka = stripComments(read('src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx'));
    assert.match(kominka, /garden-bench/);
    assert.match(kominka, /EngawaDeck/);
    const terraces = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaTerraces.tsx'));
    assert.match(terraces, /lounger/);
  });
});

describe('四張地圖外圍咖啡色圓環與星砂橋前石板清除', () => {
  it('島底岩盤不再有咖啡色環狀 torus，頂緣藏在草地／沙圈下', () => {
    const models = stripComments(read('src/components/islands/okinawa/okinawaStreetModels.tsx'));
    assert.equal(/strata/i.test(models), false, '咖啡色岩層圓環仍存在');
    assert.equal(/torusGeometry/.test(models), false, '島底仍有環狀 mesh');
    assert.match(models, /-coneHeight \/ 2 - 0\.03/);
    const scene = stripComments(read('src/components/islands/okinawa/OkinawaStreetScene.tsx'));
    assert.match(scene, /map\.radius \+ 0\.35/);
  });

  it('星砂の浜木橋前方的兩大片斜向灰白石板條已刪除', () => {
    const beach = stripComments(read('src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx'));
    assert.equal(/CoralStoneWall/.test(beach), false, '橋前仍殘留灰白珊瑚石板條');
    assert.equal(/beach-coral-wall/.test(beach), false);
  });
});

describe('本次修正檔案規模與分層', () => {
  const files = [
    'src/data/okinawa/shuttleBus.ts',
    'src/data/okinawa/seatRegistry.ts',
    'src/data/okinawa/benchSpots.ts',
    'src/data/okinawa/senagaTerrace.ts',
    'src/features/okinawa/engine/okinawaBenchSeat.ts',
    'src/features/okinawa/engine/okinawaSceneMaps.ts',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    'src/components/islands/okinawa/okinawaStreetModels.tsx',
    'src/components/islands/okinawa/senaga/SenagaShuttleBusModel.tsx',
    'src/components/islands/okinawa/senaga/SenagaShuttleBusPanel.tsx',
    'src/components/islands/okinawa/senaga/okinawaShuttleBusCopy.ts',
    'src/components/islands/okinawa/rail/okinawaRailCopy.ts',
    'src/components/islands/okinawa/zones/senaga/SenagaShops.tsx',
    'src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx',
    'src/tests/okinawa/okinawaSeatAndRouteGuard.test.ts',
  ];

  it('所有新增與修改的檔案都 ≤ 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('純資料與引擎層不引入 three／React／瀏覽器 API', () => {
    for (const path of files.filter((file) => /src\/(features\/okinawa\/engine|data\/okinawa)\//.test(file))) {
      const source = stripComments(read(path));
      assert.equal(/from\s+['"](three|react|@react-three)/.test(source), false, `${path} 引入 UI 套件`);
      assert.equal(/document\.|localStorage|window\./.test(source), false, `${path} 使用瀏覽器 API`);
    }
  });
});
