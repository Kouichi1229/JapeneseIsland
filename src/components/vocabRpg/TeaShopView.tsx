'use client';

import React, { useState } from 'react';
import { CharacterEquipmentPanel } from './CharacterEquipmentPanel';
import { ShopStorefront } from './ShopStorefront';
import { CoinPurse } from './CoinPurse';
import { VrpgNavButton } from './VrpgNavButton';
import type { VrpgT } from './text';
import type { CharacterAppearance } from '../../types';
import type { VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';

export type PrepTab = 'character' | 'shop';

const PREP_TABS: { id: PrepTab; labelKey: string; titleKey: string }[] = [
  { id: 'character', labelKey: 'vrpg.prep.tabCharacter', titleKey: 'vrpg.equip.title' },
  { id: 'shop', labelKey: 'vrpg.prep.tabShop', titleKey: 'vrpg.shop.title' },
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

/** 行前整備頁：Tab 1「角色裝備」紙娃娃面板、Tab 2「道具屋商店」3D 掌櫃攤位，兩者明確分區。 */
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
  const [tab, setTab] = useState<PrepTab>('character');
  const active = PREP_TABS.find((entry) => entry.id === tab) ?? PREP_TABS[0];

  return (
    <main className="vrpg-shell vrpg-shop">
      <div className="vrpg-map-head vrpg-prep-head">
        <div className="vrpg-prep-head-title">
          <h1 className="vrpg-prep-head-name">{t(active.titleKey)}</h1>
          <span className="vrpg-prep-head-rule" aria-hidden="true" />
        </div>
        <div className="vrpg-prep-head-actions">
          <CoinPurse t={t} gold={gold} size="lg" />
          <VrpgNavButton icon="compass" label={t('vrpg.shop.close')} onClick={onClose} />
        </div>
      </div>

      <div className="vrpg-prep-tabs" role="tablist" aria-label={t('vrpg.prep.tabsLabel')}>
        {PREP_TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`vrpg-prep-tab rounded-full border-b-4 transition-all active:translate-y-0.5 ${tab === entry.id ? 'active' : ''}`}
            onClick={() => setTab(entry.id)}
          >
            {t(entry.labelKey)}
          </button>
        ))}
      </div>

      {tab === 'character' ? (
        <CharacterEquipmentPanel t={t} theme={theme} save={save} appearance={appearance} onEquip={onEquip} />
      ) : (
        <ShopStorefront t={t} theme={theme} save={save} gold={gold} onBuy={onBuy} />
      )}
    </main>
  );
};

export default TeaShopView;
