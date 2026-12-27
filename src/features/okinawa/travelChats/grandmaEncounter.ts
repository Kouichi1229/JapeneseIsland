/**
 * 慢步老奶奶的《ポカポカGO》互動規則（純邏輯）。
 *
 * 選「停下腳步溫柔教她（help）」才會首次解鎖「精靈夥伴之友」隱藏成就；
 * 禮貌婉拒（decline）不寫入任何資料，之後仍可再次搭話。
 */
import type { OkinawaGrandmaChoice } from '../../../data/okinawa/travelCasualChats';
import type { OkinawaStorageLike } from '../persistence/okinawaStorage';
import {
  OKINAWA_GRANDMA_ACHIEVEMENT_ID,
  readOkinawaEasterEggState,
  unlockOkinawaEasterEgg,
} from '../persistence/okinawaEasterEggStorage';

export interface OkinawaGrandmaEncounterResult {
  choice: OkinawaGrandmaChoice;
  /** 這是第一次解鎖（用來彈出金色成就橫幅）。 */
  newlyUnlocked: boolean;
  /** 本次互動後是否已解鎖。 */
  unlocked: boolean;
}

export function resolveOkinawaGrandmaEncounter(
  choice: OkinawaGrandmaChoice,
  storage?: OkinawaStorageLike | null,
): OkinawaGrandmaEncounterResult {
  if (choice === 'decline') {
    const state = readOkinawaEasterEggState(storage);
    return {
      choice,
      newlyUnlocked: false,
      unlocked: state.unlockedIds.includes(OKINAWA_GRANDMA_ACHIEVEMENT_ID),
    };
  }
  const { newlyUnlocked } = unlockOkinawaEasterEgg(OKINAWA_GRANDMA_ACHIEVEMENT_ID, storage);
  return { choice, newlyUnlocked, unlocked: true };
}
