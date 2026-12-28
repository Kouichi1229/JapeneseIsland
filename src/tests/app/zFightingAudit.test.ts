import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_CANAL_LAYERS } from '@/data/love/island';
import {
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STATION_BASE_GAP,
  OKINAWA_RAIL_STATION_BASE_TOP_Y,
  OKINAWA_RAIL_STATION_SLAB_BOTTOM_Y,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('全站 z-fighting 巡檢：重疊面高度拉開', () => {
  it('車站月台基座頂面低於踏面板底面，兩塊量體不再共面', () => {
    assert.ok(OKINAWA_RAIL_STATION_BASE_GAP >= 0.02, '基座與踏面板淨空不足 2cm');
    assert.ok(OKINAWA_RAIL_STATION_BASE_TOP_Y < OKINAWA_RAIL_STATION_SLAB_BOTTOM_Y);
    assert.ok(OKINAWA_RAIL_STATION_SLAB_BOTTOM_Y < OKINAWA_RAIL_PLATFORM_Y);
    const station = read('src/components/islands/okinawa/rail/OkinawaRailStation.tsx');
    assert.match(station, /OKINAWA_RAIL_STATION_BASE_TOP_Y/);
    assert.match(station, /OKINAWA_RAIL_STATION_SLAB_THICKNESS/);
    assert.equal(/OKINAWA_RAIL_PLATFORM_Y - 0\.11/.test(station), false, '踏面板仍用舊的共面高度');
  });

  it('戀愛島運河水面、木岸、內緣、水光與波紋各層至少相隔 5mm', () => {
    const layer = LOVE_CANAL_LAYERS;
    const waterTop = layer.waterCenterY + 3.0 * layer.waterFlatten;
    const bankTop = layer.bankCenterY + 3.72 * layer.bankFlatten;
    const trimTop = layer.trimCenterY + 3.24 * layer.trimFlatten;
    const sheenTop = layer.sheenCenterY + 3.0 * layer.sheenFlatten;
    const tops = [waterTop, sheenTop, layer.rippleY, bankTop, trimTop];
    for (let index = 1; index < tops.length; index += 1) {
      assert.ok(tops[index] > tops[index - 1], '運河各層高度沒有嚴格遞增');
      assert.ok(tops[index] - tops[index - 1] >= 0.005, `第 ${index} 層間距不足 5mm`);
    }
    assert.ok(waterTop < bankTop && waterTop < trimTop, '水面沒有沉在木岸之下');
    const canal = read('src/components/world/love/lovePropsMarket.tsx');
    assert.match(canal, /LOVE_CANAL_LAYERS/);
    assert.equal(/position=\{\[0, 0\.048, 0\]\}/.test(canal), false, '水體仍使用舊的共面高度');
  });
});
