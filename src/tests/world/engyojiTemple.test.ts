import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import {
  ENGYOJI_CEDARS,
  ENGYOJI_GATE,
  ENGYOJI_MANIDEN,
  ENGYOJI_STEPS,
} from '../../data/world/engyojiLayout';
import { poseMatrix } from '../../features/world/engine/districtParts';
import { engyojiTempleParts } from '../../features/world/engine/engyojiParts';
import {
  ENGYOJI_ORIGIN,
  engyojiApproachPath,
  engyojiAudit,
  engyojiObstacles,
  engyojiStageObstacles,
} from '../../features/world/engine/engyojiTemple';
import { islandObstacles, resolveIslandPosition } from '../../components/world/islandLayout';
import { assertRoofBarsInsideGables, roofBars } from './gableRoofGate';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

function findVerbIsland(): Island {
  const island = islands.find((entry) => entry.landmarkType === 'himeji-castle');
  assert.ok(island, '找不到兵庫縣・姬路島（動詞鍛造島）');
  return island;
}

const verbIsland = findVerbIsland();

describe('書寫山圓教寺（仁王山門 ＋ 懸空摩尼殿）重製', () => {
  it('古剎原點與打卡點落點一致', () => {
    const spot = verbIsland.spots.find((entry) => entry.id === 'verb-spot-3');
    assert.ok(spot, '找不到書寫山圓教寺打卡點');
    assert.deepEqual([...ENGYOJI_ORIGIN], [spot.offset[0], spot.offset[1]]);
  });

  it('移除錯誤的神社鳥居，改成木造仁王山門', () => {
    const district = read('src/components/world/districts/foundationDistricts.tsx');
    const branch = /case 'verb-spot-3':([\s\S]*?)default:/.exec(district);
    assert.ok(branch, '找不到書寫山圓教寺的街區分支');
    assert.doesNotMatch(branch[1], /toriiGateParts/, '古剎不可再放神社鳥居');
    assert.doesNotMatch(branch[1], /shrineHallParts/, '古剎不可再放神社拜殿');
    assert.match(branch[1], /engyojiTempleParts/);

    const parts = engyojiTempleParts();
    const gatePosts = parts
      .filter((group) => group.material.color === ENGYOJI_GATE.woodDarkColor)
      .flatMap((group) => group.poses.map((pose) => poseMatrix(pose)));
    const atGate = gatePosts.filter((matrix) => Math.abs(matrix[14] - ENGYOJI_GATE.z) < 0.2);
    assert.ok(atGate.length >= 2, '山門要有兩根對稱的粗木柱');
    assert.ok(atGate.some((matrix) => matrix[12] < 0) && atGate.some((matrix) => matrix[12] > 0), '兩根柱子要左右對稱');
  });

  it('摩尼殿是懸空木柱舞台：木柱群撐起懸空木平台與圍欄', () => {
    const parts = engyojiTempleParts();
    const pillars = parts
      .filter((group) => group.material.color === ENGYOJI_MANIDEN.woodColor && group.geometry.startsWith('box|'))
      .flatMap((group) => group.poses.map((pose) => ({ group, matrix: poseMatrix(pose) })))
      .filter(({ group, matrix }) => Math.abs(Number(group.geometry.split('|')[2]) - ENGYOJI_MANIDEN.stageY) < 1e-6
        && matrix[12] <= ENGYOJI_MANIDEN.pillarXs[ENGYOJI_MANIDEN.pillarXs.length - 1] + 0.01
        && Math.abs(matrix[14] - ENGYOJI_MANIDEN.z) <= ENGYOJI_MANIDEN.stageDepth);
    assert.ok(pillars.length >= ENGYOJI_MANIDEN.pillarXs.length * ENGYOJI_MANIDEN.pillarZs.length,
      `舞台下方的木柱群不足（目前 ${pillars.length} 根）`);
    // 平台本身是懸空的：舞台面高於地面，柱子撐在下面。
    assert.ok(ENGYOJI_MANIDEN.stageY > 0.6, '舞台必須真的懸空，不能貼在地上');
    // 圍欄：欄柱與扶手都要有。
    const rails = parts.filter((group) => group.material.color === ENGYOJI_MANIDEN.woodColor
      && group.poses.some((pose) => (pose.position?.[1] ?? 0) > ENGYOJI_MANIDEN.stageY + 0.1));
    assert.ok(rails.length >= 2, '舞台邊緣要有圍欄扶手');
  });

  it('主殿是重簷黑瓦歇山頂，前後山牆完全封閉', () => {
    assert.equal(ENGYOJI_MANIDEN.roofColor, '#26292E');
    const parts = engyojiTempleParts();
    // 重簷：兩層黑瓦斜板，高度不同。
    const tiles = parts
      .filter((group) => group.material.color === ENGYOJI_MANIDEN.roofColor && group.geometry.startsWith('box|'))
      .flatMap((group) => group.poses.map((pose) => poseMatrix(pose)[13]));
    const levels = [...new Set(tiles.map((y) => y.toFixed(2)))];
    assert.ok(levels.length >= 2, `重簷要有上下兩層瓦面（目前 ${levels.length} 層）`);
    // 山牆：實心三角形稜柱（前後各一片以上）。
    const gables = parts
      .filter((group) => group.geometry === 'cylinder|1|1|1|3' && group.material.color === ENGYOJI_MANIDEN.gableColor)
      .flatMap((group) => group.poses.map((pose) => poseMatrix(pose)[14]));
    assert.ok(gables.some((z) => z > 0) && gables.some((z) => z < 0), '山牆要把前後兩端封死');
    // 深紅木柱、暖黃木格窗與賽錢箱。
    assert.ok(parts.some((group) => group.material.color === ENGYOJI_MANIDEN.pillarColor), '缺深紅木柱');
    assert.ok(parts.some((group) => group.material.color === ENGYOJI_MANIDEN.windowColor), '缺暖黃透光木格窗');
    assert.ok(parts.some((group) => group.material.color === ENGYOJI_MANIDEN.saisenColor), '缺賽錢箱');
  });

  it('周圍環繞翠綠杉樹林，杉木不可擋住參道中軸', () => {
    assert.ok(ENGYOJI_CEDARS.length >= 6, '杉樹林至少六棵');
    const parts = engyojiTempleParts();
    const crowns = parts.filter((group) => group.material.color === '#2F4A38');
    assert.ok(crowns.length > 0, '缺杉木樹冠');
    const audit = engyojiAudit(verbIsland.radius ?? 3.5);
    assert.deepEqual(audit.violations, []);
    assert.equal(audit.ok, true);
  });

  it('黑瓦屋頂表面零凸出：山牆橫樑與白灰泥飾邊全部收在山牆三角形輪廓內', () => {
    const parts = engyojiTempleParts();
    assertRoofBarsInsideGables(parts, {
      gableColor: ENGYOJI_MANIDEN.gableColor,
      barColors: [ENGYOJI_MANIDEN.gableColor, ENGYOJI_MANIDEN.trimColor],
      label: '摩尼殿',
      minChecked: 8,
    });
    // 重簷前後共四道白灰泥飾邊，每一道都必須比黑瓦屋頂窄（不得穿出瓦面）。
    const trims = roofBars(parts, [ENGYOJI_MANIDEN.trimColor]);
    assert.equal(trims.length, 4, `重簷前後應有四道白灰泥飾邊（目前 ${trims.length} 道）`);
    for (const trim of trims) {
      assert.ok(
        trim.width < ENGYOJI_MANIDEN.roofWidth,
        `白灰泥飾邊寬 ${trim.width.toFixed(2)}m 比黑瓦屋頂（${ENGYOJI_MANIDEN.roofWidth}m）還寬`,
      );
    }
  });

  it('山門、懸空舞台與杉木都有實體碰撞，玩家走不進去', () => {
    const obstacles = engyojiObstacles();
    assert.ok(obstacles.length >= engyojiStageObstacles().length + 4, '碰撞箱數量不足');
    for (const obstacle of obstacles) {
      assert.ok(obstacle.radius > 0 && obstacle.radius < 1, `碰撞半徑不合理：${obstacle.radius}`);
      const resolved = resolveIslandPosition(verbIsland, obstacle.x, obstacle.z, { includeSpots: true });
      assert.ok(
        Math.hypot(resolved.x - obstacle.x, resolved.z - obstacle.z) > 0.05,
        `玩家站在 (${obstacle.x.toFixed(2)}, ${obstacle.z.toFixed(2)}) 時必須被推開`,
      );
    }
    const island = islandObstacles(verbIsland);
    for (const obstacle of obstacles) {
      assert.ok(
        island.some((entry) => Math.abs(entry.x - obstacle.x) < 1e-9 && Math.abs(entry.z - obstacle.z) < 1e-9),
        '島嶼障礙表要包含每一顆古剎碰撞',
      );
    }
  });

  it('參道中軸（石階 → 山門 → 舞台前緣）全程可走，門洞不被擋住', () => {
    for (const point of engyojiApproachPath()) {
      const resolved = resolveIslandPosition(verbIsland, point.x, point.z, { includeSpots: true });
      assert.ok(
        Math.hypot(resolved.x - point.x, resolved.z - point.z) < 0.05,
        `參道 (${point.x.toFixed(2)}, ${point.z.toFixed(2)}) 被擋住了`,
      );
    }
    // 山門兩根柱子的中間（x = 0）必須淨空。
    const gateResolved = resolveIslandPosition(verbIsland, ENGYOJI_ORIGIN[0], ENGYOJI_ORIGIN[1] + ENGYOJI_GATE.z, { includeSpots: true });
    assert.ok(Math.hypot(gateResolved.x - ENGYOJI_ORIGIN[0], gateResolved.z - (ENGYOJI_ORIGIN[1] + ENGYOJI_GATE.z)) < 0.05,
      '山門門洞必須可以穿過');
  });

  it('整座古剎都落在島台草地內，量體貼地不懸空', () => {
    const parts = engyojiTempleParts();
    for (const group of parts) {
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        assert.ok(matrix[13] > -0.02, `量體不可沉到地面下（y=${matrix[13].toFixed(2)}）`);
        const distance = Math.hypot(matrix[12], matrix[14]);
        assert.ok(distance <= 2.8, `量體不可飄出古剎範圍（r=${distance.toFixed(2)}）`);
      }
    }
    assert.ok(ENGYOJI_STEPS.count >= 3, '參道石階至少三級');
    assert.ok(parts.length <= 60, `片段種類過多：${parts.length}`);
  });
});
