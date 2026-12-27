import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { OKINAWA_RAIL_STATIONS } from '../../data/okinawa/railStations';
import {
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_TOURISTS,
} from '../../data/okinawa/senagaPlaza';
import { SENAGA_CLUSTER } from '../../data/okinawa/senagaTerrace';
import {
  allOkinawaSigns,
  findOkinawaSignColumnHits,
  findOkinawaSignOverlaps,
  findOkinawaSignPostPierces,
  okinawaRailStationSignSpecs,
  okinawaSignsForSceneMap,
} from '../../features/okinawa/engine/okinawaSignageAudit';
import { OKINAWA_RADAR_MAP_ENTRIES } from '../../features/okinawa/engine/okinawaRadarTargets';
import { OKINAWA_SCENE_MAPS } from '../../features/okinawa/engine/okinawaSceneMaps';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('全島四張地圖招牌幾何防呆', () => {
  it('招牌 ID 唯一，且每張分區地圖都掛上自己的招牌', () => {
    const signs = allOkinawaSigns();
    const ids = signs.map((sign) => sign.id);
    assert.equal(new Set(ids).size, ids.length, '招牌 ID 不可重複');
    const counts: Record<string, number> = {
      'naha-airport': 2,
      'makishi-dori': 3,
      'shuri-oldtown': 3,
      'senaga-resort': 3,
    };
    for (const map of OKINAWA_SCENE_MAPS) {
      assert.ok(okinawaSignsForSceneMap(map.id).length >= counts[map.id], `${map.id} 招牌數量不足`);
    }
  });

  it('所有招牌包圍盒互不重疊', () => {
    assert.deepEqual(findOkinawaSignOverlaps(), []);
  });

  it('沒有任何支撐鐵桿貫穿牌面', () => {
    assert.deepEqual(findOkinawaSignPostPierces(), []);
  });

  it('沒有任何建築柱、拱廊柱或雨棚柱插進招牌', () => {
    assert.deepEqual(findOkinawaSignColumnHits(), []);
  });

  it('登記招牌的牌面都有實際寬高，比例不會被拉扁成零厚薄片', () => {
    for (const sign of allOkinawaSigns()) {
      assert.ok(Math.max(sign.width, sign.height) >= 0.7, `${sign.id} 牌面尺寸過小`);
      assert.ok(Math.min(sign.width, sign.height) >= 0.28, `${sign.id} 牌面短邊過窄`);
      assert.ok(sign.thickness > 0, `${sign.id} 牌面缺少厚度`);
    }
  });
});

describe('ゆいレール三座車站站名牌', () => {
  it('站名只有簡潔漢字＋駅，不含冗長平假名', () => {
    assert.deepEqual(
      OKINAWA_RAIL_STATIONS.map((station) => station.nameJa),
      ['那覇空港駅', '牧志駅', '首里駅'],
    );
    for (const station of OKINAWA_RAIL_STATIONS) {
      assert.match(station.nameJa, /^[\u4e00-\u9fff]+駅$/);
      assert.equal(/[\u3040-\u309f]/.test(station.nameJa), false, `${station.id} 站名仍有平假名`);
    }
  });

  it('站名牌與招牌註冊表同名，且寬度夾在兩側雨棚立柱之間', () => {
    const specs = okinawaRailStationSignSpecs();
    for (const station of OKINAWA_RAIL_STATIONS) {
      const spec = specs.find((entry) => entry.id === `rail-station-sign-${station.id}`);
      assert.ok(spec, `${station.id} 缺少站名牌`);
      assert.equal(spec.label, station.nameJa);
      const canopyGap = 2 * (station.platformLength / 2 - 0.16);
      assert.ok(spec.width < canopyGap, `${station.id} 站名牌會蓋到雨棚立柱`);
    }
  });
});

describe('瀬長島右側平原的觀光客', () => {
  it('三位觀光客的散步路線都落在露台右側的開闊石板平原內', () => {
    assert.equal(SENAGA_PLAZA_TOURISTS.length, 3);
    const terraceEastEdge = SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth;
    for (const tourist of SENAGA_PLAZA_TOURISTS) {
      for (const point of [tourist.from, tourist.to]) {
        const distance = Math.hypot(
          point.x - SENAGA_PLAZA_EAST_PLAIN.x,
          point.z - SENAGA_PLAZA_EAST_PLAIN.z,
        );
        assert.ok(distance <= SENAGA_PLAZA_EAST_PLAIN.radius, `${tourist.id} 走出石板平原`);
        assert.ok(point.x > terraceEastEdge, `${tourist.id} 仍擠在左側白色露台內`);
      }
    }
    const walkers = SENAGA_PLAZA_TOURISTS.filter((tourist) => tourist.periodSeconds > 0);
    assert.ok(walkers.length >= 2, '平原上至少要有 2 位悠閒散步的觀光客');
  });
});

