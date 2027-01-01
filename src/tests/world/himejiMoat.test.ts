import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import {
  HIMEJI_BRIDGE,
  HIMEJI_CASTLE_BASE,
  HIMEJI_CASTLE_CENTER,
  HIMEJI_LAWN_Y,
  HIMEJI_MOAT,
  HIMEJI_PLATFORM_RISE,
} from '../../data/world/himejiLayout';
import {
  HIMEJI_BASE_WALK_RADIUS,
  HIMEJI_MOAT_BLOCK_RADIUS,
  himejiBridgeCorridor,
  himejiBridgeDeckY,
  himejiBridgeHeightAt,
  himejiCastleObstacles,
  himejiMoatBlocksWater,
  himejiOnBridge,
  himejiTerrainHeightAt,
  resolveHimejiMoat,
} from '../../features/world/engine/himejiMoat';
import { himejiMoatedCastleParts } from '../../features/world/engine/himejiParts';
import { islandGroundHeight, islandNpcPosition, islandSpawnPoint, islandObstacles, resolveIslandPosition } from '../../components/world/islandLayout';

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

/** 一小步一小步地走，並記錄整段路徑的高度跳動。 */
function walk(start: [number, number], dir: [number, number], steps: number, step = 0.06) {
  let [x, z] = start;
  let previousY = islandGroundHeight(verbIsland, x, z);
  let maxJump = 0;
  const path: Array<[number, number, number]> = [[x, z, previousY]];
  for (let index = 0; index < steps; index += 1) {
    const move = { x: dir[0] * step, z: dir[1] * step };
    const next = resolveIslandPosition(verbIsland, x + move.x, z + move.z, { includeSpots: true, move });
    x = next.x;
    z = next.z;
    const y = islandGroundHeight(verbIsland, x, z);
    maxJump = Math.max(maxJump, Math.abs(y - previousY));
    previousY = y;
    path.push([x, z, y]);
  }
  return { x, z, y: previousY, maxJump, path };
}

