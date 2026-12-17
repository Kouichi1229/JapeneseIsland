import { CRAFT_BY_ID } from "@/data/culture/crafts";
import type { AvatarWardrobeAdapter, CraftId } from "../types";

/**
 * 工藝完成 → 免費解鎖換裝台配件的共用流程。
 *
 * `useCultureProgress().completeCraft()` 與驗證腳本都走這支函式，
 * 因此「重複完成不重複發獎」「配件不存在或授予失敗不標記完成」是同一份實作。
 */
export interface CraftCompletionStore {
  getCompletedCraftIds(): string[];
  markCraftCompleted(craftId: CraftId, rewardId: string): void;
  wardrobe: AvatarWardrobeAdapter;
}

export interface CraftCompletionResult {
  ok: boolean;
  rewardItemId?: string;
  reason?: string;
}

export async function completeCraftWithStore(
  craftId: string,
  store: CraftCompletionStore,
): Promise<CraftCompletionResult> {
  const craft = CRAFT_BY_ID[craftId];
  if (!craft) return { ok: false, reason: "unknown-craft" };
  const { avatarItemId } = craft.reward;
  if (store.getCompletedCraftIds().includes(craft.id)) {
    return { ok: true, rewardItemId: avatarItemId, reason: "already-completed" };
  }
  if (!store.wardrobe.hasItem(avatarItemId)) return { ok: false, reason: "missing-avatar-item" };
  const unlocked = await store.wardrobe.unlockItem(avatarItemId);
  if (!unlocked.ok) return { ok: false, reason: unlocked.reason };
  store.markCraftCompleted(craft.id, craft.reward.id);
  return { ok: true, rewardItemId: avatarItemId };
}
