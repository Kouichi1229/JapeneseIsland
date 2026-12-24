import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import LoveNpcDialog from '../../components/world/love/LoveNpcDialog';
import LoveOmikujiModal from '../../components/world/love/LoveOmikujiModal';
import { LocaleProvider } from '../../i18n/LocaleProvider';
import { LOVE_NPC_BY_ID } from '../../data/love/npcs';
import { buildLoveGiftList } from '../../data/love/gifts';
import { createDefaultLoveState } from '../../features/love/persistence/loveStorage';
import { createLovePlayerProfile } from '../../features/love/persistence/loveProfileStorage';
import type { LoveIslandStore } from '../../features/love/hooks/useLoveIslandState';

(globalThis as unknown as { React: typeof React }).React = React;

function makeStore(): LoveIslandStore {
  const state = createDefaultLoveState('2026-05-20');
  return {
    state,
    today: '2026-05-20',
    npcState: () => ({ affection: 40, level: 2, giftedSouvenirIds: [], talksUsedToday: 1, viewedHeartEventIds: [], recentDailyChatIds: [] }),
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
    expect(html).toContain('好感度 40 / 100');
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
