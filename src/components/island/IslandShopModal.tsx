'use client';

import ShopModal from '../shop/ShopModal';
import { isHeadwearValue, isOutfitValue } from '../../data/cosmetics';
import { findIslandShop } from '../../data/islandShops';
import type { CharacterAppearance, UserProgress } from '../../types';

export interface IslandShopModalProps {
  open: boolean;
  islandId: string;
  progress: UserProgress;
  onClose: () => void;
  setAppearance: (appearance: CharacterAppearance) => void;
  purchaseCosmetic: (id: string, price: number) => boolean;
  purchaseSouvenir: (id: string, price: number) => boolean;
}

/** 島嶼頁共用的名產店彈窗：把換裝／伴手禮購買的 wiring 收在一處。 */
export default function IslandShopModal({
  open,
  islandId,
  progress,
  onClose,
  setAppearance,
  purchaseCosmetic,
  purchaseSouvenir,
}: IslandShopModalProps) {
  return <ShopModal
    shop={open ? findIslandShop(islandId) ?? null : null}
    coins={progress.coins}
    unlockedSet={new Set(progress.unlockedCosmetics)}
    purchasedSouvenirIds={progress.purchasedSouvenirIds ?? []}
    onClose={onClose}
    onBuyCosmetic={purchaseCosmetic}
    onBuySouvenir={purchaseSouvenir}
    onEquip={(kind, value) => {
      if (kind === 'headwear' && isHeadwearValue(value)) setAppearance({ ...progress.appearance, headwear: value });
      if (kind === 'outfit' && isOutfitValue(value)) setAppearance({ ...progress.appearance, outfit: value });
    }}
  />;
}
