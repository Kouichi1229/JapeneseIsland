import type { Island } from '../../types';
import { WORLD_ISLAND_POSITIONS } from '../worldArchipelagoLayout';
import { VOCAB_RPG_ISLAND_ID } from './constants';

/**
 * 單字冒險島的島嶼描述。
 *
 * 群島地圖上的「秘境」第四座島：以言靈法陣與三層天守閣作為地標，
 * 點擊島嶼或浮動島名會直接進入 `/vocab-rpg` 的單字試煉。
 */
export const VOCAB_RPG_ISLAND = {
  id: VOCAB_RPG_ISLAND_ID,
  route: '/vocab-rpg',
  position: WORLD_ISLAND_POSITIONS['vocab-rpg-island'],
  themeColor: '#E07A5F',
  landmarkName: 'Torii Stone Arena',
  /** 站長預覽頁的 <head> 文案（放在 .ts 供 app/vocab-rpg/layout.tsx 取用）。 */
  meta: {
    title: '單字冒險島｜言靈淨化試煉',
    description: '以 N5 單字挑戰和風妖怪的 RPG 試煉島：選字義、選讀音、例句填空與首領逆向選字戰。',
  },
} as const;

/** 世界群島地圖上的完整島嶼資料（秘境 4 之一）。 */
export const VOCAB_RPG_MAP_ISLAND: Island = {
  id: VOCAB_RPG_ISLAND_ID,
  name: '單字冒險島',
  region: 'secret',
  subtitle: '言靈淨化試煉・和風妖怪 RPG',
  description:
    '漂浮於左側秘境海灣的言靈試煉島：八角青石靈脈岩盤上立著朱紅鳥居與三層言靈天守閣，青藍法陣環繞全島。選字義、選讀音、例句填空與首領逆向選字戰，一路淨化盤據島上的和風妖怪。',
  themeColor: '#E07A5F',
  radius: 12,
  position: WORLD_ISLAND_POSITIONS['vocab-rpg-island'],
  landmarkType: 'vocab-rpg',
  landmarkName: '言靈天守閣・青藍法陣',
  season: 'summer',
  prefecture: '言靈之島・試煉海灣',
  hidden: true,
  alwaysUnlocked: true,
  /**
   * 單字冒險島本體是 `/vocab-rpg` 的獨立試煉頁，群島與島外都沒有可走近的打卡點，
   * 因此不掛任何景點：觀光手冊不再列出這一整段，總景點數也跟著下修。
   */
  spots: [],
};
