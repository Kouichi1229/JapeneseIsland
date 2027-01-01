/**
 * 世界群島的座標單一來源。
 *
 * 24 座島嶼全部坐落海平面（y = 0），依四大海域分區排列：
 * - A 前排中央：基礎學習島鏈（4 座，3 座木橋串連）
 * - B 中後排中央：語意進階島鏈（10 座，雙排 S 型木橋）
 * - C 右側海域：文化／特色體驗（神社／古剎／地理／職人四連島＋下方雙島）
 * - D 左側海灣：秘境大型主島群（2×2 菱形方陣）
 *
 * 右側下方與左側外側各保留一格未來擴充水域，不放置任何島嶼。
 * 2026-12-28 緊湊收攏：座標整體縮至原 55%（島半徑 10.5，相鄰間距約 26，
 * 木橋淨距約 5），手機一屏可覽；原藍圖間距 12–13 會讓島體重疊，故不採用。
 */

export type WorldIslandPosition = [number, number, number];

/** 島嶼視覺半徑的觸控熱區倍率（手機手指點擊用）。 */
export const ISLAND_HITBOX_SCALE = 1.3;

/** 點擊島嶼本體或浮動島名時直接進島的島嶼。 */
export const DIRECT_ENTER_ISLAND_IDS: readonly string[] = ['love-island', 'vocab-rpg-island'];

export const WORLD_ISLAND_POSITIONS: Record<string, WorldIslandPosition> = {
  // A — 前排中央海域：基礎學習島鏈
  'kana-island': [-79, 0, 82],
  'particle-island': [-53, 0, 75],
  'verb-island': [-26, 0, 75],
  'adjective-island': [0, 0, 82],

  // B — 中後排中央海域：語意進階島鏈（前排 5 ＋ 後排 5）
  'voice-island': [-53, 0, 30],
  'extent-island': [-26, 0, 30],
  'onomatopoeia-island': [0, 0, 30],
  'conjecture-island': [26, 0, 30],
  'keigo-island': [53, 0, 30],
  'n1-challenge-island': [53, 0, -14],
  'reason-island': [26, 0, -14],
  'contrast-island': [0, 0, -14],
  'time-island': [-26, 0, -14],
  'condition-island': [-53, 0, -14],

  // C — 右側獨立海域：神社／古剎／地理／職人四連島＋下方雙特色島
  'shrine-goshuin': [82, 0, 30],
  'temple-joya': [114, 0, 30],
  'japan-geography': [82, 0, 0],
  'traditional-crafts': [82, 0, -30],
  'knowledge-island': [69, 0, -77],
  'love-island': [107, 0, -77],

  // D — 左側專屬海灣：秘境大型主島群（2×2 菱形）
  'okinawa-island': [-96, 0, 30],
  'photogenic-canal-island': [-118, 0, 0],
  'karaoke-island': [-96, 0, -30],
  'vocab-rpg-island': [-74, 0, 0],
};

/**
 * 跨海木橋的登岸點（相對島心的水平位移，單位與世界座標一致）。
 *
 * 未列出的島嶼沿用「島半徑 × 0.86」的自動落點；神社島 ↔ 古剎島改走正東／正西的
 * 岸緣，木橋兩端就貼齊兩座島的側邊海岸，不會從神社後方的山坡斜穿出來。
 */
export const WORLD_BRIDGE_ANCHORS: Record<string, { from?: [number, number]; to?: [number, number] }> = {
  // 神社島東岸 ↔ 古剎島西岸：兩端都落在岸緣，古剎島西端石階正好接住木橋。
  'shrine-goshuin|temple-joya': { from: [11.05, 0], to: [-10.6, 0] },
  // 古剎島 ↔ 地理島：古剎端退到西南岸緣，避開島上的雙層石砌台階。
  'temple-joya|japan-geography': { from: [-7.8, -7.3] },
};

/** 四大海域的參考中心，供鏡頭巡航與未來分區擴充使用。 */
export const WORLD_SEA_ZONES = {
  foundation: { center: [-40, 0, 79], label: '基礎學習島鏈' },
  semantic: { center: [0, 0, 8], label: '語意進階島鏈' },
  culture: { center: [98, 0, -23], label: '文化與特色體驗海域' },
  secret: { center: [-96, 0, 0], label: '秘境主島海灣' },
} as const;

/**
 * 尚未正式開放的主島：標籤與導覽顯示 COMING SOON。
 * 單字冒險島與沖繩旅行島已在 v2.7 正式開放，只剩站長碼解鎖的戀愛心動島維持鎖定。
 */
export const COMING_SOON_ISLAND_IDS: readonly string[] = ['love-island'];

/** 未來擴充水域：目前刻意留空，不放置島嶼。 */
export const WORLD_FUTURE_EXPANSION_SLOTS = {
  rightLower: [140, 0, -77],
  /** 運河島在 -118，這格再往左退一格，維持 30 以上的淨空航道。 */
  leftOuter: [-160, 0, 0],
} as const satisfies Record<string, WorldIslandPosition>;