describe('沖繩觀光導覽雷達分區清單', () => {
  it('四大分區地圖與場景地圖 ID 一一對應，順序一致', () => {
    assert.deepEqual(
      OKINAWA_RADAR_MAP_ENTRIES.map((entry) => entry.mapId),
      OKINAWA_SCENE_MAPS.map((map) => map.id),
    );
    assert.equal(OKINAWA_RADAR_MAP_ENTRIES.length, 4);
  });

  it('分區名稱涵蓋四座地圖的觀光重點', () => {
    const titles = OKINAWA_RADAR_MAP_ENTRIES.map((entry) => entry.titleZh);
    for (const keyword of ['那霸空港・空港駅', '牧志駅・國際通商店街', '首里駅・首里城公園', '瀬長島・海景露台']) {
      assert.ok(titles.includes(keyword), `導覽雷達缺少「${keyword}」`);
    }
    for (const entry of OKINAWA_RADAR_MAP_ENTRIES) {
      assert.ok(entry.subtitleZh.length > 0 && entry.subtitleEn.length > 0);
    }
  });

  it('面板不再出現舊版大圓盤時代的五大觀光區／竹富島等名稱', () => {
    const panel = read('src/components/islands/okinawa/OkinawaGuideRadar.tsx');
    const copy = read('src/components/islands/okinawa/okinawaCopy.ts');
    const entries = JSON.stringify(OKINAWA_RADAR_MAP_ENTRIES);
    for (const legacy of ['五大觀光區', '竹富島', '南門起點', '中央大道', '東丘高地', '西南海岸']) {
      assert.equal(panel.includes(legacy), false, `導覽雷達面板仍有「${legacy}」`);
      assert.equal(entries.includes(legacy), false, `導覽雷達分區清單仍有「${legacy}」`);
      assert.equal(copy.includes(legacy), false, `導覽雷達文案仍有「${legacy}」`);
    }
    assert.ok(panel.includes('maps') && panel.includes('levels'));
  });
});

describe('本次改動的檔案大小守門', () => {
  it('所有新增與修改的原始碼都維持在 400 行以內', () => {
    const touched = [
      'src/data/okinawa/signRegistry.ts',
      'src/data/okinawa/signRegistrySenaga.ts',
      'src/data/okinawa/senagaPlaza.ts',
      'src/data/okinawa/kokusaiDori.ts',
      'src/data/okinawa/tourZones.ts',
      'src/data/okinawa/worldProps.ts',
      'src/data/okinawaSceneLayout.ts',
      'src/features/okinawa/engine/okinawaSignageAudit.ts',
      'src/features/okinawa/engine/okinawaRadarTargets.ts',
      'src/features/okinawa/engine/okinawaYuiRailLayout.ts',
      'src/features/okinawa/engine/okinawaYuiRailPlatform.ts',
      'src/components/islands/okinawa/OkinawaGuideRadar.tsx',
      'src/components/islands/okinawa/OkinawaIslandPage.tsx',
      'src/components/islands/okinawa/okinawaCopy.ts',
      'src/components/islands/okinawa/okinawaStreetModels.tsx',
      'src/components/islands/okinawa/rail/OkinawaRailStation.tsx',
      'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
      'src/components/islands/okinawa/zones/ShuriStreetZone.tsx',
      'src/components/islands/okinawa/zones/TaketomiBeachZone.tsx',
      'src/components/islands/okinawa/zones/kokusai/KokusaiArcade.tsx',
      'src/components/islands/okinawa/zones/kokusai/KokusaiShopRow.tsx',
      'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
      'src/components/islands/okinawa/zones/shuri/ShuriCastleGates.tsx',
      'src/components/islands/okinawa/zones/shuri/ShuriCastleHall.tsx',
      'src/components/islands/okinawa/zones/shuri/ShuriPlaques.tsx',
      'src/tests/okinawa/okinawaSignageAudit.test.ts',
    ];
    for (const path of touched) {
      const lines = read(path).split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行，超過 400 行上限`);
    }
  });

  it('招牌稽核引擎維持純計算，不引入 three 或 React', () => {
    const audit = read('src/features/okinawa/engine/okinawaSignageAudit.ts');
    assert.equal(/from ['\"]three['\"]/.test(audit), false);
    assert.equal(/from ['\"]react['\"]/.test(audit), false);
    assert.equal(/window\.|document\./.test(audit), false);
  });
});
