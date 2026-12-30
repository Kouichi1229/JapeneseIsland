import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OKINAWA_STATIC_BENCH_SPOTS } from '@/data/okinawa/benchSpots';
import { SENAGA_TERRACE_GARDENS } from '@/data/okinawa/senagaFacade';
import {
  SENAGA_TERRACE_BLOCK_FOOTPRINT,
  SENAGA_PLANTS,
  findSenagaBoardwalkPlantHits,
  findSenagaPlantStructureHits,
  senagaPlantClearanceReport,
  senagaTerraceStructureBoxes,
} from '@/features/okinawa/engine/okinawaSenagaPlantClearance';
import { SENAGA_COAST_BOARDWALK_SAMPLES } from '@/features/okinawa/engine/okinawaSenagaBoardwalk';

const read = (path: string) => readFileSync(path, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

describe('瀬長島植物排除區：自動掃描交集數必須為 0', () => {
  it('掃描報告：建築／樓梯／露台／步道交集 0 株，木道板面 0 株', () => {
    const report = senagaPlantClearanceReport();
    assert.ok(report.plantCount > 0, '掃描不到任何植物，清單接錯');
    assert.deepEqual(
      report.structureHits,
      [],
      `植物與建築碰撞盒相交 ${report.structureHits.length} 處：${report.structureHits
        .map((hit) => `${hit.plantId}→${hit.hitId}`)
        .join(', ')}`,
    );
    assert.deepEqual(
      report.boardwalkHits,
      [],
      `木道板面／欄杆內側長出 ${report.boardwalkHits.length} 株植物`,
    );
  });

  it('碰撞盒涵蓋三層平台、三段石階、頂樓平台與全部店家', () => {
    const boxes = senagaTerraceStructureBoxes();
    const ids = new Set(boxes.map((box) => box.id));
    for (const level of [1, 2, 3]) {
      assert.ok(ids.has(`senaga-terrace-level-${level}`), `缺第 ${level} 層平台碰撞盒`);
      assert.ok(ids.has(`senaga-terrace-stairs-${level - 1}`), `缺第 ${level - 1} 段石階碰撞盒`);
    }
    assert.ok(ids.has('senaga-terrace-deck'), '缺頂樓觀景平台碰撞盒');
    assert.ok(boxes.some((box) => box.id.startsWith('senaga-shop-')), '缺店家碰撞盒');
    for (const box of boxes) {
      assert.ok(box.minX < box.maxX && box.minZ < box.maxZ, `${box.id} 碰撞盒無效`);
    }
  });

  it('每一株植物都只在排除區外：逐株掃描結果全數通過', () => {
    const boxes = senagaTerraceStructureBoxes();
    for (const plant of SENAGA_PLANTS) {
      assert.deepEqual(
        findSenagaPlantStructureHits([plant], boxes),
        [],
        `${plant.id}（${plant.x.toFixed(2)}, ${plant.z.toFixed(2)}）壓進建築`,
      );
      assert.deepEqual(findSenagaBoardwalkPlantHits([plant]), [], `${plant.id} 長在木道上`);
    }
  });

  it('木道沿線取樣點上沒有任何植物（板面、板縫與欄杆內側）', () => {
    assert.ok(SENAGA_COAST_BOARDWALK_SAMPLES.length > 10);
    for (const sample of SENAGA_COAST_BOARDWALK_SAMPLES) {
      for (const plant of SENAGA_PLANTS) {
        assert.ok(
          Math.hypot(plant.x - sample.x, plant.z - sample.z) > 0.775,
          `${plant.id} 落在木道取樣點 (${sample.x.toFixed(2)}, ${sample.z.toFixed(2)}) 的板面上`,
        );
      }
    }
  });

  it('牆角花圃的棕櫚樹種在地面、貼牆但不卡進建築', () => {
    assert.ok(SENAGA_TERRACE_GARDENS.length >= 2, '前後左右都要有花圃與貼牆棕櫚');
    for (const garden of SENAGA_TERRACE_GARDENS) {
      const palm = SENAGA_PLANTS.find((plant) => plant.id === `${garden.id}-palm`);
      assert.ok(palm, `${garden.id} 沒有登記棕櫚樹`);
      const outsideFootprint = garden.x < SENAGA_TERRACE_BLOCK_FOOTPRINT.minX
        || garden.x > SENAGA_TERRACE_BLOCK_FOOTPRINT.maxX
        || garden.z < SENAGA_TERRACE_BLOCK_FOOTPRINT.minZ
        || garden.z > SENAGA_TERRACE_BLOCK_FOOTPRINT.maxZ;
      assert.equal(outsideFootprint, true, `${garden.id} 壓在建築外框內`);
      assert.ok(garden.bedHeight > 0 && garden.bedHeight < 0.4, '花圃必須是地面矮台');
    }
  });

  it('植物淨空引擎保持純計算，3D 場景與測試共用同一份座標', () => {
    const engine = read('src/features/okinawa/engine/okinawaSenagaPlantClearance.ts');
    assert.equal(/from 'three'|from 'react'/.test(engine), false, '淨空引擎不可引入 three 或 React');
    const zone = read('src/components/islands/okinawa/zones/SenagajimaZone.tsx');
    assert.match(zone, /SENAGA_PROPS\.palms\.map/);
    const facade = read('src/components/islands/okinawa/zones/senaga/SenagaFacade.tsx');
    assert.match(facade, /SENAGA_TERRACE_GARDENS\.map/);
    const seats = OKINAWA_STATIC_BENCH_SPOTS.filter((seat) => seat.zoneId === 'senagajima');
    assert.ok(seats.length > 0);
  });
});
