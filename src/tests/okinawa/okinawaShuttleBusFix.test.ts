import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP,
  OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES,
  OKINAWA_SHUTTLE_BUS_STOPS,
  OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA,
  shuttleBusDestinationsForMap,
  shuttleBusStopForMap,
  type OkinawaShuttleBusMapId,
} from '@/data/okinawa/shuttleBus';
import {
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_TOURISTS,
  isInsideSenagaPlazaFloor,
} from '@/data/okinawa/senagaPlaza';
import * as senagaAvenue from '@/data/okinawa/senagaPlazaAvenue';
import { SENAGA_PLAZA_FOUNTAIN_PALMS } from '@/data/okinawa/senagaPlazaDecor';
import {
  SENAGA_BOARDWALK_STONE_BENCHES,
  TAKETOMI_BEACH_STONE_BENCHES,
} from '@/data/okinawa/stoneBenches';
import {
  OKINAWA_BENCH_SPOTS,
  nextOkinawaBenchId,
  okinawaBenchExit,
  okinawaBenchSceneMap,
  okinawaBenchSpotById,
} from '@/features/okinawa/engine/okinawaBenchSeat';
import {
  isOkinawaSceneBlocked,
  okinawaSceneDestinationLanding,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_SHUTTLE_BUS_SECONDS,
  advanceShuttleBusRide,
  confirmShuttleBusBoarding,
  createShuttleBusIdle,
  isNearOkinawaShuttleBusOnMap,
  isShuttleBusRideComplete,
  shuttleBusLanding,
} from '@/features/okinawa/engine/okinawaShuttleBus';
import { okinawaHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';
import { SHURI_MINSHUKU } from '@/data/okinawa/shuriMinshuku';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

interface Box { minX: number; maxX: number; minZ: number; maxZ: number }

const intersects = (a: Box, b: Box) => (
  a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ
);

const boxGap = (a: Box, b: Box) => {
  const dx = Math.max(b.minX - a.maxX, a.minX - b.maxX, 0);
  const dz = Math.max(b.minZ - a.maxZ, a.minZ - b.maxZ, 0);
  return Math.hypot(dx, dz);
};

const MAPS: OkinawaShuttleBusMapId[] = ['senaga-resort', 'naha-airport', 'makishi-dori'];

describe('接駁巴士：點擊／靠近都能開啟目的地，車體與站牌完全分離', () => {
  it('三座站牌的巴士包圍盒與站牌包圍盒沒有交集，且至少留出 2m 人行空間', () => {
    for (const mapId of MAPS) {
      const prefix = mapId === 'senaga-resort' ? 'senaga' : mapId === 'naha-airport' ? 'airport' : 'kokusai';
      const bus = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.find((box) => box.id === `${prefix}-shuttle-bus`);
      const sign = OKINAWA_SHUTTLE_BUS_OBSTACLE_BOXES.find((box) => box.id === `${prefix}-shuttle-bus-sign`);
      assert.ok(bus && sign, `${mapId} 缺少巴士或站牌碰撞箱`);
      assert.equal(intersects(bus!, sign!), false, `${mapId} 巴士與站牌穿模`);
      assert.ok(boxGap(bus!, sign!) >= 2.0, `${mapId} 巴士與站牌間距不足 2m`);
    }
  });

  it('每個站牌都能從車門觸發，且路線符合真實沖繩營運（首里沒有接駁）', () => {
    const expected: Record<OkinawaShuttleBusMapId, string[]> = {
      'senaga-resort': ['naha_airport', 'makishi'],
      'naha-airport': ['senagajima'],
      'makishi-dori': ['senagajima'],
    };
    for (const mapId of MAPS) {
      const stop = shuttleBusStopForMap(mapId);
      assert.ok(stop);
      assert.equal(isNearOkinawaShuttleBusOnMap(mapId, stop!.door.x, stop!.door.z), true);
      const ids = shuttleBusDestinationsForMap(mapId).map((destination) => destination.id);
      assert.deepEqual([...ids], expected[mapId], `${mapId} 接駁路線不符`);
      assert.equal(ids.includes('shuri'), false, `${mapId} 不可出現首里接駁`);
      assert.deepEqual(
        OKINAWA_SHUTTLE_BUS_DESTINATIONS_BY_MAP[mapId].map((destination) => destination.id),
        expected[mapId],
      );
    }
  });

  it('選定目的地後會進入對齊廣播的乘車狀態機，並落在對應地圖', () => {
    for (const stop of OKINAWA_SHUTTLE_BUS_STOPS) {
      const destinations = shuttleBusDestinationsForMap(stop.mapId);
      for (const destination of destinations) {
        let state = confirmShuttleBusBoarding(createShuttleBusIdle(), destination.id, stop.mapId);
        assert.equal(state.phase, 'boarding');
        state = advanceShuttleBusRide(state, OKINAWA_SHUTTLE_BUS_SECONDS);
        assert.equal(isShuttleBusRideComplete(state), true);
        const landing = shuttleBusLanding(state);
        assert.ok(landing, `${stop.mapId} → ${destination.id} 沒有落點`);
        if (destination.id === 'senagajima') assert.equal(landing!.mapId, 'senaga-resort');
        else assert.notEqual(landing!.mapId, stop.mapId);
      }
    }
  });

  it('3D 巴士與站牌都掛上點擊熱區，面板與字幕有對應樣式', () => {
    const bus = stripComments(read('src/components/islands/okinawa/senaga/SenagaShuttleBus.tsx'));
    assert.equal((bus.match(/onClick=\{canSelect/g) ?? []).length, 2, '站牌與車體都要可點擊');
    assert.match(bus, /ShuttleBusStopSign/);
    assert.match(bus, /SenagaShuttleBusModel/);
    const feature = stripComments(read('src/components/islands/okinawa/senaga/SenagaShuttleBusFeature.tsx'));
    assert.match(feature, /bus\.open\(\)/);
    const css = read('src/styles/okinawa.css');
    for (const cls of ['okinawa-shuttle-bus-backdrop', 'okinawa-shuttle-bus-panel', 'okinawa-shuttle-bus-destination', 'okinawa-shuttle-bus-overlay']) {
      assert.ok(css.includes(`.${cls}`), `缺少 ${cls} 樣式，面板會隱形`);
    }
  });

  it('站牌文字精簡為「シャトルバス乗り場」，車頂燈箱仍標示「シャトルバス」', () => {
    assert.equal(OKINAWA_SHUTTLE_BUS_STOP_LABEL_JA, 'シャトルバス乗り場');
    const bus = stripComments(read('src/components/islands/okinawa/senaga/SenagaShuttleBus.tsx'));
    assert.match(bus, /width=\{2\.1\}/);
    assert.match(bus, /fontSize=\{38\}/);
    const model = stripComments(read('src/components/islands/okinawa/senaga/SenagaShuttleBusModel.tsx'));
    assert.match(model, /text="シャトルバス"/);
  });
});

describe('瀬長島下車落點：刪除矮花圃、貼齊 y=0 平地', () => {
  it('抵達瀬長島的落點高度為 0，並踩在單層石板廣場內', () => {
    const landing = okinawaSceneDestinationLanding({ kind: 'resort' });
    assert.equal(landing.mapId, 'senaga-resort');
    assert.equal(okinawaHeightAt(landing.x, landing.z), 0);
    assert.equal(isInsideSenagaPlazaFloor(landing.x, landing.z), true);
    assert.equal(isOkinawaSceneBlocked('senaga-resort', landing.x, landing.z), false);
  });

  it('矮花圃資料與幾何已完全移除，廣場不再有多層鋪面', () => {
    assert.equal('SENAGA_PLAZA_PLANTER_BANDS' in senagaAvenue, false, '矮花圃資料仍存在');
    const paving = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx'));
    assert.equal(/PLANTER|Hibiscus|PalmTree/.test(paving), false, '收邊模組仍在畫花圃');
    const plaza = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx'));
    assert.equal(/SENAGA_PLAZA_PAVING/.test(plaza), false, '舊圓形鋪面仍存在');
    assert.equal(/<planeGeometry/.test(plaza), false, '灰色矩形地板已移除');
    assert.match(plaza, /GroundBlendBands/);
    assert.match(plaza, /SENAGA_PLAZA_ORGANIC/);
  });

  it('斜交灰石板主幹道整條移除，噴水池椰子樹最多保留 2 棵對稱', () => {
    const coastal = stripComments(read('src/components/islands/okinawa/okinawaCoastalPath.tsx'));
    assert.equal(/ROAD_SAMPLES|ROAD_HALF_WIDTH/.test(coastal), false, '廣場仍鋪著斜交灰石板條');
    assert.ok(SENAGA_PLAZA_FOUNTAIN_PALMS.length <= 2);
    assert.ok(SENAGA_PLAZA_FOUNTAIN_PALMS.length >= 1);
    const xs = SENAGA_PLAZA_FOUNTAIN_PALMS.map((palm) => palm.x);
    assert.ok(Math.abs(xs.reduce((sum, x) => sum + x, 0)) < 1e-9, '椰子樹需左右對稱');
  });

  it('廣場仍保留足量可走鋪面、噴水池與觀光客', () => {
    assert.ok(SENAGA_PLAZA_EAST_PLAIN.width >= 28);
    assert.ok(SENAGA_PLAZA_EAST_PLAIN.depth >= 24);
    assert.equal(SENAGA_PLAZA_TOURISTS.length, 3);
  });
});

describe('無椅背長條石凳：全數納入坐下清冊', () => {
  const flatBenches = [
    ...SENAGA_BOARDWALK_STONE_BENCHES,
    ...TAKETOMI_BEACH_STONE_BENCHES.filter((bench) => bench.backless),
  ];

  it('海邊步道與星砂沙灘的無椅背石凳都有 backless 標記', () => {
    assert.ok(flatBenches.length >= 3);
    for (const bench of flatBenches) {
      assert.equal(bench.backless, true, `${bench.id} 缺少 backless 標記`);
    }
  });

  it('每一張無椅背石凳都註冊為可坐 stone 座椅，且能坐下／起身', () => {
    for (const bench of flatBenches) {
      const spot = okinawaBenchSpotById(bench.id);
      assert.ok(spot, `${bench.id} 不在坐下清冊`);
      assert.equal(spot?.kind, 'stone');
      assert.equal(nextOkinawaBenchId(null, { type: 'sit', benchId: bench.id }), bench.id);
      assert.equal(nextOkinawaBenchId(bench.id, { type: 'stand' }), null);
      assert.equal(nextOkinawaBenchId(bench.id, { type: 'move' }), null);
    }
  });

  it('每張無椅背石凳的起身出口都落在無碰撞的可行走地面', () => {
    for (const bench of flatBenches) {
      const spot = okinawaBenchSpotById(bench.id)!;
      const mapId = okinawaBenchSceneMap(spot);
      const exit = okinawaBenchExit(spot, (x, z) => isOkinawaSceneBlocked(mapId, x, z, 0.32));
      assert.equal(isOkinawaSceneBlocked(mapId, exit.x, exit.z, 0.32), false, `${bench.id} 起身點被阻擋`);
    }
  });

  it('3D 石凳支援 backless，沙灘與步道都渲染無椅背版本', () => {
    const stoneBench = stripComments(read('src/components/islands/okinawa/zones/okinawaStoneBench.tsx'));
    assert.match(stoneBench, /backless/);
    assert.equal((stoneBench.match(/!backless/g) ?? []).length >= 2, true);
    const senaga = stripComments(read('src/components/islands/okinawa/zones/SenagajimaZone.tsx'));
    assert.match(senaga, /SENAGA_BOARDWALK_STONE_BENCHES/);
    const taketomi = stripComments(read('src/components/islands/okinawa/zones/TaketomiBeachZone.tsx'));
    assert.match(taketomi, /backless=\{bench\.backless\}/);
    assert.ok(OKINAWA_BENCH_SPOTS.some((spot) => spot.id === SENAGA_BOARDWALK_STONE_BENCHES[0].id));
  });
});

describe('首里古民家民宿：明亮和風正面', () => {
  const kominka = stripComments(read('src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx'));

  it('不再有整排深褐色封死牆面，改用漆喰牆與原木格柵拉門', () => {
    assert.equal(/boxGeometry args=\{\[m\.bodyWidth \+ 0\.1, m\.bodyHeight, 0\.12\]\}/.test(kominka), false, '封死木板牆仍存在');
    assert.match(kominka, /FrontFacade/);
    assert.match(kominka, /M\.plaster/);
    assert.match(kominka, /M\.woodLight/);
    assert.match(kominka, /emissiveIntensity/);
  });

  it('屋頂比例收輕但仍保有斜度，正面緣側與木匾保留', () => {
    assert.ok(SHURI_MINSHUKU.roofRise > 0.8 && SHURI_MINSHUKU.roofRise <= 1.1);
    assert.match(kominka, /EngawaDeck/);
    assert.match(kominka, /text="美ら島の宿"/);
    assert.equal((kominka.match(/<Shisa\s/g) ?? []).length, 2);
  });
});

describe('本次修正檔案規模與分層', () => {
  const files = [
    'src/data/okinawa/shuttleBus.ts',
    'src/data/okinawa/senagaPlaza.ts',
    'src/data/okinawa/senagaPlazaAvenue.ts',
    'src/data/okinawa/senagaPlazaDecor.ts',
    'src/data/okinawa/stoneBenches.ts',
    'src/data/okinawa/benchSpots.ts',
    'src/data/okinawa/shuriMinshuku.ts',
    'src/features/okinawa/engine/okinawaShuttleBus.ts',
    'src/components/islands/okinawa/senaga/SenagaShuttleBus.tsx',
    'src/components/islands/okinawa/senaga/SenagaShuttleBusPanel.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaPaving.tsx',
    'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
    'src/components/islands/okinawa/zones/TaketomiBeachZone.tsx',
    'src/components/islands/okinawa/zones/okinawaStoneBench.tsx',
    'src/components/islands/okinawa/okinawaCoastalPath.tsx',
    'src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx',
  ];

  it('所有新增與修改的檔案都 ≤ 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('引擎與資料層仍為純邏輯，不引入 three／React／瀏覽器 API', () => {
    for (const path of files.filter((file) => /src\/(features\/okinawa\/engine|data\/okinawa)\//.test(file))) {
      const source = stripComments(read(path));
      assert.equal(/from\s+['"](three|react|@react-three)/.test(source), false, `${path} 引入 UI 套件`);
      assert.equal(/document\.|localStorage|window\./.test(source), false, `${path} 使用瀏覽器 API`);
    }
  });
});
