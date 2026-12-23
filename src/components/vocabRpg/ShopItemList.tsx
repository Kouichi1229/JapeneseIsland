import React from 'react';
import { EquipmentIcon } from './art/EquipmentIcons';
import type { VocabRpgItemDef, VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

export type ShopTab = 'weapon' | 'talisman' | 'consumable';

export interface ShopItemListProps {
  t: VrpgT;
  theme: VocabRpgTheme;
  tab: ShopTab;
  items: VocabRpgItemDef[];
  save: VocabRpgSaveData;
  gold: number;
  onBuy: (itemId: string) => void;
  onEquip: (itemId: string) => void;
}

function ownedState(save: VocabRpgSaveData, item: VocabRpgItemDef): { owned: boolean; equipped: boolean; count: number } {
  if (item.slot === 'weapon') {
    return { owned: save.ownedWeapons.includes(item.id), equipped: save.equippedWeapon === item.id, count: 0 };
  }
  if (item.slot === 'talisman') {
    return { owned: save.ownedTalismans.includes(item.id), equipped: save.equippedTalisman === item.id, count: 0 };
  }
  return { owned: false, equipped: false, count: save.consumables[item.id] ?? 0 };
}

/** 茶屋商品清單：以既有 SVG 裝備圖示呈現，不載入任何圖片資源。 */
export const ShopItemList: React.FC<ShopItemListProps> = ({ t, theme, tab, items, save, gold, onBuy, onEquip }) => (
  <div className="vrpg-shop-grid">
    {items.map((item) => {
      const state = ownedState(save, item);
      const affordable = gold >= item.price;
      return (
        <div key={item.id} className="vrpg-shop-item vrpg-card">
          <EquipmentIcon itemId={item.id} theme={theme} className="w-12 h-12 shrink-0" />
          <div className="vrpg-shop-item-body">
            <strong>{t(`vrpg.item.${item.id}.name`)}</strong>
            <small>{t(`vrpg.item.${item.id}.desc`)}</small>
            {tab === 'consumable' ? (
              <button
                type="button"
                className="vrpg-btn primary"
                disabled={!affordable}
                onClick={() => onBuy(item.id)}
              >
                {affordable ? t('vrpg.shop.buy', { price: item.price }) : t('vrpg.shop.notEnoughGold')}
                {state.count > 0 ? ` · ${t('vrpg.shop.owned', { count: state.count })}` : ''}
              </button>
            ) : state.owned ? (
              <button
                type="button"
                className="vrpg-btn"
                disabled={state.equipped}
                onClick={() => onEquip(item.id)}
              >
                {state.equipped ? t('vrpg.shop.equipped') : t('vrpg.shop.equip')}
              </button>
            ) : (
              <button
                type="button"
                className="vrpg-btn primary"
                disabled={!affordable}
                onClick={() => onBuy(item.id)}
              >
                {affordable ? t('vrpg.shop.buy', { price: item.price }) : t('vrpg.shop.notEnoughGold')}
              </button>
            )}
          </div>
        </div>
      );
    })}
  </div>
);
