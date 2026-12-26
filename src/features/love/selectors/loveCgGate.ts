/**
 * 心動劇場「最心動選項」與相簿「重新挑戰」的純規則。
 *
 * CG 只在玩家選到該事件好感度加成最高（`big` 路線、角色臉紅心動回應）的
 * 選項時才會演出並解鎖；普通禮貌選項與扣分選項一律維持 3D 實景收尾。
 * 相簿則以「已達事件等級或已看過該事件」判斷能否重新挑戰，確保玩家不會
 * 因為一次選錯就永久錯過 CG。本檔不碰 React／瀏覽器 API／three.js。
 */
import { LOVE_CG_BY_ID, LOVE_CG_IDS, loveCgId, type LoveCgHeartLevel } from '../../../data/love/loveCgs';
import type { LoveHeartEvent, LoveHeartEventOption } from '../../../data/love/heartEvents';
import type { LoveNpcId, LoveSaveState } from '../types';

/** 該事件好感度加成最高的「最心動選項」；同分時取陣列中較前面的一項。 */
export function loveHeartEventBestOption(event: LoveHeartEvent): LoveHeartEventOption {
  return event.options.reduce(
    (best, option) => (option.delta > best.delta ? option : best),
    event.options[0],
  );
}

/** 玩家選的是否為該事件的最心動選項（只有這條路線會進入臉紅心動回應）。 */
export function loveChoiceUnlocksCg(
  event: LoveHeartEvent,
  optionId: string | null | undefined,
): boolean {
  if (!optionId) return false;
  const best = loveHeartEventBestOption(event);
  return best.id === optionId && best.delta > 0;
}

/** 玩家是否已達成該心動事件的好感等級（或已看過事件但當時選了普通／扣分選項）。 */
export function canRechallengeLoveCg(
  state: LoveSaveState | null | undefined,
  characterId: LoveNpcId,
  heartLevel: LoveCgHeartLevel,
): boolean {
  const npc = state?.npcs?.[characterId];
  if (!npc) return false;
  if (npc.level >= heartLevel) return true;
  const eventId = LOVE_CG_BY_ID.get(loveCgId(characterId, heartLevel))?.eventId
    ?? `${characterId}-heart-lv${heartLevel}`;
  return (npc.viewedHeartEventIds ?? []).includes(eventId);
}

/** 相簿用：尚未解鎖、但玩家能立刻重新挑戰的所有 CG ID（固定相簿順序）。 */
export function loveCgRechallengeIds(
  state: LoveSaveState | null | undefined,
  unlockedIds: readonly string[],
): string[] {
  const unlocked = new Set(unlockedIds);
  return LOVE_CG_IDS.filter((id) => {
    if (unlocked.has(id)) return false;
    const cg = LOVE_CG_BY_ID.get(id);
    return cg ? canRechallengeLoveCg(state, cg.characterId, cg.heartLevel) : false;
  });
}
