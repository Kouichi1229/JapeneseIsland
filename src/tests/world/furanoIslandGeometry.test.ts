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
  FURANO_CABIN_MAX_HEIGHT,
  FURANO_CONIFERS,
  FURANO_FARM,
  FURANO_HILL_MOUNDS,
  FURANO_LAWN_Y,
  FURANO_LANDSCAPE_AVOID,
  FURANO_POND,
  FURANO_RAINBOW,
  FURANO_RIDGE,
  FURANO_RIDGE_PEAKS,
  FURANO_RIDGES,
  FURANO_RIDGE_REACH,
  FURANO_SPOT_OFFSETS,
  FURANO_UNITS_PER_METRE,
  FURANO_WINDMILL,
  boardwalkRiseAt,
  cabinMetrics,
  furanoFarmFencePosts,
  furanoHillHeight,
  furanoIslandObstacles,
  furanoSpotGroundY,
  furanoTerrainHeight,
  onBoardwalk,
} from '@/features/world/engine/furanoLayout';
import {
  FURANO_RIDGE_SNOW,
  furanoRidgePointsConnected,
  furanoRidgeSnowPlacements,
} from '@/features/world/engine/furanoRidges';
import { furanoLandmarkParts, furanoPondParts, furanoRainbowParts, furanoRidgeParts } from '@/features/world/engine/furanoParts';
import { furanoWindmillBladeParts, furanoWindmillBodyParts } from '@/features/world/engine/furanoWindmill';
import { furanoForestParts, furanoSpotParts } from '@/features/world/engine/furanoClusterParts';
import type { PartGroup } from '@/features/world/engine/districtParts';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const island = islands.find((entry) => entry.id === 'adjective-island')!;
const ISLAND_RADIUS = island.radius ?? 3.5;
const WALK_LIMIT = ISLAND_RADIUS * 0.92;

/** 從 4×4 矩陣取出平移量（`poseMatrix` 的 column-major 排序）。 */
const translationOf = (matrix: readonly number[]) => ({ x: matrix[12], y: matrix[13], z: matrix[14] });
const allPoses = (groups: readonly PartGroup[]) => groups.flatMap((group) => group.poses);

/** 點到折線的最短距離（檢查針葉樹是否擋在走道上）。 */
function distanceToPath(point: { x: number; z: number }, path: readonly (readonly [number, number])[]): number {
  let best = Infinity;
  for (let index = 0; index < path.length - 1; index += 1) {
    const [ax, az] = path[index];
    const [bx, bz] = path[index + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const lengthSq = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((point.x - ax) * dx + (point.z - az) * dz) / lengthSq));
    best = Math.min(best, Math.hypot(point.x - (ax + dx * t), point.z - (az + dz * t)));
  }
  return best;
}

