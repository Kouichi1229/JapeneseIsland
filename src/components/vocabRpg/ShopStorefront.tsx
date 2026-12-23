'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { findVocabRpgItem, VOCAB_RPG_ITEMS } from '../../data/vocabRpg/equipment';
import { ShopItemList, type ShopTab } from './ShopItemList';
import type { VrpgT } from './text';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

const TeaShopCanvas = dynamic(() => import('./TeaShopCanvas'), { ssr: false });

const CATEGORY_TABS: { id: ShopTab; labelKey: string }[] = [
  { id: 'weapon', labelKey: 'vrpg.shop.tabWeapons' },
  { id: 'talisman', labelKey: 'vrpg.shop.tabTalismans' },
  { id: 'consumable', labelKey: 'vrpg.shop.tabConsumables' },
];

export interface ShopStorefrontProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  gold: number;
  onBuy: (itemId: string) => void;
}

/** 和風道具屋：3D 掌櫃攤位＋花金幣購買法器／護符／補給品（穿脫裝備請到角色裝備分頁）。 */
export const ShopStorefront: React.FC<ShopStorefrontProps> = ({ t, theme, save, gold, onBuy }) => {
  const [tab, setTab] = useState<ShopTab>('weapon');
  const [celebration, setCelebration] = useState(0);
  const items = VOCAB_RPG_ITEMS.filter((item) => item.slot === tab);

  const buy = (itemId: string) => {
    const item = findVocabRpgItem(itemId);
    if (!item || gold < item.price) return;
    onBuy(itemId);
    setCelebration((count) => count + 1);
  };

  return (
    <>
      <div className="vrpg-shop-hero">
        <TeaShopCanvas theme={theme} celebration={celebration} />
      </div>
      <p className="vrpg-sub" style={{ margin: 0, fontSize: 12 }}>{t('vrpg.shop.greeting')}</p>

      <div className="vrpg-shop-tabs" role="tablist" aria-label={t('vrpg.shop.title')}>
        {CATEGORY_TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`vrpg-shop-tab rounded-full border-b-4 transition-all active:translate-y-0.5 ${tab === entry.id ? 'active' : ''}`}
            onClick={() => setTab(entry.id)}
          >
            {t(entry.labelKey)}
          </button>
        ))}
      </div>

      <ShopItemList t={t} theme={theme} tab={tab} items={items} save={save} gold={gold} onBuy={buy} />
    </>
  );
};

export default ShopStorefront;
