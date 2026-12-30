import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import LoveNpcDialog from '../../components/world/love/LoveNpcDialog';
import LoveDailyChatPanel from '../../components/world/love/LoveDailyChatPanel';
import LoveOmikujiModal from '../../components/world/love/LoveOmikujiModal';
import HeartEventCutscene from '../../components/world/love/HeartEventCutscene';
import LoveDirectorPanel from '../../components/world/love/LoveDirectorPanel';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { LOVE_NPC_BY_ID } from '../../data/love/npcs';
import { buildLoveGiftList } from '../../data/love/gifts';
import { createDefaultLoveState } from '../../features/love/persistence/loveStorage';
import { createLovePlayerProfile } from '../../features/love/persistence/loveProfileStorage';
import { loveDirectorEvent } from '../../features/love/selectors/loveDirector';
import type { LoveIslandStore } from '../../features/love/hooks/useLoveIslandState';
import { LOVE_NPC_IDS } from '../../features/love/types';

(globalThis as unknown as { React: typeof React }).React = React;

function makeStore(): LoveIslandStore {
  const state = createDefaultLoveState('2026-05-20');
  return {
    state,
    today: '2026-05-20',
    loaded: true,
    previousVisitDate: '2026-05-19',
    markVisit: () => {},
    npcState: () => ({ affection: 140, level: 2, giftedSouvenirIds: [], talksUsedToday: 1, viewedHeartEventIds: [], recentDailyChatIds: [] }),
    remainingTalks: () => 2,
    recordTalk: () => true,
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
    resetDailyTalks: () => {},
    resetAll: () => {},
    setAffectionLevel: () => {},
    resetNpcProgress: () => {},
  };
}

describe('戀愛心動島介面初次渲染', () => {
  it('對話框顯示好感度、每日次數、情境與三個選項', () => {
    const npc = LOVE_NPC_BY_ID.get('haru');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveNpcDialog, {
        npc: npc!,
        night: false,
        love: makeStore(),
        gifts: buildLoveGiftList(['souvenir:kitsune-senbei']),
        onClose: () => {},
        onMistake: () => {},
        onOpenWardrobe: () => {},
      })),
    );
    expect(html).toContain('ハル');
    expect(html).toContain('/images/love/haru_normal.png');
    expect(html).toContain('今日剩餘對話');
    expect(html).toContain('甘さはひかえめで');
    expect(html).toContain('送禮');
    expect(html).toContain('好感度 140 / 500');
  });

  it('尚未見過面的角色先顯示初次見面自我介紹，而不是一般情境選項', () => {
    const npc = LOVE_NPC_BY_ID.get('kotoha');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveNpcDialog, {
        npc: npc!,
        night: false,
        love: { ...makeStore(), hasMet: () => false },
        gifts: buildLoveGiftList([]),
        onClose: () => {},
        onMistake: () => {},
      })),
    );
    expect(html).toContain('初次見面');
    expect(html).toContain('紅結神社の見習い巫女');
    expect(html).toContain('繼續聽');
    expect(html).not.toContain('love-dialog-options');
  });

  it('主人翁名片稱呼會替換對話中的 {playerName}', () => {
    const npc = LOVE_NPC_BY_ID.get('haru');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveNpcDialog, {
        npc: npc!,
        night: false,
        love: makeStore(),
        gifts: buildLoveGiftList([]),
        playerProfile: createLovePlayerProfile('コウイチ', 'くん'),
        onClose: () => {},
        onMistake: () => {},
        onCelebrate: () => {},
        onOpenWardrobe: () => {},
      })),
    );
    expect(html).toContain('コウイチくん、いらっしゃいませ');
    expect(html).toContain('重聽語音');
    expect(html).toContain('VOICEVOX:雨晴はう');
  });

  it('御神籤在尚未抽籤時顯示搖鈴按鈕', () => {
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveOmikujiModal, {
        night: false,
        love: makeStore(),
        onClose: () => {},
        onOpenWardrobe: () => {},
      })),
    );
    expect(html).toContain('搖鈴抽戀愛御神籤');
    expect(html).toContain('結緣神社・戀愛御神籤');
  });
});

