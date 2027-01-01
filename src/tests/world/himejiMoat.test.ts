import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import { HIMEJI_BRIDGE, HIMEJI_CASTLE_BASE, HIMEJI_LAWN_Y, HIMEJI_MOAT } from '../../data/world/himejiLayout';
import {
  HIMEJI_BASE_WALK_RADIUS,
  HIMEJI_MOAT_BLOCK_RADIUS,
  himejiBridgeDeckY,
  himejiCastleObstacles,
  himejiMoatBlocksWater,
  himejiOnBridge,
  himejiTerrainHeightAt,
  resolveHimejiMoat,
} from '../../features/world/engine/himejiMoat';
import { himejiMoatedCastleParts } from '../../features/world/engine/himejiParts';
import { islandGroundHeight, islandNpcPosition, islandSpawnPoint, resolveIslandPosition } from '../../components/world/islandLayout';

const ROOT = join(__dirname, '../../..');
function findVerbIsland(): Island {
  const island = islands.find((entry) => entry.landmarkType === 'himeji-castle');
  assert.ok(island, '找不到兵庫縣・姬路島（動詞鍛造島）');
  return island;
}

const verbIsland = findVerbIsland();

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function walkToward(start: [number, number], dir: [number, number], steps: number, step = 0.06): [number, number] {
  let [x, z] = start;
  for (let index = 0; index < steps; index += 1) {
    const move = { x: dir[0] * step, z: dir[1] * step };
    const next = resolveIslandPosition(verbIsland, x + move.x, z + move.z, { includeSpots: true, move });
    x = next.x;
    z = next.z;
  }
  return [x, z];
}

