/**
 * 島嶼目錄的單一來源。
 *
 * 護照、快速導覽與分類加總一律從 `islands.ts` 的實際清單計算，
 * 不再各自寫死數字；新增島嶼時只要補上 `islands.ts` 與必要的
 * `islandBridges`，所有分母就會同步更新。
 */
import { islandBridges, islands } from '../../data/islands';
import { ISLAND_TOTALS } from '../../data/cosmetics';
import type { Island } from '../../types';

export type IslandRegion = Island['region'];

export const ISLAND_REGION_ORDER: readonly IslandRegion[] = ['foundation', 'semantic', 'culture', 'secret'] as const;

export const ISLAND_REGION_LABELS: Record<IslandRegion, { label: string; kana: string; note: string }> = {
  foundation: { label: '基礎聚落', kana: 'きそ', note: '五十音、助詞、動詞與形容詞的起點四島。' },
  semantic: { label: '語意群島', kana: 'いみ', note: '因果、逆接、時間、敬語一路到 N1 試煉的語感航線。' },
  culture: { label: '文化探索群島', kana: 'ぶんか', note: '地理、神社、工藝與知識之島，從風景走進生活文化。' },
  secret: { label: '特別秘境與舞台島', kana: 'ひみつ', note: '無橋可達，只能透過港口傳送陣前往的舞台。' },
};

const bridgedIslandIds = new Set(islandBridges.flat());

/** 島嶼總數：快速導覽與分類加總的分母。 */
export const ISLAND_TOTAL = islands.length;

/** 護照制霸分母：只有能點亮的島（有題庫或可打卡）才算，永遠達得到。 */
export const PASSPORT_TOTAL = islands.filter((i) => !i.hidden && ISLAND_TOTALS[i.id]).length + islands.filter((i) => i.id === 'knowledge-island').length;

export function islandCountByRegion(region: IslandRegion, list: readonly Island[] = islands): number {
  return list.filter((island) => island.region === region).length;
}

/** 依實際顯示清單計算分類數量；站長碼解鎖戀愛心動島後分母會自動 +1。 */
export function islandRegionCounts(list: readonly Island[] = islands): Record<IslandRegion, number> {
  return ISLAND_REGION_ORDER.reduce(
    (counts, region) => ({ ...counts, [region]: islandCountByRegion(region, list) }),
    {} as Record<IslandRegion, number>,
  );
}

/** 分類數量；四類加總必定等於 `ISLAND_TOTAL`。 */
export const ISLAND_REGION_COUNTS: Record<IslandRegion, number> = islandRegionCounts();

/** 島嶼是否有木橋與其他島相連；知識之島等無橋島嶼回傳 false。 */
export function islandHasBridge(islandId: string): boolean {
  return bridgedIslandIds.has(islandId);
}

export function islandsWithoutBridge(): Island[] {
  return islands.filter((island) => !bridgedIslandIds.has(island.id));
}

/** 快速導覽與護照使用的分組；可傳入站長碼解鎖後的動態島嶼清單。 */
export function islandCatalogGroups(list: readonly Island[] = islands): { id: IslandRegion; label: string; items: Island[] }[] {
  return ISLAND_REGION_ORDER
    .map((region) => ({
      id: region,
      label: ISLAND_REGION_LABELS[region].label,
      items: list.filter((island) => island.region === region),
    }))
    .filter((group) => group.items.length > 0);
}
