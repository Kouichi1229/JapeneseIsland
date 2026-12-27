import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import { ISLAND_SURFACE_Y, islandGroundHeight, islandLandmarkBaseY, resolveIslandPosition } from '@/components/world/islandLayout';
import {
  OKINAWA_GROUND_Y,
  OKINAWA_MAX_STEP_RISE,
  OKINAWA_SANDBOX_RADIUS,
  OKINAWA_WALK_SURFACE,
  OKINAWA_TERRACE_ZONE,
  SENAGA_TERRACE,
  SENAGA_TERRACE_PLATFORM_Y,
  SENAGA_TERRACE_STAIRS_DEPTH,
  SENAGA_TERRACE_TOTAL_DEPTH,
  SENAGA_ZONE_PLATFORM_CENTER,
  okinawaHeightAt,
  OKINAWA_WALK_TERRACE_ORIGIN,
  okinawaWalkTerraceHeightAt,
  resolveOkinawaWalk,
  senagaTerraceHeightAt,
  senagaZoneApproachPoint,
  senagaZoneHeightAt,
  senagaZonePoint,
  senagaZoneStepCenter,
  shuriHillHeightAt,
  taketomiBridgeHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_TAKETOMI_BRIDGE, OKINAWA_TAKETOMI_ISLET } from '@/features/okinawa/engine/okinawaWorldLayout';
import { SENAGA_CLUSTER, SENAGA_TOTAL_DEPTH } from '@/data/okinawa/senagaTerrace';
import {
  SENAGA_DECK_DEPTH,
  senagaLevelCenterPoint,
  senagaStepCenter,
} from '@/features/okinawa/engine/okinawaSenagaTerrace';
import { createOkinawaSceneWalkSurface } from '@/features/okinawa/engine/okinawaSceneMaps';

/** 從瀬長島露台正前方往山頂木棧台方向逐格走，回傳每一步的高度。 */
function walkTerrace(fromDepth: number, toDepth: number, step = 0.1) {
  const pointAt = (depth: number) => ({ x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ - depth });
  let depth = fromDepth;
  const start = pointAt(depth);
  const heights = [okinawaHeightAt(start.x, start.z)];
  const direction = Math.sign(toDepth - fromDepth);
  while (Math.abs(toDepth - depth) > 1e-9) {
    const nextDepth = Math.abs(toDepth - depth) <= step ? toDepth : depth + direction * step;
    const from = pointAt(depth);
    const to = pointAt(nextDepth);
    const next = OKINAWA_WALK_SURFACE.resolve(from.x, from.z, to.x, to.z);
    assert.ok(
      Math.hypot(next.x - to.x, next.z - to.z) < 1e-6,
      `露台深度 ${depth.toFixed(2)} 走到 ${nextDepth.toFixed(2)} 被擋住`,
    );
    depth = nextDepth;
    heights.push(okinawaHeightAt(next.x, next.z));
  }
  return heights;
}

describe('沖繩五大觀光沙盒島的可走邊界', () => {
  it('沙盒由半徑 10.8m 擴建為直徑 45m 的五大觀光區', () => {
    assert.equal(OKINAWA_SANDBOX_RADIUS, 22.5);
    assert.equal(OKINAWA_SANDBOX_RADIUS * 2, 45);
  });

  it('圈內座標原樣保留，超出海岸線的位移會被擋在岸邊', () => {
    assert.deepEqual(resolveOkinawaWalk(0, 0, 3, 4), { x: 3, z: 4 });
    const blocked = resolveOkinawaWalk(0, 0, 0, 60);
    assert.equal(blocked.x, 0);
    assert.equal(blocked.z, 0);
    const shore = resolveOkinawaWalk(14, 10, 18, 12.5);
    assert.equal(Number(shore.x.toFixed(4)), 18);
    const intoSea = resolveOkinawaWalk(18, 12.5, 19, 13);
    assert.ok(Math.hypot(intoSea.x, intoSea.z) <= OKINAWA_SANDBOX_RADIUS, '不能走出海岸線');
    assert.notDeepEqual({ x: intoSea.x, z: intoSea.z }, { x: 19, z: 13 });
  });

  it('瀨長島露台整座都落在新的可走範圍內', () => {
    const backCorner = senagaZonePoint(SENAGA_TERRACE.x + SENAGA_TERRACE.halfWidth, SENAGA_TERRACE.z - SENAGA_TERRACE_TOTAL_DEPTH);
    assert.ok(Math.hypot(backCorner.x, backCorner.z) < OKINAWA_SANDBOX_RADIUS);
    assert.equal(OKINAWA_TERRACE_ZONE.rotation, Math.PI);
    assert.equal(senagaZoneHeightAt(SENAGA_ZONE_PLATFORM_CENTER.x, SENAGA_ZONE_PLATFORM_CENTER.z), SENAGA_TERRACE_PLATFORM_Y);
  });

  it('露台以外的平地高度固定為 0', () => {
    assert.equal(OKINAWA_GROUND_Y, 0);
    for (const [x, z] of [[3, -4], [0, 0], [0, 18], [-6, 12], [4, -20]]) {
      assert.equal(okinawaHeightAt(x, z), 0, `(${x}, ${z}) 應為平地`);
    }
  });
});

