// @vitest-environment jsdom
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LoveDailyChatPanel from '../../components/world/love/LoveDailyChatPanel';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { LOVE_NPC_BY_ID } from '../../data/love/npcs';
import { createDefaultLoveState } from '../../features/love/persistence/loveStorage';
import type { LoveIslandStore } from '../../features/love/hooks/useLoveIslandState';

const DAY = '2026-05-20';
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// 既有 vitest 測試同樣把 React 掛到全域，讓 classic JSX 轉譯找得到它。
(globalThis as unknown as { React: typeof React }).React = React;

function buildStore(talksUsed: number, setTalksUsed: (next: number) => void): LoveIslandStore {
  const state = createDefaultLoveState(DAY);
  return {
    state,
    today: DAY,
    loaded: true,
    previousVisitDate: DAY,
    markVisit: () => {},
    npcState: () => ({ affection: 0, level: 1, giftedSouvenirIds: [], talksUsedToday: talksUsed, viewedHeartEventIds: [], recentDailyChatIds: [] }),
    remainingTalks: () => Math.max(0, 3 - talksUsed),
    recordTalk: () => {
      if (talksUsed >= 3) return false;
      setTalksUsed(talksUsed + 1);
      return true;
    },
    hasMet: () => true,
    completeFirstMeeting: () => true,
    applyAffection: () => {},
    recordGift: () => true,
    recordDailyChatSeen: () => {},
    markHeartEventViewed: () => {},
    unlockKeepsake: () => true,
    hasKeepsake: () => false,
    collectBottle: () => true,
    drawOmikuji: () => null,
    resetDailyTalks: () => setTalksUsed(0),
    resetAll: () => {},
    setAffectionLevel: () => {},
    resetNpcProgress: () => {},
  };
}

/** 測試宿主：模擬真實島上 `useLoveIslandState` 的剩餘次數更新。 */
function Harness({ resetSignal }: { resetSignal: { current: (() => void) | null } }) {
  const [talksUsed, setTalksUsed] = useState(0);
  resetSignal.current = () => setTalksUsed(0);
  const love = buildStore(talksUsed, setTalksUsed);
  const npc = LOVE_NPC_BY_ID.get('haru');
  if (!npc) throw new Error('missing npc');
  return React.createElement(
    LocaleProvider,
    null,
    React.createElement(LoveDailyChatPanel, { npc, love }),
  );
}

function clickFirstOption(container: HTMLElement) {
  const option = container.querySelector('.love-dialog-options button');
  if (!option) throw new Error('no option button');
  (option as HTMLButtonElement).click();
}

function clickButton(container: HTMLElement, selector: string) {
  const button = container.querySelector(selector);
  if (!button) throw new Error(`missing ${selector}`);
  (button as HTMLButtonElement).click();
}

describe('日常閒聊 Hook 順序（React #300 回歸測試）', () => {
  let host: HTMLDivElement;
  let root: Root;
  const resetSignal: { current: (() => void) | null } = { current: null };

  beforeEach(() => {
    window.localStorage.setItem('jli-locale', 'zh-TW');
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    // jsdom 沒有真的音訊解碼，避免 play() 的 not-implemented 噪音。
    HTMLMediaElement.prototype.play = () => Promise.resolve();
    HTMLMediaElement.prototype.load = () => {};
    act(() => {
      root.render(React.createElement(Harness, { resetSignal }));
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('三次對話用完後按「換個話題」不會因 Hook 數量不一致而崩潰', () => {
    for (let i = 0; i < 3; i += 1) {
      act(() => clickFirstOption(host));
      // 第三次的「換個話題」正是回報的崩潰點：次數歸零後面板改成提前回傳。
      expect(() => act(() => clickButton(host, '.love-next-scenario'))).not.toThrow();
    }
    expect(host.textContent).toContain('純閒聊・無限');
    expect(host.textContent).toContain('文法小筆記');
  });

  it('次數用完後按「重置今日對話」回到日常閒聊也不會崩潰', () => {
    for (let i = 0; i < 3; i += 1) {
      act(() => clickFirstOption(host));
      if (i < 2) act(() => clickButton(host, '.love-next-scenario'));
    }
    expect(host.textContent).toContain('純閒聊模式已解鎖');

    expect(() => act(() => { resetSignal.current?.(); })).not.toThrow();
    expect(host.textContent).toContain('日常閒聊・Lv.1');
    expect(host.textContent).not.toContain('純閒聊・無限');
  });

  it('重置後可以連續再聊兩輪，每次都能換話題', () => {
    act(() => { resetSignal.current?.(); });
    for (let round = 0; round < 2; round += 1) {
      act(() => clickFirstOption(host));
      act(() => clickButton(host, '.love-next-scenario'));
    }
    expect(host.textContent).toContain('日常閒聊・Lv.1');
  });
});