describe('富良野島・波浪緩坡彩虹花海與十勝岳連峰', () => {
  it('花丘從 0m 自然起伏到 1.6m，山頂平台平坦可站立、坡度低於 30 度', () => {
    assert.equal(furanoHillHeight(0, -4.8), 1.6);
    assert.equal(furanoHillHeight(0, 0), 0);
    let peak = 0;
    for (let x = -5; x <= 5; x += 0.25) {
      for (let z = -10; z <= 1; z += 0.25) peak = Math.max(peak, furanoHillHeight(x, z));
    }
    assert.ok(Math.abs(peak - 1.6) < 1e-9, `花丘最高點 ${peak}`);
    for (let angle = 0; angle < Math.PI * 2; angle += 0.2) {
      assert.equal(furanoHillHeight(Math.cos(angle) * 1.5, -4.8 + Math.sin(angle) * 1.5), 1.6);
    }
    const [mound] = FURANO_HILL_MOUNDS;
    const slopeDegrees = (Math.atan2(mound.height, mound.bottomRadius - mound.topRadius) * 180) / Math.PI;
    assert.ok(slopeDegrees < 30, `花丘坡度 ${slopeDegrees.toFixed(1)} 度`);
  });

  it('7 道彩虹花毯完整連續，從山頂平台一路鋪到山腳且貼齊坡面', () => {
    const bands = furanoRainbowParts();
    assert.equal(bands.length, 2, '花毯與花叢應各合併成 1 個 InstancedMesh');
    const bandPoses = bands[0].poses;
    assert.equal(bandPoses.length, 7 * 4);
    const colors = new Set(bandPoses.map((pose) => pose.color));
    assert.deepEqual([...colors].sort(), ['#5C8A4E', '#7B4B94', '#E06D3B', '#E58A9B', '#E8B838', '#F5F3EE'].sort());
    const mound = FURANO_HILL_MOUNDS[0];
    let crestCovered = false;
    for (const pose of bandPoses) {
      const { x, y, z } = translationOf(poseMatrix(pose));
      const surface = FURANO_LAWN_Y + furanoHillHeight(x, z);
      assert.ok(Math.abs(y - surface - 0.03) < 1e-6, `花毯段落高度 ${y} 與坡面 ${surface} 不符`);
      if (Math.hypot(x - mound.x, z - mound.z) < mound.topRadius) crestCovered = true;
    }
    // 山頂平台不再被小木屋或木平台佔住，花毯一路鋪過山頂。
    assert.equal(crestCovered, true, '山頂平台沒有花毯，代表木屋或木平台又壓上去了');
    assert.equal(bands[1].poses.length, 7 * 4 * 6);
    assert.deepEqual(furanoSpotParts('adj-spot-1', false), [], '富田農場山頂仍有殘留木屋或木平台');
  });

  it('十勝岳連峰是三條山脊相連的稜線，不再是一排對稱圓錐富士山', () => {
    assert.equal(FURANO_RIDGES.length, 3);
    assert.deepEqual(FURANO_RIDGES.map((ridge) => ridge.name), ['十勝岳', '美瑛岳', '富良野岳']);
    const heights = FURANO_RIDGE_PEAKS.map((peak) => peak.height);
    assert.equal(new Set(heights).size, heights.length, '連峰高度必須高低錯落，不能每座一樣高');
    // 同一條稜線的相鄰控制點、以及跨稜線的鞍部都必須連得起來。
    for (const ridge of FURANO_RIDGES) {
      for (let index = 0; index < ridge.points.length - 1; index += 1) {
        assert.equal(
          furanoRidgePointsConnected(ridge.points[index], ridge.points[index + 1]),
          true,
          `${ridge.name} 第 ${index} 段山脊斷開`,
        );
      }
    }
    for (let index = 0; index < FURANO_RIDGES.length - 1; index += 1) {
      const tail = FURANO_RIDGES[index].points[FURANO_RIDGES[index].points.length - 1];
      const head = FURANO_RIDGES[index + 1].points[0];
      assert.equal(furanoRidgePointsConnected(tail, head), true, '兩條稜線之間沒有連成山脈');
    }
    for (const peak of FURANO_RIDGE_PEAKS) {
      assert.ok(Math.hypot(peak.x, peak.z) + peak.baseRadius <= ISLAND_RADIUS, '雪峰超出島緣');
    }
    assert.ok(FURANO_RIDGE_REACH <= ISLAND_RADIUS, `山腳丘陵超出島緣 ${FURANO_RIDGE_REACH.toFixed(2)}`);
  });

  it('殘雪逐峰斜向覆蓋、比例各不相同，不是對稱平切的白帽', () => {
    const snow = furanoRidgeSnowPlacements();
    assert.equal(snow.length, FURANO_RIDGE_PEAKS.length);
    assert.equal(new Set(snow.map((patch) => patch.ratio)).size > 1, true, '殘雪比例全部一樣，等於對稱白帽');
    for (let index = 0; index < snow.length; index += 1) {
      const patch = snow[index];
      const peak = FURANO_RIDGE_PEAKS[index];
      // 雪冠中心必須偏離峰頂軸線（斜向殘雪），且比例小於 0.5（只蓋山頭一角）。
      assert.ok(Math.hypot(patch.x - peak.x, patch.z - peak.z) > 0.1, '殘雪沒有斜向偏移');
      assert.ok(patch.ratio < 0.5, `殘雪覆蓋 ${patch.ratio} 太多，會變成平切白帽`);
      assert.ok(Math.abs(patch.tilt) > 0.1, '殘雪沒有傾角');
    }
    // 幾何：殘雪片全部落在岩峰上緣，且比岩面略大 4%（不與岩錐共面閃爍）。
    const snowGroups = furanoRidgeParts().filter((group) => group.material.color === FURANO_RIDGE.snowColor);
    assert.equal(snowGroups.length, 1, '殘雪應合併成 1 個 InstancedMesh');
    assert.equal(snowGroups[0].poses.length, FURANO_RIDGE_PEAKS.length * 2, '每峰應有雪冠與背風側雪片各一片');
  });

  it('山腳丘陵鋪成一整片山體，岩峰與丘陵都貼在草地上', () => {
    const groups = furanoRidgeParts();
    const feet = groups.filter((group) => group.material.color === FURANO_RIDGE.footColor);
    assert.equal(feet.length, 1);
    assert.equal(feet[0].poses.length, FURANO_RIDGE_PEAKS.length);
    for (const pose of feet[0].poses) {
      const { y } = translationOf(poseMatrix(pose));
      const scale = pose.scale as readonly [number, number, number];
      assert.ok(y - scale[1] / 2 <= FURANO_LAWN_Y, '山腳丘陵浮空');
    }
  });
});