describe('姬路城護城河：水帶封閉、只有朱紅木橋能進城', () => {
  it('水帶範圍與走面高度都對得上資料表', () => {
    assert.equal(himejiTerrainHeightAt(0, 6.5), HIMEJI_LAWN_Y);
    assert.equal(himejiTerrainHeightAt(0, 3.4), HIMEJI_BRIDGE.deckY);
    assert.equal(himejiTerrainHeightAt(0, 1.2), HIMEJI_CASTLE_BASE.topY);
    assert.equal(himejiTerrainHeightAt(2, 2), HIMEJI_LAWN_Y);
  });

  it('木橋橋面由外圍草地連續爬升，沒有突然跳高', () => {
    let previous = himejiBridgeDeckY(HIMEJI_BRIDGE.outerZ);
    assert.equal(previous, HIMEJI_LAWN_Y);
    for (let z = HIMEJI_BRIDGE.outerZ; z >= HIMEJI_BRIDGE.innerZ; z -= 0.02) {
      const current = himejiBridgeDeckY(z);
      assert.ok(current >= previous - 1e-9, '橋面高度必須單調不降');
      assert.ok(current - previous < 0.02, '每一步的高度差必須連續');
      previous = current;
    }
    assert.equal(himejiBridgeDeckY(HIMEJI_BRIDGE.innerZ), HIMEJI_BRIDGE.deckY);
  });

  it('護城河整圈不可踏入，只有橋面中央走道例外', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.12) {
      for (const radius of [3.0, 3.6, 4.2, 4.8]) {
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        if (himejiOnBridge(x, z)) continue;
        assert.equal(himejiMoatBlocksWater(x, z), true, `水帶 (${x.toFixed(2)}, ${z.toFixed(2)}) 應封閉`);
      }
    }
    assert.equal(himejiMoatBlocksWater(0, 3.4), false);
    assert.equal(himejiOnBridge(0, 3.4), true);
    assert.equal(himejiOnBridge(1.6, 3.4), false);
  });

  it('落水會被推回最近的岸（石垣基座頂或外圍石堤）', () => {
    const inner = resolveHimejiMoat(0.9, 2.4);
    assert.equal(himejiMoatBlocksWater(inner.x, inner.z), false);
    assert.ok(Math.hypot(inner.x, inner.z) <= HIMEJI_BASE_WALK_RADIUS + 1e-6);
    const outer = resolveHimejiMoat(2.4, 4.0);
    assert.equal(himejiMoatBlocksWater(outer.x, outer.z), false);
    assert.ok(Math.hypot(outer.x, outer.z) >= HIMEJI_MOAT_BLOCK_RADIUS - 1e-6);
  });

  it('沿著橋面一路走進城，繞開橋面就會被石堤擋在外面', () => {
    const spawn = islandSpawnPoint(verbIsland.radius ?? 3.5);
    const throughBridge = walkToward(spawn, [0, -1], 220);
    assert.ok(
      Math.hypot(throughBridge[0], throughBridge[1]) <= HIMEJI_BASE_WALK_RADIUS + 0.35,
      `走木橋必須能上石垣基座（實際半徑 ${Math.hypot(throughBridge[0], throughBridge[1]).toFixed(2)}）`,
    );
    const offBridge = walkToward([2.6, spawn[1]], [0, -1], 220);
    assert.ok(
      Math.hypot(offBridge[0], offBridge[1]) > HIMEJI_MOAT.innerRadius,
      '不走木橋就只能停在護城河外岸，不能踩進水裡',
    );
  });

  it('通行解析不會把玩家丟進水裡（整圈取樣）', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.09) {
      for (const radius of [2.4, 3.2, 4.0, 4.9]) {
        const point = resolveIslandPosition(verbIsland, Math.cos(angle) * radius, Math.sin(angle) * radius, { includeSpots: true });
        assert.equal(himejiMoatBlocksWater(point.x, point.z), false);
      }
    }
  });

  it('天守、導覽人偶與三個打卡點都不在護城河水帶裡', () => {
    for (const obstacle of himejiCastleObstacles()) {
      assert.equal(himejiMoatBlocksWater(obstacle.x, obstacle.z), false);
    }
    const guide = islandNpcPosition(verbIsland.radius ?? 3.5, verbIsland);
    assert.equal(himejiMoatBlocksWater(guide[0], guide[1]), false);
    assert.equal(himejiOnBridge(guide[0], guide[1]), false, '導覽人偶不能站在橋頭');
    for (const spot of verbIsland.spots) {
      assert.equal(himejiMoatBlocksWater(spot.offset[0], spot.offset[1]), false, `${spot.id} 不能落在水裡`);
    }
    const spawn = islandSpawnPoint(verbIsland.radius ?? 3.5);
    assert.equal(himejiMoatBlocksWater(spawn[0], spawn[1]), false);
    assert.equal(islandGroundHeight(verbIsland, spawn[0], spawn[1]), HIMEJI_LAWN_Y);
  });

  it('水帶比草地高、橋面比水面高，層次不會顛倒', () => {
    assert.ok(HIMEJI_MOAT.waterY > HIMEJI_LAWN_Y, '水面要高於草地才看得到');
    assert.ok(HIMEJI_BRIDGE.deckY > HIMEJI_MOAT.waterY, '橋面必須跨過水面');
    assert.equal(HIMEJI_CASTLE_BASE.topY, HIMEJI_BRIDGE.deckY, '橋尾與石垣基座頂要等高，走上去才不會落差');
    assert.ok(HIMEJI_MOAT.innerRadius < HIMEJI_MOAT.outerRadius);
    assert.ok(HIMEJI_MOAT.bankRadius > HIMEJI_MOAT.outerRadius, '石堤要收在水帶外緣之外');
  });

  it('護城河與木橋的幾何全部來自共用片段清單（不是一顆顆 mesh）', () => {
    const parts = himejiMoatedCastleParts();
    assert.ok(parts.length <= 40, `片段種類過多：${parts.length}`);
    const totalPoses = parts.reduce((sum, group) => sum + group.poses.length, 0);
    assert.ok(totalPoses >= 60, '石堤／橋板／欄杆柱必須以大量重複量體呈現');
    const landmark = read('src/components/world/scenes/landmarks/himeji.tsx');
    assert.match(landmark, /DistrictInstancedBatch/);
    assert.match(landmark, /himejiMoatedCastleParts/);
    const world = read('src/components/world/scenes/WorldLandmarks.tsx');
    assert.match(world, /case 'himeji-castle': return <HimejiMoatedCastleLandmark night=\{night\} \/>;/);
    assert.ok(HIMEJI_MOAT.waterColor === '#5BA4B5', '護城河要用指定的清澈水色');
  });
});
