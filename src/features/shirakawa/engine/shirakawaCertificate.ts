/**
 * 白川鄉點燈紀念證書的純查詢：只讀既有紀念品欄位與固定站點清單。
 *
 * 證書沿用冒險者護照既有的 `purchasedSouvenirIds`，不新增 LocalStorage key；
 * 沙盒與護照共用同一套判斷，讓「已領取證書 ➔ 全村自由複習解鎖」只有一種版本。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/shirakawa/stamps';
import { SHIRAKAWA_STATION_ORDER } from './shirakawaStationFlow';

/** 存檔的紀念品欄位是否已收錄白川鄉點燈紀念證書。 */
export function hasShirakawaCertificate(
  progress: { purchasedSouvenirIds?: string[] } | null | undefined,
): boolean {
  return Boolean(progress?.purchasedSouvenirIds?.includes(SHIRAKAWA_CERTIFICATE_SOUVENIR_ID));
}

/** 已領取證書時，六站全部視為完成（全村自由複習維持解鎖）。 */
export function shirakawaCompletedStations(certificateOwned: boolean): number[] {
  return certificateOwned ? [...SHIRAKAWA_STATION_ORDER] : [];
}
