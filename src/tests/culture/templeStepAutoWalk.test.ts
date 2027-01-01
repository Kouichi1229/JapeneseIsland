import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_PILGRIMAGE_STEPS, TEMPLE_STEP_ANCHORS, TEMPLE_STEP_IDS } from '@/data/culture/templePilgrimage';
import { TEMPLE_WALK_NODES } from '@/data/culture/templeWalkNodes';
import {
  TEMPLE_STEP_LIMIT,
  insideTempleIsland,
  templeIslandHeightAt,
  templeIslandWalkable,
} from '@/features/culture/temple/engine/templeIslandWalk';
import { templeApproachRoute, templeRouteClear } from '@/features/culture/temple/engine/templeWalkRoute';
import { templeArrivalOpensStep } from '@/features/culture/temple/engine/templeWorshipMode';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** 沿著一條路徑逐段取樣，回報所有站不住或跨越高低差的點。 */
function routeViolations(points: readonly { x: number; z: number }[], from: { x: number; z: number }): string[] {
  const violations: string[] = [];
  let previous = from;
  let previousY = templeIslandHeightAt(from.x, from.z);
  for (const point of points) {
    const distance = Math.hypot(point.x - previous.x, point.z - previous.z);
    const samples = Math.max(1, Math.ceil(distance / 0.1));
    for (let index = 1; index <= samples; index += 1) {
      const t = index / samples;
      const x = previous.x + (point.x - previous.x) * t;
      const z = previous.z + (point.z - previous.z) * t;
      if (!templeIslandWalkable(x, z)) {
        violations.push(`(${x.toFixed(2)}, ${z.toFixed(2)}) 站不住`);
        continue;
      }
      const y = templeIslandHeightAt(x, z);
      if (Math.abs(y - previousY) > TEMPLE_STEP_LIMIT) {
        violations.push(`(${x.toFixed(2)}, ${z.toFixed(2)}) 高低差 ${Math.abs(y - previousY).toFixed(2)}m 超過上限`);
      }
      previousY = y;
    }
    previous = point;
  }
  return violations;
}

describe('古剎參道自動走位：轉角節點', () => {
  it('每個轉角節點都站在古寺島台的可走面上', () => {
    assert.ok(TEMPLE_WALK_NODES.length >= 8);
    for (const node of TEMPLE_WALK_NODES) {
      assert.ok(insideTempleIsland(node.x, node.z), `${node.id} 跑到島外`);
      assert.equal(templeIslandWalkable(node.x, node.z), true, `${node.id} 站不住`);
    }
  });

  it('節點兩兩不重疊，路線才不會原地打轉', () => {
    for (let i = 0; i < TEMPLE_WALK_NODES.length; i += 1) {
      for (let j = i + 1; j < TEMPLE_WALK_NODES.length; j += 1) {
        const a = TEMPLE_WALK_NODES[i];
        const b = TEMPLE_WALK_NODES[j];
        assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.3, `${a.id} 與 ${b.id} 太近`);
      }
    }
  });
});

