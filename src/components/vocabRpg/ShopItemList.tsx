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

/** 茶屋商品清單：只負責購買，穿脫裝備統一在「角色裝備」分頁處理。 */
export const ShopItemList: React.FC<ShopItemListProps> = ({ t, theme, tab, items, save, gold, onBuy }) => (
  <div className="vrpg-shop-grid">
    {items.map((item) => {
      const state = ownedState(save, item);
      const affordable = gold >= item.price;
      return (
        <div key={item.id} className={`vrpg-shop-item vrpg-card${state.equipped ? ' equipped' : ''}`}>
          <EquipmentIcon itemId={item.id} theme={theme} className="w-12 h-12 shrink-0" />
          <div className="vrpg-shop-item-body">
            <strong>{t(`vrpg.item.${item.id}.name`)}</strong>
            <small>{t(`vrpg.item.${item.id}.desc`)}</small>
            {state.equipped ? (
              <span className="vrpg-seal-badge">{t('vrpg.shop.equipped')}</span>
            ) : null}
            {tab === 'consumable' ? (
              <button
                type="button"
                className="vrpg-btn primary vrpg-buy-btn rounded-full border-b-4 transition-all active:translate-y-0.5"
                disabled={!affordable}
                onClick={() => onBuy(item.id)}
              >
                {affordable ? t('vrpg.shop.buy', { price: item.price }) : t('vrpg.shop.notEnoughGold')}
                {state.count > 0 ? ` · ${t('vrpg.shop.owned', { count: state.count })}` : ''}
              </button>
            ) : state.owned ? (
              state.equipped ? null : <span className="vrpg-shop-owned">{t('vrpg.shop.ownedBadge')}</span>
            ) : (
              <button
                type="button"
                className="vrpg-btn primary vrpg-buy-btn rounded-full border-b-4 transition-all active:translate-y-0.5"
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

export default ShopItemList;
