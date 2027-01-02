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
  FURANO_BOARDWALK_TOP_Y,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_HILL_MOUNDS,
  FURANO_LAWN_Y,
  FURANO_LANDSCAPE_AVOID,
  FURANO_POND,
  FURANO_RIDGES,
  FURANO_RIDGE_PEAKS,
  FURANO_SPOT_OFFSETS,
  FURANO_UNITS_PER_METRE,
  FURANO_WINDMILL,
  cabinMetrics,
  furanoFarmFencePosts,
  furanoGroundHeight,
  furanoIslandObstacles,
  furanoSpotGroundY,
  furanoTerrainHeight,
} from '@/features/world/engine/furanoLayout';
import { furanoLandmarkParts, furanoPondParts } from '@/features/world/engine/furanoParts';
import { furanoWindmillBladeParts, furanoWindmillBodyParts, furanoWindmillFrame } from '@/features/world/engine/furanoWindmill';
import { furanoSpotParts } from '@/features/world/engine/furanoClusterParts';
import type { PartGroup } from '@/features/world/engine/districtParts';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const island = islands.find((entry) => entry.id === 'adjective-island')!;
const ISLAND_RADIUS = island.radius ?? 3.5;
const WALK_LIMIT = ISLAND_RADIUS * 0.92;

const translationOf = (matrix: readonly number[]) => ({ x: matrix[12], y: matrix[13], z: matrix[14] });
const allPoses = (groups: readonly PartGroup[]) => groups.flatMap((group) => group.poses);

describe('富良野島・風景牧場（零穿模）與美瑛白金青池', () => {
  it('牧草捲只留 2 個，乳牛、牧草捲、穀倉、圍欄彼此保持 1.0 單位以上淨距', () => {
    const { silo, barn, hayBales, cows } = FURANO_FARM;
    assert.equal(hayBales.length, 2, '巨大牧草捲必須減為 2 個');
    assert.equal(cows.length, 2);
    const bodies = [
      { id: 'silo', x: silo.x, z: silo.z, radius: silo.radius + 0.14 },
      { id: 'barn', x: barn.x, z: barn.z, radius: cabinMetrics(barn).footprintRadius + 0.12 },
      ...hayBales.map((bale, index) => ({ id: `bale-${index}`, x: bale.x, z: bale.z, radius: 0.52 })),
      ...cows.map((cow, index) => ({ id: `cow-${index}`, x: cow.x, z: cow.z, radius: 0.55 })),
    ];
    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        const a = bodies[i];
        const b = bodies[j];
        const gap = Math.hypot(a.x - b.x, a.z - b.z) - a.radius - b.radius;
        // 牛舍與圓筒穀倉是同一組農舍建築，只要求不相交；其餘一律 1.0 以上淨距。
        const adjacentFarmBuildings = [a.id, b.id].includes('barn') && [a.id, b.id].includes('silo');
        assert.ok(gap >= (adjacentFarmBuildings ? 0 : 1) - 1e-9, `${a.id} 與 ${b.id} 淨距只有 ${gap.toFixed(2)}`);
      }
    }
    for (const body of bodies) {
      for (const post of furanoFarmFencePosts()) {
        const gap = Math.hypot(body.x - post.x, body.z - post.z) - body.radius - 0.1;
        assert.ok(gap >= 1 - 1e-9, `${body.id} 與圍欄淨距只有 ${gap.toFixed(2)}`);
      }
    }
  });

  it('牧場物件全部留在島內、避開花丘與青池，且都有碰撞盒', () => {
    const obstacles = furanoIslandObstacles();
    const covered = (x: number, z: number, minRadius: number) => obstacles.some((obstacle) => (
      Math.hypot(obstacle.x - x, obstacle.z - z) < 0.05 && obstacle.radius >= minRadius
    ));
    const { silo, barn, hayBales, cows } = FURANO_FARM;
    assert.ok(covered(silo.x, silo.z, silo.radius), '圓筒穀倉沒有碰撞');
    assert.ok(covered(barn.x, barn.z, cabinMetrics(barn).footprintRadius), '牛舍沒有碰撞');
    for (const bale of hayBales) assert.ok(covered(bale.x, bale.z, 0.5), '牧草捲沒有碰撞');
    for (const cow of cows) assert.ok(covered(cow.x, cow.z, 0.5), '乳牛沒有碰撞');
    const [mound] = FURANO_HILL_MOUNDS;
    for (const entry of [silo, barn, ...hayBales, ...cows]) {
      assert.ok(Math.hypot(entry.x, entry.z) < ISLAND_RADIUS, '牧場物件跑到島外');
      assert.ok(Math.hypot(entry.x - mound.x, entry.z - mound.z) > mound.bottomRadius, '牧場物件壓在花丘上');
    }
  });

  it('白金青池沒有任何白色長桿，只留 3 塊岩石與 2 棵完整樹冠的白樺', () => {
    assert.equal('deadTrunks' in FURANO_POND, false, '池中枯木長桿必須徹底刪除');
    assert.equal(FURANO_POND.stones.length, 3);
    assert.equal(FURANO_POND.grove.length, 2);
    for (const tree of FURANO_POND.grove) {
      assert.ok(Math.hypot(tree.x, tree.z) > FURANO_POND.radius + 0.25, '白樺長進水裡');
      assert.ok(Math.hypot(FURANO_POND.x + tree.x, FURANO_POND.z + tree.z) < WALK_LIMIT, '池畔白樺超出可行走範圍');
    }
    for (const stone of FURANO_POND.stones) {
      const distance = Math.hypot(stone.x, stone.z);
      assert.ok(distance > FURANO_POND.radius * 0.75 && distance < FURANO_POND.radius, '岩石沒有貼在岸邊水線上');
    }
    // 幾何：池內只有水面、漣漪與石堤，沒有任何細長白桿。
    const pondGroups = furanoPondParts();
    assert.equal(pondGroups.length > 0, true);
    for (const group of pondGroups) {
      if (!group.geometry.startsWith('cylinder')) continue;
      for (const pose of group.poses) {
        const { x, z } = translationOf(poseMatrix(pose));
        const inWater = Math.hypot(x - FURANO_POND.x, z - FURANO_POND.z) < FURANO_POND.radius - 0.05;
        assert.equal(inWater, false, `池內仍有矗立的白色長桿（${group.geometry}）`);
      }
    }
  });

  it('青池向內陸微調：池緣離海岸線更遠，且不壓到牧場圍欄', () => {
    const pondEdge = Math.hypot(FURANO_POND.x, FURANO_POND.z) + FURANO_POND.radius;
    assert.ok(pondEdge <= ISLAND_RADIUS - 1.6, `青池仍然貼在島緣（${pondEdge.toFixed(2)}）`);
    for (const post of furanoFarmFencePosts()) {
      const gap = Math.hypot(post.x - FURANO_POND.x, post.z - FURANO_POND.z) - FURANO_POND.radius - 0.1;
      assert.ok(gap > 0, '青池壓到牧場圍欄');
    }
    // 水面、觀景石與草地各自拉開 Y 軸高度差，不會 Z-Fighting 閃爍。
    assert.ok(FURANO_POND.waterY - FURANO_LAWN_Y >= 0.015);
    assert.ok(FURANO_POND.stoneY - FURANO_POND.waterY >= 0.015);
  });
});