describe('姬路城護城河：水帶封閉、朱紅木橋雙向通行', () => {
  it('水帶範圍與走面高度都對得上資料表', () => {
    assert.equal(himejiTerrainHeightAt(0, 8.2), HIMEJI_LAWN_Y);
    assert.equal(himejiTerrainHeightAt(0, 2.0), HIMEJI_BRIDGE.deckY);
    assert.equal(himejiTerrainHeightAt(0, 1.2), HIMEJI_CASTLE_BASE.topY);
    assert.equal(himejiTerrainHeightAt(4, 2), HIMEJI_LAWN_Y);
    assert.equal(HIMEJI_BRIDGE.deckY, HIMEJI_LAWN_Y + HIMEJI_PLATFORM_RISE);
  });

  it('築城整組已後移：橋頭退到後半段，正面留出開闊入口廣場', () => {
    assert.ok(HIMEJI_CASTLE_CENTER[1] < 0, '城郭要往 -Z 後移');
    const bridgeFootZ = HIMEJI_BRIDGE.outerZ + HIMEJI_CASTLE_CENTER[1];
    const spawn = islandSpawnPoint(verbIsland.radius ?? 3.5);
    assert.ok(
      spawn[1] - bridgeFootZ >= 2.5,
      `入口廣場至少要有 2.5m 縱深（目前 ${(spawn[1] - bridgeFootZ).toFixed(2)}m）`,
    );
    assert.equal(islandGroundHeight(verbIsland, spawn[0], spawn[1]), HIMEJI_LAWN_Y);
  });

  it('橋面兩端平滑銜接草地與石垣平台，誤差 < 0.05m', () => {
    assert.equal(himejiBridgeHeightAt(HIMEJI_BRIDGE.rampOuterZ), 0);
    assert.equal(himejiBridgeHeightAt(HIMEJI_BRIDGE.rampInnerZ), HIMEJI_PLATFORM_RISE);
    assert.ok(Math.abs(himejiBridgeHeightAt(HIMEJI_BRIDGE.outerZ) - 0) < 0.05);
    assert.ok(Math.abs(himejiBridgeHeightAt(HIMEJI_BRIDGE.walkInnerZ) - HIMEJI_PLATFORM_RISE) < 0.05);
    assert.equal(himejiBridgeDeckY(HIMEJI_BRIDGE.outerZ), HIMEJI_LAWN_Y);
    assert.equal(himejiBridgeDeckY(HIMEJI_BRIDGE.walkInnerZ), HIMEJI_CASTLE_BASE.topY);
    // 兩端斜率都收斂成 0，走上去不會有稜角，也不會有台階落差。
    const slopeAt = (z: number) => (himejiBridgeHeightAt(z + 0.01) - himejiBridgeHeightAt(z - 0.01)) / 0.02;
    assert.ok(Math.abs(slopeAt(HIMEJI_BRIDGE.rampOuterZ - 0.02)) < 0.04);
    assert.ok(Math.abs(slopeAt(HIMEJI_BRIDGE.rampInnerZ + 0.02)) < 0.04);
  });

  it('木橋橋面由外圍草地連續爬升，沒有突然跳高', () => {
    let previous = himejiBridgeDeckY(HIMEJI_BRIDGE.outerZ);
    assert.equal(previous, HIMEJI_LAWN_Y);
    for (let z = HIMEJI_BRIDGE.outerZ; z >= HIMEJI_BRIDGE.walkInnerZ; z -= 0.02) {
      const current = himejiBridgeDeckY(z);
      assert.ok(current >= previous - 1e-9, '橋面高度必須單調不降');
      assert.ok(current - previous < 0.02, `每一步的高度差必須連續（z=${z.toFixed(2)}）`);
      previous = current;
    }
    assert.equal(himejiBridgeDeckY(HIMEJI_BRIDGE.deckInnerZ), HIMEJI_BRIDGE.deckY);
  });

  it('橋面走廊與石垣平台走面重疊，橋頭沒有走不過去的夾縫', () => {
    const corridorStartZ = HIMEJI_BRIDGE.walkInnerZ;
    assert.ok(
      corridorStartZ < HIMEJI_BASE_WALK_RADIUS,
      `走廊最內側（${corridorStartZ}）必須壓進平台可站半徑（${HIMEJI_BASE_WALK_RADIUS}）`,
    );
    // 從平台中線一路走到橋面：每一個中繼點都必須是合法的站位。
    const centerX = HIMEJI_CASTLE_CENTER[0];
    const centerZ = HIMEJI_CASTLE_CENTER[1];
    for (let localZ = HIMEJI_BASE_WALK_RADIUS; localZ <= HIMEJI_BRIDGE.deckInnerZ; localZ += 0.02) {
      assert.equal(
        himejiMoatBlocksWater(centerX, centerZ + localZ),
        false,
        `平台 → 橋面的銜接處 (z=${localZ.toFixed(2)}) 不可落水`,
      );
    }
    for (let localZ = HIMEJI_BRIDGE.deckInnerZ; localZ <= HIMEJI_BRIDGE.outerZ; localZ += 0.02) {
      assert.equal(himejiOnBridge(centerX, centerZ + localZ), true, `中線 (z=${localZ.toFixed(2)}) 必須在橋面走廊內`);
    }
  });

  it('護城河整圈不可踏入，只有橋面中央走道例外', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.12) {
      for (const radius of [3.4, 3.8, 4.2, 4.7]) {
        const x = HIMEJI_CASTLE_CENTER[0] + Math.cos(angle) * radius;
        const z = HIMEJI_CASTLE_CENTER[1] + Math.sin(angle) * radius;
        if (himejiOnBridge(x, z)) continue;
        assert.equal(himejiMoatBlocksWater(x, z), true, `水帶 (${x.toFixed(2)}, ${z.toFixed(2)}) 應封閉`);
      }
    }
    assert.equal(himejiMoatBlocksWater(0, 3.3), false);
    assert.equal(himejiOnBridge(0, 3.3), true);
    assert.equal(himejiOnBridge(1.6, 3.3), false);
  });

  it('落水會被推回最近的岸（石垣平台頂或外圍石堤）', () => {
    const inner = resolveHimejiMoat(0.9, 0.4);
    assert.equal(himejiMoatBlocksWater(inner.x, inner.z), false);
    const innerLocal = Math.hypot(inner.x - HIMEJI_CASTLE_CENTER[0], inner.z - HIMEJI_CASTLE_CENTER[1]);
    assert.ok(innerLocal <= HIMEJI_BASE_WALK_RADIUS + 1e-6);
    const outer = resolveHimejiMoat(2.4, 2.0);
    assert.equal(himejiMoatBlocksWater(outer.x, outer.z), false);
    const outerLocal = Math.hypot(outer.x - HIMEJI_CASTLE_CENTER[0], outer.z - HIMEJI_CASTLE_CENTER[1]);
    assert.ok(outerLocal >= HIMEJI_MOAT_BLOCK_RADIUS - 1e-6);
  });

  it('走過朱紅木橋進城後，可以順暢沿原路走回入口廣場（雙向都不卡死）', () => {
    const spawn = islandSpawnPoint(verbIsland.radius ?? 3.5);
    const inside = walk(spawn, [0, -1], 200);
    const insideLocal = Math.hypot(inside.x - HIMEJI_CASTLE_CENTER[0], inside.z - HIMEJI_CASTLE_CENTER[1]);
    assert.ok(insideLocal <= HIMEJI_BASE_WALK_RADIUS + 0.1, `走木橋必須能上石垣平台（實際半徑 ${insideLocal.toFixed(2)}）`);
    assert.equal(inside.y, HIMEJI_CASTLE_BASE.topY, '站上平台後腳底必須是平台頂高度');

    const back = walk([inside.x, inside.z], [0, 1], 320);
    const bridgeFootZ = HIMEJI_BRIDGE.outerZ + HIMEJI_CASTLE_CENTER[1];
    assert.ok(
      back.z >= bridgeFootZ + 0.5,
      `回頭必須能走出橋面回到廣場（實際 z=${back.z.toFixed(2)}，橋頭 ${bridgeFootZ.toFixed(2)}）`,
    );
    assert.equal(back.y, HIMEJI_LAWN_Y, '回到廣場後腳底必須是草地高度');
    assert.ok(back.maxJump < 0.05, `整段來回的高度跳動必須 < 0.05m（實際 ${back.maxJump.toFixed(3)}m）`);

    // 來回三趟都要有實際位移，不能在中途被卡死。
    let x = spawn[0];
    let z = spawn[1];
    for (let round = 0; round < 3; round += 1) {
      const inbound = walk([x, z], [0, -1], 200);
      assert.ok(Math.hypot(inbound.x - HIMEJI_CASTLE_CENTER[0], inbound.z - HIMEJI_CASTLE_CENTER[1]) <= HIMEJI_BASE_WALK_RADIUS + 0.1,
        `第 ${round + 1} 趟進城失敗`);
      const outbound = walk([inbound.x, inbound.z], [0, 1], 320);
      assert.ok(outbound.z >= bridgeFootZ + 0.5, `第 ${round + 1} 趟回程失敗（z=${outbound.z.toFixed(2)}）`);
      assert.ok(outbound.maxJump < 0.05, `第 ${round + 1} 趟的高度跳動過大`);
      x = outbound.x;
      z = outbound.z;
    }
  });

  it('橋面走廊上沒有任何橫向碰撞盒（扶手只在兩側，不會擋住去路）', () => {
    const corridor = himejiBridgeCorridor();
    assert.ok(corridor.zMax > corridor.zMin);
    for (const obstacle of islandObstacles(verbIsland, true)) {
      const nearestZ = Math.min(corridor.zMax, Math.max(corridor.zMin, obstacle.z));
      const distance = Math.hypot(obstacle.x - corridor.x, obstacle.z - nearestZ);
      assert.ok(
        distance > obstacle.radius + 0.28,
        `碰撞盒 (${obstacle.x.toFixed(2)}, ${obstacle.z.toFixed(2)}, r=${obstacle.radius}) 壓在木橋走道上`,
      );
    }
  });

  it('通行解析不會把玩家丟進水裡，也不會卡在岸邊（整圈取樣）', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.09) {
      for (const radius of [3.3, 3.9, 4.5, 4.9]) {
        const point = resolveIslandPosition(
          verbIsland,
          HIMEJI_CASTLE_CENTER[0] + Math.cos(angle) * radius,
          HIMEJI_CASTLE_CENTER[1] + Math.sin(angle) * radius,
          { includeSpots: true },
        );
        assert.equal(himejiMoatBlocksWater(point.x, point.z), false);
      }
    }
  });

  it('天守、導覽人偶與三個打卡點都不在護城河水帶裡', () => {
    for (const obstacle of himejiCastleObstacles()) {
      assert.equal(himejiMoatBlocksWater(obstacle.x, obstacle.z), false);
      const local = Math.hypot(obstacle.x - HIMEJI_CASTLE_CENTER[0], obstacle.z - HIMEJI_CASTLE_CENTER[1]);
      assert.ok(local < HIMEJI_BASE_WALK_RADIUS, '天守量體要落在石垣平台上');
    }
    const guide = islandNpcPosition(verbIsland.radius ?? 3.5, verbIsland);
    assert.equal(himejiMoatBlocksWater(guide[0], guide[1]), false);
    assert.equal(himejiOnBridge(guide[0], guide[1]), false, '導覽人偶不能站在橋頭');
    for (const spot of verbIsland.spots) {
      assert.equal(himejiMoatBlocksWater(spot.offset[0], spot.offset[1]), false, `${spot.id} 不能落在水裡`);
    }
    const spawn = islandSpawnPoint(verbIsland.radius ?? 3.5);
    assert.equal(himejiMoatBlocksWater(spawn[0], spawn[1]), false);
  });

  it('水帶比草地高、橋面比水面高，層次不會顛倒', () => {
    assert.ok(HIMEJI_MOAT.waterY > HIMEJI_LAWN_Y, '水面要高於草地才看得到');
    assert.ok(HIMEJI_BRIDGE.deckY > HIMEJI_MOAT.waterY, '橋面必須跨過水面');
    assert.ok(HIMEJI_MOAT.bankTopY > HIMEJI_MOAT.waterY, '石堤要高於水面');
    assert.ok(HIMEJI_BRIDGE.deckY > HIMEJI_MOAT.bankTopY, '橋面要高於石堤才過得去');
    assert.equal(HIMEJI_CASTLE_BASE.topY, HIMEJI_BRIDGE.deckY, '橋尾與石垣平台頂要等高，走上去才不會有落差');
    assert.ok(HIMEJI_CASTLE_BASE.bottomY < HIMEJI_LAWN_Y, '石垣基座要埋進草地，不可懸空');
    assert.ok(HIMEJI_MOAT.innerRadius < HIMEJI_MOAT.outerRadius);
    assert.ok(HIMEJI_MOAT.bankRadius > HIMEJI_MOAT.outerRadius, '石堤要收在水帶外緣之外');
  });

  it('護城河與木橋的幾何全部來自共用片段清單（不是一顆顆 mesh）', () => {
    const parts = himejiMoatedCastleParts();
    assert.ok(parts.length <= 60, `片段種類過多：${parts.length}`);
    const totalPoses = parts.reduce((sum, group) => sum + group.poses.length, 0);
    assert.ok(totalPoses >= 150, '石堤／橋板／欄杆柱／天守量體必須以大量重複量體呈現');
    const landmark = read('src/components/world/scenes/landmarks/himeji.tsx');
    assert.match(landmark, /DistrictInstancedBatch/);
    assert.match(landmark, /himejiMoatedCastleParts/);
    const world = read('src/components/world/scenes/WorldLandmarks.tsx');
    assert.match(world, /case 'himeji-castle': return <HimejiMoatedCastleLandmark night=\{night\} \/>;/);
    assert.equal(HIMEJI_MOAT.waterColor, '#5BA4B5', '護城河要用指定的清澈水色');
  });
});
