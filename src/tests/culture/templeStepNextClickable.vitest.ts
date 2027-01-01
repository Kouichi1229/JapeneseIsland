// @vitest-environment jsdom
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { TEMPLE_PILGRIMAGE_STEPS, templeStep, type TempleStepId } from '@/data/culture/templePilgrimage';
import TempleStepPanel from '@/components/islands/temple-joya/panels/TempleStepPanel';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as unknown as { React: typeof React }).React = React;

const h = React.createElement;
const noop = () => {};

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(node: React.ReactElement): HTMLDivElement {
  window.history.replaceState({}, '', '/island/temple-joya?lang=zh-TW');
  act(() => root.render(h(LocaleProvider, null, node)));
  return host;
}

function stepPanel(stepId: TempleStepId, overrides: Record<string, unknown> = {}) {
  return h(TempleStepPanel, {
    step: templeStep(stepId),
    isLastStep: templeStep(stepId).order === TEMPLE_PILGRIMAGE_STEPS.length,
    gesturePlaying: false,
    advanceable: true,
    goshuinOwned: false,
    onGesture: noop,
    onNext: noop,
    onOpenBell: noop,
    onClaimGoshuin: noop,
    onClose: noop,
    ...overrides,
  });
}

/** 找出「下一步 →」按鈕（`TempleStepPanel` 唯一的 `.temple-step-next`）。 */
function nextButton(node: HTMLElement): HTMLButtonElement {
  const button = node.querySelector<HTMLButtonElement>('.temple-step-next');
  expect(button).not.toBeNull();
  return button!;
}

describe('古寺步驟彈窗：「演出 3D 禮儀動作」後「下一步 →」仍可點', () => {
  it('動作演出中（gesturePlaying）時「下一步 →」沒有 disabled，點下去照樣推進', () => {
    const onNext = vi.fn();
    const node = render(stepPanel('sanmon', { gesturePlaying: true, onNext }));
    const button = nextButton(node);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBeNull();
    act(() => button.click());
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('只有動作按鈕在演出期間停用，並顯示「下一步隨時可按」提示', () => {
    const node = render(stepPanel('censer', { gesturePlaying: true }));
    const gestureButton = node.querySelector<HTMLButtonElement>('.shrine-primary-button');
    expect(gestureButton?.disabled).toBe(true);
    const hint = node.querySelector('.temple-step-note.is-gesture');
    expect(hint?.textContent).toContain('下一步');
  });

  it('五步全滿（advanceable=false）時按鈕改成完成字樣，但依然可點', () => {
    const onNext = vi.fn();
    const node = render(stepPanel('hondo', { advanceable: false, isLastStep: true, onNext }));
    const button = nextButton(node);
    expect(button.disabled).toBe(false);
    expect(button.textContent).toContain('完成');
    act(() => button.click());
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('Step 1 → Step 4 的「下一步 →」都推得動，第 5 步換成領御朱印按鈕', () => {
    for (const step of TEMPLE_PILGRIMAGE_STEPS) {
      const onNext = vi.fn();
      const onClaim = vi.fn();
      const node = render(stepPanel(step.id, { gesturePlaying: true, onNext, onClaimGoshuin: onClaim }));
      if (step.id === 'nokyosho') {
        expect(node.querySelector('.temple-step-next')).toBeNull();
        const seal = node.querySelectorAll<HTMLButtonElement>('.shrine-primary-button');
        const claim = Array.from(seal).at(-1)!;
        expect(claim.disabled).toBe(false);
        act(() => claim.click());
        expect(onClaim).toHaveBeenCalledTimes(1);
        continue;
      }
      const button = nextButton(node);
      expect(button.disabled).toBe(false);
      act(() => button.click());
      expect(onNext).toHaveBeenCalledTimes(1);
    }
  });
});
