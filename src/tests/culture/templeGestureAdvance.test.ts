import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEMPLE_PILGRIMAGE_STEPS,
  TEMPLE_STEP_IDS,
  templeStep,
  type TempleStepId,
} from '@/data/culture/templePilgrimage';
import {
  templeStepAdvance,
  templeStepAdvanceable,
  templeStepCount,
  templePilgrimageComplete,
} from '@/features/culture/temple/engine/templeWorshipMode';
import {
  TEMPLE_GESTURE_FOCUS_SECONDS,
  TEMPLE_GESTURES,
  templeGestureFocusMillis,
} from '@/features/culture/temple/engine/templeGesture';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

/** 模擬玩家按「下一步 →」的完整五步流程；每一步都先演一次 3D 禮儀動作。 */
function walkPilgrimage(): { completed: TempleStepId[]; gestures: string[] } {
  let completed: TempleStepId[] = [];
  const gestures: string[] = [];
  for (const step of TEMPLE_PILGRIMAGE_STEPS) {
    // 演出 3D 禮儀動作：動作結束後這一步必須仍然可以前進。
    assert.equal(templeStepAdvanceable(completed), true, `${step.id} 演完動作後卡住`);
    gestures.push(templeStep(step.id).gesture);
    const advance = templeStepAdvance(completed, step.id);
    completed = advance.completed;
  }
  return { completed, gestures };
}

describe('古寺「演出 3D 禮儀動作」後的推進鎖定', () => {
  it('五步都能在演完動作後按「下一步 →」推進，一路走到第 5 步', () => {
    const { completed, gestures } = walkPilgrimage();
    assert.deepEqual(completed, TEMPLE_STEP_IDS);
    assert.equal(templePilgrimageComplete(completed), true);
    assert.equal(templeStepCount(completed), 5);
    assert.deepEqual(gestures, ['bow', 'waveIncense', 'strikeBell', 'gassho', 'receiveSeal']);
  });

  it('每一步演完動作時「可前進」都成立，只有五步全滿才變 false', () => {
    let completed: TempleStepId[] = [];
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      assert.equal(templeStepAdvanceable(completed), true);
      completed = templeStepAdvance(completed, step.id).completed;
    }
    assert.equal(templeStepAdvanceable(completed), false);
  });

  it('動作特寫視窗一定蓋得住整段動作，彈窗復原時動作已經結束', () => {
    for (const id of Object.keys(TEMPLE_GESTURES) as Array<keyof typeof TEMPLE_GESTURES>) {
      assert.ok(TEMPLE_GESTURE_FOCUS_SECONDS >= TEMPLE_GESTURES[id].seconds);
    }
    assert.ok(templeGestureFocusMillis() >= 2800);
  });

  it('重看已完成的步驟時按「下一步 →」仍會帶到下一個待完成步驟，不會卡在原步', () => {
    const completed: TempleStepId[] = ['sanmon', 'censer'];
    const advance = templeStepAdvance(completed, 'sanmon');
    assert.equal(advance.advanced, false, '重看不會重複寫入進度');
    assert.equal(advance.next, 'bellTower', '必須直接跳到下一個待完成步驟');
    assert.deepEqual(advance.completed, completed);
  });

  it('五步全滿時按「下一步 →」不會回退進度', () => {
    const advance = templeStepAdvance(TEMPLE_STEP_IDS, 'nokyosho');
    assert.equal(advance.next, null);
    assert.deepEqual(advance.completed, TEMPLE_STEP_IDS);
  });
});

describe('演出鎖定的解除接線', () => {
  const hook = read('src/features/culture/temple/hooks/useTempleWorship.ts');

  it('動作結束的計時器直接呼叫同一個解除鎖定出口', () => {
    assert.match(hook, /const finishGesture = useCallback\(/);
    assert.match(hook, /setGesturePlaying\(false\)/);
    assert.match(hook, /setGestureFocus\(false\)/);
    assert.match(hook, /gestureTimer\.current = window\.setTimeout\(\(\) => \{/);
    assert.match(hook, /finishGesture\(\);/);
    assert.match(hook, /templeGestureFocusMillis\(\)/);
  });

  it('「下一步 →」走純函式推進，並在推進前先解除演出鎖定', () => {
    assert.match(hook, /templeStepAdvance\(completedSteps, currentStep\)/);
    assert.match(hook, /stepAdvanceable/);
  });

  it('步驟彈窗的「下一步 →」按鈕沒有 disabled，動作按鈕才暫時停用', () => {
    const panel = read('src/components/islands/temple-joya/panels/TempleStepPanel.tsx');
    const nextButton = panel.slice(panel.indexOf('temple-step-next'));
    assert.equal(nextButton.includes('disabled'), false, '「下一步 →」不得被禁用');
    assert.match(panel, /disabled=\{gesturePlaying\}/);
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /advanceable=\{temple\.stepAdvanceable\}/);
  });
});
