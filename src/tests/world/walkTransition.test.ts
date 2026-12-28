import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  WALK_FADE_IN_MS,
  WALK_FADE_OUT_MS,
  WALK_TRANSITION_WATCHDOG_MS,
  planWalkReturn,
} from '@/features/world/engine/walkTransition';

const ROOT = join(__dirname, '../../..');
const LAYOUT_CSS = readFileSync(join(ROOT, 'src/styles/layout.css'), 'utf8');

describe('島嶼漫遊返回群島總覽的轉場契約', () => {
  it('返回時強制歸零島嶼與群島的就緒旗標，並關掉跟隨與巡航', () => {
    const plan = planWalkReturn('kana-island');
    assert.equal(plan.focusIslandId, 'kana-island');
    assert.equal(plan.walkSceneReady, false);
    assert.equal(plan.worldFirstFrame, false);
    assert.equal(plan.followTraveler, false);
    assert.equal(plan.cruise, false);
  });

  it('沒有指定島嶼時鏡頭維持預設總覽', () => {
    assert.equal(planWalkReturn(null).focusIslandId, null);
    assert.equal(planWalkReturn('').focusIslandId, null);
  });

  it('保險時限比正常轉場長，又不會長到讓玩家以為當掉', () => {
    assert.ok(
      WALK_TRANSITION_WATCHDOG_MS > WALK_FADE_IN_MS + WALK_FADE_OUT_MS,
      '保險必須晚於正常的鋪幕＋淡出',
    );
    assert.ok(WALK_TRANSITION_WATCHDOG_MS <= 2000, '保險時限超過 2 秒就不再是防呆而是等待');
  });

  it('時序常數與 CSS 的 walk-fade 動畫長度一致', () => {
    const fadeIn = LAYOUT_CSS.match(/\.walk-fade\.enter\{animation:walk-fade-in ([\d.]+)s/);
    const fadeOut = LAYOUT_CSS.match(/\.walk-fade\.leave\{animation:walk-fade-out ([\d.]+)s/);
    assert.ok(fadeIn && fadeOut, 'layout.css 必須保留 walk-fade 進出場動畫');
    assert.ok(WALK_FADE_IN_MS >= Number(fadeIn![1]) * 1000, '先鋪滿黑幕才切場景');
    assert.equal(WALK_FADE_OUT_MS, Number(fadeOut![1]) * 1000, '淡出常數必須等於 CSS 動畫長度');
  });
});
