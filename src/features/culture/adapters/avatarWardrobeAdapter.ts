import { COSMETIC_ITEMS } from "@/data/cosmetics";
import type { AdapterResult, AvatarWardrobeAdapter } from "../types";

/**
 * 換裝台存取抽象。實作由 React 層以 `useProgress` 注入，
 * `grantItem` 對應 `useProgress().grantCosmetic`（免費、不扣金幣、僅限活動限定道具）。
 */
export interface WardrobeStore {
  getUnlockedItemIds(): string[];
  hasItem(itemId: string): boolean;
  grantItem(itemId: string): boolean;
}

export function isKnownCosmeticId(itemId: string): boolean {
  return COSMETIC_ITEMS.some((item) => item.id === itemId);
}

export function createAvatarWardrobeAdapter(store: WardrobeStore): AvatarWardrobeAdapter {
  return {
    isUnlocked: (itemId) => store.getUnlockedItemIds().includes(itemId),
    hasItem: (itemId) => store.hasItem(itemId),
    getUnlockedItemIds: () => store.getUnlockedItemIds(),
    async unlockItem(itemId: string): Promise<AdapterResult> {
      if (!itemId) return { ok: false, reason: "missing-id" };
      if (!store.hasItem(itemId)) return { ok: false, reason: "unknown-item" };
      if (store.getUnlockedItemIds().includes(itemId)) return { ok: true, reason: "already-unlocked" };
      if (!store.grantItem(itemId)) return { ok: false, reason: "grant-rejected" };
      if (!store.getUnlockedItemIds().includes(itemId)) return { ok: false, reason: "unlock-not-applied" };
      return { ok: true };
    },
  };
}
