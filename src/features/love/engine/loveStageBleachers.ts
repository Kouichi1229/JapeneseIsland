/**
 * 夜海星光舞台「兩階木棧看台」的實體底座換算（純計算，不引入 React／three）。
 *
 * 看台橫跨舞台鋪面（0.5m）與鋪面外側較低的地面，若每一階都只從鋪面高度
 * 往上長，後排就會懸空半公尺。本函式把底座一路往下延伸到該階下方最低的
 * 地面，回傳相對看台原點（`groundY`）的底面、總高與中心高度，
 * 讓 3D 幾何與單元測試共用同一份「絕不懸空」的計算。
 */
/** 底座再往地面下埋的量：避免地形網格與底座底面共面而露出細縫。 */
export const LOVE_BLEACHER_BASE_SINK = 0.12;

export type LoveBleacherBaseExtent = {
  /** 底面相對看台原點的高度（≤ 0，負值代表往下延伸到較低的地面）。 */
  bottom: number;
  /** 實體底座總高。 */
  height: number;
  /** 底座中心相對看台原點的高度。 */
  centerY: number;
};

export function loveBleacherBaseExtent(
  groundY: number,
  tierTop: number,
  tierGround: number,
): LoveBleacherBaseExtent {
  const bottom = Math.min(tierGround, groundY) - groundY - LOVE_BLEACHER_BASE_SINK;
  return { bottom, height: tierTop - bottom, centerY: (tierTop + bottom) / 2 };
}
