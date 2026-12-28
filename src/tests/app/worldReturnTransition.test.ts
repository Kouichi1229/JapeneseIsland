import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const PAGE = read('src/app/page.tsx');
const THREE_RESOURCES = read('src/utils/threeResources.tsx');

describe('返回群島總覽的防呆守則', () => {
  it('返回總覽會強制復位島嶼／群島的就緒旗標與鏡頭', () => {
    const page = stripComments(PAGE);
    assert.match(page, /planWalkReturn\(/, '返回復位計畫必須走 features/world/engine/walkTransition');
    const reset = page.match(/const resetWorldOverview = useCallback\(\(focusIslandId[\s\S]*?\n {2}\}, \[islands\]\);/);
    assert.ok(reset, 'resetWorldOverview 必須存在');
    for (const call of ['plan.walkSceneReady', 'plan.worldFirstFrame', 'plan.followTraveler', 'plan.cruise', 'setFocus(']) {
      assert.ok(reset![0].includes(call), `返回復位必須寫回 ${call}`);
    }
    assert.match(page, /resetWorldOverview\(walkIslandId\)/, 'exitWalk 必須套用復位計畫');
    assert.match(page, /resetWorldOverview\('kana-island'\)/, '離開京都沙盒也必須套用復位計畫');
  });

  it('黑幕轉場有保險計時器，並共用同一組時序常數', () => {
    const page = stripComments(PAGE);
    assert.match(page, /const playWalkTransition = useCallback\(/, '四個進出島路徑必須共用同一個轉場函式');
    assert.match(page, /WALK_TRANSITION_WATCHDOG_MS\)\);/, '轉場必須掛保險計時器強制收黑幕');
    assert.equal(/setTimeout\([\s\S]{0,160}?,\s*320\)/.test(page), false, '不可再寫死 320ms');
    assert.equal(/setWalkFade\('idle'\), 400\)/.test(page), false, '不可再寫死 400ms');
  });

  it('群島首幀保險計時器不會被父層 re-render 重設', () => {
    const page = stripComments(PAGE);
    const fire = page.match(/const fire = useCallback\(\(\) => \{[\s\S]{0,200}?\}, \[\]\);/);
    assert.ok(fire, 'FirstFrameSignal 的 fire 必須是穩定識別值');
    assert.match(page, /const timer = window\.setTimeout\(fire, 1200\);/, '首幀保險計時器必須存在');
    assert.match(page, /clearTimeout\(timer\);\n {2}\}, \[fire\]\);/, '保險計時器只隨 fire 重掛（等於只掛一次）');
  });

  it('刻意卸載場景不會誤報 WebGL 復原提示', () => {
    const cleanup = stripComments(THREE_RESOURCES);
    assert.match(cleanup, /dataset\.jliTeardown = '1'/, 'SceneResourceCleanup 必須標記刻意拆場景');
    assert.match(cleanup, /dataset\.jliTeardown === '1'\) return;/, 'guardWebGLContext 必須略過刻意拆場景的 context lost');
  });
});
