// @vitest-environment jsdom
/**
 * 衣櫃「✨ 裝飾品（定情信物）」分頁的渲染互動測試。
 *
 * 直接掛載真的 `CharacterCustomizerModal`，只把 R3F `Canvas` 換成不建立
 * WebGL context 的空殼（jsdom 沒有 WebGL），其餘換裝 UI、狀態鏈與存檔
 * 回呼都是正式程式碼；3D 預覽則檢查實際傳給 `CharacterModel` 的 appearance。
 */
import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CharacterAppearance } from '../../types';
import type { LoveNpcId } from '../../features/love/types';
import CharacterCustomizerModal from '../../components/world/CharacterCustomizerModal';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import {
  createDefaultProgress,
  mergeAppearance,
} from '../../features/progress/persistence/progressMigration';
import {
  createDefaultLoveState,
  writeLoveState,
} from '../../features/love/persistence/loveStorage';

const canvasMock = vi.hoisted(() => ({ props: null as { children?: React.ReactNode } | null }));

vi.mock('@react-three/fiber', () => ({
  Canvas: (props: { children?: React.ReactNode }) => {
    canvasMock.props = props;
    return null;
  },
  useFrame: () => undefined,
  useThree: () => ({ camera: {} }),
}));

(globalThis as unknown as { React: typeof React }).React = React;
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const UNLOCKED: LoveNpcId[] = ['haru', 'ren'];

function elementTree(node: React.ReactNode, out: React.ReactElement[] = []): React.ReactElement[] {
  if (Array.isArray(node)) {
    node.forEach((child) => elementTree(child, out));
    return out;
  }
  if (!React.isValidElement(node)) return out;
  out.push(node);
  elementTree((node.props as { children?: React.ReactNode }).children, out);
  return out;
}

/** 3D 預覽實際拿到的 appearance：也就是 `<CharacterModel appearance=...>`。 */
function previewAppearance(): CharacterAppearance | undefined {
  const preview = elementTree(canvasMock.props?.children).find(
    (element) => (element.props as { celebrate?: number }).celebrate !== undefined,
  );
  return (preview?.props as { appearance?: CharacterAppearance } | undefined)?.appearance;
}

type Harness = {
  lastSaved: CharacterAppearance | null;
  closeCount: number;
};

function WardrobeHarness({ harness }: { harness: Harness }) {
  const [appearance, setAppearance] = useState<CharacterAppearance>(() => mergeAppearance(null));
  return React.createElement(
    LocaleProvider,
    null,
    React.createElement(CharacterCustomizerModal, {
      open: true,
      onClose: () => { harness.closeCount += 1; },
      progress: createDefaultProgress(),
      appearance,
      unlockedSet: new Set<string>(),
      onAppearanceChange: (next: CharacterAppearance) => {
        harness.lastSaved = next;
        setAppearance(next);
      },
      exportSaveCode: () => '',
      importProgress: () => undefined,
    }),
  );
}

describe('衣櫃「✨ 裝飾品」分頁點擊切換與保存', () => {
  let container: HTMLDivElement;
  let root: Root;
  let harness: Harness;

  const render = () => {
    act(() => {
      root.render(React.createElement(WardrobeHarness, { harness }));
    });
  };

  const click = (element: Element) => {
    act(() => {
      element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  };

  const keepsakeCard = (id: string): HTMLButtonElement => {
    const card = container.querySelector<HTMLButtonElement>(`[data-keepsake-id="${id}"]`);
    if (!card) throw new Error(`找不到信物卡片 ${id}`);
    return card;
  };

  const selectedIds = () => Array.from(container.querySelectorAll<HTMLButtonElement>('[data-keepsake-id]'))
    .filter((card) => card.className.includes('selected'))
    .map((card) => card.dataset.keepsakeId);

  beforeEach(() => {
    window.localStorage.clear();
    // 這個測試檢查繁體中文介面的衣櫃流程；釘住手動語系，避免瀏覽器語系偵測把它切成英文。
    window.localStorage.setItem('jli-locale', 'zh-TW');
    writeLoveState({ ...createDefaultLoveState('2026-05-20'), unlockedKeepsakes: UNLOCKED });
    harness = { lastSaved: null, closeCount: 0 };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    canvasMock.props = null;
    render();
    click(Array.from(container.querySelectorAll('[role="tab"]'))
      .find((tab) => tab.textContent?.includes('裝飾品')) as Element);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('已解鎖信物點擊後立即選中，3D 預覽與存檔同步換上該信物', () => {
    expect(selectedIds()).toEqual(['none']);

    click(keepsakeCard('haru'));

    expect(selectedIds()).toEqual(['haru']);
    expect(keepsakeCard('haru').classList.contains('selected')).toBe(true);
    expect(keepsakeCard('haru').getAttribute('aria-pressed')).toBe('true');
    expect(previewAppearance()?.equippedKeepsake).toBe('haru');
    expect(harness.lastSaved?.equippedKeepsake).toBe('haru');
  });

  it('再點另一件信物時選中框與預覽一起切換，其餘外觀欄位不變', () => {
    click(keepsakeCard('haru'));
    const before = { ...previewAppearance() } as CharacterAppearance;

    click(keepsakeCard('ren'));

    expect(selectedIds()).toEqual(['ren']);
    expect(previewAppearance()?.equippedKeepsake).toBe('ren');
    expect(harness.lastSaved?.equippedKeepsake).toBe('ren');
    expect(harness.lastSaved).toMatchObject({
      outfit: before.outfit,
      hairStyle: before.hairStyle,
      hairColor: before.hairColor,
      headwear: before.headwear,
    });
  });

  it('點「無（卸下）」可即時卸下並寫回 null', () => {
    click(keepsakeCard('haru'));

    click(keepsakeCard('none'));

    expect(selectedIds()).toEqual(['none']);
    expect(previewAppearance()?.equippedKeepsake).toBeNull();
    expect(harness.lastSaved?.equippedKeepsake).toBeNull();
  });

  it('未解鎖的信物卡片保持停用，不會被誤穿', () => {
    expect(keepsakeCard('momo').disabled).toBe(true);
    expect(keepsakeCard('shion').disabled).toBe(true);
    expect(keepsakeCard('haru').disabled).toBe(false);
  });

  it('按下「完成」關閉衣櫃後，剛選好的信物仍是存檔中的最新值', () => {
    click(keepsakeCard('haru'));
    const done = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '完成');
    expect(done).toBeTruthy();

    click(done as Element);

    expect(harness.closeCount).toBe(1);
    expect(harness.lastSaved?.equippedKeepsake).toBe('haru');
  });
});
