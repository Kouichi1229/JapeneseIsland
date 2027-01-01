import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEMPLE_BELL_TOWER,
  TEMPLE_CENSER,
  TEMPLE_HONDO,
  TEMPLE_ISLAND,
  TEMPLE_MAIN_PATH,
  TEMPLE_NOKYOSHO,
  TEMPLE_SANMON,
} from '@/data/culture/templeIsland';
import {
  SENSOJI_HONDO_ROOF,
  SENSOJI_HOZOMON,
  SENSOJI_NAKAMISE_SHOPS,
  SENSOJI_PAGODA,
  SENSOJI_PINES,
  SENSOJI_SHOP_PROFILE,
} from '@/data/culture/templeSensojiPlan';
import { TEMPLE_STEP_ANCHORS } from '@/data/culture/templePilgrimage';
import { templeIslandWalkable } from '@/features/culture/temple/engine/templeIslandWalk';

const ROOT = join(__dirname, '../../..');
const SCENE_DIR = join(ROOT, 'src/components/islands/temple-joya/scene');
const AXIS_Z = 5;

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function sceneFile(name: string): string {
  return readFileSync(join(SCENE_DIR, name), 'utf8');
}

/** 大燈籠：頂端必須緊貼門楣下緣，且下緣要高於角色身高（走過去不會撞到）。 */
function lanternTightUnder(lanternTopY: number, lintelY: number, lintelHeight: number, height: number) {
  assert.equal(lanternTopY, lintelY - lintelHeight / 2);
  assert.ok(lanternTopY - height > 1.5, '燈籠下緣要高於角色身高');
}

