// @vitest-environment jsdom
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LoveNpcDialog from '../../components/world/love/LoveNpcDialog';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { LOVE_NPCS } from '../../data/love/npcs';
import { createDefaultLoveState } from '../../features/love/persistence/loveStorage';
import type { LoveIslandStore } from '../../features/love/hooks/useLoveIslandState';
import { clearLoveScenarioProgress } from '../../features/love/persistence/loveScenarioStorage';

const DAY = '2026-05-20';
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as unknown as { React: typeof React }).React = React;

function buildStore(talksUsed: number, onAffection: (amount: number) => void): LoveIslandStore {
  const state = createDefaultLoveState(DAY);
  return {
    state,
    today: DAY,
    loaded: true,
    previousVisitDate: DAY,
    markVisit: () => {},
    npcState: () => ({
      affection: 0,
      level: 1,
      giftedSouvenirIds: [],
      talksUsedToday: talksUsed,
      viewedHeartEventIds: [],
      recentDailyChatIds: [],
    }),
    remainingTalks: () => Math.max(0, 3 - talksUsed),
    recordTalk: () => true,
    hasMet: () => true,
    completeFirstMeeting: () => true,
    applyAffection: (_npcId, amount) => onAffection(amount),
    recordGift: () => true,
    recordDailyChatSeen: () => {},
    markHeartEventViewed: () => {},
    unlockKeepsake: () => true,
    hasKeepsake: () => false,
    collectBottle: () => true,
    drawOmikuji: () => null,
    resetDailyTalks: () => {},
    resetAll: () => {},
    setAffectionLevel: () => {},
    resetNpcProgress: () => {},
  };
}

function clickButton(container: HTMLElement, selector: string) {
  const button = container.querySelector(selector);
  if (!button) throw new Error(`missing ${selector}`);
  (button as HTMLButtonElement).click();
}

describe('六位角色的情境練習面板', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.setItem('jli-locale', 'zh-TW');
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    HTMLMediaElement.prototype.play = () => Promise.resolve();
    HTMLMediaElement.prototype.load = () => {};
    clearLoveScenarioProgress();
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  for (const npc of LOVE_NPCS) {
    it(`${npc.name} 能開啟情境練習並給好感`, () => {
      const gains: number[] = [];
      act(() => {
        root.render(
          React.createElement(
            LocaleProvider,
            null,
            React.createElement(LoveNpcDialog, {
              npc,
              night: false,
              love: buildStore(0, (amount) => gains.push(amount)),
              gifts: [],
              onClose: () => {},
              onMistake: () => {},
            }),
          ),
        );
      });
      expect(host.textContent).toContain('情境練習');
      expect(() => act(() => clickButton(host, '.love-dialog-options button'))).not.toThrow();
      expect(gains.length).toBe(1);
      expect(gains[0]).toBeGreaterThan(0);
    });

    it(`${npc.name} 次數用完時改走純閒聊不崩潰`, () => {
      act(() => {
        root.render(
          React.createElement(
            LocaleProvider,
            null,
            React.createElement(LoveNpcDialog, {
              npc,
              night: false,
              love: buildStore(3, () => {}),
              gifts: [],
              onClose: () => {},
              onMistake: () => {},
            }),
          ),
        );
      });
      expect(host.textContent).toContain('純閒聊');
      expect(() => act(() => clickButton(host, '.love-next-scenario'))).not.toThrow();
    });
  }
});
