import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_GROUND_BASE_Y,
  OKINAWA_GROUND_LAYER_CLEARANCE,
  OKINAWA_GROUND_PLAZA_Y,
  OKINAWA_ROAD_MARKING_Y,
  OKINAWA_ROAD_POLYGON_OFFSET_FACTOR,
  OKINAWA_ROAD_SURFACE_Y,
  OKINAWA_SIDEWALK_TOP_Y,
} from '@/features/okinawa/engine/okinawaGroundLayers';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const KOKUSAI_ROAD = 'src/components/islands/okinawa/zones/kokusai/KokusaiRoad.tsx';
const MAP_GROUND = 'src/components/islands/okinawa/zones/okinawaMapGround.tsx';
const PALETTE = 'src/components/islands/okinawa/zones/okinawaPalette.ts';

describe('国際通り 馬路分層與 Z-fighting 修復', () => {
  it('地面、柏油、標線與人行道嚴格分層且保有淨空', () => {
    assert.equal(OKINAWA_GROUND_BASE_Y, 0);
    assert.ok(OKINAWA_ROAD_SURFACE_Y > OKINAWA_GROUND_BASE_Y + OKINAWA_GROUND_LAYER_CLEARANCE);
    assert.ok(OKINAWA_ROAD_MARKING_Y > OKINAWA_ROAD_SURFACE_Y + OKINAWA_GROUND_LAYER_CLEARANCE);
    assert.ok(OKINAWA_SIDEWALK_TOP_Y > OKINAWA_ROAD_SURFACE_Y + OKINAWA_GROUND_LAYER_CLEARANCE);
    assert.ok(OKINAWA_GROUND_PLAZA_Y > OKINAWA_GROUND_BASE_Y);
    assert.ok(OKINAWA_GROUND_PLAZA_Y < OKINAWA_ROAD_SURFACE_Y);
    assert.equal(OKINAWA_ROAD_POLYGON_OFFSET_FACTOR, -1);
  });

  it('柏油馬路、雙黃線、車道邊線與斑馬線都引用同一組分層常數', () => {
    const road = stripComments(read(KOKUSAI_ROAD));
    assert.ok(/OKINAWA_ROAD_SURFACE_Y/.test(road), '柏油路面必須使用分層常數');
    assert.ok(/OKINAWA_ROAD_MARKING_Y/.test(road), '標線與斑馬線必須使用分層常數');
    assert.ok(/OKINAWA_SIDEWALK_TOP_Y/.test(road), '人行道高度必須使用分層常數');
    assert.equal(/position=\{\[0, 0\.006,/.test(road), false, '柏油路面不得再貼在 0.006 共面高度');
    assert.equal(/position=\{\[[^\]]*0\.014/.test(road), false, '標線不得再貼在 0.014');
    assert.equal(/position=\{\[[^\]]*0\.018/.test(road), false, '斑馬線不得再貼在 0.018');
    assert.ok(/material=\{M\.asphalt\}/.test(road));
  });

  it('国際通り不再鋪設與柏油共面的米白色底板', () => {
    const ground = stripComments(read(MAP_GROUND));
    assert.ok(/map\.id !== 'makishi-dori'/.test(ground), '国際通りの地圖必須跳過中央米白廣場');
    assert.ok(/OKINAWA_GROUND_PLAZA_Y/.test(ground), '廣場高度必須引用分層常數');
    assert.equal(/position=\{\[0, 0\.006, 0\]\}/.test(ground), false, '地圖中央不得再有 0.006 的共面底板');
  });

  it('道路標線材質開啟 polygonOffset，永遠畫在柏油之上', () => {
    const palette = read(PALETTE);
    const markingLines = palette.split('\n').filter((line) => /roadLine:|crosswalk:/.test(line));
    assert.equal(markingLines.length, 2);
    for (const line of markingLines) {
      assert.ok(/polygonOffset: true/.test(line), `標線材質沒有開啟 polygonOffset：${line.trim()}`);
      assert.ok(/polygonOffsetFactor: -1/.test(line), `標線材質深度偏移不是 -1：${line.trim()}`);
    }
  });

  it('分層常數檔案維持純計算，不引入 three／React', () => {
    const source = stripComments(read('src/features/okinawa/engine/okinawaGroundLayers.ts'));
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(source), false);
  });
});
