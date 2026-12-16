import { createContext, useContext } from 'react';

/** 夜海模式的暖琥珀燈火：窗紙、燈籠、町家格子窗共用同一組色溫 */
export const NIGHT_AMBER = '#FFB74D';
export const NIGHT_AMBER_INTENSITY = 1.6;
/** 深海夜藍霧氣，與天穹底部同色，避免遠方露出米色破綻 */
export const NIGHT_FOG = '#09111E';

/** 純自然景點：不配置商業路燈，改以月光反光與螢火蟲點綴 */
export const NATURAL_SPOT_IDS = new Set([
  'extent-spot-1', // 立山黑部・雪之大谷雪牆
  'extent-spot-3', // 室堂平・御庫裏池火山湖
  'voice-spot-2', // 嵐山・嵯峨野竹林小徑
  'challenge-spot-3', // 白絲瀑布
  'onoma-spot-3', // 大涌谷地熱谷
  'particle-spot-2', // 彌山山頂展望台
]);

/** 整座島皆為自然景觀：不擺放環島石燈籠 */
export const NATURAL_ISLAND_IDS = new Set(['extent-island']);

export const isNaturalIsland = (islandId: string) => NATURAL_ISLAND_IDS.has(islandId);
export const isNaturalSpot = (spotId: string) => NATURAL_SPOT_IDS.has(spotId);

/** 由 IslandView 提供：子樹內的建築窗戶與燈籠據此決定是否亮起暖光 */
export const NightModeContext = createContext(false);
export const useNightMode = () => useContext(NightModeContext);
