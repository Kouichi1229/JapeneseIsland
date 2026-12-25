/**
 * 定情信物的純邏輯：ID 驗證、解鎖、舊存檔正規化。
 *
 * 信物 ID 直接等於角色 ID；解鎖來源只有 Lv.5 滿溢紅心告白事件。
 * 本檔不碰 React／window／Three.js，方便存檔模組與單元測試重用。
 */
import { LOVE_KEEPSAKES } from '../../../data/love/keepsakes';
import type { CharacterAppearance } from '../../../types';
import { LOVE_NPC_IDS, type LoveNpcId, type LoveSaveState } from '../types';

const KEEPSAKE_IDS = new Set<string>(LOVE_KEEPSAKES.map((keepsake) => keepsake.id));

export function isLoveKeepsakeId(value: unknown): value is LoveNpcId {
  return typeof value === 'string' && KEEPSAKE_IDS.has(value);
}

/** 過濾未知 ID、去重並依角色順序排序，讓存檔內容穩定。 */
export function normalizeLoveKeepsakes(raw: unknown): LoveNpcId[] {
  if (!Array.isArray(raw)) return [];
  const picked = new Set(raw.filter(isLoveKeepsakeId));
  return LOVE_NPC_IDS.filter((id) => picked.has(id));
}

export function isLoveKeepsakeUnlocked(state: LoveSaveState, npcId: LoveNpcId): boolean {
  return (state.unlockedKeepsakes ?? []).includes(npcId);
}

/** 解鎖信物；已解鎖時回傳原狀態，避免重複觸發祝賀彈窗。 */
export function withLoveKeepsakeUnlocked(state: LoveSaveState, npcId: LoveNpcId): LoveSaveState {
  if (!isLoveKeepsakeId(npcId) || isLoveKeepsakeUnlocked(state, npcId)) return state;
  return { ...state, unlockedKeepsakes: normalizeLoveKeepsakes([...(state.unlockedKeepsakes ?? []), npcId]) };
}

/** 衣櫃「裝飾品」分頁要顯示的裝備值：未持有或未解鎖一律視為卸下。 */
export function resolveEquippedKeepsake(
  equipped: LoveNpcId | null | undefined,
  unlocked: readonly LoveNpcId[],
): LoveNpcId | null {
  return isLoveKeepsakeId(equipped) && unlocked.includes(equipped) ? equipped : null;
}

/**
 * 回傳換上／卸下信物後的外觀；其餘欄位原樣保留，
 * 點擊當下即可寫回 `jli-progress`，不必等衣櫃關閉。
 */
export function withEquippedKeepsake(
  appearance: CharacterAppearance,
  keepsakeId: LoveNpcId | null | undefined,
  unlocked: readonly LoveNpcId[],
): CharacterAppearance {
  return { ...appearance, equippedKeepsake: resolveEquippedKeepsake(keepsakeId, unlocked) };
}