describe('瀬長島藍白階梯露台：三層平台都踩得到', () => {
  it('三層露台共 12 階，每一階踏面中心都大於 0 且逐階遞增到 3.0m', () => {
    const heights = Array.from({ length: SENAGA_CLUSTER.stairSteps * SENAGA_CLUSTER.levels }, (_, index) => {
      const point = senagaStepCenter(index);
      const height = OKINAWA_WALK_SURFACE.heightAt(point.x, point.z);
      assert.ok(height > 0, `第 ${index + 1} 階高度不該是 0`);
      return height;
    });
    assert.deepEqual(heights, [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3]);
  });

  it('踏面全寬度（含左右扶手邊緣）都回傳正確高度，不會踩空穿模', () => {
    for (let index = 0; index < SENAGA_CLUSTER.stairSteps * SENAGA_CLUSTER.levels; index += 1) {
      const expected = OKINAWA_WALK_SURFACE.heightAt(senagaStepCenter(index).x, senagaStepCenter(index).z);
      for (const ratio of [-0.97, -0.5, 0, 0.5, 0.97]) {
        const x = SENAGA_CLUSTER.centerX + ratio * SENAGA_CLUSTER.halfWidth;
        const z = senagaStepCenter(index).z;
        assert.equal(OKINAWA_WALK_SURFACE.heightAt(x, z), expected, `第 ${index + 1} 階全寬度高度錯誤`);
      }
    }
  });

  it('露台與平台之間沒有會讓角色掉回平地的縫隙', () => {
    for (let depth = 0; depth <= SENAGA_TOTAL_DEPTH; depth += 0.02) {
      const x = SENAGA_CLUSTER.centerX;
      const z = SENAGA_CLUSTER.frontZ - depth;
      assert.ok(okinawaHeightAt(x, z) > 0, `深度 ${depth.toFixed(2)} 出現高度 0 的縫隙`);
    }
  });

  it('沿正面石階一路走到山頂木棧台，高度從 0 遞增至 3.0 再走回地面', () => {
    const up = walkTerrace(-0.6, SENAGA_TOTAL_DEPTH + 1.8);
    assert.equal(up[0], 0);
    assert.equal(up[up.length - 1], 3.0);
    for (let index = 1; index < up.length; index += 1) {
      assert.ok(up[index] >= up[index - 1], '高度不該倒退');
      assert.ok(up[index] - up[index - 1] <= OKINAWA_MAX_STEP_RISE);
    }
    const down = walkTerrace(SENAGA_TOTAL_DEPTH + 1.8, -0.6);
    assert.equal(down[0], 3.0);
    assert.equal(down[down.length - 1], 0);
    assert.equal(senagaLevelCenterPoint(2).y, 2.0);
    assert.equal(senagaLevelCenterPoint(3).y, 3.0);
  });

  it('露台側緣與後方落差擋住角色，無法從側面穿牆上高台', () => {
    const level2 = senagaLevelCenterPoint(2);
    const outsideX = { x: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth + 0.9, z: level2.z };
    const insideX = { x: SENAGA_CLUSTER.centerX, z: level2.z };
    const side = resolveOkinawaWalk(outsideX.x, outsideX.z, insideX.x, insideX.z);
    assert.equal(Number(side.x.toFixed(6)), Number(outsideX.x.toFixed(6)));

    const behind = { x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH - SENAGA_DECK_DEPTH - 0.8 };
    const deckEdge = { x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH - 0.2 };
    const back = resolveOkinawaWalk(behind.x, behind.z, deckEdge.x, deckEdge.z);
    assert.equal(Number(back.z.toFixed(6)), Number(behind.z.toFixed(6)));

    const front = { x: SENAGA_CLUSTER.centerX, z: SENAGA_CLUSTER.frontZ + 1.6 };
    const teleport = resolveOkinawaWalk(front.x, front.z, insideX.x, insideX.z);
    assert.equal(Number(teleport.z.toFixed(6)), Number(front.z.toFixed(6)), '不能從平地一步瞬移上平台');
  });

  it('被擋住時仍可沿著露台側面滑行', () => {
    const level2 = senagaLevelCenterPoint(2);
    const from = { x: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth + 0.6, z: level2.z };
    const slide = resolveOkinawaWalk(from.x, from.z, from.x - 0.4, from.z - 0.6);
    assert.ok(Math.abs(slide.z - from.z) > 1e-6, '沿露台側面的位移要保留');
    assert.ok(slide.x >= from.x - 1e-6, '側面滑行不可穿進露台量體');
  });
});