describe('心動劇場與 QA 導演模式的初次渲染', () => {
  it('心動劇場立繪使用固定 3:4 容器與 contain 圖檔，不隨表情改變盒型', () => {
    const event = loveDirectorEvent('reina', 5);
    const npc = LOVE_NPC_BY_ID.get('reina');
    expect(event).toBeTruthy();
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(HeartEventCutscene, {
        event: event!,
        npc: npc!,
        affectionLevel: 5,
        onSceneChange: () => {},
        onApplyAffection: () => {},
        onComplete: () => {},
      })),
    );
    expect(html).toContain('love-heart-portrait');
    expect(html).toContain('love-heart-portrait-img');
    expect(html).toMatch(/src="\/images\/love\/reina_(normal|blush|surprise|sad)\.png"/);
    expect(html).toContain('love-heart-letterbox is-top');
    expect(html).toContain('Lv.5');
    expect(html).toContain('繼續');
  });

  it('劇本重播器列出六位角色與五個階段，預設選取 Haru Lv.1', () => {
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveDirectorPanel, {
        onPlay: () => {},
        onClose: () => {},
      })),
    );
    for (const name of ['ハル', 'モモ', 'レン', 'コトハ', 'レイナ', 'シオン']) {
      expect(html).toContain(name);
    }
    for (const level of [1, 2, 3, 4, 5]) expect(html).toContain(`Lv.${level}`);
    expect(html).toContain('播放劇場');
    expect(html).toContain('QA DIRECTOR MODE');
    expect(html).toContain('love-director-level active');
  });
});

describe('純閒聊模式（每日 3 次好感對話用完後）', () => {
  it('剩餘次數為 0 時改顯示無限純閒聊與文法小筆記卡片，而不是鎖死的對話框', () => {
    const npc = LOVE_NPC_BY_ID.get('haru');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveDailyChatPanel, {
        npc: npc!,
        love: { ...makeStore(), remainingTalks: () => 0 },
        playerProfile: createLovePlayerProfile('コウイチ', 'くん'),
        night: false,
      })),
    );
    expect(html).toContain('純閒聊・無限');
    expect(html).toContain('love-casual-chat');
    expect(html).toContain('love-grammar-note');
    expect(html).toContain('文法小筆記');
    expect(html).toContain('N5–N3・日常會話複習');
    expect(html).toContain('換個話題');
    expect(html).toContain('/images/love/haru_normal.png');
    expect(html).not.toContain('今日對話次數已用完');
  });

  it('純閒聊分頁的「重聽語音」與除錯工具都會出現在對話框上', () => {
    const npc = LOVE_NPC_BY_ID.get('haru');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveNpcDialog, {
        npc: npc!,
        night: false,
        love: { ...makeStore(), remainingTalks: () => 0 },
        gifts: buildLoveGiftList([]),
        playerProfile: createLovePlayerProfile('コウイチ', 'くん'),
        onClose: () => {},
        onMistake: () => {},
      })),
    );
    expect(html).toContain('純閒聊・無限');
    expect(html).toContain('重聽語音');
    expect(html).toContain('除錯工具');
    expect(html).toContain('love-debug-toggle');
    // 舊的「測試重置次數」按鈕已被除錯工具氣泡面板取代。
    expect(html).not.toContain('測試重置次數');
  });

  it('還有剩餘次數時維持原本的三選一好感互動', () => {
    const npc = LOVE_NPC_BY_ID.get('haru');
    expect(npc).toBeTruthy();
    const html = renderToStaticMarkup(
      React.createElement(LocaleProvider, null, React.createElement(LoveDailyChatPanel, {
        npc: npc!,
        love: makeStore(),
        playerProfile: createLovePlayerProfile('コウイチ', 'くん'),
        night: false,
      })),
    );
    expect(html).toContain('love-daily-chat');
    expect(html).toContain('love-dialog-options');
    expect(html).not.toContain('love-grammar-note');
  });
});


describe('Shion 重置迴歸：六位角色歸零後日常面板皆可渲染', () => {
  it('每位角色 Lv.1、0 好感、無最近紀錄時都能安全顯示久未回來開場白與日常聊天', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const npc = LOVE_NPC_BY_ID.get(npcId);
      expect(npc).toBeTruthy();
      const resetStore: LoveIslandStore = {
        ...makeStore(),
        npcState: () => ({
          affection: 0,
          level: 1,
          giftedSouvenirIds: [],
          talksUsedToday: 0,
          viewedHeartEventIds: [],
          recentDailyChatIds: [],
        }),
      };
      const render = () => renderToStaticMarkup(
        React.createElement(LocaleProvider, null, React.createElement(LoveDailyChatPanel, {
          npc: npc!,
          love: resetStore,
          playerProfile: createLovePlayerProfile('コウイチ', 'くん'),
          openerSituation: 'long-absence',
          night: false,
        })),
      );
      expect(render).not.toThrow();
      const html = render();
      expect(html).toContain('love-daily-chat');
      expect(html).toContain('love-daily-opener');
      expect(html).toContain('久未回來');
    }
  });
});
