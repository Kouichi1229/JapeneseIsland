import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import {
  KOKO_DRY_GARDEN,
  KOKO_GARDEN_DETAILS,
  KOKO_GARDEN_FLORA,
  KOKO_GARDEN_ORIGIN,
  KOKO_GARDEN_POND,
  KOKO_GARDEN_WALL,
  KOKO_TEA_HOUSE,
} from '../../data/world/himejiLayout';
import {
  TEA_HOUSE_EAVE_OVERLAP,
  TEA_HOUSE_MIN_WALKWAY,
  circleRectOverlap,
  kokoTeaHouseAudit,
  kokoTeaHouseGrid,
  rectCorners,
  rectsOverlap,
  type PlanRect,
} from '../../features/world/engine/kokoTeaHouseGrid';
import { kokoGardenAudit, kokoGardenDetailObstacles } from '../../features/world/engine/kokoGarden';
import { kokoGardenParts } from '../../features/world/engine/kokoGardenParts';
import { poseMatrix } from '../../features/world/engine/districtParts';

/**
 * 好古園建築幾何守門（施工單任務一驗收清單）。
 *
 * 幾何資料與 3D 片段共用 `kokoTeaHouseGrid()`，所以這裡量到的柱子、礎石、
 * 桁條與屋簷，就是玩家在場景裡看到的同一組座標。
 */

const verbIsland = islands.find((island) => island.landmarkType === 'himeji-castle') as Island;
const islandRadius = verbIsland.radius ?? 3.5;

const rectOf = (x: number, z: number, halfWidth: number, halfDepth: number, yaw = 0): PlanRect => ({
  x,
  z,
  halfWidth,
  halfDepth,
  yaw,
});

const wallRects = KOKO_GARDEN_WALL.sections.map((section) => (
  rectOf(section.x, section.z, section.length / 2, KOKO_GARDEN_WALL.thickness / 2, section.yaw)
));

interface CircleProp {
  id: string;
  x: number;
  z: number;
  radius: number;
}

/** 需要排他淨距的貼地點景（不含原本就相連的池水與汀步石）。 */
function detailProps(): CircleProp[] {
  return [
    { id: 'shishi-odoshi', x: KOKO_GARDEN_DETAILS.shishiOdoshi.x, z: KOKO_GARDEN_DETAILS.shishiOdoshi.z, radius: 0.32 },
    {
      id: 'water-basin',
      x: KOKO_GARDEN_DETAILS.waterBasin.x,
      z: KOKO_GARDEN_DETAILS.waterBasin.z,
      radius: KOKO_GARDEN_DETAILS.waterBasin.radius + 0.1,
    },
    {
      id: 'hex-lantern',
      x: KOKO_GARDEN_DETAILS.hexLantern.x,
      z: KOKO_GARDEN_DETAILS.hexLantern.z,
      radius: 0.24 * KOKO_GARDEN_DETAILS.hexLantern.scale,
    },
    ...KOKO_GARDEN_DETAILS.azaleas.map((azalea, index) => ({
      id: `azalea-${index}`,
      x: azalea.x,
      z: azalea.z,
      radius: 0.27 * azalea.scale,
    })),
  ];
}

/** 庭園既有的固定量體（池水、植栽、石燈籠、枯山水）。 */
function existingProps(): CircleProp[] {
  return [
    ...KOKO_GARDEN_POND.lumps.map((lump, index) => ({ id: `pond-${index}`, x: lump.x, z: lump.z, radius: lump.radius })),
    ...KOKO_GARDEN_FLORA.pines.map((pine, index) => ({ id: `pine-${index}`, x: pine.x, z: pine.z, radius: 0.4 * pine.scale })),
    ...KOKO_GARDEN_FLORA.maples.map((maple, index) => ({ id: `maple-${index}`, x: maple.x, z: maple.z, radius: 0.36 * maple.scale })),
    { id: 'bamboo', x: KOKO_GARDEN_FLORA.bamboo.x, z: KOKO_GARDEN_FLORA.bamboo.z, radius: 0.22 },
    ...KOKO_GARDEN_FLORA.lanterns.map((lantern, index) => ({ id: `lantern-${index}`, x: lantern.x, z: lantern.z, radius: 0.21 * lantern.scale })),
    ...KOKO_DRY_GARDEN.rocks.map((rock, index) => ({ id: `dry-rock-${index}`, x: rock.x, z: rock.z, radius: 0.17 * rock.scale })),
  ];
}

