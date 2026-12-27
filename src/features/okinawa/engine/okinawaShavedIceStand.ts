/**
 * 瀬長島刨冰攤位的感應圈（純計算）。
 *
 * 玩家站在餐車外帶窗口前才會亮起放大版購買提示；感應半徑與資料層共用，
 * 3D 提示與玩家感應永遠不會不同步。禁止引入 three／React／瀏覽器 API。
 */
import { SENAGA_SHAVED_ICE_STAND } from '../../../data/okinawa/senagaPlaza';

export const OKINAWA_SHAVED_ICE_NEAR_RADIUS = SENAGA_SHAVED_ICE_STAND.nearRadius;

/** 玩家與外帶窗口的直線距離。 */
export function senagaShavedIceDistance(x: number, z: number): number {
  return Math.hypot(x - SENAGA_SHAVED_ICE_STAND.service.x, z - SENAGA_SHAVED_ICE_STAND.service.z);
}

/** 是否站在攤車前、可以開始點餐。 */
export function isNearSenagaShavedIce(x: number, z: number): boolean {
  return senagaShavedIceDistance(x, z) <= OKINAWA_SHAVED_ICE_NEAR_RADIUS;
}

/** 只有站在瀬長島（senaga-resort）分區的攤車窗口前才算靠近。 */
export function isNearShavedIceOnMap(mapId: string, x: number, z: number): boolean {
  return mapId === 'senaga-resort' && isNearSenagaShavedIce(x, z);
}
