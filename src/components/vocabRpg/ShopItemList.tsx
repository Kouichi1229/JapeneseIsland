import React from 'react';
import { EquipmentIcon } from './art/EquipmentIcons';
import type { VocabRpgItemDef, VocabRpgSaveData, VocabRpgTheme } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';
import { shopCardState, type ShopCardBadge } from '../../features/vocabRpg/engine/shopCard';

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

function sealLabel(badge: ShopCardBadge, t: VrpgT): string | null {
  if (!badge) return null;
  if (badge.kind === 'equipped') return t('vrpg.shop.equipped');
  if (badge.kind === 'owned') return t('vrpg.shop.ownedBadge');
  return t('vrpg.shop.owned', { count: badge.count });
}

/** 茶屋商品清單：右上角持有印章、底部價格標籤＋購買鈕雙欄，購買與穿著分開。 */
export const ShopItemList: React.FC<ShopItemListProps> = ({ t, theme, items, save, gold, onBuy }) => (
  <div className="vrpg-shop-grid">
    {items.map((item) => {
      const state = shopCardState(save, item, gold);
      const seal = sealLabel(state.badge, t);
      return (
        <div key={item.id} className={`vrpg-shop-item vrpg-card${state.equipped ? ' equipped' : ''}`}>
          {seal ? <span className="vrpg-shop-seal vrpg-seal-badge">{seal}</span> : null}
          <EquipmentIcon itemId={item.id} theme={theme} className="w-12 h-12 shrink-0" />
          <div className="vrpg-shop-item-body">
            <strong>{t(`vrpg.item.${item.id}.name`)}</strong>
            <small>{t(`vrpg.item.${item.id}.desc`)}</small>
            <div className="vrpg-shop-item-actions">
              <span className={`vrpg-shop-price${state.affordable ? '' : ' is-short'}`}>
                <span className="vrpg-shop-price-coin" aria-hidden="true">🪙</span>
                {t('vrpg.shop.priceTag', { price: item.price })}
              </span>
              {state.showBuy ? (
                <button
                  type="button"
                  className="vrpg-shop-buy"
                  disabled={state.disabled}
                  onClick={() => onBuy(item.id)}
                >
                  {state.affordable ? t('vrpg.shop.buyAction') : t('vrpg.shop.notEnoughGold')}
                </button>
              ) : (
                <span className="vrpg-shop-buy is-owned">{t('vrpg.shop.ownedBadge')}</span>
              )}
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export default ShopItemList;
