import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_PILGRIMAGE_STEPS, TEMPLE_STEP_ANCHORS } from '@/data/culture/templePilgrimage';
import {
  TEMPLE_ARRIVE_DISTANCE,
  TEMPLE_AUTO_WALK_SPEED,
  templeAutoWalkRoute,
  templeAutoWalkStep,
  type TempleWalkPose,
} from '@/features/culture/temple/engine/templeAutoWalk';
import { TEMPLE_SPAWN } from '@/features/culture/temple/engine/templeIslandWalk';

const ROOT = join(__dirname, '../../..');
const FRAME = 1 / 60;

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

interface WalkReport {
  arrived: boolean;
  frames: number;
  stops: number;
  replans: number;
  endDistance: number;
}

/**
 * 模擬 3D 步行控制器每一幀的呼叫方式：按一次「下一步 →」之後
 * 只要沒抵達就必須持續前進，只有在真的卡住時才重算路徑。
 */
function simulateWalk(from: TempleWalkPose, to: TempleWalkPose, { replan = false, seconds = 24, frame = FRAME } = {}): WalkReport {
  let x = from.x;
  let z = from.z;
  let waypoints = templeAutoWalkRoute({ x, z }, to);
  let stops = 0;
  let replans = 0;
  const frames = Math.round(seconds / frame);
  for (let frame = 1; frame <= frames; frame += 1) {
    const result = templeAutoWalkStep({ x, z, targetX: to.x, targetZ: to.z, waypoints }, frame, TEMPLE_AUTO_WALK_SPEED);
    x = result.x;
    z = result.z;
    waypoints = result.waypoints;
    if (result.arrived) {
      return { arrived: true, frames: frame, stops, replans, endDistance: 0 };
    }
    if (!result.moved) stops += 1;
    if (result.needsReplan) {
      replans += 1;
      if (!replan) break;
      waypoints = templeAutoWalkRoute({ x, z }, to);
    }
  }
  return {
    arrived: false,
    frames,
    stops,
    replans,
    endDistance: Math.hypot(to.x - x, to.z - z),
  };
}

describe('古寺「下一步 →」：一次按鍵走到底', () => {
  it('抵達判定距離是 0.25m', () => {
    assert.equal(TEMPLE_ARRIVE_DISTANCE, 0.25);
    const target = { x: 20, z: 5 };
    const near = templeAutoWalkStep({ x: 19.76, z: 5, targetX: target.x, targetZ: target.z, waypoints: [target] }, FRAME);
    assert.equal(near.arrived, true, '站進 0.24m 就該判定抵達');
    const far = templeAutoWalkStep({ x: 19.73, z: 5, targetX: target.x, targetZ: target.z, waypoints: [target] }, FRAME);
    assert.equal(far.arrived, false, '0.27m 還沒到，不能提前停下');
    assert.equal(far.moved, true, '還沒抵達就要繼續走');
  });

  it('相鄰兩站按一次「下一步 →」就走得到，中途不會停（不需重算路徑）', () => {
    for (let index = 0; index < TEMPLE_PILGRIMAGE_STEPS.length - 1; index += 1) {
      const from = TEMPLE_PILGRIMAGE_STEPS[index].anchor;
      const to = TEMPLE_PILGRIMAGE_STEPS[index + 1].anchor;
      const report = simulateWalk(from, to);
      assert.equal(report.arrived, true, `${TEMPLE_PILGRIMAGE_STEPS[index].id} → ${TEMPLE_PILGRIMAGE_STEPS[index + 1].id} 沒有走到`);
      assert.equal(report.replans, 0, `${TEMPLE_PILGRIMAGE_STEPS[index].id} 的直線路徑中途卡住`);
      assert.ok(report.frames * FRAME < 12, '一段參道不該走超過 12 秒');
    }
  });

  it('從登島落點一次按鍵就能走完五站（每一段都不用連按）', () => {
    let cursor: TempleWalkPose = { x: TEMPLE_SPAWN[0], z: TEMPLE_SPAWN[1] };
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      const report = simulateWalk(cursor, step.anchor);
      assert.equal(report.arrived, true, `${step.id} 走不到`);
      assert.ok(report.frames * FRAME < 12, `${step.id} 走太久（${(report.frames * FRAME).toFixed(1)}s）`);
      cursor = { x: step.anchor.x, z: step.anchor.z };
    }
  });

  it('回頭重看上一站同樣一次走得到', () => {
    for (let index = TEMPLE_PILGRIMAGE_STEPS.length - 1; index > 0; index -= 1) {
      const from = TEMPLE_STEP_ANCHORS[TEMPLE_PILGRIMAGE_STEPS[index].id];
      const to = TEMPLE_STEP_ANCHORS[TEMPLE_PILGRIMAGE_STEPS[index - 1].id];
      // 回頭時常會貼著護欄或爐體邊緣，控制器會自動重算一次路徑繞開。
      const report = simulateWalk(from, to, { replan: true });
      assert.equal(report.arrived, true, `回走第 ${index} 站失敗`);
      assert.ok(report.frames * FRAME < 12, `回走第 ${index} 站走太久`);
    }
  });

  it('低幀率（每幀 0.2 秒）時仍會收斂到定點，不會在定點兩側彈跳', () => {
    for (let index = 0; index < TEMPLE_PILGRIMAGE_STEPS.length - 1; index += 1) {
      const from = TEMPLE_PILGRIMAGE_STEPS[index].anchor;
      const to = TEMPLE_PILGRIMAGE_STEPS[index + 1].anchor;
      const report = simulateWalk(from, to, { replan: true, seconds: 40, frame: 0.2 });
      assert.equal(report.arrived, true, `低幀率下第 ${index + 1} 站走不到定點`);
    }
  });

  it('被推離參道時也能靠重算路徑補回定點', () => {
    const report = simulateWalk({ x: 24.2, z: 10.6 }, TEMPLE_STEP_ANCHORS.hondo, { replan: true });
    assert.equal(report.arrived, true, '偏離參道後走不回大本堂');
  });

  it('步行控制器與引擎沒有留下短時間超時或單段步長上限', () => {
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    const engine = stripComments(read('src/features/culture/temple/engine/templeAutoWalk.ts'));
    for (const source of [walker, engine]) {
      assert.equal(/arrivalRetries/.test(source), false, '不得再有「重試兩次就放棄」的殘留');
      assert.equal(/setTimeout/.test(source), false, '走位不得被短時間超時打斷');
      assert.equal(/ARRIVE_DISTANCE\s*=\s*0\.16/.test(source), false, '抵達判定不得停在 0.16m');
    }
    assert.match(engine, /TEMPLE_ARRIVE_DISTANCE = 0\.25/);
    assert.match(walker, /if \(result\.arrived\)/);
    assert.match(walker, /onArriveStep\?\.\(arrived\)/);
    // 自動走位途中不得被起點或路過的感應圈拉回去。
    assert.match(walker, /!walkStep\.current && nearest/);
  });
});
