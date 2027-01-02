import { describe, expect, it, vi } from 'vitest';
import React from 'react';

/**
 * 首頁世界群島街區的 draw call 預算守門測試。
 *
 * 2027-01-01 健檢（`specs/MEMORY_AUDIT.md` 第 5 節）量到 42 個打卡點街區＋12 座島的
 * 環島步道共 4,623 個獨立 mesh。這些靜態裝飾現在全部併進 `InstancedMesh`，
 * 這裡直接渲染整棵街區樹（把批次元件換成計數用的假節點）並要求：
 *   1. 總 draw call 至少下降 60%（4,623 → 1,850 以下）。
 *   2. 沒有任何一個街區超過 230 個繪製物件。
 *   3. 純裝飾街區（如 time-spot-2 町家街）完全沒有殘留的獨立 mesh。
 */

vi.mock('@react-three/fiber', () => ({ useFrame: () => {}, useThree: () => ({ scene: null }), extend: () => {} }));
vi.mock('@/components/world/districts/DistrictInstancedBatch', () => ({
  DistrictInstancedBatch: ({ groups }: { groups: unknown[] }) =>
    React.createElement('x-parts', { 'data-n': String(groups.length) }),
}));
(globalThis as unknown as { React: typeof React }).React = React;

const LEGACY_DRAW_CALLS = 4623;

type Census = { drawCalls: number; meshes: number };

function census(html: string): Census {
  const groups = (html.match(/<x-parts data-n="\d+"/g) ?? [])
    .reduce((sum, tag) => sum + Number(/data-n="(\d+)"/.exec(tag)![1]), 0);
  const meshes = (html.match(/<mesh[ >]/g) ?? []).length;
  return { drawCalls: groups + meshes, meshes };
}

describe('首頁世界群島・街區 draw call 預算', () => {
  it('合併後靜態重複 mesh 至少減少 60%', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { islands } = await import('@/data/islands');
    const { resolveIslandSpots } = await import('@/components/world/islandLayout');
    const { IslandPathwork } = await import('@/components/world/districts/paths');
    const { NATURAL_SPOT_IDS, isNaturalIsland } = await import('@/components/world/nightLighting');
    const { renderFoundationDistrict } = await import('@/components/world/districts/foundationDistricts');
    const { renderModifierDistrict } = await import('@/components/world/districts/modifierDistricts');
    const { renderTenseDistrict } = await import('@/components/world/districts/tenseDistricts');
    const { renderExpressionDistrict } = await import('@/components/world/districts/expressionDistricts');
    const { renderMasteryDistrict } = await import('@/components/world/districts/masteryDistricts');
    const { renderTateyamaDistrict } = await import('@/components/world/districts/tateyamaDistricts');
    const renderers = [
      renderTateyamaDistrict,
      renderFoundationDistrict,
      renderModifierDistrict,
      renderTenseDistrict,
      renderExpressionDistrict,
      renderMasteryDistrict,
    ];

    const spotIds = new Set<string>();
    for (const island of islands) for (const spot of island.spots) spotIds.add(spot.id);

    let total = 0;
    const perDistrict: Array<[string, Census]> = [];
    for (const id of spotIds) {
      for (const render of renderers) {
        const element = render(id, false);
        if (!element) continue;
        const result = census(renderToStaticMarkup(element));
        total += result.drawCalls;
        perDistrict.push([id, result]);
        break;
      }
    }

    const pathworkIslands = islands.filter((item) => {
      if (item.landmarkType === 'love-island' || item.landmarkType === 'vocab-rpg') return false;
      if (['shrine-goshuin', 'temple-joya', 'japan-map', 'fuji-shrine', 'knowledge-island', 'energy-dome'].includes(item.landmarkType)) return false;
      return !['kana-island', 'keigo-island', 'conjecture-island', 'voice-island'].includes(item.id);
    });
    for (const item of pathworkIslands) {
      const spots = resolveIslandSpots(item);
      const naturalSpotIds = isNaturalIsland(item.id) ? new Set(item.spots.map((spot) => spot.id)) : NATURAL_SPOT_IDS;
      const html = renderToStaticMarkup(React.createElement(IslandPathwork, {
        radius: item.radius ?? 3.5,
        spots,
        naturalSpotIds,
      } as never));
      total += census(html).drawCalls;
    }

    expect(perDistrict.length).toBeGreaterThanOrEqual(40);
    expect(pathworkIslands.length).toBeGreaterThanOrEqual(10);
    expect(total).toBeLessThanOrEqual(Math.floor(LEGACY_DRAW_CALLS * 0.4));

    const worst = perDistrict.reduce((max, [, result]) => Math.max(max, result.drawCalls), 0);
    expect(worst).toBeLessThanOrEqual(230);
  });

  it('純裝飾街區沒有任何殘留的獨立 mesh', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { renderTenseDistrict } = await import('@/components/world/districts/tenseDistricts');
    const { renderModifierDistrict } = await import('@/components/world/districts/modifierDistricts');
    for (const id of ['time-spot-2', 'reason-spot-2', 'adj-spot-2']) {
      const element = renderTenseDistrict(id, false) ?? renderModifierDistrict(id, false);
      expect(element).not.toBeNull();
      const html = renderToStaticMarkup(element!);
      expect((html.match(/<mesh[ >]/g) ?? []).length, `${id} 仍有獨立 mesh`).toBe(0);
      expect((html.match(/<group[ >]/g) ?? []).length).toBeLessThanOrEqual(2);
    }
  });
});
