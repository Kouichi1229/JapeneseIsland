/**
 * 社務所御朱印自動入冊與圖鑑計數的純邏輯（施工單：御朱印永遠算不進去）。
 *
 * 御朱印的「擁有權」寫在冒險者護照（`jli-progress` 的 `culturalGoshuin`），
 * 而神社島圖鑑計數（`X / 8`）與第 5 步「社務所」打勾讀的是文化進度的鏡像
 * （`jli-culture-progress` 的 `collectedGoshuin`）。兩份資料一旦不同步，
 * 就會出現「護照已收藏、圖鑑永遠算不進去、第 5 步不勾」的死結，
 * 因此：
 *
 * 1. `applyGoshuinMirror` 一律以「補寫」為原則：護照已有紀錄時仍要把鏡像補回來。
 * 2. `shamushoAutoCollect` 讓頒發彈窗一開啟就自動入冊（雙重防呆）。
 * 3. `shrineGoshuinCount` / `shrineGoshuinComplete` 是圖鑑 `X / 8` 的唯一算法。
 *
 * 本檔禁止引入 three／React／瀏覽器 API，也不新增任何 LocalStorage key。
 */
import type { CultureProgress, GoshuinRecord } from '../types';

/** 御朱印來源：神社島、地理達人、古剎島（與護照既有的 source 白名單一致）。 */
export type GoshuinSource = 'culture-island' | 'geography-master' | 'temple-island';

function appendUnique<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list : [...list, value];
}

/**
 * 把一筆御朱印寫進文化進度的鏡像（純函式、冪等）。
 *
 * 已存在同一 `shrineId` 時只補上缺少的欄位（例如換過裝置後只剩護照有紀錄），
 * 不會產生重複的圖鑑卡片，也不會覆寫原本的收藏日期。
 */
export function applyGoshuinMirror(
  progress: CultureProgress,
  record: GoshuinRecord,
  source: GoshuinSource,
): CultureProgress {
  const exists = progress.collectedGoshuin.some((entry) => entry.shrineId === record.shrineId);
  return {
    ...progress,
    collectedGoshuin: exists ? progress.collectedGoshuin : [...progress.collectedGoshuin, record],
    visitedShrineIds: source === 'culture-island'
      ? appendUnique(progress.visitedShrineIds, record.shrineId)
      : progress.visitedShrineIds,
    geographyMasterGoshuinUnlocked: source === 'geography-master'
      ? true
      : progress.geographyMasterGoshuinUnlocked,
  };
}

/**
 * 開啟「社務所頒發御朱印」彈窗的瞬間是否要自動入冊。
 *
 * 條件只認 `ready`：參拜禮儀與境內彩蛋都完成、而且這座神社還沒收藏。
 * 已收藏（`collected`）與條件不足（`ritual-required`／`egg-required`）都不重複寫入。
 */
export function shamushoAutoCollect(gate: 'collected' | 'ready' | 'egg-required' | 'ritual-required'): boolean {
  return gate === 'ready';
}

/** 第 5 步「社務所」是否已完成：收藏紀錄存在即算完成（不論玩家按了哪個關閉方式）。 */
export function shamushoStepDone(collected: boolean): boolean {
  return collected;
}

/** 御朱印圖鑑計數（`X / 8`）：只算八座名社，不含地理達人與古剎印。 */
export function shrineGoshuinCount(
  shrineIds: readonly string[],
  collectedIds: Iterable<string>,
): number {
  const owned = new Set(collectedIds);
  return shrineIds.filter((id) => owned.has(id)).length;
}

/** 圖鑑是否已收滿（`8 / 8`）。 */
export function shrineGoshuinComplete(
  shrineIds: readonly string[],
  collectedIds: Iterable<string>,
): boolean {
  return shrineIds.length > 0 && shrineGoshuinCount(shrineIds, collectedIds) === shrineIds.length;
}