describe('首里古街石疊緩坡', () => {
  it('南坡上升、平台持平、北坡下降，坡度都在一階以內', () => {
    const ridge = [0.2, -1.0, -2.5, -4.0, -5.5, -7.5, -10.0, -11.5, -13.0, -14.5];
    const heights = ridge.map((z) => shuriHillHeightAt(12, z));
    assert.equal(heights[0], 0);
    assert.equal(heights[4], 1.0);
    assert.equal(heights[6], 1.0);
    assert.equal(heights[heights.length - 1], 0);
    for (let index = 1; index <= 4; index += 1) {
      assert.ok(heights[index] >= heights[index - 1], '南坡高度應遞增');
    }
    for (let index = 7; index < heights.length; index += 1) {
      assert.ok(heights[index] <= heights[index - 1], '北坡高度應遞減');
    }
    for (let index = 1; index < heights.length; index += 1) {
      assert.ok(Math.abs(heights[index] - heights[index - 1]) <= OKINAWA_MAX_STEP_RISE + 0.05);
    }
    assert.equal(shuriHillHeightAt(7.9, -5), 0, '丘陵外側仍是平地');
  });

  it('角色可以走上緩坡抵達古民家平台，兩側斷崖會擋住橫切', () => {
    const climb = resolveOkinawaWalk(12, 0.4, 12, -0.4);
    assert.ok(climb.z < 0, '坡道入口可以直接走上去');
    const sideways = resolveOkinawaWalk(12, -5.2, 16.8, -5.2);
    assert.equal(sideways.x, 12, '平台邊緣的斷崖應擋住橫切');
  });
});

describe('竹富島跨海弧形木橋', () => {
  const bridge = OKINAWA_TAKETOMI_BRIDGE;

  it('橋面中段抬高、兩端貼齊海岸與沙洲', () => {
    assert.ok(Math.abs(taketomiBridgeHeightAt(0, bridge.nearZ)) < 1e-6);
    assert.ok(Math.abs(taketomiBridgeHeightAt(0, bridge.farZ)) < 1e-6);
    const mid = taketomiBridgeHeightAt(0, (bridge.nearZ + bridge.farZ) / 2);
    assert.ok(mid > 0.4, `橋面中段高度 ${mid.toFixed(2)} 太低`);
    for (let z = bridge.nearZ; z >= bridge.farZ; z -= 0.1) {
      assert.ok(taketomiBridgeHeightAt(0, z) >= 0);
      assert.ok(taketomiBridgeHeightAt(bridge.halfWidth + 0.4, z) === 0, '橋外側不該有橋面高度');
    }
  });

  it('弧形木橋的每一步高度都大於 0 且坡度小於一階限制', () => {
    let previous = taketomiBridgeHeightAt(0, bridge.nearZ);
    for (let z = bridge.nearZ - 0.1; z >= bridge.farZ; z -= 0.1) {
      const height = taketomiBridgeHeightAt(0, z);
      assert.ok(height >= 0);
      assert.ok(Math.abs(height - previous) <= OKINAWA_MAX_STEP_RISE);
      previous = height;
    }
  });

  it('角色可以從主島走過木橋登島，但橫向會被護欄擋住', () => {
    let z = -21.4;
    const points = [z];
    while (z > -27.5) {
      const next = resolveOkinawaWalk(0, z, 0, z - 0.1);
      assert.ok(next.z < z, `z=${z.toFixed(2)} 過橋時被擋住`);
      z = next.z;
      points.push(z);
    }
    assert.ok(points[points.length - 1] <= OKINAWA_TAKETOMI_ISLET.z + OKINAWA_TAKETOMI_ISLET.radius);

    const mid = (bridge.nearZ + bridge.farZ) / 2;
    const sideways = resolveOkinawaWalk(0, mid, 2.6, mid);
    assert.equal(sideways.x, 0, '木橋護欄外是海水，不能走出去');
  });
});

describe('建築外牆碰撞（分區地圖各自的碰撞箱）', () => {
  it('無法走進那霸空港航廈、國際通伴手禮店與首里民宿', () => {
    const naha = createOkinawaSceneWalkSurface('naha-airport');
    const terminal = naha.resolve(5.4, 17.4, 8.6, 17.4);
    assert.equal(terminal.x, 5.4, '航廈外牆應擋住角色');

    const makishi = createOkinawaSceneWalkSurface('makishi-dori');
    const shop = makishi.resolve(-7.2, 0.4, -7.2, -2.2);
    assert.equal(shop.z, 0.4, '伴手禮店外牆應擋住角色');

    const shuri = createOkinawaSceneWalkSurface('shuri-oldtown');
    const minshuku = shuri.resolve(11.0, -7.4, 14.3, -7.4);
    assert.ok(minshuku.x < 13.0, '首里民宿外牆應擋住角色');
  });
});

