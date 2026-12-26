/**
 * 戀愛心動島的共用常數（純資料，不含 React／瀏覽器 API／three.js）。
 */

/**
 * 全島永久鎖定「春季櫻花島」的樹冠設定。
 *
 * 白天是晴空粉櫻、夜晚是星光夜櫻：兩個時段都保留完整茂盛的花冠，
 * 只調整花色與夜櫻自發光，不存在「冬天無花枯樹」或任何依季節隱藏花朵的狀態。
 */
export const LOVE_SAKURA_CROWN = {
  season: 'spring',
  day: { colors: ['#f7c6d6', '#fbe0e8'], emissive: '#000000', emissiveIntensity: 0 },
  night: { colors: ['#f3bcd3', '#ffdceb'], emissive: '#8f5b78', emissiveIntensity: 0.24 },
} as const;

/**
 * 心動劇場演出時的貼地安全偏移（公尺）。
 *
 * 劇場角色與玩家都以 `getLoveGroundHeight` 回傳的「可站立表面」為基準，
 * 再抬高 2cm 讓鞋底完整踩在木板／石階／草皮上，
 * 不會與地面 mesh 交錯（z-fighting）或陷進表面。
 */
export const LOVE_CUTSCENE_GROUND_OFFSET = 0.02;

/**
 * 除錯面板「好感等級直達」每個等級寫入的好感度分數。
 *
 * 數值刻意落在各等級門檻之上（Lv.3 200 分、Lv.4 300 分、Lv.5 450 分），
 * 方便開發者直接驗收該層的純閒聊台詞、心動劇場與語音。
 */
export const LOVE_DEBUG_AFFECTION_BY_LEVEL = {
  1: 0,
  2: 100,
  3: 200,
  4: 300,
  5: 450,
} as const;
