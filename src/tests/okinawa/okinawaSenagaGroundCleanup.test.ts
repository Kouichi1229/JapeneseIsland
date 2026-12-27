import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { sampleOkinawaRoute } from '@/data/okinawaRoute';
import {
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_TOURISTS,
  isInsideSenagaPlazaFloor,
} from '@/data/okinawa/senagaPlaza';
import { SENAGA_COAST_BOARDWALK } from '@/data/okinawa/senagaPlazaAvenue';
import { SENAGA_CLUSTER } from '@/data/okinawa/senagaTerrace';
import {
  OKINAWA_RESORT_DESTINATION,
  createOkinawaSceneWalkSurface,
  isPointInOkinawaSceneMap,
  okinawaSceneHeightAt,
  okinawaSceneMapSpawn,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  SENAGA_TERRACE_FOOTPRINT,
  isInsideSenagaTerraceFootprint,
  senagaPlazaTouristPoint,
} from '@/features/okinawa/engine/okinawaSenagaGround';
import { okinawaHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';
import { senagaStepCenter } from '@/features/okinawa/engine/okinawaSenagaTerrace';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/** 舊版浮空清單：這些座標以前踩到首里丘陵／首里城正殿的隱形斜坡。 */
const FORMER_FLOATING_POINTS: readonly [number, number][] = [
  [10, -5.5],
  [12, -6],
  [8, -2],
  [0, 1],
  [-2, -1],
  [5, 0],
  [14, -3],
  [9, 10],
];

describe('瀬長島度假區地面：整片廣場與草地嚴格貼地 y = 0', () => {
  it('廣場與外圍草地上每一個取樣點高度都是 0（露台建築外框以外）', () => {
    let sampled = 0;
    for (let x = -20; x <= 17; x += 0.5) {
      for (let z = -10; z <= 20; z += 0.5) {
        if (isInsideSenagaTerraceFootprint(x, z)) continue;
        sampled += 1;
        const height = okinawaSceneHeightAt('senaga-resort', x, z);
        assert.equal(height, 0, `(${x}, ${z}) 仍有隱形高度 ${height}`);
      }
    }
    assert.ok(sampled > 1000, '取樣點太少，測試沒有覆蓋整片草地');
  });

  it('原斜向石板所在的座標網格不再浮空，走過去也不會被隱形牆擋住', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    for (const [x, z] of FORMER_FLOATING_POINTS) {
      assert.equal(surface.heightAt(x, z), 0, `(${x}, ${z}) 仍踩到隱形斜坡`);
      const next = surface.resolve(x, z, x, z + 0.6);
      assert.equal(Number(next.z.toFixed(6)), Number((z + 0.6).toFixed(6)), `(${x}, ${z}) 前方被隱形牆擋住`);
      assert.equal(surface.heightAt(next.x, next.z), 0);
    }
  });

  it('廣場對角線逐格走完：每一步高度都是 0，角色雙腳 100% 貼地', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    const { x, z, width, depth } = SENAGA_PLAZA_EAST_PLAIN;
    const start = { x: x - width / 2 + 1, z: z - depth / 2 + 1 };
    const target = { x: x + width / 2 - 1, z: z + depth / 2 - 1 };
    const steps = 60;
    let current = start;
    for (let step = 1; step <= steps; step += 1) {
      const ratio = step / steps;
      const next = surface.resolve(
        current.x,
        current.z,
        start.x + (target.x - start.x) * ratio,
        start.z + (target.z - start.z) * ratio,
      );
      assert.ok(Math.hypot(next.x - current.x, next.z - current.z) > 1e-6, `第 ${step} 步被擋住`);
      assert.equal(surface.heightAt(next.x, next.z), 0, `第 ${step} 步高度不是 0`);
      current = next;
    }
  });

  it('白色露台建築群本身的石階高度仍然合法保留', () => {
    const heights = Array.from({ length: 12 }, (_, index) => {
      const point = senagaStepCenter(index);
      return okinawaSceneHeightAt('senaga-resort', point.x, point.z);
    });
    assert.deepEqual(heights, [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3]);
    assert.equal(isInsideSenagaTerraceFootprint(SENAGA_CLUSTER.centerX, SENAGA_TERRACE_FOOTPRINT.maxZ - 0.2), true);
  });

  it('首里地圖仍沿用丘陵高度，度假區的修正沒有把別座島的地形拉平', () => {
    assert.ok(okinawaHeightAt(12, -5) > 0);
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', 12, -5), okinawaHeightAt(12, -5));
    assert.ok(Math.abs(okinawaSceneHeightAt('senaga-resort', 12, -5)) === 0);
  });

  it('接駁巴士下車落點仍在度假區的平地與廣場內', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    const landing = okinawaSceneMapSpawn('senaga-resort');
    assert.equal(OKINAWA_RESORT_DESTINATION.kind, 'resort');
    assert.equal(surface.heightAt(landing.x, landing.z), 0);
    assert.ok(Math.abs(landing.x - SENAGA_CLUSTER.centerX) < SENAGA_CLUSTER.halfWidth + 2);
  });
});

