/**
 * 四大古剎御朱印與「除夜百八鐘・心願成就」特別印的純邏輯（施工單 3/3）。
 *
 * 收藏狀態一律由冒險者護照既有的御朱印紀錄推導（`UserProgress.culturalGoshuin`），
 * 本檔不讀寫任何儲存體、不新增 LocalStorage key，也不引入 three／React／瀏覽器 API。
 */
import {
  TEMPLE_GOSHUIN_IDS,
  TEMPLE_SHRINE_GOSHUIN,
  isTempleGoshuinId,
  type TempleGoshuinId,
} from '../../../../data/culture/templeGoshuin';
import { nextTempleStep, templePilgrimageComplete } from './templeWorshipMode';
import type { TempleStepId } from '../../../../data/culture/templePilgrimage';
import type { TempleBellQuestState } from './templeBellQuest';

/** 護照紀錄裡屬於古剎（含特別印）的 ID 清單，維持資料表順序。 */
export function templeGoshuinOwnedIds(shrineIds: Iterable<string>): TempleGoshuinId[] {
  const owned = new Set(shrineIds);
  return TEMPLE_GOSHUIN_IDS.filter((id) => owned.has(id));
}

export function templeGoshuinOwned(shrineIds: Iterable<string>, id: string): boolean {
  for (const value of shrineIds) {
    if (value === id) return true;
  }
  return false;
}

/** 四大古剎圖鑑的收藏數（0～4，不含特別紀念印）。 */
export function templeShrineGoshuinCount(shrineIds: Iterable<string>): number {
  const owned = new Set(shrineIds);
  return TEMPLE_SHRINE_GOSHUIN.filter((item) => owned.has(item.id)).length;
}

/** 下一個還沒收藏的古剎；四座都收藏後回傳 null。 */
export function templeGoshuinNextTarget(shrineIds: Iterable<string>): TempleGoshuinId | null {
  const owned = new Set(shrineIds);
  const pending = TEMPLE_SHRINE_GOSHUIN.find((item) => !owned.has(item.id));
  return pending ? pending.id : null;
}

/**
 * 納經所領印條件：前四步（山門、常香爐、鐘樓、大本堂）都完成，
 * 玩家已經站在納經所前。領印本身就算完成第五步，因此不能要求五步全滿。
 */
export function templeSealClaimable(completedSteps: readonly TempleStepId[]): boolean {
  return nextTempleStep(completedSteps) === 'nokyosho' || templePilgrimageComplete(completedSteps);
}

/**
 * 「除夜百八鐘・心願成就」特別印的領取條件：
 * 問答模式敲下第 108 下（purified），或親手連敲滿 108 下（asceticUnlocked）。
 */
export function joyaSealEligible(state: TempleBellQuestState): boolean {
  return state.purified || state.asceticUnlocked;
}

/** 特別印是否可以領取（符合條件且護照裡還沒有）。 */
export function joyaSealClaimable(
  state: TempleBellQuestState,
  ownedIds: Iterable<string>,
): boolean {
  return joyaSealEligible(state) && !templeGoshuinOwned(ownedIds, 'joya-108-bell');
}

/** 納經所領印按鈕狀態：已收藏／可領印／還沒走完五步。 */
export function templeSealButtonState({
  completedSteps,
  ownedIds,
  templeId,
}: {
  completedSteps: readonly TempleStepId[];
  ownedIds: Iterable<string>;
  templeId: string;
}): 'owned' | 'claimable' | 'locked' {
  if (templeGoshuinOwned(ownedIds, templeId)) return 'owned';
  return templeSealClaimable(completedSteps) ? 'claimable' : 'locked';
}

/** 護照紀錄 ID 是否為古剎御朱印（供護照牆挑選專屬 SVG）。 */
export function isTempleGoshuinRecordId(id: string): id is TempleGoshuinId {
  return isTempleGoshuinId(id);
}
