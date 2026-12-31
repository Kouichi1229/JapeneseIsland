/**
 * 白川鄉兩項護照紀念品的純查詢：只讀既有紀念品欄位。
 *
 * 主線御朱印與村長金色合掌印章都沿用冒險者護照既有的 `purchasedSouvenirIds`，
 * 不新增 LocalStorage key；實境體驗與護照共用同一套判斷，讓
 * 「已領取御朱印 ➔ 全村自由複習解鎖」只有一種版本。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/shirakawa/stamps';
import { SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID } from '../../../data/shirakawa/passport';
import { SHIRAKAWA_STATION_ORDER } from './shirakawaStationFlow';

/** 存檔的紀念品欄位是否已收錄指定紀念品。 */
export function shirakawaSouvenirOwned(
  progress: { purchasedSouvenirIds?: string[] } | null | undefined,
  souvenirId: string,
): boolean {
  return Boolean(progress?.purchasedSouvenirIds?.includes(souvenirId));
}

/** 存檔的紀念品欄位是否已收錄白川鄉點燈見證御朱印。 */
export function hasShirakawaCertificate(
  progress: { purchasedSouvenirIds?: string[] } | null | undefined,
): boolean {
  return shirakawaSouvenirOwned(progress, SHIRAKAWA_CERTIFICATE_SOUVENIR_ID);
}

/** 存檔的紀念品欄位是否已收錄村長金色合掌印章。 */
export function hasShirakawaGoldSeal(
  progress: { purchasedSouvenirIds?: string[] } | null | undefined,
): boolean {
  return shirakawaSouvenirOwned(progress, SHIRAKAWA_GOLD_SEAL_SOUVENIR_ID);
}

/** 已領取御朱印時，六站全部視為完成（全村自由複習維持解鎖）。 */
export function shirakawaCompletedStations(certificateOwned: boolean): number[] {
  return certificateOwned ? [...SHIRAKAWA_STATION_ORDER] : [];
}