describe('淺草寺 1:1 中軸線：空間結構', () => {
  it('雷門 → 仲見世通 → 寶藏門 → 常香爐 → 大本堂沿 +X 筆直排列，全部落在同一條中軸線上', () => {
    const hondoFront = TEMPLE_HONDO.stairs.x0;
    assert.ok(TEMPLE_SANMON.x < SENSOJI_HOZOMON.x, '雷門必須在寶藏門之前');
    assert.ok(SENSOJI_HOZOMON.x < TEMPLE_CENSER.x, '常香爐在寶藏門之後的廣場');
    assert.ok(TEMPLE_CENSER.x < hondoFront, '常香爐在大本堂石階之前');
    assert.equal(TEMPLE_SANMON.z, AXIS_Z);
    assert.equal(SENSOJI_HOZOMON.z, AXIS_Z);
    assert.equal(TEMPLE_CENSER.z, AXIS_Z);
    assert.equal((TEMPLE_HONDO.body.z0 + TEMPLE_HONDO.body.z1) / 2, AXIS_Z);
  });

  it('仲見世通四座棚架店鋪沿中軸線左右對稱，且全部落在石板參道走廊之外', () => {
    assert.equal(SENSOJI_NAKAMISE_SHOPS.length, 4);
    const north = SENSOJI_NAKAMISE_SHOPS.filter((shop) => shop.z < AXIS_Z);
    const south = SENSOJI_NAKAMISE_SHOPS.filter((shop) => shop.z > AXIS_Z);
    assert.equal(north.length, 2);
    assert.equal(south.length, 2);
    for (const shop of north) {
      const mirror = south.find((entry) => entry.x === shop.x);
      assert.ok(mirror, `${shop.id} 缺少對稱的南側店鋪`);
      assert.equal(shop.z - AXIS_Z, AXIS_Z - mirror.z, '兩側店鋪與中軸線等距');
      assert.equal(mirror.facing, Math.PI);
      assert.equal(shop.facing, 0);
    }
    for (const shop of SENSOJI_NAKAMISE_SHOPS) {
      const z0 = shop.z - shop.depth / 2;
      const z1 = shop.z + shop.depth / 2;
      assert.ok(z1 < TEMPLE_MAIN_PATH.z0 || z0 > TEMPLE_MAIN_PATH.z1, `${shop.id} 擋住參道`);
      assert.ok(z0 > TEMPLE_ISLAND.minZ && z1 < TEMPLE_ISLAND.maxZ);
    }
    assert.ok(SENSOJI_SHOP_PROFILE.eaveOverhang > 0, '屋簷必須出挑蓋住柱腳');
    assert.ok(SENSOJI_SHOP_PROFILE.eaveY > SENSOJI_SHOP_PROFILE.counterHeight, '屋簷要高於櫃檯');
  });

  it('石板參道是一整片連續平面，止於大本堂石階前，不會插進台階', () => {
    assert.ok(TEMPLE_MAIN_PATH.x1 <= TEMPLE_HONDO.stairs.x0, '參道不得伸進石階範圍');
    assert.ok(TEMPLE_MAIN_PATH.x0 >= TEMPLE_ISLAND.minX);
    assert.ok(TEMPLE_MAIN_PATH.z0 < TEMPLE_MAIN_PATH.z1);
  });

  it('雷門與寶藏門的大燈籠都緊貼門楣下緣，沒有一顆懸空的球', () => {
    lanternTightUnder(
      TEMPLE_SANMON.lanternTopY,
      TEMPLE_SANMON.lintelY,
      TEMPLE_SANMON.lintelHeight,
      TEMPLE_SANMON.lanternHeight,
    );
    lanternTightUnder(
      SENSOJI_HOZOMON.lanternTopY,
      SENSOJI_HOZOMON.lintelY,
      SENSOJI_HOZOMON.lintelHeight,
      SENSOJI_HOZOMON.lanternHeight,
    );
  });

  it('大本堂木柱坐在 0.45m 基壇上、柱頂撐住下簷，上簷再往上收成金色屋脊', () => {
    const podium = TEMPLE_HONDO.podium.height;
    assert.ok(SENSOJI_HONDO_ROOF.columnCount >= 4, '正面要有一排木柱');
    assert.ok(SENSOJI_HONDO_ROOF.lowerEaveY > podium + SENSOJI_HONDO_ROOF.columnHeight);
    assert.ok(SENSOJI_HONDO_ROOF.upperEaveY > SENSOJI_HONDO_ROOF.lowerEaveY);
    assert.ok(SENSOJI_HONDO_ROOF.ridgeY > SENSOJI_HONDO_ROOF.upperEaveY);
    assert.ok(SENSOJI_HONDO_ROOF.lowerEaveOverhang > 0 && SENSOJI_HONDO_ROOF.upperEaveOverhang > 0);
  });

  it('五重塔五層塔簷逐層內縮、塔剎坐在最上層塔簷上，塔基貼地', () => {
    assert.equal(SENSOJI_PAGODA.tierCount, 5);
    assert.ok(SENSOJI_PAGODA.plinthHeight > 0);
    assert.ok(SENSOJI_PAGODA.tierInset > 0, '塔身必須逐層內縮');
    assert.ok(SENSOJI_PAGODA.eaveOverhang > 0, '塔簷必須出挑蓋住塔身');
    assert.ok(SENSOJI_PAGODA.sorinHeight > 0);
    const topTierWidth = SENSOJI_PAGODA.baseWidth - (SENSOJI_PAGODA.tierCount - 1) * SENSOJI_PAGODA.tierInset;
    assert.ok(topTierWidth > 0, '最上層塔身不能被內縮吃光');
    assert.ok(SENSOJI_PAGODA.sorinJewels >= 3);
  });

  it('松樹林全部落在島台內、不擋參道，且是圓潤樹冠而不是尖刺', () => {
    assert.ok(SENSOJI_PINES.length >= 12, '島嶼四周要有一圈松樹');
    for (const pine of SENSOJI_PINES) {
      assert.ok(pine.x > TEMPLE_ISLAND.minX && pine.x < TEMPLE_ISLAND.maxX);
      assert.ok(pine.z > TEMPLE_ISLAND.minZ && pine.z < TEMPLE_ISLAND.maxZ);
      assert.ok(pine.radius > 0);
    }
    const grove = sceneFile('TemplePineGrove.tsx');
    assert.match(grove, /icosahedronGeometry/, '松樹要用圓潤樹冠');
    assert.equal(/coneGeometry/.test(grove), false, '不得再出現錐狀尖刺');
    assert.match(grove, /SENSOJI_PINES/);
  });
});

