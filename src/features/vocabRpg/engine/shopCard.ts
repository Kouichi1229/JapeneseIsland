/**
 * 道具屋商品卡片的購買狀態（純計算）。
 *
 * 法器與護符避免重複購買：已擁有就換成右上角印章、不再顯示購買鈕；
 * 補給品可重複購買，右上角顯示持有數量。金幣不足時購買鈕灰階禁用。
 */
import type { VocabRpgItemDef, VocabRpgSaveData } from '../../../utils/vocabRpg/types';

export type ShopCardBadge =
  | { kind: 'equipped' }
  | { kind: 'owned' }
  | { kind: 'count'; count: number }
  | null;

export interface ShopCardState {
  /** 目前金幣是否足夠。 */
  affordable: boolean;
  /** 已擁有（法器／護符）或已持有（補給品）。 */
  owned: boolean;
  equipped: boolean;
  /** 補給品持有數量；其他欄位為 0。 */
  count: number;
  /** 是否顯示購買鈕（法器與護符已擁有時隱藏）。 */
  showBuy: boolean;
  /** 購買鈕是否禁用。 */
  disabled: boolean;
  badge: ShopCardBadge;
}

export function shopCardState(
  save: VocabRpgSaveData,
  item: VocabRpgItemDef,
  gold: number,
): ShopCardState {
  const affordable = gold >= item.price;
  if (item.slot === 'consumable') {
    const count = save.consumables[item.id] ?? 0;
    return {
      affordable,
      owned: count > 0,
      equipped: false,
      count,
      showBuy: true,
      disabled: !affordable,
      badge: count > 0 ? { kind: 'count', count } : null,
    };
  }
  const owned = item.slot === 'weapon'
    ? save.ownedWeapons.includes(item.id)
    : save.ownedTalismans.includes(item.id);
  const equipped = item.slot === 'weapon'
    ? save.equippedWeapon === item.id
    : save.equippedTalisman === item.id;
  return {
    affordable,
    owned,
    equipped,
    count: 0,
    showBuy: !owned,
    disabled: !affordable,
    badge: equipped ? { kind: 'equipped' } : owned ? { kind: 'owned' } : null,
  };
}