describe('瀬長島草地上殘留斜向石板與穿牆步道清除', () => {
  it('整座主島（開放地圖）不再鋪任何斜向石板主幹道方塊', () => {
    const coastal = stripComments(read('src/components/islands/okinawa/okinawaCoastalPath.tsx'));
    assert.equal(/sampleOkinawaRoute/.test(coastal), false, '海岸步道仍在取樣五區動線');
    assert.equal(/ROAD_SAMPLES|ROAD_HALF_WIDTH|ROAD_EDGE_SAMPLES/.test(coastal), false, '石板主幹道方塊仍在');
    assert.equal(/<boxGeometry/.test(coastal), false, '海岸步道不該再有任何矩形石板方塊');
  });

  it('五區動線整條都落在度假區主島的可走範圍內，斜切石板只能整條移除', () => {
    const samples = sampleOkinawaRoute(0.62);
    assert.ok(samples.length > 0);
    const onIsland = samples.filter((point) => isPointInOkinawaSceneMap('senaga-resort', point.x, point.z));
    assert.equal(onIsland.length, samples.length, '動線有點落在島外，過濾方式需要重新評估');
  });

  it('通往木橋的海岸木棧道全程繞開白色露台建築底部與廣場石板，不再穿牆', () => {
    for (let index = 0; index < SENAGA_COAST_BOARDWALK.length - 1; index += 1) {
      const [fromX, fromZ] = SENAGA_COAST_BOARDWALK[index];
      const [toX, toZ] = SENAGA_COAST_BOARDWALK[index + 1];
      const segments = Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / 0.2);
      for (let step = 0; step <= segments; step += 1) {
        const ratio = step / segments;
        const x = fromX + (toX - fromX) * ratio;
        const z = fromZ + (toZ - fromZ) * ratio;
        assert.equal(isInsideSenagaTerraceFootprint(x, z, 0.1), false, `木棧道 (${x.toFixed(2)}, ${z.toFixed(2)}) 穿進露台底部`);
        assert.equal(isInsideSenagaPlazaFloor(x, z, 0.2), false, `木棧道 (${x.toFixed(2)}, ${z.toFixed(2)}) 壓在廣場石板鋪面上`);
      }
    }
    const zone = stripComments(read('src/components/islands/okinawa/zones/SenagajimaZone.tsx'));
    assert.match(zone, /SENAGA_COAST_BOARDWALK/);
    assert.equal(/\[-12\.0, 13\.0\]/.test(zone), false, '舊版斜切進露台的紅磚步道控制點仍存在');
  });

  it('廣場散步遊客的來回軌跡都在單層石板廣場內，問候感應座標同步', () => {
    for (const tourist of SENAGA_PLAZA_TOURISTS) {
      for (const elapsed of [0, 1.5, tourist.periodSeconds / 2, tourist.periodSeconds]) {
        const point = senagaPlazaTouristPoint(tourist, elapsed);
        assert.ok(Math.abs(point.x - SENAGA_PLAZA_EAST_PLAIN.x) <= SENAGA_PLAZA_EAST_PLAIN.width / 2);
        assert.ok(Math.abs(point.z - SENAGA_PLAZA_EAST_PLAIN.z) <= SENAGA_PLAZA_EAST_PLAIN.depth / 2);
      }
    }
  });
});

describe('本次修正檔案規模與分層', () => {
  const files = [
    'src/data/okinawa/passerbyGreetings.ts',
    'src/data/okinawa/senagaPlazaAvenue.ts',
    'src/features/okinawa/engine/okinawaSenagaGround.ts',
    'src/features/okinawa/engine/okinawaWalkSurface.ts',
    'src/features/okinawa/engine/okinawaSceneMaps.ts',
    'src/components/islands/okinawa/okinawaCoastalPath.tsx',
    'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
    'src/components/islands/okinawa/zones/senaga/SenagaPlazaDecor.tsx',
    'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  ];

  it('所有新增與修改的檔案都 ≤ 400 行', () => {
    for (const path of files) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });

  it('度假區地面純計算留在 features/okinawa/engine，不引入 three／React／瀏覽器 API', () => {
    for (const path of files.filter((file) => /src\/(features\/okinawa\/engine|data\/okinawa)\//.test(file))) {
      const source = stripComments(read(path));
      assert.equal(/from\s+['"](three|react|@react-three)/.test(source), false, `${path} 引入 UI 套件`);
      assert.equal(/document\.|localStorage|window\./.test(source), false, `${path} 使用瀏覽器 API`);
    }
  });
});
