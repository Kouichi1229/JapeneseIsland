import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import {
  ACTOR_RADIUS,
  ISLAND_SURFACE_Y,
  islandGroundHeight,
  islandObstacles,
  islandSpawnPoint,
  resolveIslandSpots,
  treeLayout,
} from '@/components/world/islandLayout';
import { poseMatrix } from '@/features/world/engine/districtParts';
import {
  FURANO_BOARDWALK,
  FURANO_CABINS,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_HILLTOP,
  FURANO_HILL_MOUNDS,
  FURANO_LAWN_Y,
  FURANO_LANDSCAPE_AVOID,
  FURANO_POND,
  FURANO_RIDGE,
  FURANO_RIDGE_PEAKS,
  FURANO_SPOT_OFFSETS,
  FURANO_UNITS_PER_METRE,
  cabinMetrics,
  furanoHillHeight,
  furanoIslandObstacles,
  furanoSpotGroundY,
  furanoTerrainHeight,
} from '@/features/world/engine/furanoLayout';
import { furanoLandmarkParts, furanoPondParts, furanoRainbowParts } from '@/features/world/engine/furanoParts';
import { furanoSpotParts } from '@/features/world/engine/furanoClusterParts';
import type { PartGroup } from '@/features/world/engine/districtParts';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const island = islands.find((entry) => entry.id === 'adjective-island')!;
const ISLAND_RADIUS = island.radius ?? 3.5;
const WALK_LIMIT = ISLAND_RADIUS * 0.92;

/** 從 4×4 矩陣取出平移量（`poseMatrix` 的 column-major 排序）。 */
const translationOf = (matrix: readonly number[]) => ({ x: matrix[12], y: matrix[13], z: matrix[14] });
const allPoses = (groups: readonly PartGroup[]) => groups.flatMap((group) => group.poses);

describe('富良野島・波浪緩坡彩虹花海與十勝岳連峰', () => {
  it('花丘從 0m 自然起伏到 1.6m，山頂平台平坦可站立', () => {
    assert.equal(furanoHillHeight(0, -4.8), 1.6);
    assert.equal(furanoHillHeight(0, 0), 0);
    let peak = 0;
    for (let x = -5; x <= 5; x += 0.25) {
      for (let z = -10; z <= 1; z += 0.25) peak = Math.max(peak, furanoHillHeight(x, z));
    }
    assert.ok(Math.abs(peak - 1.6) < 1e-9, `花丘最高點 ${peak}`);
    // 山頂平台（半徑 1.6m）整片同高，展望台與打卡點才放得平。
    for (let angle = 0; angle < Math.PI * 2; angle += 0.2) {
      const x = Math.cos(angle) * 1.5;
      const z = -4.8 + Math.sin(angle) * 1.5;
      assert.equal(furanoHillHeight(x, z), 1.6);
    }
    // 山坡是緩坡：最大坡度低於 30 度。
    const [mound] = FURANO_HILL_MOUNDS;
    const slopeDegrees = (Math.atan2(mound.height, mound.bottomRadius - mound.topRadius) * 180) / Math.PI;
    assert.ok(slopeDegrees < 30, `花丘坡度 ${slopeDegrees.toFixed(1)} 度`);
  });

  it('7 道彩虹花毯全部貼齊坡面高度，沒有任何一段浮空或埋進土裡', () => {
    const bands = furanoRainbowParts();
    assert.equal(bands.length, 2, '花毯與花叢應各合併成 1 個 InstancedMesh');
    const bandPoses = bands[0].poses;
    assert.equal(bandPoses.length, 7 * 4);
    const colors = new Set(bandPoses.map((pose) => pose.color));
    assert.deepEqual([...colors].sort(), ['#5C8A4E', '#7B4B94', '#E06D3B', '#E58A9B', '#E8B838', '#F5F3EE'].sort());
    for (const pose of bandPoses) {
      const { x, y, z } = translationOf(poseMatrix(pose));
      const surface = FURANO_LAWN_Y + furanoHillHeight(x, z);
      assert.ok(Math.abs(y - surface - 0.03) < 1e-6, `花毯段落高度 ${y} 與坡面 ${surface} 不符`);
    }
    // 花叢（168 朵）同樣貼在花毯上。
    assert.equal(bands[1].poses.length, 7 * 4 * 6);
    for (const pose of bands[1].poses) {
      const { x, y, z } = translationOf(poseMatrix(pose));
      assert.ok(Math.abs(y - (FURANO_LAWN_Y + furanoHillHeight(x, z) + 0.1)) < 1e-6);
    }
  });

  it('十勝岳 8 座雪峰全部落在島緣內，且每座山頭都有殘雪', () => {
    assert.equal(FURANO_RIDGE_PEAKS.length, 8);
    for (const peak of FURANO_RIDGE_PEAKS) {
      const reach = Math.hypot(peak.x, peak.z) + peak.baseRadius;
      assert.ok(reach <= ISLAND_RADIUS, `雪峰超出島緣 ${reach.toFixed(2)}`);
      assert.ok(peak.height >= 2.4 && peak.baseRadius >= 1);
    }
    const ridge = furanoLandmarkParts().filter((group) => group.material.color === FURANO_RIDGE.snowColor);
    assert.equal(ridge.length, 1);
    assert.equal(ridge[0].poses.length, 8);
    // 雪冠必須落在峰頂，且比岩面略大 4% 才不會與岩錐共面閃爍。
    ridge[0].poses.forEach((pose, index) => {
      const scale = pose.scale as readonly [number, number, number];
      const peak = FURANO_RIDGE_PEAKS[index];
      assert.ok(Math.abs(scale[0] - peak.baseRadius * FURANO_RIDGE.snowRatio * 1.04) < 1e-9);
    });
  });
});

