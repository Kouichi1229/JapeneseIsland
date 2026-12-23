'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { findVocabRpgItem, VOCAB_RPG_ITEMS } from '../../data/vocabRpg/equipment';
import { ShopItemList, type ShopTab } from './ShopItemList';
import { CurrentLoadoutBar } from './CurrentLoadoutBar';
import type { VrpgT } from './text';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

const TeaShopCanvas = dynamic(() => import('./TeaShopCanvas'), { ssr: false });

const TABS: { id: ShopTab; labelKey: string }[] = [
  { id: 'weapon', labelKey: 'vrpg.shop.tabWeapons' },
  { id: 'talisman', labelKey: 'vrpg.shop.tabTalismans' },
  { id: 'consumable', labelKey: 'vrpg.shop.tabConsumables' },
];

export interface TeaShopViewProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  save: VocabRpgSaveData;
  gold: number;
  appearance: CharacterAppearance;
  onBuy: (itemId: string) => void;
  onEquip: (itemId: string) => void;
  onClose: () => void;
}

/** 道具屋：3D 展示攤位＋出戰裝備欄＋三類商品分頁（法器／護符／補給品）。 */
export const TeaShopView: React.FC<TeaShopViewProps> = ({
  t,
  theme,
  save,
  gold,
  appearance,
  onBuy,
  onEquip,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>('weapon');
  const [celebration, setCelebration] = useState(0);
  const items = VOCAB_RPG_ITEMS.filter((item) => item.slot === tab);
  const celebrate = () => setCelebration((count) => count + 1);

  const buy = (itemId: string) => {
    const item = findVocabRpgItem(itemId);
    if (!item || gold < item.price) return;
    onBuy(itemId);
    celebrate();
  };
  const equip = (itemId: string) => {
    onEquip(itemId);
    celebrate();
  };
  const unequipTalisman = () => {
    if (!save.equippedTalisman) return;
    onEquip(save.equippedTalisman);
    celebrate();
  };

  return (
    <main className="vrpg-shell vrpg-shop">
      <div className="vrpg-map-head">
        <div>
          <p className="vrpg-eyebrow">{t('vrpg.shop.gold', { gold })}</p>
          <h1 style={{ margin: 0, fontSize: 20 }}>{t('vrpg.shop.title')}</h1>
        </div>
        <button type="button" className="vrpg-btn ghost" onClick={onClose}>{t('vrpg.shop.close')}</button>
      </div>

      <div className="vrpg-shop-hero">
        <TeaShopCanvas theme={theme} appearance={appearance} celebration={celebration} />
      </div>
      <p className="vrpg-sub" style={{ margin: 0, fontSize: 12 }}>{t('vrpg.shop.greeting')}</p>

      <CurrentLoadoutBar t={t} theme={theme} save={save} onUnequipTalisman={unequipTalisman} />

      <div className="vrpg-shop-tabs" role="tablist">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`vrpg-shop-tab ${tab === entry.id ? 'active' : ''}`}
            onClick={() => setTab(entry.id)}
          >
            {t(entry.labelKey)}
          </button>
        ))}
      </div>

      <ShopItemList t={t} theme={theme} tab={tab} items={items} save={save} gold={gold} onBuy={buy} onEquip={equip} />
    </main>
  );
};

export default TeaShopView;
