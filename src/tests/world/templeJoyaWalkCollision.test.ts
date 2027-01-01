import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEMPLE_JOYA_DECK,
  TEMPLE_JOYA_DECK_PATH,
  TEMPLE_JOYA_LOWER_STAIRS,
  TEMPLE_JOYA_UPPER,
  TEMPLE_JOYA_UPPER_GATE_Z,
  TEMPLE_JOYA_UPPER_RIM,
  TEMPLE_JOYA_UPPER_STAIRS,
  TEMPLE_JOYA_WALK_BLOCKS,
  TEMPLE_JOYA_WALK_LAYOUT,
  TEMPLE_JOYA_WALK_SURFACE,
} from '@/data/culture/templeJoyaWalkPlan';
import {
  insideTempleJoyaWalkIsland,
  resolveTempleJoyaWalk,
  templeJoyaWalkBlocked,
  templeJoyaWalkHeightAt,
  templeJoyaWalkable,
} from '@/features/world/engine/templeJoyaWalk';

const ROOT = join(__dirname, '../../..');
const LANDMARK = 'src/components/world/scenes/landmarks/templeJoya.tsx';
const PARTS = 'src/components/world/scenes/landmarks/templeJoyaParts.tsx';

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** 取出 `const NAME = { x0: ..., x1: ... }` 這種矩形常值。 */
function rectConstant(source: string, name: string): { x0: number; x1: number; z0: number; z1: number } {
  const match = source.match(new RegExp(`const ${name} = \\{([^}]+)\\}`));
  assert.ok(match, `縮圖找不到 ${name}`);
  const body = match[1];
  const value = (key: string) => {
    const found = body.match(new RegExp(`${key}:\\s*(-?[\\d.]+)`));
    assert.ok(found, `${name}.${key} 缺少數值`);
    return Number(found[1]);
  };
  return { x0: value('x0'), x1: value('x1'), z0: value('z0'), z1: value('z1') };
}

function numberConstant(source: string, name: string): number {
  const match = source.match(new RegExp(`const ${name} = (-?[\\d.]+)`));
  assert.ok(match, `縮圖找不到 ${name}`);
  return Number(match[1]);
}

/** 取出某個元件外層 group 的擺位與縮放。 */
function wrapper(source: string, tag: string): { position: number[]; scale: number } {
  const at = source.indexOf(`<${tag}`);
  assert.ok(at > 0, `${tag} 不存在`);
  const before = source.slice(0, at);
  const open = before.lastIndexOf('position={[');
  assert.ok(open > 0, `${tag} 外層沒有擺位`);
  const close = before.indexOf(']', open);
  const position = before.slice(open + 11, close).split(',').map((part) => part.trim());
  const numeric = position.map((part) => {
    if (part === 'UPPER_TOP' || part === 'DECK_TOP') return Number.NaN;
    return Number(part);
  });
  const scaleMatch = before.slice(close).match(/scale=\{(-?[\d.]+)\}/);
  return { position: numeric, scale: scaleMatch ? Number(scaleMatch[1]) : 1 };
}