describe('富良野島・森林精靈露台（針葉林 ＋ 架高木棧道 ＋ 尖頂小木屋）', () => {
  it('四間小木屋山牆 100% 封閉、屋簷向下包覆牆體、基座深嵌地面', () => {
    assert.equal(FURANO_CABINS.length, 4);
    for (const cabin of [...FURANO_CABINS, FURANO_FARM.barn, FURANO_HILLTOP.hut]) {
      const metrics = cabinMetrics(cabin);
      assert.ok(metrics.footingBottom <= -0.05, `${cabin.id} 基座浮空 ${metrics.footingBottom}`);
      assert.ok(metrics.wallBottom <= metrics.footingTop, `${cabin.id} 牆體未與基座重疊`);
      assert.equal(metrics.gableBaseY, metrics.wallTop, `${cabin.id} 山牆底邊與牆體頂端不同高`);
      assert.ok(metrics.gableApexY <= metrics.ridgeY, `${cabin.id} 山牆高過屋脊`);
      assert.ok(metrics.roofBottomY <= metrics.wallTop - 0.15, `${cabin.id} 屋簷沒有包覆牆體`);
      assert.ok(metrics.slope > 0.6, `${cabin.id} 屋頂不夠陡（${metrics.slope.toFixed(2)}）`);
    }
  });

  it('架高木棧道可步行，兩側原木護欄有實體碰撞', () => {
    const deckY = FURANO_LAWN_Y + FURANO_BOARDWALK.deckRise;
    assert.equal(furanoTerrainHeight(FURANO_BOARDWALK.x, 4), deckY);
    assert.equal(furanoTerrainHeight(FURANO_BOARDWALK.x, FURANO_BOARDWALK.zStart - 0.5), FURANO_LAWN_Y);
    assert.equal(furanoTerrainHeight(FURANO_BOARDWALK.x, FURANO_BOARDWALK.zEnd + 0.5), FURANO_LAWN_Y);
    const rails = furanoIslandObstacles().filter((obstacle) => obstacle.radius === 0.17);
    assert.ok(rails.length >= 16, `護欄碰撞只有 ${rails.length} 個`);
    for (const rail of rails) {
      assert.ok(Math.abs(Math.abs(rail.x - FURANO_BOARDWALK.x) - FURANO_BOARDWALK.railOffset) < 1e-9);
      assert.ok(rail.z >= FURANO_BOARDWALK.zStart - 1e-6 && rail.z <= FURANO_BOARDWALK.zEnd + 1e-6);
    }
    // 棧道兩端是唯一出入口，中央淨空寬度仍大於角色直徑。
    assert.ok(FURANO_BOARDWALK.halfWidth * 2 > ACTOR_RADIUS * 4);
  });

  it('針葉樹高 7.5～10.5m，且不與小木屋、棧道護欄、其他針葉樹穿模', () => {
    assert.ok(FURANO_CONIFERS.length >= 10);
    for (const conifer of FURANO_CONIFERS) {
      const heightInMetres = conifer.height / FURANO_UNITS_PER_METRE;
      assert.ok(heightInMetres >= 7.5 && heightInMetres <= 10.5, `針葉樹高 ${heightInMetres.toFixed(1)}m`);
      for (const cabin of FURANO_CABINS) {
        const gap = Math.hypot(conifer.x - cabin.x, conifer.z - cabin.z);
        assert.ok(gap > cabinMetrics(cabin).footprintRadius + 0.2, `${cabin.id} 與針葉樹穿模`);
      }
      const railGap = Math.abs(Math.abs(conifer.x - FURANO_BOARDWALK.x) - FURANO_BOARDWALK.railOffset);
      assert.ok(railGap > 0.3, `針葉樹壓在棧道護欄上（${railGap.toFixed(2)}）`);
      assert.ok(Math.hypot(conifer.x, conifer.z) + conifer.radius <= ISLAND_RADIUS);
    }
    for (let i = 0; i < FURANO_CONIFERS.length; i += 1) {
      for (let j = i + 1; j < FURANO_CONIFERS.length; j += 1) {
        const a = FURANO_CONIFERS[i];
        const b = FURANO_CONIFERS[j];
        assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.5, '針葉樹互相重疊');
      }
    }
  });
});

