/**
 * 心動劇場的資料契約（純型別，不含 React／Three.js）。
 *
 * `level` 對應五階親密度 Lv.1～Lv.5；Lv.5 事件結束時會頒發
 * `rewardKeepsake` 指定的定情信物，由 `features/love/selectors/keepsakes.ts`
 * 寫進 `jli-love-island` 的 `unlockedKeepsakes`。
 */
import type { LoveEmotion, LoveNpcId, LoveTimeOfDay } from '../../../features/love/types';

export type LoveHeartEventLine = {
  id: string;
  emotion: LoveEmotion;
  ja: string;
  zh: string;
  en: string;
};

export type LoveHeartEventOption = {
  id: string;
  labelJa: string;
  labelZh: string;
  labelEn: string;
  delta: 15 | 5 | -10;
  emotion: LoveEmotion;
  replyJa: string;
  replyZh: string;
  replyEn: string;
  tsukkomiZh?: string;
  tsukkomiEn?: string;
};

export type LoveHeartEventLocation = {
  /** 劇場角色站位（x, z）；高度由 getLoveGroundHeight 計算。 */
  x: number;
  z: number;
  /** 玩家面對面站位：黑幕全暗時的傳送點，兩人相距約 1.8～2.0 單位。 */
  player: { x: number; z: number };
  label: string;
  labelZh: string;
  labelEn: string;
};

export type LoveHeartEvent = {
  id: string;
  npcId: LoveNpcId;
  level: 1 | 2 | 3 | 4 | 5;
  titleZh: string;
  titleEn: string;
  location: LoveHeartEventLocation;
  timeOfDay: LoveTimeOfDay;
  lines: LoveHeartEventLine[];
  options: [LoveHeartEventOption, LoveHeartEventOption, LoveHeartEventOption];
  closing: { ja: string; zh: string; en: string };
  /** Lv.5 告白事件結束後解鎖的定情信物（等於角色 ID）。 */
  rewardKeepsake?: LoveNpcId;
};
