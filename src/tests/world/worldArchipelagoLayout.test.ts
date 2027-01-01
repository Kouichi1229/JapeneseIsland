import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { islandBridges, islands } from '@/data/islands';
import {
  DIRECT_ENTER_ISLAND_IDS,
  ISLAND_HITBOX_SCALE,
  WORLD_FUTURE_EXPANSION_SLOTS,
  WORLD_ISLAND_POSITIONS,
} from '@/data/worldArchipelagoLayout';
import { islandRegionCounts } from '@/features/world/islandCatalog';
import { translate } from '@/i18n/translate';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;

const byId = new Map(islands.map((island) => [island.id, island]));

function adjacency(ids: readonly string[]): Map<string, Set<string>> {
  const allowed = new Set(ids);
  const graph = new Map(ids.map((id) => [id, new Set<string>()]));
  for (const [a, b] of islandBridges) {
    if (!allowed.has(a) || !allowed.has(b)) continue;
    graph.get(a)!.add(b);
    graph.get(b)!.add(a);
  }
  return graph;
}

function connected(ids: readonly string[]): boolean {
  const graph = adjacency(ids);
  const start = ids[0];
  const seen = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift()!;
    for (const next of graph.get(current) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen.size === ids.length;
}

function bridgeCount(ids: readonly string[]): number {
  const allowed = new Set(ids);
  return islandBridges.filter(([a, b]) => allowed.has(a) && allowed.has(b)).length;
}

describe('世界群島 24 島四大海域重排', () => {
  it('全站共 24 座島，分類為基礎 4／語意 10／文化體驗 6／秘境 4', () => {
    assert.equal(islands.length, 24);
    assert.deepEqual(islandRegionCounts(), { foundation: 4, semantic: 10, culture: 6, secret: 4 });
    assert.equal(byId.get('vocab-rpg-island')?.region, 'secret');
    assert.deepEqual(
      islands.filter((island) => island.region === 'secret').map((island) => island.id).sort(),
      ['karaoke-island', 'okinawa-island', 'photogenic-canal-island', 'vocab-rpg-island'],
    );
    assert.deepEqual(
      islands.filter((island) => island.region === 'culture').map((island) => island.id).sort(),
      ['japan-geography', 'knowledge-island', 'love-island', 'shrine-goshuin', 'temple-joya', 'traditional-crafts'],
    );
  });

  it('所有島嶼都坐落海平面 y = 0，且座標配置與單一來源一致', () => {
    for (const island of islands) {
      assert.equal(island.position[1], 0, `${island.id} 不在海平面`);
      assert.deepEqual(island.position, WORLD_ISLAND_POSITIONS[island.id], `${island.id} 座標未同步`);
    }
  });

  it('島嶼包圍圈互不重疊，保留清楚航道', () => {
    for (let i = 0; i < islands.length; i += 1) {
      for (let j = i + 1; j < islands.length; j += 1) {
        const a = islands[i];
        const b = islands[j];
        const distance = Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]);
        const clearance = (a.radius ?? 3.5) + (b.radius ?? 3.5);
        assert.ok(distance > clearance, `${a.id} 與 ${b.id} 包圍圈重疊（${distance.toFixed(2)} ≤ ${clearance}）`);
      }
    }
  });

  it('預留右側下方與左側外側擴充水域，且目前沒有島嶼佔用', () => {
    for (const slot of Object.values(WORLD_FUTURE_EXPANSION_SLOTS)) {
      for (const island of islands) {
        const distance = Math.hypot(island.position[0] - slot[0], island.position[2] - slot[2]);
        assert.ok(distance > 30, `擴充水域 ${slot.join(',')} 被 ${island.id} 佔用`);
      }
    }
  });
});

describe('四大海域木橋拓撲', () => {
  it('基礎 4 島以 3 座木橋串成一條入門航線', () => {
    const ids = ['kana-island', 'particle-island', 'verb-island', 'adjective-island'];
    assert.equal(bridgeCount(ids), 3);
    assert.equal(connected(ids), true);
  });

  it('語意 10 島以 9 座木橋串成雙排 S 型島鏈，並由主木橋銜接基礎島鏈', () => {
    const ids = islands.filter((island) => island.region === 'semantic').map((island) => island.id);
    assert.equal(ids.length, 10);
    assert.equal(bridgeCount(ids), 9);
    assert.equal(connected(ids), true);
    assert.ok(islandBridges.some(([a, b]) => a === 'particle-island' && b === 'voice-island'));
  });

  it('文化體驗四島（神社／古剎／地理／職人）以三座木橋串成一線', () => {
    const ids = ['shrine-goshuin', 'temple-joya', 'japan-geography', 'traditional-crafts'];
    assert.equal(bridgeCount(ids), 3);
    assert.equal(connected(ids), true);
    assert.ok(islandBridges.some(([a, b]) => a === 'shrine-goshuin' && b === 'temple-joya'));
  });

  it('秘境與戀愛心動島維持無橋，透過點擊直接進島', () => {
    for (const id of ['vocab-rpg-island', 'love-island', 'okinawa-island', 'photogenic-canal-island', 'karaoke-island']) {
      assert.equal(islandBridges.flat().includes(id), false, `${id} 不應有木橋`);
    }
    assert.deepEqual([...DIRECT_ENTER_ISLAND_IDS].sort(), ['love-island', 'vocab-rpg-island']);
    assert.ok(ISLAND_HITBOX_SCALE >= 1.3);
  });
});

describe('英文版底部導覽分類精簡', () => {
  it('Foundation／Semantic／Culture／Secret 與 Hide 均為英文且無中文殘留', () => {
    const cases: [string, string][] = [
      ['基礎', 'Foundation'],
      ['語意', 'Semantic'],
      ['文化體驗', 'Culture'],
      ['秘境', 'Secret'],
      ['收合', 'Hide'],
    ];
    for (const [source, expected] of cases) {
      const english = translate('en', source);
      assert.equal(english, expected);
      assert.equal(HAN.test(english), false, `${source} 仍有中文殘留`);
    }
  });
});

describe('本次新增與修改檔案規模', () => {
  it('所有新增／修改的程式與模型檔案皆 ≤ 400 行', () => {
    const files = [
      'src/data/worldArchipelagoLayout.ts',
      'src/data/islands.ts',
      'src/data/vocabRpg/island.ts',
      'src/data/love/island.ts',
      'src/components/layout/IslandQuickNav.tsx',
      'src/components/world/scenes/landmarks/loveIsland.tsx',
      'src/components/world/scenes/landmarks/vocabAdventureIsland.tsx',
      'src/components/world/scenes/WorldIslands.tsx',
      'src/components/world/scenes/WorldLandmarks.tsx',
      'src/features/onboarding/recommendPath.ts',
      'src/i18n/content/islands.en.ts',
    ];
    const over = files
      .map((path) => ({ path, lines: readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });
});
