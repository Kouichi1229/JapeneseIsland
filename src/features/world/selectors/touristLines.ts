/**
 * 探索版觀光 NPC 台詞分池選擇（純函式）。
 *
 * 優先順序：島嶼專屬池 → 區域池 → 全站通用招呼池。
 * 台詞資料在 `data/touristNpcLines`，本檔不碰 React／瀏覽器 API。
 */
import {
  COMMON_TOURIST_LINES,
  TOURIST_ISLAND_LINES,
  TOURIST_REGION_LINES,
  type TouristLine,
  type TouristLineRegion,
} from '../../../data/touristNpcLines';
import type { ActiveLocale } from '../../../i18n/types';

export interface TouristLinePools {
  island: TouristLine[];
  region: TouristLine[];
  common: TouristLine[];
}

/** 一次取出三層台詞池；專屬池排在最前面，方便 UI 或測試檢查優先順序。 */
export function touristLinePoolsFor(
  islandId: string,
  region: TouristLineRegion,
): TouristLinePools {
  return {
    island: TOURIST_ISLAND_LINES[islandId] ?? [],
    region: TOURIST_REGION_LINES[region] ?? [],
    common: COMMON_TOURIST_LINES,
  };
}

/** 合併後的可抽台詞池：島嶼專屬 → 區域 → 通用。 */
export function touristLinePoolFor(
  islandId: string,
  region: TouristLineRegion,
): TouristLine[] {
  const pools = touristLinePoolsFor(islandId, region);
  return [...pools.island, ...pools.region, ...pools.common];
}

function pickFrom(pool: readonly TouristLine[], random: () => number): TouristLine | null {
  if (pool.length === 0) return null;
  const raw = random();
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(raw * pool.length)));
  return pool[index];
}

/**
 * 依 NPC 所在島嶼抽一句台詞。
 *
 * 有島嶼專屬台詞時只抽專屬池，避免沖繩 NPC 抽到富士山台詞；
 * 沒有專屬台詞才依序退回區域池、通用招呼池。
 */
export function pickTouristLine(
  islandId: string,
  region: TouristLineRegion,
  random: () => number = Math.random,
): TouristLine | null {
  const { island, region: regional, common } = touristLinePoolsFor(islandId, region);
  if (island.length > 0) return pickFrom(island, random);
  if (regional.length > 0) return pickFrom(regional, random);
  return pickFrom(common, random);
}

/** 依語系挑出顯示文字；英文模式只回傳英文，確保沒有中文殘留。 */
export function touristLineText(line: TouristLine, locale: ActiveLocale): string {
  return locale === 'en' ? line.en : line.zh;
}
