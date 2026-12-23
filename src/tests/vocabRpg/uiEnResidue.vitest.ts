import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { vocabRpgT } from '../../i18n/vocabRpg';
import { HpBars } from '../../components/vocabRpg/HpBars';
import { OptionsGrid } from '../../components/vocabRpg/OptionsGrid';
import { QuestionCard } from '../../components/vocabRpg/QuestionCard';
import { ResultSheet } from '../../components/vocabRpg/ResultSheet';
import { StageGrid } from '../../components/vocabRpg/StageGrid';
import { ShopItemList } from '../../components/vocabRpg/ShopItemList';
import { EquipmentColumn } from '../../components/vocabRpg/EquipmentSlots';
import { EquipmentPicker } from '../../components/vocabRpg/EquipmentPicker';
import { CharacterStatsPanel } from '../../components/vocabRpg/CharacterStatsPanel';
import { BASE_LOADOUT_STATS, compareLoadoutStats, loadoutStats } from '../../utils/vocabRpg/loadoutStats';
import { UltimateBar } from '../../components/vocabRpg/UltimateBar';
import { VOCAB_RPG_ITEMS } from '../../data/vocabRpg/equipment';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import type { VocabQuestion } from '../../utils/vocabRpg/types';

const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;
const t = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);

function assertNoChineseOutsideJapanese(html: string, label: string) {
  const stripped = html.replace(/<([a-z0-9]+)[^>]*lang="ja"[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  assertNoChinese(stripped, label);
}

function assertNoChinese(html: string, label: string) {
  // SVG 內部是程式碼美術（例如御幣上的「吉」字形），屬於圖案而非介面文案，先剔除再檢查。
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(HAN.test(text), `${label} 仍殘留漢字：${text.slice(0, 240)}`).toBe(false);
  expect(CJK_PUNCT.test(text), `${label} 仍殘留中文標點：${text.slice(0, 240)}`).toBe(false);
}

const readingQuestion: VocabQuestion = {
  id: 'ui-1',
  kind: 'reading',
  wordId: 'n5-019',
  prompt: '水',
  options: ['みず', 'かぜ', 'そら', 'うみ'],
  answer: 'みず',
  answerIndex: 0,
  timeLimitMs: 0,
};

describe('英文模式的介面零中文殘留（伺服器端渲染檢查）', () => {
  it('題目卡與選項', () => {
    const html = renderToStaticMarkup(React.createElement('div', null,
      React.createElement(QuestionCard, { t, question: readingQuestion }),
      React.createElement(OptionsGrid, {
        options: readingQuestion.options,
        revealed: true,
        answer: 'みず',
        chosen: 'かぜ',
        onPick: () => {},
      }),
    ));
    assertNoChineseOutsideJapanese(html, 'QuestionCard/OptionsGrid');
    expect(html).toContain('みず');
    expect(html).toContain('水');
  });

  it('血條與奧義蓄力條', () => {
    const html = renderToStaticMarkup(React.createElement('div', null,
      React.createElement(HpBars, {
        t,
        playerHp: 80,
        playerMaxHp: 100,
        enemyHp: 40,
        enemyMaxHp: 100,
        enemyName: t('vrpg.yokai.daruma'),
      }),
      React.createElement(UltimateBar, {
        t,
        variant: 'magatama',
        current: 3,
        max: 5,
        ready: false,
        theme: 'milk-tea',
        onCast: () => {},
      }),
    ));
    assertNoChinese(html, 'HpBars/UltimateBar');
  });

  it('結算抽屜', () => {
    const html = renderToStaticMarkup(React.createElement(ResultSheet, {
      t,
      title: t('vrpg.result.victoryTitle'),
      description: t('vrpg.result.perfect'),
      stats: [
        { label: t('vrpg.result.gold'), value: '80' },
        { label: t('vrpg.result.exp'), value: '48' },
      ],
      wrongWords: [{ word: 'みず', meaning: 'water' }],
      actions: [{ label: t('vrpg.result.backToMap'), onClick: () => {}, variant: 'primary' }],
    }));
    assertNoChinese(html, 'ResultSheet');
  });

  it('章節地圖關卡格與進度', () => {
    const html = renderToStaticMarkup(React.createElement(StageGrid, {
      t,
      save: createDefaultSave(),
      onSelectStage: () => {},
    }));
    assertNoChinese(html, 'StageGrid');
  });

  it('茶屋商品清單（三類裝備）', () => {
    const html = renderToStaticMarkup(React.createElement('div', null,
      ...(['weapon', 'talisman', 'consumable'] as const).map((slot) => React.createElement(ShopItemList, {
        key: slot,
        t,
        theme: 'night-sea' as const,
        tab: slot,
        items: VOCAB_RPG_ITEMS.filter((item) => item.slot === slot),
        save: createDefaultSave(),
        gold: 500,
        onBuy: () => {},
      })),
    ));
    assertNoChinese(html, 'ShopItemList');
    expect(html).toContain('<svg');
  });

  it('角色裝備面板：裝備槽、更換清單與屬性卡', () => {
    const save = createDefaultSave();
    const deltas = compareLoadoutStats(BASE_LOADOUT_STATS, loadoutStats('gold_fan', 'maneki_bell'));
    const equippedSave = {
      ...save,
      ownedWeapons: ['wooden_ema', 'gold_fan'],
      ownedTalismans: ['maneki_bell'],
      equippedWeapon: 'gold_fan',
      equippedTalisman: 'maneki_bell',
      consumables: { matcha_daifuku: 2, lucky_omikuji: 1 },
    };
    const html = renderToStaticMarkup(React.createElement('div', null,
      React.createElement(EquipmentColumn, {
        t, theme: 'milk-tea' as const, save: equippedSave, side: 'left', onOpenSlot: () => {},
      }),
      React.createElement(EquipmentColumn, {
        t, theme: 'milk-tea' as const, save: equippedSave, side: 'right', onOpenSlot: () => {},
      }),
      React.createElement(EquipmentPicker, {
        t, theme: 'milk-tea' as const, save: equippedSave, slot: 'talisman', onEquip: () => {}, onClose: () => {},
      }),
      React.createElement(CharacterStatsPanel, { t, deltas }),
    ));
    assertNoChinese(html, 'CharacterEquipment');
    expect(html).toContain('4 combo');
    expect(html).toContain('+40%');
    expect(html).toContain('(-1)');
  });

  it('中文模式仍然正常輸出中文，證明檢查邏輯沒有誤殺', () => {
    const html = renderToStaticMarkup(React.createElement(HpBars, {
      t: (key: string) => vocabRpgT('zh', key),
      playerHp: 90,
      playerMaxHp: 100,
      enemyHp: 50,
      enemyMaxHp: 100,
      enemyName: vocabRpgT('zh', 'vrpg.yokai.daruma'),
    }));
    expect(HAN.test(html)).toBe(true);
  });
});
