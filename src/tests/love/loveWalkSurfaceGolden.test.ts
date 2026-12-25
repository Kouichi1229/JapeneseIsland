import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LOVE_WALK_GOLDEN } from './loveWalkGoldenData';
import {
  LOVE_BRIDGE_POINTS,
  distanceToLoveCanal,
  isInsideLoveCanal,
  loveBridgeHeight,
  loveCanalPointAt,
} from '@/features/love/selectors/loveCanalGeometry';
import {
  getLoveGroundHeight,
  loveStairHeight,
  loveStageHeight,
} from '@/features/love/selectors/loveTerrainHeights';
import {
  LOVE_BOUNDS,
  isLoveBlocked,
  resolveLoveWalk,
} from '@/features/love/selectors/loveCollision';
import { LOVE_WALK_SURFACE } from '@/features/love/engine/loveWalkSurface';
import * as loveLayout from '@/components/world/love/loveLayout';

/** golden 值保留到小數第 4 位，逐點比對用 1e-3 容差。 */
const near = (actual: number, expected: number, label: string, tolerance = 1e-3) => {
  assert.ok(Math.abs(actual - expected) < tolerance, `${label}: ${actual} !== ${expected}`);
};

describe('戀愛島地形與碰撞：搬移前後 golden 座標逐點一致', () => {
  it('146 個取樣點的高度、碰撞、橋面、階梯、舞台與運河距離完全相同', () => {
    assert.ok(LOVE_WALK_GOLDEN.length >= 120);
    for (const sample of LOVE_WALK_GOLDEN) {
      const label = `${sample.label} (${sample.x}, ${sample.z})`;
      near(getLoveGroundHeight(sample.x, sample.z), sample.height, `height ${label}`);
      assert.equal(isLoveBlocked(sample.x, sample.z), sample.blocked, `blocked ${label}`);

      const bridge = loveBridgeHeight(sample.x, sample.z);
      assert.equal(bridge === null ? null : Number(bridge.toFixed(4)), sample.bridge, `bridge ${label}`);
      const stair = loveStairHeight(sample.x, sample.z);
      assert.equal(stair === null ? null : Number(stair.toFixed(4)), sample.stair, `stair ${label}`);
      const stage = loveStageHeight(sample.x, sample.z);
      assert.equal(stage === null ? null : Number(stage.toFixed(4)), sample.stage, `stage ${label}`);

      near(distanceToLoveCanal(sample.x, sample.z), sample.canalDistance, `canal ${label}`);
      assert.equal(isInsideLoveCanal(sample.x, sample.z), sample.insideCanal, `insideCanal ${label}`);

      const resolved = resolveLoveWalk(sample.x - 0.7, sample.z - 0.7, sample.x, sample.z);
      near(resolved.x, sample.resolved[0], `resolve.x ${label}`);
      near(resolved.z, sample.resolved[1], `resolve.z ${label}`);
    }
  });

  it('紅橋橋面是可行走的曲面，橋心高度高於橋緣', () => {
    for (const bridge of LOVE_BRIDGE_POINTS) {
      assert.equal(isLoveBlocked(bridge.x, bridge.z), false);
      const center = getLoveGroundHeight(bridge.x, bridge.z);
      const edge = getLoveGroundHeight(
        bridge.x + bridge.tangent.z * 3.4,
        bridge.z - bridge.tangent.x * 3.4,
      );
      assert.ok(center > 0.5 && edge > 0.2 && center > edge);
    }
  });

  it('舞台側上山的木階梯從舞台鋪面爬升到高地，並可走上神社草坪', () => {
    const bottom = getLoveGroundHeight(36.6, -31);
    const top = getLoveGroundHeight(24.0, -33.5);
    assert.ok(bottom > 0.4 && bottom < 0.6);
    assert.ok(top > 5.9);
    assert.equal(isLoveBlocked(36.6, -31), false);
  });

  it('海風木棧道與沙灘各自回傳實際頂面高度，不會陷沙或浮空', () => {
    near(getLoveGroundHeight(-37, 10), loveLayout.LOVE_BOARDWALK_SURFACE_Y, 'boardwalk');
    near(getLoveGroundHeight(-44, 6), loveLayout.LOVE_SAND_SURFACE_Y, 'sand');
  });

  it('山壁斷崖與海岸線邊界仍阻擋，中央 18 階石階仍可通行', () => {
    assert.equal(isLoveBlocked(12, -18), true);
    assert.equal(isLoveBlocked(0, -18), false);
    assert.equal(isLoveBlocked(-67, 14), true);
    assert.equal(isLoveBlocked(-33.9, 0), false);
    assert.equal(LOVE_BOUNDS.maxX - LOVE_BOUNDS.minX, 132);
  });

  it('滑牆判定未改變：被擋住時只保留未被擋住的那一個軸', () => {
    // 斷崖前：往斜後方的位移被擋，x 軸照樣前進、z 軸留在原地（滑牆）。
    const sliding = resolveLoveWalk(11.3, -18.7, 12, -18.7);
    assert.equal(sliding.x, 11.3);
    assert.equal(sliding.z, -18.7);
    // 完全被擋時座標不動。
    assert.deepEqual(resolveLoveWalk(12, -18, 12, -18), { x: 12, z: -18 });
  });

  it('WalkSurface 介面回傳值與純函式完全相同', () => {
    assert.equal(LOVE_WALK_SURFACE.heightAt, getLoveGroundHeight);
    assert.equal(LOVE_WALK_SURFACE.resolve, resolveLoveWalk);
    const sample = loveCanalPointAt(0.35);
    assert.equal(LOVE_WALK_SURFACE.heightAt(sample.x, sample.z), getLoveGroundHeight(sample.x, sample.z));
    assert.deepEqual(LOVE_WALK_SURFACE.resolve(0, 48, sample.x, sample.z), resolveLoveWalk(0, 48, sample.x, sample.z));
  });

  it('loveLayout 仍 re-export 同一份純函式，既有 import 零破壞', () => {
    assert.equal(loveLayout.getLoveGroundHeight, getLoveGroundHeight);
    assert.equal(loveLayout.isLoveBlocked, isLoveBlocked);
    assert.equal(loveLayout.resolveLoveWalk, resolveLoveWalk);
    assert.equal(loveLayout.loveBridgeHeight, loveBridgeHeight);
    assert.equal(loveLayout.loveStairHeight, loveStairHeight);
    assert.equal(loveLayout.loveStageHeight, loveStageHeight);
    assert.equal(loveLayout.distanceToLoveCanal, distanceToLoveCanal);
    assert.equal(loveLayout.isInsideLoveCanal, isInsideLoveCanal);
    assert.equal(loveLayout.loveCanalPointAt, loveCanalPointAt);
    assert.deepEqual(loveLayout.LOVE_BRIDGE_POINTS, LOVE_BRIDGE_POINTS);
    assert.deepEqual(loveLayout.LOVE_BOUNDS, LOVE_BOUNDS);
    assert.equal(loveLayout.LOVE_WALK_SURFACE, LOVE_WALK_SURFACE);
  });
});