describe('登島觀光漫遊（單島箱庭）的瀨長島露台高度', () => {
  it('露台落點與景點資料 okinawa-spot-8 的 offset 一致', () => {
    assert.deepEqual({ ...OKINAWA_WALK_TERRACE_ORIGIN }, { x: 0, z: -7.6 });
  });

  it('走上白色階梯時高度逐階抬升，平台為 1.1，離開露台回到 0', () => {
    const { x, z } = OKINAWA_WALK_TERRACE_ORIGIN;
    assert.equal(okinawaWalkTerraceHeightAt(x, z + 0.6), 0);
    for (let index = 0; index < SENAGA_TERRACE.stepCount; index += 1) {
      const midZ = z - (index + 0.5) * SENAGA_TERRACE.stepDepth;
      assert.equal(okinawaWalkTerraceHeightAt(x, midZ), (index + 1) * SENAGA_TERRACE.stepRise);
    }
    const platformZ = z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth / 2;
    assert.equal(okinawaWalkTerraceHeightAt(x, platformZ), SENAGA_TERRACE_PLATFORM_Y);
  });

  it('漫遊露台的全寬度每一階都大於 0，角色不會沉進台階', () => {
    const { x, z } = OKINAWA_WALK_TERRACE_ORIGIN;
    for (let index = 0; index < SENAGA_TERRACE.stepCount; index += 1) {
      const midZ = z - (index + 0.5) * SENAGA_TERRACE.stepDepth;
      for (const ratio of [-0.99, -0.5, 0, 0.5, 0.99]) {
        const height = okinawaWalkTerraceHeightAt(x + ratio * SENAGA_TERRACE.halfWidth, midZ);
        assert.ok(height > 0, `漫遊露台 x 偏移 ${ratio} 的第 ${index + 1} 階高度為 0`);
      }
    }
  });

  it('景點箱庭的露台高度與沙盒露台使用同一組台階尺寸', () => {
    const { x, z } = OKINAWA_WALK_TERRACE_ORIGIN;
    const mockStep = senagaTerraceHeightAt(
      x + (SENAGA_TERRACE.x - OKINAWA_WALK_TERRACE_ORIGIN.x),
      z + (SENAGA_TERRACE.z - OKINAWA_WALK_TERRACE_ORIGIN.z) - 0.2,
    );
    assert.equal(mockStep, SENAGA_TERRACE.stepRise);
  });
});

describe('沖繩旅行島觀光漫遊：白色階梯不再穿模', () => {
  const okinawa = islands.find((island) => island.id === 'okinawa-island')!;
  const terraceSpot = okinawa.spots.find((spot) => spot.id === 'okinawa-spot-8')!;
  const { x, z } = OKINAWA_WALK_TERRACE_ORIGIN;

  it('角色踩上白色階梯時站立高度逐階抬升，而不是停在地面 0', () => {
    assert.equal(islandGroundHeight(okinawa, x, z + 0.6), ISLAND_SURFACE_Y);
    assert.equal(islandGroundHeight(okinawa, x, z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth - 0.4), ISLAND_SURFACE_Y);
    for (let index = 0; index < SENAGA_TERRACE.stepCount; index += 1) {
      const midZ = z - (index + 0.5) * SENAGA_TERRACE.stepDepth;
      const y = islandGroundHeight(okinawa, x, midZ);
      assert.equal(y, ISLAND_SURFACE_Y + (index + 1) * SENAGA_TERRACE.stepRise);
      assert.ok(y > ISLAND_SURFACE_Y, `第 ${index + 1} 階仍停在平地高度`);
    }
    const platformZ = z - SENAGA_TERRACE_STAIRS_DEPTH - SENAGA_TERRACE.platformDepth / 2;
    assert.equal(islandGroundHeight(okinawa, x, platformZ), ISLAND_SURFACE_Y + SENAGA_TERRACE_PLATFORM_Y);
  });

  it('露台地標群組固定在島面，不會因階梯高度被整座抬高', () => {
    assert.equal(islandLandmarkBaseY(okinawa, terraceSpot), ISLAND_SURFACE_Y);
    assert.deepEqual(terraceSpot.offset, [OKINAWA_WALK_TERRACE_ORIGIN.x, OKINAWA_WALK_TERRACE_ORIGIN.z]);
  });

  it('階梯入口不再有隱形阻擋圈，可以直接走上露台', () => {
    const resolved = resolveIslandPosition(okinawa, x, z - 0.2, { includeSpots: true });
    assert.deepEqual({ x: resolved.x, z: resolved.z }, { x, z: z - 0.2 });
  });
});
