import { VOCAB_RPG_ISLAND_ID } from '../../utils/vocabRpg/constants';

/**
 * 單字冒險島的島嶼描述。
 *
 * 刻意不加入 `src/data/islands.ts`：這座島預設封鎖，未經站長解鎖前
 * 連群島地圖、傳送門、巡航與護照分母都不得出現（PRD 3.5 / 6.4）。
 */
export const VOCAB_RPG_ISLAND = {
  id: VOCAB_RPG_ISLAND_ID,
  route: '/vocab-rpg',
  position: [26, 7, -22] as [number, number, number],
  themeColor: '#E07A5F',
  landmarkName: 'Torii Stone Arena',
  /** 站長預覽頁的 <head> 文案（放在 .ts 供 app/vocab-rpg/layout.tsx 取用）。 */
  meta: {
    title: '單字冒險島｜言靈淨化試煉',
    description: '以 N5 單字挑戰和風妖怪的 RPG 試煉島：選字義、選讀音、例句填空與首領逆向選字戰。',
  },
} as const;
