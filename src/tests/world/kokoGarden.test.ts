import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import { KOKO_GARDEN_ORIGIN, KOKO_GARDEN_POND, KOKO_TEA_HOUSE, KOKO_GARDEN_WALL } from '../../data/world/himejiLayout';
import { POND_COLORS } from './kokoGardenPondColors';
import {
  kokoGardenAudit,
  kokoGardenObstacles,
  kokoGardenPondObstacles,
  kokoGardenTeaHouseObstacles,
  kokoGardenWallObstacles,
} from '../../features/world/engine/kokoGarden';
import { kokoGardenParts } from '../../features/world/engine/kokoGardenParts';
import { kokoTeaHouseGrid } from '../../features/world/engine/kokoTeaHouseGrid';
import { poseMatrix } from '../../features/world/engine/districtParts';
import { islandObstacles, resolveIslandPosition } from '../../components/world/islandLayout';
import { assertRoofBarsInsideGables } from './gableRoofGate';

const ROOT = join(__dirname, '../../..');
function findVerbIsland(): Island {
  const island = islands.find((entry) => entry.landmarkType === 'himeji-castle');
  assert.ok(island, '找不到兵庫縣・姬路島（動詞鍛造島）');
  return island;
}

const verbIsland = findVerbIsland();
const gardenSpot = verbIsland.spots.find((spot) => spot.id === 'verb-spot-2');
assert.ok(gardenSpot, '找不到好古園打卡點');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