/** 取出零件檔案裡第一個 boxGeometry 的尺寸（建築量體的底面尺寸）。 */
function firstBoxSize(source: string, component: string): [number, number, number] {
  const start = source.indexOf(`export function ${component}`);
  assert.ok(start > 0, `${component} 不存在`);
  const match = source.slice(start).match(/boxGeometry args=\{\[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]\}/);
  assert.ok(match, `${component} 找不到 boxGeometry`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

const landmark = stripComments(read(LANDMARK));
const parts = stripComments(read(PARTS));

describe('首頁古剎島外部碰撞：資料與 3D 縮圖同步', () => {
  it('走面高度與縮圖的 GRASS_Y／DECK_TOP／UPPER_TOP 完全一致', () => {
    assert.equal(TEMPLE_JOYA_WALK_SURFACE.grassY, numberConstant(landmark, 'GRASS_Y'));
    assert.equal(TEMPLE_JOYA_WALK_SURFACE.deckY, numberConstant(landmark, 'DECK_TOP'));
    assert.equal(TEMPLE_JOYA_WALK_SURFACE.upperY, numberConstant(landmark, 'UPPER_TOP'));
  });

  it('下層庭院、上層平台與兩段石階的座標與縮圖一致', () => {
    assert.deepEqual({ ...TEMPLE_JOYA_DECK }, rectConstant(landmark, 'DECK'));
    assert.deepEqual({ ...TEMPLE_JOYA_UPPER }, rectConstant(landmark, 'UPPER'));
    const deck = TEMPLE_JOYA_DECK;
    const upper = TEMPLE_JOYA_UPPER;
    // 西端上岸石階：x0 = -6.8 → x1 = DECK.x0，z 淨寬 ±1.2。
    assert.equal(TEMPLE_JOYA_LOWER_STAIRS.x1, deck.x0);
    assert.equal(TEMPLE_JOYA_LOWER_STAIRS.x0, -6.8);
    assert.equal(TEMPLE_JOYA_LOWER_STAIRS.z0, -1.2);
    assert.equal(TEMPLE_JOYA_LOWER_STAIRS.z1, 1.2);
    // 庭院 → 上層平台的正面石階：x0 = DECK.x1 → x1 = UPPER.x0。
    assert.equal(TEMPLE_JOYA_UPPER_STAIRS.x0, deck.x1);
    assert.equal(TEMPLE_JOYA_UPPER_STAIRS.x1, upper.x0);
    assert.equal(TEMPLE_JOYA_UPPER_STAIRS.z0, -1.2);
    assert.equal(TEMPLE_JOYA_UPPER_STAIRS.z1, 1.2);
    // 石板參道走廊落在下層庭院正中央。
    assert.ok(TEMPLE_JOYA_DECK_PATH.z0 > deck.z0 && TEMPLE_JOYA_DECK_PATH.z1 < deck.z1);
    assert.equal(TEMPLE_JOYA_DECK_PATH.x0, deck.x0);
    assert.equal(TEMPLE_JOYA_DECK_PATH.x1, deck.x1);
  });

  it('雷門、寶藏門、常香爐、大本堂、鐘樓與五重塔的擺位與縮圖一致', () => {
    const layout = TEMPLE_JOYA_WALK_LAYOUT;
    assert.equal(wrapper(landmark, 'SanmonGate').position[0], layout.sanmon.x);
    assert.equal(wrapper(landmark, 'HozomonGate').position[0], layout.hozomon.x);
    assert.equal(wrapper(landmark, 'CenserStand').position[0], layout.censer.x);
    assert.equal(wrapper(landmark, 'MainHall').position[0], layout.hondo.x);
    assert.equal(wrapper(landmark, 'MainHall').position[2], layout.hondo.z);
    assert.equal(wrapper(landmark, 'BellTower').position[0], layout.bellTower.x);
    assert.equal(wrapper(landmark, 'BellTower').position[2], layout.bellTower.z);
    assert.equal(wrapper(landmark, 'TemplePagoda').position[0], layout.pagoda.x);
    assert.equal(wrapper(landmark, 'TemplePagoda').position[2], layout.pagoda.z);
  });

  it('建築碰撞箱的半寬／半深由縮圖的零件尺寸換算而來', () => {
    const layout = TEMPLE_JOYA_WALK_LAYOUT;
    const hall = firstBoxSize(parts, 'MainHall');
    const hallScale = wrapper(landmark, 'MainHall').scale;
    assert.ok(Math.abs(layout.hondo.halfX - (hall[0] * hallScale) / 2) < 1e-3, '大本堂基壇半寬不符');
    assert.ok(Math.abs(layout.hondo.halfZ - (hall[2] * hallScale) / 2) < 1e-3, '大本堂基壇半深不符');

    const bell = firstBoxSize(parts, 'BellTower');
    const bellScale = wrapper(landmark, 'BellTower').scale;
    assert.ok(Math.abs(layout.bellTower.half - (bell[0] * bellScale) / 2) < 1e-3, '鐘樓基座半寬不符');

    const pagoda = firstBoxSize(parts, 'TemplePagoda');
    const pagodaScale = wrapper(landmark, 'TemplePagoda').scale;
    assert.ok(Math.abs(layout.pagoda.half - (pagoda[0] * pagodaScale) / 2) < 1e-3, '五重塔塔基半寬不符');

    const censer = stripComments(read('src/components/world/scenes/landmarks/templeJoyaAxis.tsx'));
    const censerBlock = censer.slice(censer.indexOf('export function CenserStand'));
    const censerBase = Number(censerBlock.match(/cylinderGeometry args=\{\[-?[\d.]+, (-?[\d.]+)/)![1]);
    const censerScale = wrapper(landmark, 'CenserStand').scale;
    assert.ok(Math.abs(layout.censer.half - censerBase * censerScale) < 1e-3, '常香爐底座半徑不符');
  });

  it('仲見世四座棚架兩兩對稱，擺位與縮圖清單一致', () => {
    const at = landmark.indexOf('<NakamiseStall');
    assert.ok(at > 0);
    const block = landmark.slice(Math.max(0, at - 400), at);
    const stalls = Array.from(block.matchAll(/\[(-?[\d.]+), (-?[\d.]+), (?:0|Math\.PI)\]/g), (match) => [Number(match[1]), Number(match[2])] as const);
    assert.equal(stalls.length, 4);
    assert.deepEqual([...TEMPLE_JOYA_WALK_LAYOUT.nakamise.stalls], stalls);
    // 兩側店鋪對稱（±z），而且全部落在石板參道走廊之外。
    assert.ok(stalls.every(([, z]) => Math.abs(z) > TEMPLE_JOYA_DECK_PATH.z1), '仲見世店鋪不得擋住石板參道');
  });
});

describe('首頁古剎島外部碰撞：建築量體不可穿越', () => {
  it('所有碰撞箱都落在島面之內', () => {
    for (const block of TEMPLE_JOYA_WALK_BLOCKS) {
      for (const x of [block.rect.x0, block.rect.x1]) {
        for (const z of [block.rect.z0, block.rect.z1]) {
          assert.ok(insideTempleJoyaWalkIsland(x, z), `${block.id} 的碰撞箱超出島面`);
        }
      }
      assert.ok(block.rect.x0 < block.rect.x1 && block.rect.z0 < block.rect.z1, `${block.id} 沒有正面積`);
    }
  });

  it('每棟建築（雷門、仲見世、寶藏門、常香爐、大本堂、鐘樓、五重塔）都擋得住玩家', () => {
    const ids = TEMPLE_JOYA_WALK_BLOCKS.map((block) => block.id);
    for (const required of [
      'sanmon-pillar-a', 'sanmon-pillar-b',
      'nakamise-stall-1', 'nakamise-stall-2', 'nakamise-stall-3', 'nakamise-stall-4',
      'hozomon-pillar-a', 'hozomon-pillar-b',
      'censer', 'hondo', 'bell-tower', 'pagoda',
      'deck-edge-north', 'deck-edge-south',
      'upper-edge-north', 'upper-edge-south', 'upper-edge-east',
      'upper-edge-west-north', 'upper-edge-west-south',
    ]) {
      assert.ok(ids.includes(required), `缺少 ${required} 的碰撞箱`);
    }
    for (const block of TEMPLE_JOYA_WALK_BLOCKS.filter((entry) => entry.kind !== 'platform-edge')) {
      const cx = (block.rect.x0 + block.rect.x1) / 2;
      const cz = (block.rect.z0 + block.rect.z1) / 2;
      assert.equal(templeJoyaWalkBlocked(cx, cz), true, `${block.id} 的中心沒有碰撞`);
      assert.equal(templeJoyaWalkable(cx, cz), false, `${block.id} 竟然可以走進去`);
    }
  });

  it('建築四個角落也在碰撞箱裡，玩家不能斜著切進牆角', () => {
    for (const block of TEMPLE_JOYA_WALK_BLOCKS) {
      const inset = 0.02;
      for (const x of [block.rect.x0 + inset, block.rect.x1 - inset]) {
        for (const z of [block.rect.z0 + inset, block.rect.z1 - inset]) {
          assert.equal(templeJoyaWalkBlocked(x, z), true, `${block.id} 的角落可以穿過`);
        }
      }
    }
  });

  it('高台側面是實體牆：從草地往庭院、從庭院往上層平台都上不去', () => {
    // 下層庭院北側與南側（石板參道以外）都是高台邊緣。
    assert.equal(templeJoyaWalkable(-4, 2.4), false, '庭院北側高台邊緣可以走進去');
    assert.equal(templeJoyaWalkable(-4, -2.4), false, '庭院南側高台邊緣可以走進去');
    // 上層平台四周（正面石階開口以外）。
    assert.equal(templeJoyaWalkable(2.0, 3.4), false, '上層平台西側邊緣可以走進去');
    assert.equal(templeJoyaWalkable(5.0, 4.2), false, '上層平台北側邊緣可以走進去');
    assert.equal(templeJoyaWalkable(7.2, 0.4), false, '上層平台東側邊緣可以走進去');
  });
});

describe('首頁古剎島外部走面：石板參道與正面石階', () => {
  it('石板參道走廊整條可走，而且踩在下層庭院高度', () => {
    for (let x = TEMPLE_JOYA_DECK_PATH.x0; x <= TEMPLE_JOYA_DECK_PATH.x1; x += 0.1) {
      assert.equal(templeJoyaWalkable(x, 0), true, `石板參道在 x=${x.toFixed(2)} 被擋住`);
      assert.equal(templeJoyaWalkHeightAt(x, 0), TEMPLE_JOYA_WALK_SURFACE.deckY);
    }
  });

  it('兩段正面石階都是連續斜坡，側邊則走不上去', () => {
    const lower = [TEMPLE_JOYA_LOWER_STAIRS.x0, -6.4, -6.0, TEMPLE_JOYA_LOWER_STAIRS.x1]
      .map((x) => templeJoyaWalkHeightAt(x, 0));
    assert.equal(lower[0], TEMPLE_JOYA_WALK_SURFACE.grassY);
    assert.equal(lower[lower.length - 1], TEMPLE_JOYA_WALK_SURFACE.deckY);
    for (let index = 1; index < lower.length; index += 1) {
      assert.ok(lower[index] >= lower[index - 1], '上岸石階高度必須遞增');
    }
    const upper = [TEMPLE_JOYA_UPPER_STAIRS.x0, 1.2, 1.5, TEMPLE_JOYA_UPPER_STAIRS.x1]
      .map((x) => templeJoyaWalkHeightAt(x, 0));
    assert.equal(upper[0], TEMPLE_JOYA_WALK_SURFACE.deckY);
    assert.equal(upper[upper.length - 1], TEMPLE_JOYA_WALK_SURFACE.upperY);
    for (let index = 1; index < upper.length; index += 1) {
      assert.ok(upper[index] >= upper[index - 1], '正面石階高度必須遞增');
    }
    // 石階兩側（|z| > 1.2）不是斜坡：那一帶是島面草地與高台側面，不會跟著石階升高。
    assert.equal(templeJoyaWalkHeightAt(1.2, 2.6), TEMPLE_JOYA_WALK_SURFACE.grassY);
  });

  it('上層平台內部可以自由走動，邊緣牆讓開的正面石階開口是唯一入口', () => {
    assert.equal(templeJoyaWalkable(TEMPLE_JOYA_UPPER.x0 + TEMPLE_JOYA_UPPER_RIM + 0.1, 0), true);
    assert.equal(templeJoyaWalkHeightAt(4.0, -2.4), TEMPLE_JOYA_WALK_SURFACE.upperY);
    // 石階開口正中央可走，開口兩側被邊緣牆封住。
    assert.equal(templeJoyaWalkable(TEMPLE_JOYA_UPPER.x0 + 0.1, 0), true);
    assert.equal(templeJoyaWalkable(TEMPLE_JOYA_UPPER.x0 + 0.1, TEMPLE_JOYA_UPPER_GATE_Z + 0.4), false);
  });

  it('從島西端一路走到上層平台，每一步都踩得到地', () => {
    let x = -9.6;
    let z = 0;
    let height = templeJoyaWalkHeightAt(x, z);
    for (let step = 0; step < 400; step += 1) {
      const next = resolveTempleJoyaWalk(x + 0.08, z);
      assert.equal(templeJoyaWalkable(next.x, next.z), true, `x=${next.x.toFixed(2)} 走到不可站立的位置`);
      const nextHeight = templeJoyaWalkHeightAt(next.x, next.z);
      assert.ok(Math.abs(nextHeight - height) <= 0.06, '每步高度必須連續（石階是斜坡）');
      x = next.x;
      z = next.z;
      height = nextHeight;
      if (x >= 2.9) break;
    }
    assert.ok(x >= 2.9, `角色只走到 x=${x.toFixed(2)}，參道沒有通到上層平台`);
    assert.equal(height, TEMPLE_JOYA_WALK_SURFACE.upperY);
  });
});

describe('首頁古剎島外部碰撞：推開規則', () => {
  it('走進建築會被推回最近的外牆，而且落點一定站得住', () => {
    for (const block of TEMPLE_JOYA_WALK_BLOCKS) {
      const cx = (block.rect.x0 + block.rect.x1) / 2;
      const cz = (block.rect.z0 + block.rect.z1) / 2;
      const resolved = resolveTempleJoyaWalk(cx, cz);
      assert.equal(templeJoyaWalkBlocked(resolved.x, resolved.z), false, `${block.id} 推開後仍在牆裡`);
      assert.ok(insideTempleJoyaWalkIsland(resolved.x, resolved.z), `${block.id} 推開後跑到島外`);
    }
  });

  it('從草地往高台邊緣走，會被擋在牆外不會跳上屋頂', () => {
    let z = 6.4;
    for (let step = 0; step < 40; step += 1) {
      const next = resolveTempleJoyaWalk(-4, z - 0.1);
      z = next.z;
      assert.equal(templeJoyaWalkHeightAt(-4, z), TEMPLE_JOYA_WALK_SURFACE.grassY, '草地一側不該被推上高台');
    }
    assert.ok(z > TEMPLE_JOYA_DECK.z1, '玩家必須停在庭院北側牆外');
  });

  it('島面外緣仍留淨距，角色不會被推到海面上', () => {
    const resolved = resolveTempleJoyaWalk(-30, 0);
    assert.ok(insideTempleJoyaWalkIsland(resolved.x, resolved.z));
    assert.ok(Math.hypot(resolved.x, resolved.z) <= TEMPLE_JOYA_WALK_SURFACE.walkRadius + 1e-9);
  });

  it('隨機取樣一整片島面，推開後的落點全部合法', () => {
    for (let gx = -10; gx <= 10; gx += 0.5) {
      for (let gz = -10; gz <= 10; gz += 0.5) {
        const resolved = resolveTempleJoyaWalk(gx, gz);
        assert.equal(
          templeJoyaWalkable(resolved.x, resolved.z),
          true,
          `(${gx}, ${gz}) 推開後落在不可站立的位置 (${resolved.x.toFixed(2)}, ${resolved.z.toFixed(2)})`,
        );
      }
    }
  });
});