describe('淺草寺 1:1 中軸線：零穿模與零浮空', () => {
  it('五步感應圈都踩得到，而且都在中軸線動線上', () => {
    for (const [id, anchor] of Object.entries(TEMPLE_STEP_ANCHORS)) {
      assert.ok(templeIslandWalkable(anchor.x, anchor.z), `${id} 的感應圈踩不到`);
    }
  });

  it('3D 元件一律讀資料層尺寸，不在元件內硬寫座標', () => {
    const parts: Array<[string, RegExp]> = [
      ['TempleSanmon.tsx', /TEMPLE_SANMON/],
      ['TempleHozomon.tsx', /SENSOJI_HOZOMON/],
      ['TempleNakamise.tsx', /SENSOJI_NAKAMISE_SHOPS/],
      ['TempleHondo.tsx', /SENSOJI_HONDO_ROOF/],
      ['TemplePagoda.tsx', /SENSOJI_PAGODA/],
      ['TemplePineGrove.tsx', /SENSOJI_PINES/],
    ];
    for (const [name, pattern] of parts) {
      assert.match(sceneFile(name), pattern, `${name} 沒有讀資料層尺寸`);
    }
  });

  it('淺草建築群把雷門、仲見世通、寶藏門、大本堂、鐘樓、五重塔與松樹林全部掛上', () => {
    // 四座古剎整組切換後，淺草的中軸線量體收斂在 `AsakusaTempleGroup`；
    // 島台、參道、常香爐與納經所是四座古剎共用的參拜設施，仍掛在場景層。
    const asakusa = sceneFile('AsakusaTempleGroup.tsx');
    for (const part of [
      'TempleNakamise', 'TempleSanmon', 'TempleHozomon', 'TempleBellTower',
      'TempleHondo', 'TemplePagoda', 'TemplePropField',
    ]) {
      assert.ok(asakusa.includes(`<${part}`), `淺草建築群缺少 ${part}`);
    }
    const scene = sceneFile('TempleIslandScene.tsx');
    for (const part of ['TempleIslandPlatform', 'TempleStonePath', 'TempleCenser', 'TempleNokyosho', 'AsakusaTempleGroup']) {
      assert.ok(scene.includes(`<${part}`), `古剎場景缺少 ${part}`);
    }
    assert.match(sceneFile('TemplePropField.tsx'), /<TemplePineGrove \/>/);
  });

  it('已清除 AI 雜亂物件：沒有錐狀尖刺、沒有浮動白牌、沒有舊版常綠樹', () => {
    const files = readdirSync(SCENE_DIR).filter((name) => name.endsWith('.tsx'));
    // 常香爐的爐蓋與僧侶的斗笠是合理的錐體零件，其餘量體一律不得用錐體堆尖刺。
    const spiky = files.filter((name) => /coneGeometry/.test(sceneFile(name))
      && !['TempleCenser.tsx', 'TempleMonk.tsx'].includes(name));
    assert.deepEqual(spiky, [], '屋頂與樹冠不得再用錐體堆出尖刺');
    const floatingLabels = ['TempleSanmon.tsx', 'TempleHozomon.tsx', 'TempleNakamise.tsx', 'TemplePagoda.tsx', 'TemplePineGrove.tsx']
      .filter((name) => sceneFile(name).includes('<Html'));
    assert.deepEqual(floatingLabels, [], '中軸線建築本體不得再掛浮動文字牌');
    const scene = read('src/components/islands/temple-joya/scene/TemplePropField.tsx');
    assert.equal(scene.includes('InstancedEvergreens'), false, '舊版錐狀常綠樹必須移除');
  });

  it('所有量體與道具都貼在島面上（沒有任何負高度或懸空基底）', () => {
    const plan = read('src/data/culture/templeSensojiPlan.ts');
    assert.equal(/y:\s*-/.test(plan), false, '資料層不得出現負高度');
    const pagoda = sceneFile('TemplePagoda.tsx');
    assert.match(pagoda, /position=\{\[0, G\.plinthHeight \/ 2, 0\]\}/, '塔基必須從地面往上長');
    const sanmon = sceneFile('TempleSanmon.tsx');
    assert.match(sanmon, /S\.baseHeight \/ 2/, '雷門柱腳必須坐在石基座上');
    const hozomon = sceneFile('TempleHozomon.tsx');
    assert.match(hozomon, /H\.baseHeight \/ 2/, '寶藏門柱腳必須坐在石基座上');
  });

  it('建築量體互不相交：鐘樓出簷不會插進大本堂飛簷，五重塔不壓本堂', () => {
    const boxes: Array<{ name: string; x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }> = [];
    const add = (name: string, cx: number, cz: number, w: number, d: number, y0: number, y1: number) => {
      boxes.push({ name, x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0, y1 });
    };
    // 雷門：門面沿 Z 展開，X 向只有門柱與屋簷的厚度。
    add(
      'sanmon',
      TEMPLE_SANMON.x,
      TEMPLE_SANMON.z,
      TEMPLE_SANMON.baseRadius * 4 + 1.2,
      TEMPLE_SANMON.pillarZ * 2 + 2.4,
      TEMPLE_SANMON.roofY,
      TEMPLE_SANMON.roofY + 0.9,
    );
    // 寶藏門拆兩段：門柱帶（下半）與屋簷帶（上半），柱間本來就是通道。
    add('hozomon-pillars', SENSOJI_HOZOMON.x, SENSOJI_HOZOMON.z,
      SENSOJI_HOZOMON.baseRadius * 2 + 0.1, SENSOJI_HOZOMON.pillarZ * 2 + 0.4, 0, SENSOJI_HOZOMON.lowerRoofY);
    add('hozomon-roofs', SENSOJI_HOZOMON.x, SENSOJI_HOZOMON.z,
      SENSOJI_HOZOMON.roofDepth, SENSOJI_HOZOMON.roofLength,
      SENSOJI_HOZOMON.lowerRoofY - 0.1, SENSOJI_HOZOMON.upperRoofY + 0.4);
    add('hondo', (TEMPLE_HONDO.body.x0 + TEMPLE_HONDO.body.x1) / 2, (TEMPLE_HONDO.body.z0 + TEMPLE_HONDO.body.z1) / 2,
      TEMPLE_HONDO.body.x1 - TEMPLE_HONDO.body.x0 + 1.4, TEMPLE_HONDO.body.z1 - TEMPLE_HONDO.body.z0 + 1.4, 0, 5.2);
    add('bellTower', (TEMPLE_BELL_TOWER.platform.x0 + TEMPLE_BELL_TOWER.platform.x1) / 2,
      (TEMPLE_BELL_TOWER.platform.z0 + TEMPLE_BELL_TOWER.platform.z1) / 2,
      TEMPLE_BELL_TOWER.platform.x1 - TEMPLE_BELL_TOWER.platform.x0 + TEMPLE_BELL_TOWER.eaveOverhangX * 2,
      TEMPLE_BELL_TOWER.platform.z1 - TEMPLE_BELL_TOWER.platform.z0 + TEMPLE_BELL_TOWER.eaveOverhangZ * 2,
      TEMPLE_BELL_TOWER.roofY, TEMPLE_BELL_TOWER.roofY + 0.6);
    add('pagoda', SENSOJI_PAGODA.x, SENSOJI_PAGODA.z, SENSOJI_PAGODA.baseWidth + 0.9, SENSOJI_PAGODA.baseWidth + 0.9, 0, 7.5);
    add('censer', TEMPLE_CENSER.x, TEMPLE_CENSER.z, TEMPLE_CENSER.baseRadius * 2, TEMPLE_CENSER.baseRadius * 2, 0, 2);
    add('nokyosho', (TEMPLE_NOKYOSHO.body.x0 + TEMPLE_NOKYOSHO.body.x1) / 2,
      (TEMPLE_NOKYOSHO.body.z0 + TEMPLE_NOKYOSHO.body.z1) / 2,
      TEMPLE_NOKYOSHO.body.x1 - TEMPLE_NOKYOSHO.body.x0 + 0.9,
      TEMPLE_NOKYOSHO.body.z1 - TEMPLE_NOKYOSHO.body.z0 + 0.8, 0, 3);

    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        // 同一棟建築拆出來的分段（`hozomon-pillars` / `hozomon-roofs`）本來就相連。
        if (a.name.split('-')[0] === b.name.split('-')[0]) continue;
        const overlapX = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
        const overlapZ = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
        const overlapY = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        assert.equal(
          overlapX > 0.01 && overlapZ > 0.01 && overlapY > 0.01,
          false,
          `${a.name} 與 ${b.name} 量體相交（${overlapX.toFixed(2)}×${overlapZ.toFixed(2)}×${overlapY.toFixed(2)}）`,
        );
      }
    }
  });
});
