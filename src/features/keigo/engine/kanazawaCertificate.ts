/**
 * 金澤見習證書的純查詢：只讀既有紀念品欄位與固定站點清單。
 *
 * 不碰 React、DOM 或 localStorage；沙盒與冒險者護照共用同一套判斷，
 * 讓「已領取證書 ➔ 全街自由複習解鎖」不會出現兩種版本。
 */
import { KANAZAWA_CERTIFICATE_SOUVENIR_ID } from '../../../data/keigo/certificate';
import type { KeigoStationId } from '../../../data/keigo';

export const KANAZAWA_CERTIFICATE_STATIONS: KeigoStationId[] = [
  'wagashi',
  'tea-house',
  'inn',
  'meeting',
  'board',
];

/** 存檔的紀念品欄位是否已收錄金澤見習證書。 */
export function hasKanazawaCertificate(
  progress: { purchasedSouvenirIds?: string[] } | null | undefined,
): boolean {
  return Boolean(progress?.purchasedSouvenirIds?.includes(KANAZAWA_CERTIFICATE_SOUVENIR_ID));
}

/** 已領取證書時，五站見習全部視為完成（全街自由複習維持解鎖）。 */
export function kanazawaCompletedStations(certificateOwned: boolean): KeigoStationId[] {
  return certificateOwned ? [...KANAZAWA_CERTIFICATE_STATIONS] : [];
}
