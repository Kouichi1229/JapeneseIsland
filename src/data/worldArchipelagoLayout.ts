/**
 * 世界群島的座標單一來源。
 *
 * 23 座島嶼全部坐落海平面（y = 0），依四大海域分區排列：
 * - A 前排中央：基礎學習島鏈（4 座，3 座木橋串連）
 * - B 中後排中央：語意進階島鏈（10 座，雙排 S 型木橋）
 * - C 右側海域：文化／特色體驗（上方三連島＋下方雙島）
 * - D 左側海灣：秘境大型主島群（2×2 菱形方陣）
 *
 * 右側下方與左側外側各保留一格未來擴充水域，不放置任何島嶼。
 */

export type WorldIslandPosition = [number, number, number];

/** 島嶼視覺半徑的觸控熱區倍率（手機手指點擊用）。 */
export const ISLAND_HITBOX_SCALE = 1.3;

/** 點擊島嶼本體或浮動島名時直接進島的島嶼。 */
export const DIRECT_ENTER_ISLAND_IDS: readonly string[] = ['love-island', 'vocab-rpg-island'];

export const WORLD_ISLAND_POSITIONS: Record<string, WorldIslandPosition> = {
  // A — 前排中央海域：基礎學習島鏈
  'kana-island': [-144, 0, 150],
  'particle-island': [-96, 0, 136],
  'verb-island': [-48, 0, 136],
  'adjective-island': [0, 0, 150],

  // B — 中後排中央海域：語意進階島鏈（前排 5 ＋ 後排 5）
  'voice-island': [-96, 0, 55],
  'extent-island': [-48, 0, 55],
  'onomatopoeia-island': [0, 0, 55],
  'conjecture-island': [48, 0, 55],
  'keigo-island': [96, 0, 55],
  'n1-challenge-island': [96, 0, -25],
  'reason-island': [48, 0, -25],
  'contrast-island': [0, 0, -25],
  'time-island': [-48, 0, -25],
  'condition-island': [-96, 0, -25],

  // C — 右側獨立海域：上方三連島＋下方雙特色島
  'shrine-goshuin': [150, 0, 55],
  'japan-geography': [150, 0, 0],
  'traditional-crafts': [150, 0, -55],
  'knowledge-island': [125, 0, -140],
  'love-island': [195, 0, -140],

  // D — 左側專屬海灣：秘境大型主島群（2×2 菱形）
  'okinawa-island': [-175, 0, 55],
  'photogenic-canal-island': [-215, 0, 0],
  'karaoke-island': [-175, 0, -55],
  'vocab-rpg-island': [-135, 0, 0],
};

/** 四大海域的參考中心，供鏡頭巡航與未來分區擴充使用。 */
export const WORLD_SEA_ZONES = {
  foundation: { center: [-72, 0, 143], label: '基礎學習島鏈' },
  semantic: { center: [0, 0, 15], label: '語意進階島鏈' },
  culture: { center: [170, 0, -42], label: '文化與特色體驗海域' },
  secret: { center: [-175, 0, 0], label: '秘境主島海灣' },
} as const;

/** 未來擴充水域：目前刻意留空，不放置島嶼。 */
export const WORLD_FUTURE_EXPANSION_SLOTS = {
  rightLower: [255, 0, -140],
  leftOuter: [-255, 0, 0],
} as const satisfies Record<string, WorldIslandPosition>;
