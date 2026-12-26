import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import { ISLAND_SURFACE_Y, islandGroundHeight, islandLandmarkBaseY, resolveIslandPosition } from '@/components/world/islandLayout';
import {
  OKINAWA_GROUND_Y,
  OKINAWA_MAX_STEP_RISE,
  OKINAWA_SANDBOX_RADIUS,
  OKINAWA_WALK_SURFACE,
  SENAGA_TERRACE,
  SENAGA_TERRACE_BACK_Z,
  SENAGA_TERRACE_PLATFORM_Y,
  SENAGA_TERRACE_STAIRS_DEPTH,
  okinawaHeightAt,
  OKINAWA_WALK_TERRACE_ORIGIN,
  okinawaWalkTerraceHeightAt,
  resolveOkinawaWalk,
  senagaTerraceHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';

/** 從前緣往海側逐格走，回傳每一步的高度；用來驗證「只能走階梯」。 */
function walkAlong(x: number, fromZ: number, toZ: number, step = 0.1) {
  let z = fromZ;
  const heights = [okinawaHeightAt(x, z)];
  const direction = Math.sign(toZ - fromZ);
  while (Math.abs(toZ - z) > 1e-9) {
    const nextZ = Math.abs(toZ - z) <= step ? toZ : z + direction * step;
    const next = OKINAWA_WALK_SURFACE.resolve(x, z, x, nextZ);
    assert.equal(next.x, x, '沿著露台中線走不該被推離');
    assert.ok(Math.abs(next.z - nextZ) < 1e-9, `z=${z.toFixed(2)} 走到 ${nextZ.toFixed(2)} 被擋住`);
    z = next.z;
    heights.push(okinawaHeightAt(x, z));
  }
  return heights;
}

describe('沖繩島半徑往外擴充', () => {
  it('沙盒半徑由 8.6m 擴充到 10.8m', () => {
    assert.equal(OKINAWA_SANDBOX_RADIUS, 10.8);
    assert.ok(OKINAWA_SANDBOX_RADIUS > 8.6);
  });

  it('超出半徑的座標仍投影回圓周，圈內座標原樣保留', () => {
    assert.deepEqual(resolveOkinawaWalk(0, 0, 3, 4), { x: 3, z: 4 });
    const clamped = resolveOkinawaWalk(0, 0, 0, 20);
    assert.equal(clamped.x, 0);
    assert.equal(Number(clamped.z.toFixed(6)), OKINAWA_SANDBOX_RADIUS);
    const diagonal = resolveOkinawaWalk(0, 0, 30, 40);
    assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - OKINAWA_SANDBOX_RADIUS) < 1e-9);
    assert.ok(diagonal.x > 0 && diagonal.z > 0);
  });

  it('瀨長島露台整座都落在新的可走動半徑內', () => {
    assert.ok(SENAGA_TERRACE_BACK_Z < 0);
    const corner = Math.hypot(SENAGA_TERRACE_BACK_Z, Math.abs(SENAGA_TERRACE.x) + SENAGA_TERRACE.halfWidth);
    assert.ok(corner < OKINAWA_SANDBOX_RADIUS, `露台角落 ${corner.toFixed(2)} 超出可走半徑`);
    assert.equal(OKINAWA_WALK_SURFACE.heightAt(SENAGA_TERRACE.x, SENAGA_TERRACE_BACK_Z + 0.1), SENAGA_TERRACE_PLATFORM_Y);
  });
});

