import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  OKINAWA_PLANT_FOOTPRINT,
  TAKETOMI_BEACH_PLANTS,
  TAKETOMI_ISLET_PLANTS,
} from '@/data/okinawa/boardwalkPlants';
import {
  OKINAWA_BOARDWALK_PLANT_BUFFER,
  boardwalkPlantClearanceReport,
  distanceToCorridor,
  findBoardwalkPlantHits,
  okinawaBoardwalkCorridors,
  taketomiBoardwalkPlants,
} from '@/features/okinawa/engine/okinawaBoardwalkClearance';
import { SENAGA_PLANTS } from '@/features/okinawa/engine/okinawaSenagaPlantClearance';

const read = (path: string) => readFileSync(path, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

/** 全島木道可見的植物：瀬長島度假區＋星砂海灘／沙洲（花叢、棕櫚、灌木、草）。 */
const allBoardwalkPlants = [
  ...taketomiBoardwalkPlants(),
  ...SENAGA_PLANTS.map((plant) => ({
    id: plant.id,
    kind: 'palm' as const,
    x: plant.x,
    z: plant.z,
    radius: plant.radius,
  })),
];

describe('木道植物淨空：板面＋兩側 0.5m 緩衝帶交集必須為 0', () => {
  it('全島木道清冊涵蓋海岸木棧道、兩段麻繩木道與跨海木橋', () => {
    const ids = okinawaBoardwalkCorridors().map((corridor) => corridor.id).sort();
    assert.deepEqual(ids, [
      'senaga-coast-boardwalk',
      'taketomi-arc-bridge',
      'taketomi-beach-boardwalk',
      'taketomi-islet-boardwalk',
    ]);
    for (const corridor of okinawaBoardwalkCorridors()) {
      assert.ok(corridor.samples.length > 5, `${corridor.id} 取樣點太少`);
      assert.ok(corridor.halfWidth > 0, `${corridor.id} 板面寬度無效`);
    }
    assert.equal(OKINAWA_BOARDWALK_PLANT_BUFFER, 0.5, '兩側緩衝帶必須是 0.5m');
  });

  it('掃描報告：所有植物 × 所有木道，交集 0 株', () => {
    const report = boardwalkPlantClearanceReport(allBoardwalkPlants);
    assert.ok(report.plantCount > 0, '掃描不到任何植物，清冊接錯');
    assert.deepEqual(
      report.hits,
      [],
      `有 ${report.hits.length} 株植物壓在木道上：${report.hits
        .map((hit) => `${hit.plantId}（${hit.plantKind}）→${hit.corridorId} ${hit.distance.toFixed(2)}m < ${hit.clearance.toFixed(2)}m`)
        .join(', ')}`,
    );
    for (const nearest of report.nearest) {
      assert.ok(
        nearest.distance > nearest.clearance,
        `${nearest.corridorId} 最近的一株 ${nearest.plantId} 只有 ${nearest.distance.toFixed(2)}m`,
      );
    }
  });

  it('逐株 × 逐條木道掃描全數通過（含花叢與棕櫚樹冠）', () => {
    const corridors = okinawaBoardwalkCorridors();
    for (const plant of allBoardwalkPlants) {
      for (const corridor of corridors) {
        const clearance = corridor.halfWidth + OKINAWA_BOARDWALK_PLANT_BUFFER + plant.radius;
        const distance = distanceToCorridor(plant.x, plant.z, corridor);
        assert.ok(
          distance > clearance,
          `${plant.id}（${plant.kind}）距 ${corridor.id} 只有 ${distance.toFixed(2)}m，需 > ${clearance.toFixed(2)}m`,
        );
      }
    }
  });

  it('植物清冊涵蓋每一類植物，佔地半徑至少 0.3m', () => {
    for (const kind of ['palm', 'hibiscus', 'pandanus', 'grass', 'flower'] as const) {
      assert.ok(OKINAWA_PLANT_FOOTPRINT[kind] >= 0.3, `${kind} 佔地半徑太小，掃描會漏掉花叢`);
    }
    const kinds = new Set<string>([
      ...TAKETOMI_BEACH_PLANTS.map((plant) => plant.kind),
      ...TAKETOMI_ISLET_PLANTS.map((plant) => plant.kind),
      ...taketomiBoardwalkPlants().map((plant) => plant.kind),
    ]);
    assert.ok(kinds.has('pandanus'), '海灘清冊要保留露兜樹');
    assert.deepEqual(findBoardwalkPlantHits(allBoardwalkPlants), []);
  });

  it('回歸：原本壓在板面上的沙灘紅花灌木與棕櫚都已被刪除', () => {
    const ids = new Set([
      ...TAKETOMI_BEACH_PLANTS.map((plant) => plant.id),
      ...TAKETOMI_ISLET_PLANTS.map((plant) => plant.id),
    ]);
    for (const removed of ['beach-hibiscus-1', 'beach-hibiscus-2', 'beach-hibiscus-3', 'beach-palm-1', 'beach-palm-2', 'beach-pandanus-1']) {
      assert.equal(ids.has(removed), false, `${removed} 仍留在清冊裡，會壓在木道上`);
    }
  });

  it('3D 場景只能從清冊畫植物，元件內不得再寫死植物座標', () => {
    const beach = read('src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx');
    assert.match(beach, /TAKETOMI_BEACH_PLANTS\.map/, '沙灘植物必須由清冊驅動');
    assert.equal(/<Hibiscus position=/.test(beach), false, '沙灘不可再寫死 Hibiscus 座標');
    assert.equal(/<PalmTree position=/.test(beach), false, '沙灘不可再寫死 PalmTree 座標');
    assert.equal(/<PandanusTree position=/.test(beach), false, '沙灘不可再寫死 PandanusTree 座標');
    const islet = read('src/components/islands/okinawa/zones/TaketomiBeachZone.tsx');
    assert.match(islet, /TAKETOMI_ISLET_PLANTS\.map/, '沙洲植物必須由清冊驅動');
    assert.equal(/<Hibiscus position=\{\[/.test(islet), false, '沙洲不可再寫死 Hibiscus 座標');
    const engine = read('src/features/okinawa/engine/okinawaBoardwalkClearance.ts');
    assert.equal(/from 'three'|from 'react'/.test(engine), false, '淨空引擎不可引入 three 或 React');
  });
});