describe('富良野島・風景牧場與美瑛白金青池', () => {
  it('紅頂圓筒穀倉、木造牛舍、牧草捲與乳牛都有碰撞盒', () => {
    const obstacles = furanoIslandObstacles();
    const covered = (x: number, z: number, minRadius: number) => obstacles.some((obstacle) => (
      Math.hypot(obstacle.x - x, obstacle.z - z) < 0.05 && obstacle.radius >= minRadius
    ));
    const { silo, barn, hayBales, cows } = FURANO_FARM;
    assert.ok(covered(silo.x, silo.z, silo.radius), '穀倉沒有碰撞');
    assert.ok(covered(barn.x, barn.z, cabinMetrics(barn).footprintRadius), '牛舍沒有碰撞');
    assert.equal(hayBales.length, 6);
    for (const bale of hayBales) assert.ok(covered(bale.x, bale.z, 0.5), '牧草捲沒有碰撞');
    assert.equal(cows.length, 2);
    for (const cow of cows) assert.ok(covered(cow.x, cow.z, 0.5), '乳牛沒有碰撞');
    for (const bale of hayBales) {
      assert.ok(Math.hypot(bale.x - barn.x, bale.z - barn.z) > cabinMetrics(barn).footprintRadius + 0.4);
    }
  });

  it('白金青池水體不可踏入，池中枯木站在水裡、池畔白樺林在水外', () => {
    const water = furanoIslandObstacles().find((obstacle) => Math.abs(obstacle.x - FURANO_POND.x) < 1e-9
      && Math.abs(obstacle.z - FURANO_POND.z) < 1e-9);
    assert.ok(water, '青池沒有水體碰撞');
    assert.ok(water.radius >= FURANO_POND.radius);
    assert.equal(FURANO_POND.deadTrunks.length, 14);
    for (const trunk of FURANO_POND.deadTrunks) {
      assert.ok(Math.hypot(trunk.x, trunk.z) < FURANO_POND.radius - 0.2, '枯木站到岸上了');
      assert.ok(trunk.height >= 1.5 && trunk.height <= 2.8);
    }
    assert.ok(FURANO_POND.grove.length >= 8);
    for (const tree of FURANO_POND.grove) {
      assert.ok(Math.hypot(tree.x, tree.z) > FURANO_POND.radius + 0.25, '白樺長進水裡');
      assert.ok(Math.hypot(FURANO_POND.x + tree.x, FURANO_POND.z + tree.z) < WALK_LIMIT);
    }
    assert.ok(Math.hypot(FURANO_POND.x, FURANO_POND.z) + FURANO_POND.radius <= ISLAND_RADIUS);
    // 水面、觀景石與草地各自拉開 Y 軸高度差，不會 Z-Fighting 閃爍。
    assert.ok(FURANO_POND.waterY - FURANO_LAWN_Y >= 0.015);
    assert.ok(FURANO_POND.stoneY - FURANO_POND.waterY >= 0.015);
    assert.equal(furanoPondParts().length > 0, true);
  });

  it('青池水體與池畔白樺都不會蓋住三個打卡點的觸發圈', () => {
    for (const offset of Object.values(FURANO_SPOT_OFFSETS)) {
      const toWater = Math.hypot(FURANO_POND.x - offset[0], FURANO_POND.z - offset[1]);
      assert.ok(toWater > 2.7 + 1, '青池水面蓋住打卡點觸發圈');
      for (const tree of FURANO_POND.grove) {
        const gap = Math.hypot(FURANO_POND.x + tree.x - offset[0], FURANO_POND.z + tree.z - offset[1]);
        assert.ok(gap > 0.9, '池畔白樺擋在打卡點正上方');
      }
    }
  });
});