describe('古剎參道自動走位：五步之間的參道路徑', () => {
  it('相鄰兩站都算得出沿參道的路徑，而且全程走得過去', () => {
    for (let index = 0; index < TEMPLE_PILGRIMAGE_STEPS.length - 1; index += 1) {
      const from = TEMPLE_PILGRIMAGE_STEPS[index];
      const to = TEMPLE_PILGRIMAGE_STEPS[index + 1];
      const route = templeApproachRoute(from.anchor, to.anchor);
      assert.equal(route.ok, true, `${from.id} → ${to.id} 找不到路徑`);
      assert.ok(route.points.length >= 1);
      const last = route.points[route.points.length - 1];
      assert.equal(last.x, to.anchor.x, `${from.id} → ${to.id} 沒有停在目標點`);
      assert.equal(last.z, to.anchor.z, `${from.id} → ${to.id} 沒有停在目標點`);
      assert.deepEqual(routeViolations(route.points, from.anchor), [], `${from.id} → ${to.id} 的路徑穿牆`);
    }
  });

  it('反向走回上一站同樣走得通（玩家可以回頭重看）', () => {
    for (let index = TEMPLE_STEP_IDS.length - 1; index > 0; index -= 1) {
      const from = TEMPLE_STEP_ANCHORS[TEMPLE_STEP_IDS[index]];
      const to = TEMPLE_STEP_ANCHORS[TEMPLE_STEP_IDS[index - 1]];
      const route = templeApproachRoute(from, to);
      assert.equal(route.ok, true);
      assert.deepEqual(routeViolations(route.points, from), []);
    }
  });

  it('從登島落點走到山門、再走完五站全程都不穿牆', () => {
    const spawn = { x: 17.4, z: 5 };
    let cursor = spawn;
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      const route = templeApproachRoute(cursor, step.anchor);
      assert.equal(route.ok, true, `${step.id} 走不到`);
      assert.deepEqual(routeViolations(route.points, cursor), [], `往 ${step.id} 的路上穿牆`);
      cursor = step.anchor;
    }
  });

  it('常香爐與大本堂基壇會讓路徑轉彎，不會讓角色直線穿過爐體', () => {
    const censerToBell = templeApproachRoute(TEMPLE_STEP_ANCHORS.censer, TEMPLE_STEP_ANCHORS.bellTower);
    assert.ok(censerToBell.points.length > 1, '繞過常香爐必須有轉角');
    const hondoToSeal = templeApproachRoute(TEMPLE_STEP_ANCHORS.hondo, TEMPLE_STEP_ANCHORS.nokyosho);
    assert.ok(hondoToSeal.points.length > 1, '繞過大本堂基壇必須有轉角');
    // 兩條路徑的每一段都必須走得過去。
    assert.equal(templeRouteClear(TEMPLE_STEP_ANCHORS.censer, TEMPLE_STEP_ANCHORS.bellTower), false);
    assert.equal(templeRouteClear(TEMPLE_STEP_ANCHORS.hondo, TEMPLE_STEP_ANCHORS.nokyosho), false);
  });

  it('鐘樓高台只能沿正面石階上去，路徑不會從側邊爬上高台', () => {
    const route = templeApproachRoute(TEMPLE_STEP_ANCHORS.censer, TEMPLE_STEP_ANCHORS.bellTower);
    // 逐段取樣：相鄰兩個取樣點的高度差必須在一步上限之內（石階是連續斜坡）。
    let previous = TEMPLE_STEP_ANCHORS.censer as { x: number; z: number };
    let previousY = templeIslandHeightAt(previous.x, previous.z);
    for (const point of route.points) {
      const distance = Math.hypot(point.x - previous.x, point.z - previous.z);
      const samples = Math.max(1, Math.ceil(distance / 0.1));
      for (let index = 1; index <= samples; index += 1) {
        const t = index / samples;
        const y = templeIslandHeightAt(previous.x + (point.x - previous.x) * t, previous.z + (point.z - previous.z) * t);
        assert.ok(Math.abs(y - previousY) <= TEMPLE_STEP_LIMIT, '石階必須是連續斜坡，不能從側邊跳上高台');
        previousY = y;
      }
      previous = point;
    }
    assert.ok(previousY > 0, '鐘樓定點要站在石階上');
  });
});

describe('古剎「下一步 →」抵達才開窗', () => {
  it('只有指定那一站抵達時才自動彈窗', () => {
    assert.equal(templeArrivalOpensStep(null, 'censer'), false, '玩家自己走進感應圈不該被當成自動走位');
    assert.equal(templeArrivalOpensStep('censer', 'censer'), true);
    assert.equal(templeArrivalOpensStep('censer', 'bellTower'), false, '走錯站不能開錯視窗');
  });

  it('「下一步 →」先收窗、記下目的站，抵達後才開窗', () => {
    const hook = stripComments(read('src/features/culture/temple/hooks/useTempleWorship.ts'));
    const nextStep = hook.slice(hook.indexOf('const nextStep = useCallback'), hook.indexOf('const arriveAtStep'));
    assert.match(nextStep, /setStepOpen\(false\)/, '按「下一步 →」必須立刻關閉彈窗');
    assert.match(nextStep, /pendingArrival\.current = advance\.next/);
    assert.match(nextStep, /travelTo\(advance\.next\)/, '必須把角色帶往下一站');
    const arrive = hook.slice(hook.indexOf('const arriveAtStep'), hook.indexOf('const openBell'));
    assert.match(arrive, /templeArrivalOpensStep\(pendingArrival\.current, stepId\)/);
    assert.match(arrive, /setStepOpen\(true\)/, '抵達定點後才把該站視窗彈回來');
  });

  it('步行控制器沿參道路徑走完才回報抵達', () => {
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    // 路徑計算抽到 `templeAutoWalk`（內部呼叫 `templeApproachRoute`），步行控制器只負責搬位置。
    assert.match(walker, /templeAutoWalkRoute|templeApproachRoute/);
    assert.match(walker, /walkQueue/);
    assert.match(walker, /onArriveStep\?\.\(arrived\)/);
    assert.match(walker, /walkStep\.current = stepId/);
    const scene = read('src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx');
    assert.match(scene, /onArriveStep/);
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /onArriveStep=\{handleArriveStep\}/);
    const controller = read('src/components/islands/temple-joya/useTempleIslandController.ts');
    assert.match(controller, /temple\.arriveAtStep\(stepId\)/);
  });

  it('步驟彈窗同時提供「演出 3D 禮儀動作」與「前往下一站」兩條路', () => {
    const panel = stripComments(read('src/components/islands/temple-joya/panels/TempleStepPanel.tsx'));
    assert.match(panel, /onGesture/);
    assert.match(panel, /temple-step-next/);
    assert.match(panel, /onNext/);
  });
});
