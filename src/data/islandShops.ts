import type { CharacterHeadwear, CharacterOutfit } from '../types';

export type ShopBoothStyle = 'shrine' | 'snow' | 'modern';

export interface ShopCosmetic {
  id: string;
  kind: 'headwear' | 'outfit';
  value: CharacterHeadwear | CharacterOutfit;
  label: string;
  icon: string;
  price: number;
  description: string;
  /** 換裝後襯衫底色；商店限定服飾需要這欄才能正確帶入角色外觀。 */
  shirtColor?: string;
}

export interface ShopSouvenir {
  id: string;
  name: string;
  kana: string;
  romaji: string;
  chineseName: string;
  emoji: string;
  price: number;
  description: string;
  exampleJa: string;
  exampleZh: string;
}

export interface IslandShop {
  islandId: string;
  shopName: string;
  prefecture: string;
  tagline: string;
  boothStyle: ShopBoothStyle;
  cosmetic: ShopCosmetic;
  souvenir: ShopSouvenir;
}

import { ISLAND_SHOPS_A } from './islandShopsDataA';
import { ISLAND_SHOPS_B } from './islandShopsDataB';
import { KANAZAWA_CERTIFICATE_SOUVENIR_ID } from './keigo/certificate';
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from './shirakawa/stamps';
import { SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID } from './shirakawa/passport';

export const islandShops: IslandShop[] = [...ISLAND_SHOPS_A, ...ISLAND_SHOPS_B];

export const shopByIslandId: Record<string, IslandShop> = Object.fromEntries(
  islandShops.map((shop) => [shop.islandId, shop]),
);

export const SHOP_COSMETIC_IDS = islandShops.map((shop) => shop.cosmetic.id);
/** 商店伴手禮＋金澤見習證書＋白川鄉御朱印與金色合掌印章：全部沿用同一個紀念品收藏欄位。 */
export const SOUVENIR_IDS = [
  ...islandShops.map((shop) => shop.souvenir.id),
  KANAZAWA_CERTIFICATE_SOUVENIR_ID,
  SHIRAKAWA_CERTIFICATE_SOUVENIR_ID,
  SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID,
];

export function findIslandShop(islandId: string): IslandShop | undefined {
  return shopByIslandId[islandId];
}

export function findSouvenir(id: string): { shop: IslandShop; souvenir: ShopSouvenir } | undefined {
  for (const shop of islandShops) {
    if (shop.souvenir.id === id) return { shop, souvenir: shop.souvenir };
  }
  return undefined;
}