describe('富良野島・富田農場荷蘭風車', () => {
  it('風車貼地、不與花丘／連峰／牧場穿模，扇葉不會掃到地面', () => {
    const windmill = FURANO_WINDMILL;
    const [mound] = FURANO_HILL_MOUNDS;
    assert.ok(
      Math.hypot(windmill.x - mound.x, windmill.z - mound.z) - windmill.footprintRadius >= mound.bottomRadius,
      '風車壓在花丘上',
    );
    for (const peak of FURANO_RIDGE_PEAKS) {
      const gap = Math.hypot(windmill.x - peak.x, windmill.z - peak.z) - windmill.footprintRadius - peak.baseRadius * 0.78;
      assert.ok(gap > 0, '風車插進山體');
    }
    for (const entry of [FURANO_FARM.silo, FURANO_FARM.barn, ...FURANO_FARM.hayBales, ...FURANO_FARM.cows]) {
      const gap = Math.hypot(windmill.x - entry.x, windmill.z - entry.z) - windmill.footprintRadius - 0.6;
      assert.ok(gap > 0, '風車與牧場物件穿模');
    }
    assert.ok(Math.hypot(windmill.x, windmill.z) + windmill.footprintRadius < ISLAND_RADIUS);
    // 扇葉最低點必須高於地面，轉動時不會切進草地。
    assert.ok(windmill.hubY - windmill.bladeRadius > 0.8, '扇葉會掃到地面');
    const collision = furanoIslandObstacles().find((obstacle) => Math.abs(obstacle.x - windmill.x) < 1e-9
      && Math.abs(obstacle.z - windmill.z) < 1e-9);
    assert.ok(collision && collision.radius >= windmill.footprintRadius, '風車沒有碰撞盒');
  });

  it('風車塔身貼地、紅頂白牆與四葉扇葉齊備（靜態塔身 ＋ 旋轉扇葉）', () => {
    const body = furanoWindmillBodyParts();
    const blades = furanoWindmillBladeParts();
    assert.ok(body.length >= 5 && blades.length >= 2);
    const colors = new Set(body.map((group) => group.material.color));
    assert.equal(colors.has(FURANO_WINDMILL.wallColor), true, '缺少白牆');
    assert.equal(colors.has(FURANO_WINDMILL.roofColor), true, '缺少紅瓦屋頂');
    // 塔身基座埋進草地：最底部的幾何下緣必須 ≤ 0。
    const lowest = Math.min(...body.flatMap((group) => allPoses([group]).map((pose) => {
      const { y } = translationOf(poseMatrix(pose));
      const scale = (pose.scale as readonly [number, number, number] | undefined)?.[1] ?? 1;
      return y - scale / 2;
    })));
    assert.ok(lowest <= 0.02, `風車塔身浮空 ${lowest.toFixed(2)}`);
    // 扇葉：4 支木樑，繞輪轂旋轉（旋轉由 `FuranoWindmillRotor` 以 spinSpeed 驅動）。
    const arms = blades.find((group) => group.material.color === FURANO_WINDMILL.bladeColor);
    assert.ok(arms && arms.poses.length === 4, '扇葉不是四葉');
    assert.ok(FURANO_WINDMILL.spinSpeed > 0 && FURANO_WINDMILL.spinSpeed < 1, '扇葉轉速不是「緩慢旋轉」');
    const source = read('src/components/world/scenes/landmarks/furano.tsx');
    assert.match(source, /rotation\.z = clock\.elapsedTime \* FURANO_WINDMILL\.spinSpeed/, '扇葉沒有緩慢旋轉');
  });

  it('地標不再有高空漂浮的棕色方塊殘留物', () => {
    const groups = furanoLandmarkParts();
    for (const group of groups) {
      if (group.material.color !== '#C79A6A') continue;
      for (const pose of group.poses) {
        const { y } = translationOf(poseMatrix(pose));
        assert.ok(y < FURANO_LAWN_Y + 2, `高空仍有棕色木箱（y=${y.toFixed(2)}）`);
      }
    }
    // 花丘山頂的薰衣草小舖木箱已隨木屋一起移除。
    assert.deepEqual(furanoSpotParts('adj-spot-1', false), []);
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
      // 街區群組貼在地表上（架高木棧橋是街區自己畫的量體，不重複抬高群組）。
      assert.equal(furanoSpotGroundY(spot.id), furanoGroundHeight(ox, oz), `${spot.id} 的群組高度沒有貼在地表`);
      assert.equal(islandGroundHeight(island, ox, oz), furanoTerrainHeight(ox, oz));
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

  it('通用環島樹木與地面花草全部避開花丘、連峰、青池、森林、牧場與風車', () => {
    const trees = treeLayout(ISLAND_RADIUS, resolveIslandSpots(island));
    const remaining = trees.filter((tree) => !FURANO_LANDSCAPE_AVOID.some((zone) => (
      Math.hypot(tree.x - zone.x, tree.z - zone.z) < zone.radius
    )));
    assert.deepEqual(remaining, [], '仍有環島落葉樹留在花丘／連峰／青池／森林上');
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

  it('森林精靈露台的木棧橋寫進地表高度查詢：玩家雙腳貼齊木板頂面不陷地', () => {
    const { x, zStart, zEnd, ramp, deckRise, deckThickness } = FURANO_BOARDWALK;
    const group = furanoSpotGroundY('adj-spot-2');
    // 走面高度（`islandGroundHeight`）＝ 群組高度 ＋ 木板頂面高度。
    for (let z = zStart; z <= zEnd + 1e-9; z += 0.1) {
      const walkY = islandGroundHeight(island, x, z);
      assert.ok(Math.abs(walkY - (group + deckRise)) < 1e-9, `橋面走面高度不符 z=${z.toFixed(2)}`);
      assert.ok(Math.abs(walkY - FURANO_BOARDWALK_TOP_Y) < 1e-9, '橋面高度沒有對齊木板頂面');
    }
    // 橋板幾何（打卡點本地座標 → 世界座標）的頂面與走面高度逐塊吻合。
    const [offsetX, offsetZ] = FURANO_SPOT_OFFSETS['adj-spot-2'];
    const planks = allPoses(furanoSpotParts('adj-spot-2', false))
      .map((pose) => translationOf(poseMatrix(pose)))
      .filter((point) => Math.abs(point.x + offsetX - x) < 1e-9
        && Math.abs(point.y - (deckRise - deckThickness / 2)) < 1e-9);
    assert.ok(planks.length >= 18, `橋板數量不足（${planks.length}）`);
    for (const plank of planks) {
      const worldTop = group + plank.y + deckThickness / 2;
      const walkY = islandGroundHeight(island, x, plank.z + offsetZ);
      assert.ok(Math.abs(worldTop - walkY) < 1e-9, `橋板頂面與走面高度不一致（${worldTop.toFixed(3)} vs ${walkY.toFixed(3)}）`);
    }
    // 兩端斜坡：斜板頂面中心剛好落在走面的斜坡中點。
    const slopeAngle = Math.atan2(deckRise, ramp);
    const ramps = allPoses(furanoSpotParts('adj-spot-2', false))
      .filter((pose) => {
        const tilt = Math.abs((pose.matrix ?? poseMatrix(pose))[6]);
        return tilt > 0.1 && tilt < 0.9;
      })
      .filter((pose) => Math.abs(translationOf(poseMatrix(pose)).x + offsetX - x) < 1e-9);
    assert.ok(ramps.length >= 2, '兩端斜坡斜板不見了');
    for (const pose of ramps) {
      const point = translationOf(poseMatrix(pose));
      const topCenter = point.y + (deckThickness / 2) * Math.cos(slopeAngle);
      const walkY = islandGroundHeight(island, x, point.z + offsetZ);
      assert.ok(Math.abs(group + topCenter - walkY) < 0.02, `斜坡板面與走面高度不符（${(group + topCenter).toFixed(3)} vs ${walkY.toFixed(3)}）`);
    }
  });

  it('風車是標準十字四葉扇葉：四片帶木格柵的長條帆面繞正面軸線旋轉', () => {
    const windmill = FURANO_WINDMILL;
    const blades = furanoWindmillBladeParts();
    const sails = blades.find((group) => group.material.color === windmill.bladeColor);
    assert.ok(sails && sails.poses.length === 4, '帆面不是四葉');
    // 四片帆面以輪轂為中心呈 90 度對稱分布。
    const centers = sails!.poses.map((pose) => translationOf(poseMatrix(pose)));
    for (const center of centers) {
      const angle = Math.atan2(center.y, center.x);
      assert.ok(Math.abs(Math.hypot(center.x, center.y) - Math.hypot(centers[0].x, centers[0].y)) < 1e-9, '四片帆面長短不一');
      assert.ok(center.z === 0);
      void angle;
    }
    const angles = centers.map((center) => ((Math.atan2(center.y, center.x) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2))
      .sort((a, b) => a - b);
    for (let index = 1; index < angles.length; index += 1) {
      assert.ok(Math.abs(angles[index] - angles[index - 1] - Math.PI / 2) < 1e-9, '四片帆面不是 90 度對稱');
    }
    // 每片帆面都有自己的木格柵（橫向格柵條）。
    const lattice = blades.find((group) => group.material.color === windmill.bladeTrim);
    assert.ok(lattice, '缺少木格柵');
    assert.ok(lattice!.poses.length >= 4 * windmill.bladeRungs, '每片帆面的木格柵不足');
    // 扇葉長度比帆面寬度長得多（長條扇葉，不是中央方板）。
    const scale = sails!.poses[0].scale as readonly number[];
    assert.ok(scale[1] / scale[0] >= 3, '扇葉不是長條形');
    // 中央圓軸對齊塔身正面，扇葉繞塔身正面軸線平穩旋轉。
    const frame = furanoWindmillFrame();
    assert.ok(frame.hubZ > frame.frontFaceZ, '扇葉輪轂沒有對齊塔身正面');
    assert.ok(frame.axleLength > 0, '木軸筒沒有長度');
    const rotor = read('src/components/world/scenes/landmarks/furano.tsx');
    assert.match(rotor, /rotation\.z = clock\.elapsedTime \* FURANO_WINDMILL\.spinSpeed/, '扇葉沒有繞正面軸線旋轉');
  });

  it('針葉樹高換算回公尺後仍在合理景觀尺度（約 5～5.8m）', () => {
    for (const conifer of FURANO_CONIFERS) {
      const metres = conifer.height / FURANO_UNITS_PER_METRE;
      assert.ok(metres >= 4.8 && metres <= 5.9, `針葉樹高 ${metres.toFixed(1)}m 超出降高後的目標`);
    }
  });
});

describe('富良野島・檔案規模與分層純度', () => {
  it('新增與修改的檔案皆 ≤ 400 行，engine 不引入 three／react', () => {
    const files = [
      'src/features/world/engine/furanoLayout.ts',
      'src/features/world/engine/furanoClusters.ts',
      'src/features/world/engine/furanoRidges.ts',
      'src/features/world/engine/furanoParts.ts',
      'src/features/world/engine/furanoWindmill.ts',
      'src/features/world/engine/furanoClusterParts.ts',
      'src/components/world/scenes/landmarks/furano.tsx',
      'src/components/world/districts/modifierDistricts.tsx',
      'src/components/world/scenes/WorldIslands.tsx',
      'src/components/world/scenes/WorldLandmarks.tsx',
      'src/data/islandsDataA.ts',
      'src/i18n/content/islands.en.ts',
      'src/tests/world/furanoIslandGeometry.test.ts',
      'src/tests/world/furanoFarmPondWindmill.test.ts',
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
