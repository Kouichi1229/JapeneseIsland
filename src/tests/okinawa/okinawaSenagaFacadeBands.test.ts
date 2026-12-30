import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  SENAGA_FACADE_BANDS,
  SENAGA_FACADE_YAW,
} from '@/data/okinawa/senagaFacade';
import {
  SENAGA_CLUSTER,
  SENAGA_DECK,
  senagaLevelY,
} from '@/data/okinawa/senagaTerrace';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const TERRACES = 'src/components/islands/okinawa/zones/senaga/SenagaTerraces.tsx';
const FACADE = 'src/components/islands/okinawa/zones/senaga/SenagaFacade.tsx';
const WEST_X = SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth;
const EAST_X = SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth;
const SEA_Z = SENAGA_DECK.z - SENAGA_DECK.depth / 2;

describe('瀬長島白色建築藍色腰線：只允許水平、貼牆、對齊樓板', () => {
  it('側牆腰線的高度對齊各樓層樓板，且不斜切', () => {
    for (const level of [1, 2, 3] as const) {
      const sideBands = SENAGA_FACADE_BANDS.filter((band) => band.id.startsWith(`facade-band-level${level}-`));
      assert.equal(sideBands.length, 2, `Lv.${level} 應有東西兩側腰線`);
      for (const band of sideBands) {
        const offset = senagaLevelY(level) - band.y;
        assert.ok(offset >= 0 && offset <= 0.1, `${band.id} 未對齊 Lv.${level} 樓板（差 ${offset}m）`);
        assert.ok(band.yaw === SENAGA_FACADE_YAW.west || band.yaw === SENAGA_FACADE_YAW.east);
      }
    }
  });

  it('腰線沿牆面全寬走，端點不超出牆面邊緣', () => {
    for (const band of SENAGA_FACADE_BANDS) {
      assert.ok(band.length > 0, `${band.id} 長度為零`);
      if (band.id.startsWith('facade-band-level')) {
        assert.equal(band.length, SENAGA_CLUSTER.platformDepth, `${band.id} 未沿側牆全長`);
        assert.ok(band.x === WEST_X || band.x === EAST_X, `${band.id} 沒有貼在側牆上`);
      }
    }
    const sea = SENAGA_FACADE_BANDS.find((band) => band.id === 'facade-band-sea');
    assert.ok(sea, '缺少海側腰線');
    assert.equal(sea!.length, SENAGA_DECK.halfWidth * 2, '海側腰線未沿背牆全寬');
    assert.equal(sea!.x, SENAGA_CLUSTER.centerX);
    assert.equal(sea!.z, SEA_Z);
    assert.equal(sea!.yaw, SENAGA_FACADE_YAW.sea);
    assert.ok(SENAGA_DECK.y - sea!.y <= 0.1, '海側腰線未對齊頂樓樓板');
  });

  it('腰線元件只用水平 box，不再有任何斜切旋轉', () => {
    const facade = read(FACADE);
    assert.match(facade, /rotation=\{\[0, band\.yaw, 0\]\}/, '腰線只能繞 Y 軸轉向，不得傾斜');
    assert.match(facade, /<boxGeometry args=\{\[band\.length, 0\.09, 0\.06\]\}/, '腰線必須是細長水平方塊');
  });

  it('屋頂望遠鏡與遮陽傘不再出現藍色斜線或藍色圓框', () => {
    const binocular = read('src/components/islands/okinawa/zones/senaga/SenagaCoinBinocular.tsx');
    assert.equal(/M\.aegean/.test(binocular), false, '望遠鏡鏡身不得使用藍色斜線');
    const terraces = read(TERRACES);
    assert.equal(/torusGeometry[^\n]*M\.aegean/.test(terraces), false, '遮陽傘不得留下藍色圓框');
  });

  it('樓梯不再保留懸空斜線扶手', () => {
    const terraces = read(TERRACES);
    assert.equal(/stair-rail/.test(terraces), false, '樓梯斜線扶手必須整組刪除');
    assert.equal(/Math\.atan2\(SENAGA_CLUSTER\.levelRise/.test(terraces), false, '不得留下斜向扶手角度');
    assert.equal(/rotation=\{\[-Math\.atan2/.test(terraces), false, '不得留下斜切旋轉');
  });
});