describe('瀨長島白色階梯露台的可走高度', () => {
  it('露台以外的地面高度固定為 0', () => {
    assert.equal(OKINAWA_GROUND_Y, 0);
    assert.equal(okinawaHeightAt(3, -4), 0);
    assert.equal(okinawaHeightAt(0, 0), 0);
    assert.equal(okinawaHeightAt(SENAGA_TERRACE.x, SENAGA_TERRACE.z + 0.5), 0);
    assert.equal(okinawaHeightAt(SENAGA_TERRACE.halfWidth + 0.4, -8), 0);
  });

  it('高度沿階梯逐階遞增，平台頂端為 1.1m', () => {
    const expected = Array.from(
      { length: SENAGA_TERRACE.stepCount },
      (_, index) => (index + 1) * SENAGA_TERRACE.stepRise,
    );
    assert.deepEqual(expected, [0.22, 0.44, 0.66, 0.88, 1.1]);
    for (let index = 0; index < SENAGA_TERRACE.stepCount; index += 1) {
      const midZ = SENAGA_TERRACE.z - (index + 0.5) * SENAGA_TERRACE.stepDepth;
      assert.equal(senagaTerraceHeightAt(SENAGA_TERRACE.x, midZ), expected[index]);
    }
    assert.equal(SENAGA_TERRACE_PLATFORM_Y, 1.1);
    assert.equal(senagaTerraceHeightAt(SENAGA_TERRACE.x, SENAGA_TERRACE_BACK_Z + 0.2), SENAGA_TERRACE_PLATFORM_Y);
  });

  it('平台後緣之外回到地面高度', () => {
    assert.equal(senagaTerraceHeightAt(SENAGA_TERRACE.x, SENAGA_TERRACE_BACK_Z - 0.05), 0);
    assert.equal(senagaTerraceHeightAt(SENAGA_TERRACE.x, -14), 0);
  });

  it('階梯全寬度（含左右兩側扶手邊緣）都回傳正確階梯高度，不會踩空穿模', () => {
    const edges = [0, -0.99, -0.5, 0, 0.5, 0.99];
    for (let index = 0; index < SENAGA_TERRACE.stepCount; index += 1) {
      const expected = (index + 1) * SENAGA_TERRACE.stepRise;
      const midZ = SENAGA_TERRACE.z - (index + 0.5) * SENAGA_TERRACE.stepDepth;
      for (const ratio of edges) {
        const x = SENAGA_TERRACE.x + ratio * SENAGA_TERRACE.halfWidth;
        const height = OKINAWA_WALK_SURFACE.heightAt(x, midZ);
        assert.equal(height, expected, `x=${x.toFixed(2)} 第 ${index + 1} 階高度錯誤`);
        assert.ok(height > 0, `x=${x.toFixed(2)} 第 ${index + 1} 階仍回傳平地高度`);
      }
    }
    // 頂端平台同樣要在全寬度站得住腳。
    const platformZ = SENAGA_TERRACE_BACK_Z + SENAGA_TERRACE.platformDepth / 2;
    for (const ratio of edges) {
      const x = SENAGA_TERRACE.x + ratio * SENAGA_TERRACE.halfWidth;
      assert.equal(OKINAWA_WALK_SURFACE.heightAt(x, platformZ), SENAGA_TERRACE_PLATFORM_Y);
    }
  });

  it('每階之間的台階邊界連續，沒有會讓角色掉回平地的縫隙', () => {
    const totalDepth = SENAGA_TERRACE_STAIRS_DEPTH;
    for (let offset = 0; offset <= totalDepth; offset += 0.02) {
      const z = SENAGA_TERRACE.z - offset;
      const height = OKINAWA_WALK_SURFACE.heightAt(SENAGA_TERRACE.x, z);
      assert.ok(height > 0, `z=${z.toFixed(2)} 出現高度 0 的縫隙`);
    }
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
});

describe('角色可以走階梯登頂，但不能穿牆', () => {
  it('沿正面階梯一路走到平台，高度從 0 遞增至 1.1', () => {
    const heights = walkAlong(0, SENAGA_TERRACE.z + 0.6, SENAGA_TERRACE_BACK_Z + 0.3);
    assert.equal(heights[0], 0);
    assert.equal(heights[heights.length - 1], SENAGA_TERRACE_PLATFORM_Y);
    for (let index = 1; index < heights.length; index += 1) {
      assert.ok(heights[index] >= heights[index - 1], '高度不該倒退');
      assert.ok(heights[index] - heights[index - 1] <= OKINAWA_MAX_STEP_RISE);
    }
  });

  it('從平台沿同一道階梯走回地面', () => {
    const heights = walkAlong(0, SENAGA_TERRACE_BACK_Z + 0.3, SENAGA_TERRACE.z + 0.6);
    assert.equal(heights[0], SENAGA_TERRACE_PLATFORM_Y);
    assert.equal(heights[heights.length - 1], 0);
  });

  it('平台側面與後方欄杆會擋住角色，無法直接走進高台', () => {
    const sideX = SENAGA_TERRACE.halfWidth + 0.4;
    const blocked = resolveOkinawaWalk(sideX, -9, SENAGA_TERRACE.x, -9);
    assert.equal(blocked.x, sideX, '側面應該擋住');
    assert.equal(blocked.z, -9);

    const back = resolveOkinawaWalk(SENAGA_TERRACE.x, -9, SENAGA_TERRACE.x, SENAGA_TERRACE_BACK_Z - 0.4);
    assert.equal(back.z, -9, '後方欄杆應該擋住');

    const teleport = resolveOkinawaWalk(SENAGA_TERRACE.x, -4, SENAGA_TERRACE.x, -9);
    assert.equal(teleport.z, -4, '不能從正面平地直接瞬移上平台');
  });

  it('被擋住時仍可沿著露台側面滑行', () => {
    const sideX = SENAGA_TERRACE.halfWidth + 0.4;
    const slide = resolveOkinawaWalk(sideX, -9, SENAGA_TERRACE.x - 0.1, -9.3);
    assert.ok(slide.z < -9, '沿 z 軸的位移要保留');
    assert.ok(slide.x > SENAGA_TERRACE.halfWidth, '不能穿進平台');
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