describe('富良野島・走面、碰撞與可達性', () => {
  it('島嶼走面高度與 engine 完全一致，草地基準仍是 ISLAND_SURFACE_Y', () => {
    assert.equal(FURANO_LAWN_Y, ISLAND_SURFACE_Y);
    for (let x = -10; x <= 10; x += 0.5) {
      for (let z = -10; z <= 10; z += 0.5) {
        assert.equal(islandGroundHeight(island, x, z), furanoTerrainHeight(x, z));
      }
    }
    assert.equal(islandGroundHeight(island, 0, 3), ISLAND_SURFACE_Y);
  });

  it('三個打卡點都站得上、走得到並可觸發（觸發半徑 2.7m）', () => {
    const spots = resolveIslandSpots(island);
    const obstacles = islandObstacles(island, true);
    assert.equal(spots.length, 3);
    for (const spot of spots) {
      const [ox, oz] = spot.offset;
      assert.equal(furanoSpotGroundY(spot.id), islandGroundHeight(island, ox, oz));
      let reachable = false;
      for (let radius = 0; radius <= 2.6 && !reachable; radius += 0.2) {
        for (let angle = 0; angle < Math.PI * 2 && !reachable; angle += 0.2) {
          const x = ox + Math.cos(angle) * radius;
          const z = oz + Math.sin(angle) * radius;
          if (Math.hypot(x, z) > WALK_LIMIT) continue;
          const blocked = obstacles.some((obstacle) => Math.hypot(obstacle.x - x, obstacle.z - z) < obstacle.radius + ACTOR_RADIUS);
          if (!blocked) reachable = true;
        }
      }
      assert.equal(reachable, true, `${spot.id} 走不到`);
    }
  });

  it('登島落點與導覽 NPC 位置淨空，玩家不會一進島就卡進建築', () => {
    const obstacles = islandObstacles(island, true);
    const [spawnX, spawnZ] = islandSpawnPoint(ISLAND_RADIUS);
    for (const [x, z] of [[spawnX, spawnZ], [0, 5.25]]) {
      for (const obstacle of obstacles) {
        const gap = Math.hypot(obstacle.x - x, obstacle.z - z);
        assert.ok(gap >= obstacle.radius + ACTOR_RADIUS, `(${x}, ${z}) 被障礙物擋住`);
      }
    }
  });

  it('通用環島樹木與地面花草全部避開花丘、山稜、青池、森林與牧場', () => {
    const trees = treeLayout(ISLAND_RADIUS, resolveIslandSpots(island));
    const remaining = trees.filter((tree) => !FURANO_LANDSCAPE_AVOID.some((zone) => (
      Math.hypot(tree.x - zone.x, tree.z - zone.z) < zone.radius
    )));
    assert.deepEqual(remaining, [], '仍有環島落葉樹留在花丘／山稜／青池／森林上');
    assert.ok(FURANO_LANDSCAPE_AVOID.length >= FURANO_RIDGE_PEAKS.length);
  });

  it('地標與街區幾何全部是有限數值，沒有任何 NaN 矩陣', () => {
    const groups = [
      ...furanoLandmarkParts(),
      ...furanoSpotParts('adj-spot-1', false),
      ...furanoSpotParts('adj-spot-2', true),
      ...furanoSpotParts('adj-spot-3', false),
    ];
    assert.ok(groups.length > 0);
    for (const pose of allPoses(groups)) {
      const matrix = pose.matrix ?? poseMatrix(pose);
      assert.equal(matrix.length, 16);
      for (const value of matrix) assert.ok(Number.isFinite(value), '矩陣出現 NaN／Infinity');
    }
  });

  it('街區片段換算成打卡點本地座標後，與島嶼絕對座標相差一個打卡點位移', () => {
    const offset = FURANO_SPOT_OFFSETS['adj-spot-3'];
    const translations = allPoses(furanoSpotParts('adj-spot-3', false)).map((pose) => translationOf(poseMatrix(pose)));
    const silo = translations.filter((point) => Math.abs(point.x - (FURANO_FARM.silo.x - offset[0])) < 1e-6
      && Math.abs(point.z - (FURANO_FARM.silo.z - offset[1])) < 1e-6);
    assert.ok(silo.length > 0, '穀倉沒有換算到打卡點本地座標');
  });
});

describe('富良野島・檔案規模與分層純度', () => {
  it('新增與修改的檔案皆 ≤ 400 行，engine 不引入 three／react', () => {
    const files = [
      'src/features/world/engine/furanoLayout.ts',
      'src/features/world/engine/furanoClusters.ts',
      'src/features/world/engine/furanoParts.ts',
      'src/features/world/engine/furanoClusterParts.ts',
      'src/components/world/scenes/landmarks/furano.tsx',
      'src/components/world/districts/modifierDistricts.tsx',
      'src/components/world/scenes/WorldIslands.tsx',
      'src/components/world/scenes/WorldLandmarks.tsx',
      'src/data/islandsDataA.ts',
      'src/i18n/content/islands.en.ts',
      'src/tests/world/furanoIslandGeometry.test.ts',
    ];
    for (const path of files) {
      assert.ok(read(path).replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
    }
    for (const path of files.filter((entry) => entry.includes('/engine/furano'))) {
      const source = read(path);
      assert.doesNotMatch(source, /from 'three'|from 'react'|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});
