// @vitest-environment jsdom
/**
 * 冒險者護照「旅宿記念の栞（三線書籤）」展示測試。
 *
 * 掛載真的 `ProgressHandheldPassport`（手機掌機護照）與
 * `OkinawaInnBookmarkSection`（長版護照收藏區），只讀 `jli-okinawa`，
 * 不新增任何存檔欄位。
 */
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ProgressHandheldPassport from '../../components/progress/ProgressHandheldPassport';
import OkinawaInnBookmarkSection from '../../components/culture/OkinawaInnBookmarkSection';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { OKINAWA_INN_BOOKMARK } from '../../data/okinawa/innBookmark';
import { OKINAWA_STORAGE_KEY } from '../../features/okinawa/constants';
import { resolveEnglishText } from '../../i18n/translate';

const HAN = /[\u3400-\u9fff]/;

// LocaleProvider 的 JSX 依賴全域 React（正式站由 Next.js 注入）。
(globalThis as unknown as { React: typeof React }).React = React;
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const HANDHELD_PROPS = {
  islandsCount: 23,
  title: '群島見習生',
  promotionText: '再 4 枚晉升「跳島練習生」',
  coins: 120,
  updatedAt: '2026-12-31T00:00:00.000Z',
  mounted: true,
  completionPercent: 4,
  stampedCount: 1,
  goshuinEntries: [],
  rows: [],
};

function seedOkinawa(completedLevelIds: string[]) {
  window.localStorage.setItem(OKINAWA_STORAGE_KEY, JSON.stringify({
    version: 1,
    adminUnlocked: false,
    completedLevelIds,
    unlockedSouvenirIds: [],
    equippedHandProp: '',
    heldShavedIceId: null,
  }));
}

describe('冒險者護照・三線書籤', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('jli-locale', 'zh-TW');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    window.localStorage.clear();
  });

  const render = async (node: React.ReactNode) => {
    await act(async () => {
      root.render(React.createElement(LocaleProvider, null, node));
    });
  };

  it('手機掌機護照有「旅宿書籤」分頁，未通關時顯示灰階書籤與未解鎖提示', async () => {
    await render(React.createElement(ProgressHandheldPassport, {
      ...HANDHELD_PROPS,
      passportTab: 'bookmark',
      onTabChange: () => {},
      onZoomGoshuin: () => {},
    }));

    const card = container.querySelector('.progress-handheld-bookmark');
    expect(card).not.toBeNull();
    expect(card?.className).toContain('is-locked');
    expect(card?.querySelector('.inn-bookmark-svg')).not.toBeNull();
    expect(card?.textContent).toContain(OKINAWA_INN_BOOKMARK.titleZh);
    expect(card?.textContent).toContain('尚未解鎖');
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(3);
  });

  it('民宿三幕通關後掌機護照點亮書籤並標示 3/3', async () => {
    seedOkinawa(['customs', 'minshuku']);
    await render(React.createElement(ProgressHandheldPassport, {
      ...HANDHELD_PROPS,
      passportTab: 'bookmark',
      onTabChange: () => {},
      onZoomGoshuin: () => {},
    }));

    const card = container.querySelector('.progress-handheld-bookmark');
    expect(card?.className).toContain('is-unlocked');
    expect(card?.textContent).toContain('已解鎖');
    expect(card?.textContent).toContain('3/3');
  });

  it('長版護照的收藏區同樣渲染三線書籤圖片', async () => {
    seedOkinawa(['minshuku']);
    await render(React.createElement(OkinawaInnBookmarkSection));

    expect(container.querySelector('.inn-bookmark-wall')).not.toBeNull();
    expect(container.querySelector('.inn-bookmark-svg')).not.toBeNull();
    expect(container.textContent).toContain(OKINAWA_INN_BOOKMARK.titleZh);
  });

  it('護照書籤相關標籤都有英文翻譯，英文模式不會冒出中文', () => {
    for (const label of ['旅宿書籤', '尚未解鎖', '旅宿記念の栞', '放大檢視三線書籤', '關閉書籤檢視']) {
      const english = resolveEnglishText(label);
      expect(english, `${label} 缺少英文`).not.toBeNull();
      expect(HAN.test(english ?? ''), `${label} 英文仍含中文`).toBe(false);
    }
  });
});
