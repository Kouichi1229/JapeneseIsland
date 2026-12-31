/**
 * 白川鄉冬夜・主線六站與自由複習的純邏輯。
 *
 * 六站嚴格照《specs/shirakawa-kasetsu-script.md》由北到南推進：巴士站 → 展望台
 * → 和田家 → 三小屋 → 八幡神社 → 相逢橋。前一站完成才解鎖下一站；
 * 六枚點燈印章集滿（或紀念證書已入手）後解鎖「全村自由複習」。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_STATION_TOTAL, shirakawaStationLessonId, shirakawaStationLesson } from '../../../data/shirakawa/kasetsu';
import { SHIRAKAWA_STAMP_TOTAL } from '../../../data/shirakawa/stamps';
import type { ShirakawaLessonId } from '../../../data/shirakawa/kasetsu';

/** 主線站號順序：1 → 6，也是寒暄與印章卡的顯示順序。 */
export const SHIRAKAWA_STATION_ORDER: number[] = Array.from(
  { length: SHIRAKAWA_STATION_TOTAL },
  (_, index) => index + 1,
);

export function shirakawaStationLessonIdOf(station: number): ShirakawaLessonId {
  return shirakawaStationLessonId(station);
}

export function shirakawaStationDone(completed: readonly number[], station: number): boolean {
  return completed.includes(station);
}

/** 前面每一站都完成才解鎖；第一站永遠開放。 */
export function shirakawaStationUnlocked(completed: readonly number[], station: number): boolean {
  const index = SHIRAKAWA_STATION_ORDER.indexOf(station);
  if (index <= 0) return index === 0;
  return SHIRAKAWA_STATION_ORDER.slice(0, index).every((entry) => completed.includes(entry));
}

/** 下一個還沒完成的站點：玩家跳站時用來提示該先去哪裡。 */
export function shirakawaPendingStation(completed: readonly number[]): number | null {
  return SHIRAKAWA_STATION_ORDER.find((station) => !completed.includes(station)) ?? null;
}

/** 六枚點燈印章集滿，或已收藏紀念證書，即解鎖全村自由複習。 */
export function shirakawaFreeReviewUnlocked(
  completed: readonly number[],
  certificateOwned: boolean,
): boolean {
  if (certificateOwned) return true;
  return SHIRAKAWA_STATION_ORDER.every((station) => completed.includes(station));
}

/**
 * 走近村民時該給玩家什麼：
 * locked（還沒輪到）→ guided（首輪引導，開本站題目）→ replay（六站完成後自由複習）。
 */
export type ShirakawaStationEntry = 'locked' | 'guided' | 'replay';

export function shirakawaStationEntry(
  completed: readonly number[],
  station: number,
  certificateOwned: boolean,
): ShirakawaStationEntry {
  if (shirakawaStationDone(completed, station)) {
    return shirakawaFreeReviewUnlocked(completed, certificateOwned) ? 'replay' : 'guided';
  }
  return shirakawaStationUnlocked(completed, station) ? 'guided' : 'locked';
}

/** 印章卡進度：已完成站數（上限六枚）。 */
export function shirakawaStampCount(completed: readonly number[]): number {
  return SHIRAKAWA_STATION_ORDER.filter((station) => completed.includes(station)).length;
}

export function shirakawaStampTotal(): number {
  return SHIRAKAWA_STAMP_TOTAL;
}

/** 下一站站號；第六站之後回傳 null。 */
export function shirakawaNextStation(station: number): number | null {
  const index = SHIRAKAWA_STATION_ORDER.indexOf(station);
  if (index < 0 || index >= SHIRAKAWA_STATION_ORDER.length - 1) return null;
  return SHIRAKAWA_STATION_ORDER[index + 1];
}

/** 這一站是否就是第六站（蓋完最後一枚印章要演全村亮燈）。 */
export function shirakawaIsFinalStation(station: number): boolean {
  return station === SHIRAKAWA_STATION_TOTAL;
}

/** 站號 → 劇本標題，給「下一站：…」提示使用。 */
export function shirakawaStationTitle(station: number, english: boolean): string {
  const lesson = shirakawaStationLesson(station);
  if (!lesson) return '';
  return english ? lesson.titleEn : lesson.titleZh;
}
