import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ShopItemList } from '@/components/vocabRpg/ShopItemList';
import { VOCAB_RPG_ITEM_MAP } from '@/data/vocabRpg/equipment';
import { shopCardState } from '@/features/vocabRpg/engine/shopCard';
import { vocabRpgT } from '@/i18n/vocabRpg';
import type { VocabRpgSaveData } from '@/utils/vocabRpg/types';

const save: VocabRpgSaveData = {
  version: 1,
  unlockedChapters: [],
  clearedStages: {},
  ownedWeapons: ['wooden_ema', 'fox_mask'],
  ownedTalismans: ['furigana_loupe'],
  equippedWeapon: 'fox_mask',
  equippedTalisman: null,
  consumables: { lucky_omikuji: 4 },
  chapterWrongWordIds: {},
};

describe('道具屋商品卡購買狀態', () => {
  it('補給品顯示持有數量、價格與可購買狀態', () => {
    const item = VOCAB_RPG_ITEM_MAP.lucky_omikuji;
    const state = shopCardState(save, item, 500);
    assert.equal(state.affordable, true);
    assert.equal(state.count, 4);
    assert.deepEqual(state.badge, { kind: 'count', count: 4 });
    assert.equal(state.showBuy, true);
    assert.equal(state.disabled, false);
    assert.equal(vocabRpgT('zh', 'vrpg.shop.priceTag', { price: item.price }), '120 金幣');
    assert.equal(vocabRpgT('zh', 'vrpg.shop.buyAction'), '購買');
  });

  it('金幣不足時購買鈕禁用，價格改為灰階', () => {
    const state = shopCardState(save, VOCAB_RPG_ITEM_MAP.lucky_omikuji, 10);
    assert.equal(state.affordable, false);
    assert.equal(state.disabled, true);
    assert.equal(state.showBuy, true);
  });

  it('已裝備法器顯示裝備中印章且不再顯示購買鈕', () => {
    const state = shopCardState(save, VOCAB_RPG_ITEM_MAP.fox_mask, 0);
    assert.equal(state.owned, true);
    assert.equal(state.equipped, true);
    assert.deepEqual(state.badge, { kind: 'equipped' });
    assert.equal(state.showBuy, false);
  });

  it('已擁有護符顯示持有印章，未擁有時價格足夠即可購買', () => {
    const owned = shopCardState(save, VOCAB_RPG_ITEM_MAP.furigana_loupe, 0);
    assert.deepEqual(owned.badge, { kind: 'owned' });
    assert.equal(owned.showBuy, false);
    const fresh = shopCardState(save, VOCAB_RPG_ITEM_MAP.maneki_bell, 1800);
    assert.equal(fresh.badge, null);
    assert.equal(fresh.showBuy, true);
    assert.equal(fresh.disabled, false);
  });

  it('商品卡實際渲染價格標籤、購買鈕與金幣不足禁用態', () => {
    const item = VOCAB_RPG_ITEM_MAP.lucky_omikuji;
    const render = (gold: number) => renderToStaticMarkup(React.createElement(ShopItemList, {
      t: (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars),
      theme: 'milk-tea',
      tab: 'consumable',
      items: [item],
      save,
      gold,
      onBuy: () => {},
    }));
    const rich = render(500);
    assert.match(rich, /120 金幣/);
    assert.match(rich, /購買/);
    assert.match(rich, /持有 4/);
    assert.doesNotMatch(rich, /disabled=""/);
    const broke = render(10);
    assert.match(broke, /金幣不足/);
    assert.match(broke, /disabled=""/);
  });

  it('商品卡使用價格標籤與單行購買鈕，不再使用舊的圓頭大按鈕', () => {
    const component = readFileSync(join(process.cwd(), 'src/components/vocabRpg/ShopItemList.tsx'), 'utf8');
    assert.match(component, /vrpg-shop-price/);
    assert.match(component, /vrpg-shop-buy/);
    assert.match(component, /vrpg-shop-seal/);
    assert.match(component, /disabled=\{state\.disabled\}/);
    assert.doesNotMatch(component, /vrpg-buy-btn/);
    const css = readFileSync(join(process.cwd(), 'src/styles/vocabRpg.css'), 'utf8');
    assert.match(css, /\.vrpg-shop-price\{[^}]*white-space:nowrap/);
    assert.match(css, /\.vrpg-shop-buy\{[^}]*white-space:nowrap/);
    assert.match(css, /\.vrpg-shop-buy:disabled/);
  });
});
