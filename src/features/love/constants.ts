/**
 * 戀愛心動島的共用常數（純數值，不含 React／瀏覽器 API／three.js）。
 */

/**
 * 心動劇場演出時的貼地安全偏移（公尺）。
 *
 * 劇場角色與玩家都以 `getLoveGroundHeight` 回傳的「可站立表面」為基準，
 * 再抬高 2cm 讓鞋底完整踩在木板／石階／草皮上，
 * 不會與地面 mesh 交錯（z-fighting）或陷進表面。
 */
export const LOVE_CUTSCENE_GROUND_OFFSET = 0.02;
