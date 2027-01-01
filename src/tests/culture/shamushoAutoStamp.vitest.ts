// @vitest-environment jsdom
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { SHRINES, SHRINE_BY_ID } from '@/data/culture/shrines';
import ShamushoStampRitual from '@/components/islands/shrine-goshuin/ShamushoStampRitual';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as unknown as { React: typeof React }).React = React;

const h = React.createElement;
const noop = () => {};
const shrine = SHRINE_BY_ID[SHRINES[0].id];

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(node: React.ReactElement): HTMLElement {
  window.history.replaceState({}, '', '/island/shrine-goshuin?lang=zh-TW');
  act(() => root.render(h(LocaleProvider, null, node)));
  return host;
}

function modal(overrides: Record<string, unknown> = {}) {
  return h(ShamushoStampRitual, {
    shrine,
    gateState: 'ready',
    collectedRecord: undefined,
    onClose: noop,
    onStamp: async () => ({ ok: true }),
    onStartRitual: noop,
    onOpenEgg: noop,
    ...overrides,
  });
}

describe('社務所頒發御朱印：彈窗一開啟就自動入冊', () => {
  it('條件成立（gateState=ready）時，掛載當下立刻呼叫入冊，不必先按蓋章', () => {
    const onStamp = vi.fn().mockResolvedValue({ ok: true });
    render(modal({ onStamp }));
    expect(onStamp).toHaveBeenCalledTimes(1);
  });

  it('參拜或彩蛋沒完成（ritual-required／egg-required）時不會自動入冊', () => {
    for (const gateState of ['ritual-required', 'egg-required']) {
      const onStamp = vi.fn();
      render(modal({ gateState, onStamp }));
      expect(onStamp).not.toHaveBeenCalled();
    }
  });

  it('已經收藏（collected）時不會重複寫入', () => {
    const onStamp = vi.fn();
    render(modal({
      gateState: 'collected',
      collectedRecord: {
        shrineId: shrine.id,
        collectedAtISO: '2026-01-01T00:00:00.000Z',
        eraLabel: '令和8年',
        designVersion: 1,
      },
      onStamp,
    }));
    expect(onStamp).not.toHaveBeenCalled();
  });

  it('自動入冊後按「關閉」或「✕」都只是關視窗，不會回滾收藏', () => {
    const onStamp = vi.fn().mockResolvedValue({ ok: true });
    const onClose = vi.fn();
    const node = render(modal({ onStamp, onClose }));
    expect(onStamp).toHaveBeenCalledTimes(1);

    const closeButton = Array.from(node.querySelectorAll<HTMLButtonElement>('button'))
      .find((button) => button.textContent?.includes('關閉'));
    expect(closeButton).toBeTruthy();
    act(() => closeButton!.click());
    expect(onClose).toHaveBeenCalledTimes(1);
    // 關閉只通知上層關窗，入冊次數不會被抵銷。
    expect(onStamp).toHaveBeenCalledTimes(1);

    const dismiss = node.querySelector<HTMLButtonElement>('.shrine-modal-close');
    if (dismiss) {
      act(() => dismiss.click());
      expect(onClose).toHaveBeenCalledTimes(2);
    }
  });
});