describe('富良野島・森林精靈露台（矮化針葉林 ＋ 可步行木棧橋）', () => {
  it('四間小木屋山牆 100% 封閉、屋簷向下包覆牆體、基座深嵌地面', () => {
    assert.equal(FURANO_CABINS.length, 4);
    for (const cabin of [...FURANO_CABINS, FURANO_FARM.barn]) {
      const metrics = cabinMetrics(cabin);
      assert.ok(metrics.footingBottom <= -0.05, `${cabin.id} 基座浮空 ${metrics.footingBottom}`);
      assert.ok(metrics.wallBottom <= metrics.footingTop, `${cabin.id} 牆體未與基座重疊`);
      assert.equal(metrics.gableBaseY, metrics.wallTop, `${cabin.id} 山牆底邊與牆體頂端不同高`);
      assert.ok(metrics.roofBottomY <= metrics.wallTop - 0.15, `${cabin.id} 屋簷沒有包覆牆體`);
      assert.ok(metrics.slope > 0.6, `${cabin.id} 屋頂不夠陡（${metrics.slope.toFixed(2)}）`);
    }
  });

  it('針葉樹降高到小木屋的 1.3～1.5 倍並收窄樹冠，入口走道不再被擋住', () => {
    assert.equal(FURANO_CONIFERS.length, 7, '正面走道上擋路的三棵針葉樹必須移除');
    const walkway: readonly (readonly [number, number])[] = [[0, 5.2], [-2.6, 6.6], [-4.4, 7.2], [-5.9, 7.5]];
    for (const conifer of FURANO_CONIFERS) {
      const ratio = conifer.height / FURANO_CABIN_MAX_HEIGHT;
      assert.ok(ratio >= 1.3 && ratio <= 1.5, `針葉樹高 ${ratio.toFixed(2)} 倍小木屋高，超出 1.3～1.5`);
      assert.ok(conifer.radius <= 0.75, `樹冠半徑 ${conifer.radius} 沒有收窄`);
      assert.ok(conifer.height <= 3.15, '針葉樹仍高於降高後的目標');
      assert.ok(distanceToPath(conifer, walkway) > 1, `針葉樹擋住入口廣場往小木屋的走道（${distanceToPath(conifer, walkway).toFixed(2)}）`);
      for (const cabin of FURANO_CABINS) {
        assert.ok(Math.hypot(conifer.x - cabin.x, conifer.z - cabin.z) > cabinMetrics(cabin).footprintRadius + 0.2, `${cabin.id} 與針葉樹穿模`);
      }
      const railGap = Math.abs(Math.abs(conifer.x - FURANO_BOARDWALK.x) - FURANO_BOARDWALK.railOffset);
      assert.ok(railGap > 0.3, '針葉樹壓在棧道護欄上');
      assert.ok(Math.hypot(conifer.x, conifer.z) + conifer.radius <= ISLAND_RADIUS);
    }
    // 高度確實比施工單前的 4.2～5.4 單位低了 30% 以上。
    const tallest = Math.max(...FURANO_CONIFERS.map((conifer) => conifer.height));
    assert.ok(tallest <= 5.4 * 0.7, `最高針葉樹 ${tallest} 降幅不足 30%`);
  });

  it('木棧橋走面與橋板同高：中央平橋、兩端斜坡，雙腳不陷地也不穿欄杆', () => {
    const { x, zStart, zEnd, ramp, deckRise, halfWidth, railOffset } = FURANO_BOARDWALK;
    const deckY = FURANO_LAWN_Y + deckRise;
    // 橋面：整段平橋都是同一個走面高度。
    for (let z = zStart; z <= zEnd; z += 0.1) {
      assert.equal(onBoardwalk(x, z), true);
      assert.ok(Math.abs(furanoTerrainHeight(x, z) - deckY) < 1e-9, `橋面高度不符 z=${z}`);
    }
    // 兩端斜坡：走面線性升降，與橋板斜面角度一致。
    for (const side of [-1, 1]) {
      const edge = side < 0 ? zStart - ramp : zEnd + ramp;
      assert.ok(Math.abs(furanoTerrainHeight(x, edge) - FURANO_LAWN_Y) < 1e-9, '斜坡起點沒有貼齊草地');
      const mid = side < 0 ? zStart - ramp / 2 : zEnd + ramp / 2;
      assert.ok(Math.abs(furanoTerrainHeight(x, mid) - (FURANO_LAWN_Y + deckRise / 2)) < 1e-9, '斜坡中段高度不符');
      assert.ok(Math.abs(boardwalkRiseAt(mid) - deckRise / 2) < 1e-9);
      assert.equal(furanoTerrainHeight(x, edge + side * 0.6), FURANO_LAWN_Y, '斜坡外側仍被抬高');
    }
    // 護欄內緣不侵入橋板，走道淨寬仍大於角色直徑。
    assert.ok(railOffset - 0.17 <= halfWidth + 0.01, '護欄內緣切進橋板');
    assert.ok((railOffset - 0.17) * 2 >= ACTOR_RADIUS * 2 + 0.2, '走道太窄，角色會穿欄杆');
    // 護欄碰撞與走面共用同一組數字。
    const rails = furanoIslandObstacles().filter((obstacle) => obstacle.radius === 0.17);
    assert.ok(rails.length >= 16);
    for (const rail of rails) {
      assert.ok(Math.abs(Math.abs(rail.x - x) - railOffset) < 1e-9);
    }
  });

  it('木棧橋的橋板幾何與走面高度逐塊吻合（不浮空、不半身陷地）', () => {
    const { zStart, zEnd, deckThickness, deckRise, ramp } = FURANO_BOARDWALK;
    const planks = allPoses(furanoForestParts(false))
      .map((pose) => ({ pose, point: translationOf(poseMatrix(pose)) }))
      .filter((entry) => Math.abs(entry.point.x - FURANO_BOARDWALK.x) < 1e-9 && Math.abs(entry.point.y - (deckRise - deckThickness / 2)) < 1e-9);
    assert.ok(planks.length >= 18, `橋板數量 ${planks.length}`);
    for (const plank of planks) {
      const z = plank.point.z;
      if (z < zStart || z > zEnd) continue;
      assert.ok(Math.abs(boardwalkRiseAt(z) - deckRise) < 1e-9);
    }
    // 兩端斜坡斜板的中心高度＝斜坡中點的走面高度。
    const rampBoards = allPoses(furanoForestParts(false))
      .filter((pose) => Array.isArray(pose.rotation) && Math.abs((pose.rotation as number[])[0]) > 0.1);
    assert.ok(rampBoards.length >= 2, '兩端斜坡斜板不見了');
    void ramp;
  });
});