describe('好古園茶室柱網與橫樑（施工單任務一）', () => {
  it('結構稽核零違規：柱礎對齊、桁條內縮、屋身不穿牆', () => {
    const audit = kokoTeaHouseAudit();
    assert.deepEqual(audit.violations, []);
    assert.equal(audit.ok, true);
  });

  it('每根立柱都垂直落在礎石圓盤正中央，柱腳與礎石頂面零縫隙', () => {
    const frame = kokoTeaHouseGrid();
    assert.ok(frame.posts.length >= 6, `立柱不足（目前 ${frame.posts.length} 根）`);
    for (const [index, post] of frame.posts.entries()) {
      const footing = frame.footings[index];
      assert.ok(Math.hypot(post.x - footing.x, post.z - footing.z) < 1e-9, `post-${index} 沒對齊礎石`);
      const footingTop = footing.y + KOKO_TEA_HOUSE.footingHeight / 2;
      assert.ok(Math.abs(post.y - frame.postHeight - footingTop) < 1e-9, `post-${index} 柱腳浮空`);
      assert.ok(footing.y - KOKO_TEA_HOUSE.footingHeight / 2 >= KOKO_TEA_HOUSE.deckHeight - 1e-9, '礎石必須坐在緣側木板上');
    }
  });

  it('正面立柱等距排列於屋簷正下方，與後方白牆保持 0.4 以上走道淨距', () => {
    const frame = kokoTeaHouseGrid();
    const frontZ = Math.max(...frame.posts.map((post) => post.localZ));
    const front = frame.posts.filter((post) => Math.abs(post.localZ - frontZ) < 1e-9).sort((a, b) => a.localX - b.localX);
    assert.equal(front.length, KOKO_TEA_HOUSE.frontPostCount);
    const gaps = front.slice(1).map((post, index) => post.localX - front[index].localX);
    for (const gap of gaps) {
      assert.ok(Math.abs(gap - gaps[0]) < 1e-9, '正面立柱間距必須完全相等');
    }
    // 柱心到白牆面 → 扣掉半根柱寬才是實際走道淨距。
    assert.ok(frame.wallClearance - KOKO_TEA_HOUSE.postSize / 2 >= TEA_HOUSE_MIN_WALKWAY - 1e-9,
      `柱面與白牆淨距只有 ${(frame.wallClearance - KOKO_TEA_HOUSE.postSize / 2).toFixed(2)}m`);
    // 立柱不得與白牆牆體重疊。
    for (const [index, post] of frame.posts.entries()) {
      assert.equal(circleRectOverlap(post.x, post.z, KOKO_TEA_HOUSE.postSize / 2, frame.wall), false, `post-${index} 與白牆重疊`);
    }
    // 柱頂必須低於該柱位的屋瓦斜面。
    for (const [index, post] of frame.posts.entries()) {
      assert.ok(post.y <= frame.roofUndersideAt(post.localX) + 1e-9, `post-${index} 柱頭穿出屋瓦`);
    }
  });

  it('屋簷下緣比牆頂低 0.15，屋脊高於牆頂，屋頂完全封閉', () => {
    const frame = kokoTeaHouseGrid();
    assert.ok(frame.roofBase <= frame.wallTop - TEA_HOUSE_EAVE_OVERLAP + 1e-9,
      `屋簷下緣 ${frame.roofBase.toFixed(2)} 沒有包覆牆頂 ${frame.wallTop.toFixed(2)}`);
    assert.ok(frame.ridgeY > frame.wallTop + 0.2, '屋脊高度不足，屋頂會壓到牆體');
  });

  it('所有桁條都收在屋瓦外徑內，且長度不超過柱心跨距', () => {
    const frame = kokoTeaHouseGrid();
    const halfRoofWidth = frame.roofHalfWidth;
    const outerPostX = Math.max(...frame.posts.map((post) => Math.abs(post.localX)));
    for (const [index, purlin] of frame.purlins.entries()) {
      assert.ok(purlin.length <= outerPostX * 2 + KOKO_TEA_HOUSE.postSize + 1e-9, `purlin-${index} 超出柱心跨距`);
      const halfLength = purlin.length / 2;
      const reach = purlin.axis === 'x' ? Math.abs(purlin.localX) + halfLength : Math.abs(purlin.localX) + 0.03;
      assert.ok(reach <= halfRoofWidth + 1e-9, `purlin-${index} 從屋瓦側邊穿出`);
      assert.ok(purlin.y + 0.03 <= frame.roofUndersideAt(reach) + 1e-9, `purlin-${index} 穿出屋瓦斜面`);
    }
  });

  it('茶室牆體、緣側與屋簷都不與築地塀（白牆）相交', () => {
    const frame = kokoTeaHouseGrid();
    const bodies: Array<[string, PlanRect]> = [['牆體', frame.wall], ['緣側', frame.deck], ['屋簷', frame.roof]];
    for (const [label, rect] of bodies) {
      for (const [index, wall] of wallRects.entries()) {
        assert.equal(rectsOverlap(rect, wall), false, `茶室${label}與 wall-${index} 穿模`);
      }
    }
  });

  it('池水不壓到緣側木地板與茶室牆體', () => {
    const frame = kokoTeaHouseGrid();
    for (const [index, lump] of KOKO_GARDEN_POND.lumps.entries()) {
      assert.equal(circleRectOverlap(lump.x, lump.z, lump.radius, frame.deck), false, `pond-${index} 壓到緣側`);
      assert.equal(circleRectOverlap(lump.x, lump.z, lump.radius, frame.wall), false, `pond-${index} 壓到牆體`);
    }
  });

  it('障子拉門與緣側坐榻都收在立柱與白牆之間', () => {
    const frame = kokoTeaHouseGrid();
    const halfD = KOKO_TEA_HOUSE.depth / 2;
    assert.equal(frame.shoji.panels.length, KOKO_TEA_HOUSE.shojiPanelCount);
    // 障子嵌在白牆正面的開口裡，位於牆厚之內、緣側立柱之前。
    assert.ok(frame.shoji.z > halfD - KOKO_TEA_HOUSE.wallThickness, '障子必須裝在白牆正面');
    assert.ok(frame.shoji.z < halfD, '障子不可凸出白牆外皮');
    const frontZ = Math.max(...frame.posts.map((post) => post.localZ));
    assert.ok(frame.shoji.z < frontZ - KOKO_TEA_HOUSE.postSize, '障子必須收在正面立柱之後');
    for (const [index, post] of frame.posts.entries()) {
      const insidePanelBand = Math.abs(post.localX) <= (frame.shoji.panelWidth * KOKO_TEA_HOUSE.shojiPanelCount) / 2 + KOKO_TEA_HOUSE.postSize
        && Math.abs(post.localZ - frame.shoji.z) <= KOKO_TEA_HOUSE.postSize;
      assert.equal(insidePanelBand, false, `post-${index} 穿過障子`);
    }
    for (const panel of frame.shoji.panels) {
      assert.ok(panel.y - frame.shoji.panelHeight / 2 >= KOKO_TEA_HOUSE.deckHeight - 1e-9, '障子下緣浮空');
      assert.ok(panel.y + frame.shoji.panelHeight / 2 <= frame.wallTop + 1e-9, '障子頂到牆頂外');
    }
    assert.ok(frame.bench.y > KOKO_TEA_HOUSE.deckHeight, '緣側坐榻必須高於木地板');
    assert.ok(frame.bench.localZ > frame.shoji.z + KOKO_TEA_HOUSE.benchDepth / 2, '坐榻必須擺在障子之前的緣側上');
    assert.ok(frame.bench.localZ < frontZ, '坐榻不可凸出立柱之外');
    assert.ok(frame.bench.length <= KOKO_TEA_HOUSE.deckWidth, '坐榻長度超出緣側');
  });

  it('庭園點景與茶室、築地塀、池水、既有植栽全部零相交', () => {
    const frame = kokoTeaHouseGrid();
    const props = detailProps();
    const existing = existingProps();
    for (const prop of props) {
      for (const other of existing) {
        assert.ok(
          Math.hypot(prop.x - other.x, prop.z - other.z) >= prop.radius + other.radius - 1e-9,
          `${prop.id} 與 ${other.id} 穿模`,
        );
      }
      for (const [label, rect] of [['牆體', frame.wall], ['緣側', frame.deck], ['屋簷', frame.roof]] as Array<[string, PlanRect]>) {
        assert.equal(circleRectOverlap(prop.x, prop.z, prop.radius, rect), false, `${prop.id} 與茶室${label}穿模`);
      }
      for (const [index, wall] of wallRects.entries()) {
        assert.equal(circleRectOverlap(prop.x, prop.z, prop.radius, wall), false, `${prop.id} 與 wall-${index} 穿模`);
      }
      assert.equal(
        circleRectOverlap(prop.x, prop.z, prop.radius, rectOf(
          KOKO_DRY_GARDEN.x,
          KOKO_DRY_GARDEN.z,
          KOKO_DRY_GARDEN.width / 2,
          KOKO_DRY_GARDEN.depth / 2,
        )),
        false,
        `${prop.id} 壓在枯山水白砂上`,
      );
    }
    for (let i = 0; i < props.length; i += 1) {
      for (let j = i + 1; j < props.length; j += 1) {
        assert.ok(
          Math.hypot(props[i].x - props[j].x, props[i].z - props[j].z) >= props[i].radius + props[j].radius - 1e-9,
          `${props[i].id} 與 ${props[j].id} 穿模`,
        );
      }
    }
  });

  it('弧形切石橋真的跨在水面上，橋面中段高於兩端', () => {
    const bridge = KOKO_GARDEN_POND.stoneArchBridge;
    const parts = kokoGardenParts();
    const deck = parts.filter((group) => group.material.color === bridge.deckColor && group.poses.length > 1);
    assert.ok(deck.length > 0, '找不到弧形切石橋橋面');
    const ys = deck.flatMap((group) => group.poses.map((pose) => poseMatrix(pose)[13]));
    assert.ok(Math.max(...ys) > Math.min(...ys) + 0.1, '橋面沒有拱起');
    const peakIndex = ys.indexOf(Math.max(...ys));
    assert.ok(peakIndex > 0 && peakIndex < ys.length - 1, '橋面最高點必須落在中段');
    // 兩端都落在池水裡，才算「跨越溪流」。
    for (const side of [-1, 1]) {
      const endX = bridge.x + Math.sin(bridge.yaw) * side * bridge.halfLength;
      const endZ = bridge.z + Math.cos(bridge.yaw) * side * bridge.halfLength;
      const overWater = KOKO_GARDEN_POND.lumps.some((lump) => Math.hypot(lump.x - endX, lump.z - endZ) < lump.radius);
      assert.ok(overWater, `切石橋第 ${side} 端沒有跨在水面上`);
    }
  });

  it('庭園點景都有實體碰撞，玩家不會走穿石水鉢或燈籠', () => {
    const obstacles = kokoGardenDetailObstacles();
    assert.equal(obstacles.length, 3 + KOKO_GARDEN_DETAILS.azaleas.length);
    for (const prop of detailProps()) {
      const obstacle = obstacles.find((entry) => (
        Math.abs(entry.x - (KOKO_GARDEN_ORIGIN[0] + prop.x)) < 1e-9
        && Math.abs(entry.z - (KOKO_GARDEN_ORIGIN[1] + prop.z)) < 1e-9
      ));
      assert.ok(obstacle, `${prop.id} 缺少實體碰撞`);
      assert.ok(obstacle.radius > 0.1, `${prop.id} 碰撞半徑過小`);
    }
  });

  it('整座庭園（含新增點景）仍落在島台草地內', () => {
    const audit = kokoGardenAudit(islandRadius);
    assert.deepEqual(audit.violations, []);
    assert.equal(audit.ok, true);
  });

  it('所有片段都貼地：沒有任何量體沉到 Y < 0 或浮在半空', () => {
    const parts = kokoGardenParts();
    for (const group of parts) {
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        assert.ok(matrix[13] > -0.02, `量體沉到地面以下（${group.geometry} y=${matrix[13].toFixed(3)}）`);
        assert.ok(Math.hypot(matrix[12], matrix[14]) <= 3.3, `量體飄出庭園（${group.geometry}）`);
      }
    }
  });

  it('杜鵑花叢是圓潤球體堆疊，不是尖刺多面體', () => {
    const parts = kokoGardenParts();
    const azaleaGroups = parts.filter((group) => [
      KOKO_GARDEN_DETAILS.azaleaLeafColor,
      KOKO_GARDEN_DETAILS.azaleaLeafDarkColor,
      KOKO_GARDEN_DETAILS.azaleaFlowerColor,
    ].includes(group.material.color as never));
    assert.ok(azaleaGroups.length >= 3, '找不到杜鵑花叢片段');
    for (const group of azaleaGroups) {
      assert.ok(group.geometry.startsWith('sphere|'), `杜鵑花叢必須用球體（目前 ${group.geometry}）`);
    }
  });
});
