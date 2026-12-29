import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OKINAWA_STATIC_BENCH_SPOTS } from '@/data/okinawa/benchSpots';
import { SENAGA_PROPS } from '@/data/okinawa/worldProps';
import { SENAGA_CLUSTER_PALMS } from '@/data/okinawa/senagaTerrace';
import { SENAGA_PLAZA_FOUNTAIN_PALMS } from '@/data/okinawa/senagaPlazaDecor';
import {
  SENAGA_COAST_BOARDWALK_PALMS,
  SENAGA_COAST_BOARDWALK_WIDTH,
} from '@/data/okinawa/senagaPlazaAvenue';
import { meadowScatterPositions } from '@/features/okinawa/engine/okinawaGroundBlend';
import { RESORT_MEADOW_AVOID } from '@/features/okinawa/engine/okinawaResortMeadow';
import { distanceToSenagaCoastBoardwalk } from '@/features/okinawa/engine/okinawaSenagaBoardwalk';

const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');
const read = (path: string) => stripComments(readFileSync(path, 'utf8'));

/** 座椅淨空：任何花叢都要離椅子 2.2m 以上。 */
const SEAT_CLEARANCE = 2.2;
/** 木棧道淨空：板面半寬＋1.2m 之內不得有草叢或植物。 */
const BOARDWALK_PLANT_CLEARANCE = SENAGA_COAST_BOARDWALK_WIDTH / 2 + 1.2;

const SENAGA_SEATS = OKINAWA_STATIC_BENCH_SPOTS.filter((seat) => seat.zoneId === 'senagajima');
/** 兩個草地散佈種子（地表與廣場）實際長出來的花草。 */
const MEADOW_POINTS = [
  ...meadowScatterPositions(517, 22, 10, 21, RESORT_MEADOW_AVOID),
  ...meadowScatterPositions(921, 16, 11, 21, RESORT_MEADOW_AVOID),
];
const FLOWERS = [
  ...SENAGA_PROPS.hibiscus.map((prop, index) => ({ id: `senaga-hibiscus-${index}`, x: prop.x, z: prop.z })),
  ...MEADOW_POINTS
    .filter((point) => point.kind === 'flower')
    .map((point, index) => ({ id: `meadow-flower-${index}`, x: point.x, z: point.z })),
];
const PLANTS = [
  ...MEADOW_POINTS.map((point, index) => ({ id: `meadow-${index}`, x: point.x, z: point.z })),
  ...SENAGA_PROPS.palms.map((prop, index) => ({ id: `senaga-palm-${index}`, x: prop.x, z: prop.z })),
  ...SENAGA_PROPS.hibiscus.map((prop, index) => ({ id: `senaga-hibiscus-${index}`, x: prop.x, z: prop.z })),
  ...SENAGA_CLUSTER_PALMS.map((prop, index) => ({ id: `cluster-palm-${index}`, x: prop.x, z: prop.z })),
  ...SENAGA_PLAZA_FOUNTAIN_PALMS.map((prop, index) => ({ id: `fountain-palm-${index}`, x: prop.x, z: prop.z })),
  ...SENAGA_COAST_BOARDWALK_PALMS.map((prop, index) => ({ id: `boardwalk-palm-${index}`, x: prop.x, z: prop.z })),
];

describe('瀬長島：椅子上不長花叢', () => {
  it('每一張木椅／石椅／桌椅組四周 2.2m 內都沒有花叢', () => {
    assert.ok(SENAGA_SEATS.length >= 30, '座椅清冊沒有收齊瀬長島的椅子');
    for (const flower of FLOWERS) {
      for (const seat of SENAGA_SEATS) {
        const distance = Math.hypot(seat.x - flower.x, seat.z - flower.z);
        assert.ok(
          distance >= SEAT_CLEARANCE,
          `${flower.id}（${flower.x.toFixed(2)}, ${flower.z.toFixed(2)}）離 ${seat.id} 只有 ${distance.toFixed(2)}m`,
        );
      }
    }
  });

  it('紅瓦涼亭的木桌椅與遮陽傘座不再種任何花叢', () => {
    const decor = read('src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx');
    assert.equal(/Hibiscus/.test(decor), false, '涼亭／花圃還在種花叢');
    assert.match(decor, /SeasidePavilion/);
    assert.match(decor, /pavilion-bench/);
  });
});

describe('瀬長島：木棧道板面不長植物', () => {
  it('所有草叢與植物都退到板面半寬＋1.2m 之外', () => {
    for (const plant of PLANTS) {
      const distance = distanceToSenagaCoastBoardwalk(plant.x, plant.z);
      assert.ok(
        distance >= BOARDWALK_PLANT_CLEARANCE,
        `${plant.id}（${plant.x.toFixed(2)}, ${plant.z.toFixed(2)}）離木棧道中心線只有 ${distance.toFixed(2)}m`,
      );
    }
  });

  it('木棧道木板表面與邊緣整條乾淨（中心線沿線沒有任何植物）', () => {
    const deckHalfWidth = SENAGA_COAST_BOARDWALK_WIDTH / 2;
    for (const plant of PLANTS) {
      assert.ok(distanceToSenagaCoastBoardwalk(plant.x, plant.z) > deckHalfWidth, `${plant.id} 長在木板上`);
    }
  });

  it('兩處草地散佈都使用同一份避讓清單（含每一張椅子的避讓圈）', () => {
    const mapGround = read('src/components/islands/okinawa/zones/okinawaMapGround.tsx');
    const plaza = read('src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx');
    assert.match(mapGround, /RESORT_MEADOW_AVOID/);
    assert.match(plaza, /RESORT_MEADOW_AVOID/);
    const meadow = read('src/features/okinawa/engine/okinawaResortMeadow.ts');
    assert.match(meadow, /SENAGA_SEAT_MEADOW_AVOID/);
    assert.match(meadow, /OKINAWA_STATIC_BENCH_SPOTS/);
  });
});
