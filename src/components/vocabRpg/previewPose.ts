/**
 * 角色裝備預覽舞台的朝向計算（純函式，供元件與測試共用）。
 *
 * CharacterModel 的臉部面向 +Z（鏡頭），因此 Y 軸 0 就是正面；
 * 預覽再微轉 20°，讓正面穿搭與右手主手奧義法器同時入鏡。
 */
export const PREVIEW_FRONT_YAW = Math.PI * 0.11;
export const PREVIEW_IDLE_SWAY = Math.PI * 0.035;
const SWAY_SPEED = 0.8;

/** 預覽立繪的 Y 軸朝向：永遠維持正面偏微側，只繞著正面輕微擺動。 */
export function previewYawAt(time: number, sway = true): number {
  return PREVIEW_FRONT_YAW + (sway ? Math.sin(time * SWAY_SPEED) * PREVIEW_IDLE_SWAY : 0);
}