describe('好古園（池泉迴遊庭園）重製', () => {
  it('庭園原點與打卡點落點一致，不會與 3D 位置錯開', () => {
    assert.deepEqual([...KOKO_GARDEN_ORIGIN], [gardenSpot.offset[0], gardenSpot.offset[1]]);
  });

  it('曲水池塘是不規則水窪，不是單一圓餅', () => {
    assert.ok(KOKO_GARDEN_POND.lumps.length >= 4, '曲水至少要四個互相咬合的水窪');
    const radii = new Set(KOKO_GARDEN_POND.lumps.map((lump) => lump.radius));
    assert.ok(radii.size >= 3, '水窪半徑要有大有小，才不會像藍色圓餅');
    assert.equal(KOKO_GARDEN_POND.waterColor, '#5BA4B5');
    // 相鄰水窪必須互相咬合，池面才連成一條曲水。
    const [first, ...rest] = KOKO_GARDEN_POND.lumps;
    for (const lump of rest) {
      const distance = Math.hypot(lump.x - first.x, lump.z - first.z);
      assert.ok(distance < lump.radius + first.radius, '水窪之間必須相連');
    }
    assert.ok(KOKO_GARDEN_POND.steppingStones.length >= 5, '汀步石（飛び石）要成串');
    assert.ok(KOKO_GARDEN_POND.koi.length >= 4, '錦鯉要成群');
  });

  it('水池深水區、茶室牆體與圍牆都有實體碰撞', () => {
    const pond = kokoGardenPondObstacles();
    assert.equal(pond.length, KOKO_GARDEN_POND.lumps.length);
    for (const [index, obstacle] of pond.entries()) {
      const lump = KOKO_GARDEN_POND.lumps[index];
      assert.equal(obstacle.x, KOKO_GARDEN_ORIGIN[0] + lump.x);
      assert.equal(obstacle.z, KOKO_GARDEN_ORIGIN[1] + lump.z);
      assert.equal(obstacle.radius, lump.radius);
    }
    const house = kokoGardenTeaHouseObstacles();
    assert.ok(house.length >= 3, '茶室要沿著屋身排碰撞圓');
    assert.ok(house.every((obstacle) => obstacle.radius >= KOKO_TEA_HOUSE.depth / 2));
    const walls = kokoGardenWallObstacles();
    assert.ok(walls.length >= KOKO_GARDEN_WALL.sections.length * 3, '圍牆要沿著牆長排滿碰撞圓');
    assert.ok(kokoGardenObstacles().length >= pond.length + house.length + walls.length);
  });

  it('玩家踏不進池水與茶室，但可以沿庭院繞行', () => {
    for (const lump of KOKO_GARDEN_POND.lumps) {
      const point = resolveIslandPosition(verbIsland, KOKO_GARDEN_ORIGIN[0] + lump.x, KOKO_GARDEN_ORIGIN[1] + lump.z, { includeSpots: true });
      assert.ok(
        Math.hypot(point.x - (KOKO_GARDEN_ORIGIN[0] + lump.x), point.z - (KOKO_GARDEN_ORIGIN[1] + lump.z)) > 0.3,
        '池水中心必須被推開',
      );
    }
    const teaHouse = resolveIslandPosition(
      verbIsland,
      KOKO_GARDEN_ORIGIN[0] + KOKO_TEA_HOUSE.x,
      KOKO_GARDEN_ORIGIN[1] + KOKO_TEA_HOUSE.z,
      { includeSpots: true },
    );
    assert.ok(
      Math.hypot(teaHouse.x - (KOKO_GARDEN_ORIGIN[0] + KOKO_TEA_HOUSE.x), teaHouse.z - (KOKO_GARDEN_ORIGIN[1] + KOKO_TEA_HOUSE.z)) > 0.3,
      '茶室本體必須擋住玩家',
    );
    // 庭園前的空地（打卡點正前方）仍可站人。
    const approach = resolveIslandPosition(
      verbIsland,
      KOKO_GARDEN_ORIGIN[0] + 1.9,
      KOKO_GARDEN_ORIGIN[1] + 2.3,
      { includeSpots: true },
    );
    assert.ok(Math.hypot(approach.x - (KOKO_GARDEN_ORIGIN[0] + 1.9), approach.z - (KOKO_GARDEN_ORIGIN[1] + 2.3)) < 0.35);
  });

  it('好古園不再被單一一顆大圓封死，改由池水／茶室／圍牆逐項阻擋', () => {
    const obstacles = islandObstacles(verbIsland);
    const atGarden = obstacles.filter((obstacle) => (
      Math.hypot(obstacle.x - KOKO_GARDEN_ORIGIN[0], obstacle.z - KOKO_GARDEN_ORIGIN[1]) < 0.001
    ));
    assert.equal(atGarden.length, 0, '打卡點圓心不應再有大圓阻擋');
    for (const pond of kokoGardenPondObstacles()) {
      assert.ok(
        obstacles.some((obstacle) => Math.abs(obstacle.x - pond.x) < 1e-9 && Math.abs(obstacle.z - pond.z) < 1e-9),
        '島嶼障礙表要包含每一顆池水碰撞',
      );
    }
  });

  it('整座庭園都落在島台草地內，池水不壓到茶室', () => {
    const audit = kokoGardenAudit(verbIsland.radius ?? 3.5);
    assert.deepEqual(audit.violations, []);
    assert.equal(audit.ok, true);
  });

  it('每個量體都貼地、落在打卡點周圍三公尺內，沒有懸空或飄到海面上', () => {
    const parts = kokoGardenParts();
    for (const group of parts) {
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        const y = matrix[13];
        const distance = Math.hypot(matrix[12], matrix[14]);
        assert.ok(y > -0.02, `量體不可沉到地面以下（y=${y.toFixed(2)}）`);
        assert.ok(distance <= 3.3, `量體不可飄出庭園（r=${distance.toFixed(2)}）`);
      }
    }
  });

  it('3D 片段：池水、茶室、屋瓦、石燈籠與松楓竹林都在同一份片段清單裡', () => {
    const parts = kokoGardenParts();
    assert.ok(parts.length <= 70, `片段種類過多：${parts.length}`);
    const poses = parts.reduce((sum, group) => sum + group.poses.length, 0);
    assert.ok(poses >= 60, '疊石、砂紋、格柵與竹林必須是大量重複量體');
    const district = read('src/components/world/districts/foundationDistricts.tsx');
    assert.match(district, /case 'verb-spot-2':[\s\S]{0,220}kokoGardenParts\(\{ night \}\)/);
    assert.doesNotMatch(district, /case 'verb-spot-2':[\s\S]{0,600}pondParts\(\{ radius: 1\.2/, '舊的藍色圓餅水塘必須拆除');
    const garden = read('src/features/world/engine/kokoGardenParts.ts')
      + read('src/features/world/engine/kokoTeaHouseParts.ts')
      + read('src/features/world/engine/kokoGardenDetailParts.ts');
    for (const keyword of ['closedGableRoofParts', 'stoneLanternParts', 'pineTreeParts', 'sakuraTreeParts', 'steppingStones', 'koi',
      'shishiOdoshiParts', 'waterBasinParts', 'hexLanternParts', 'azaleaBushParts', 'stoneArchBridgeParts']) {
      assert.ok(garden.includes(keyword), `庭園片段缺少 ${keyword}`);
    }
  });

  it('茶室屋頂前後兩端是實心深焦茶木造山牆，完全沒有三角形中空', () => {
    assert.equal(KOKO_TEA_HOUSE.gableColor, '#3B2820');
    const parts = kokoGardenParts();
    const gables = parts
      .filter((group) => group.material.color === KOKO_TEA_HOUSE.gableColor)
      .flatMap((group) => group.poses);
    // 山牆三角板 2 片 ＋ 前後橫向木樑 4 根（地覆與長押）。
    assert.ok(gables.length >= 6, `實心山牆與橫樑不足（目前 ${gables.length} 片）`);
    const prism = parts.filter((group) => group.geometry === 'cylinder|1|1|1|3');
    assert.ok(prism.length > 0, '山牆必須用實心三角形稜柱，不能只留兩片斜板');
    // 屋瓦斜板兩片 ＋ 屋脊：屋頂本身仍是封閉的兩坡。
    const tiles = parts.filter((group) => group.material.color === KOKO_TEA_HOUSE.roofColor && group.geometry.startsWith('box'));
    assert.ok(tiles.length > 0, '黑瓦屋頂的斜板不可少');
  });

  it('池畔與屋頂周圍沒有任何細長木棒與漂浮紅方塊', () => {
    const parts = kokoGardenParts();
    for (const group of parts) {
      const args = group.geometry.split('|').slice(1).map(Number);
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        const scale: readonly [number, number, number] = typeof pose.scale === 'number'
          ? [pose.scale, pose.scale, pose.scale]
          : (pose.scale ?? [1, 1, 1]);
        // 細長木棒＝像煙囪或插在池畔的細木柱（方盒、兩個短邊都 ≦ 0.06m 卻高過 0.22m）。
        // 茶室正面的木格柵窗不算（它嵌在白牆上，是正規建築構件）。
        if (group.geometry.startsWith('box|')) {
          const width = Math.abs(args[0] * scale[0]);
          const height = Math.abs(args[1] * scale[1]);
          const depth = Math.abs(args[2] * scale[2]);
          const nearHouse = Math.hypot(matrix[12] - KOKO_TEA_HOUSE.x, matrix[14] - KOKO_TEA_HOUSE.z) < 1.1;
          const isStick = Math.min(width, depth) <= 0.06 && height >= 0.22;
          assert.equal(isStick && !nearHouse, false,
            `庭園仍有細長木棒（${group.geometry} @ ${matrix[12].toFixed(2)}, ${matrix[14].toFixed(2)}）`);
        }
        // 漂浮紅方塊：錦鯉必須貼著水面，不可浮在半空中。
        if (POND_COLORS.has(group.material.color.toUpperCase())) {
          assert.ok(matrix[13] < 0.14, `錦鯉不可浮在水面之上（y=${matrix[13].toFixed(2)}）`);
        }
      }
    }
  });

  it('茶室屋頂橫樑不再凸出黑瓦，屋身木樑全部收束在四根角柱之間', () => {
    const parts = kokoGardenParts();
    assertRoofBarsInsideGables(parts, {
      gableColor: KOKO_TEA_HOUSE.gableColor,
      barColors: [KOKO_TEA_HOUSE.gableColor],
      label: '好古園茶室',
      minChecked: 2,
    });
    // 屋身桁條的長度必須鎖在柱心之間，屋前屋後都不會凸出木條。
    const frame = kokoTeaHouseGrid();
    const purlinGroups = parts.filter((group) => group.material.color === KOKO_TEA_HOUSE.beamColor
      && (group.geometry === 'box|1|0.06|0.06' || group.geometry === 'box|0.06|0.06|1'));
    const purlinCount = purlinGroups.reduce((sum, group) => sum + group.poses.length, 0);
    assert.equal(purlinCount, frame.purlins.length, '屋身桁條數量必須與柱網一致');
    for (const purlin of frame.purlins) {
      assert.ok(
        purlin.length <= KOKO_TEA_HOUSE.roofWidth - 0.02,
        `桁條長度 ${purlin.length.toFixed(2)}m 超出屋簷外徑`,
      );
    }
  });

  it('茶室底板與木迴廊緊貼地面 Y = 0', () => {
    const parts = kokoGardenParts();
    const deck = parts.find((group) => group.material.color === KOKO_TEA_HOUSE.woodColor
      && group.geometry.startsWith('box|') && group.poses.length === 1);
    assert.ok(deck, '找不到茶室底板片段');
    const pose = deck.poses[0];
    const height = Number(deck.geometry.split('|')[2]);
    const centerY = pose.position?.[1] ?? 0;
    assert.ok(Math.abs(centerY - height / 2) < 1e-6, `底板底面必須貼在 Y = 0（centerY=${centerY}）`);
  });
});
