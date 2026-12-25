/**
 * 秘境運河長島的 3 選 1 解鎖條件判定（純函式）。
 */

import { COSMETIC_ITEMS } from '../../../data/cosmetics';
import type { UserProgress } from '../../../types';

export type SecretUnlockCondition = {
  id: 'quiz' | 'spot' | 'shop';
  label: string;
  hint: string;
  current: number;
  target: number;
  done: boolean;
};

export type SecretUnlockStatus = {
  unlocked: boolean;
  conditions: SecretUnlockCondition[];
};

/** 讀取 3 選 1 解鎖進度（任一條件達標即永久解鎖）。 */
export function canalUnlockStatus(progress: UserProgress): SecretUnlockStatus {
  const quizCorrect = (progress.completedQuizIds ?? []).length;
  const bottles = progress.dailyBottleCompletions ?? 0;
  const quizValue = Math.min(5, quizCorrect + bottles * 5);
  const spots = (progress.visitedSpotIds ?? []).length;
  const souvenirs = (progress.purchasedSouvenirIds ?? []).length;
  const shopCosmetics = COSMETIC_ITEMS.filter(
    (item) => item.shopIslandId && (progress.unlockedCosmetics ?? []).includes(item.id),
  ).length;

  const conditions: SecretUnlockCondition[] = [
    {
      id: 'quiz',
      label: '答對 5 題測驗',
      hint: '或完成 1 次每日漂流瓶',
      current: quizValue,
      target: 5,
      done: quizValue >= 5,
    },
    {
      id: 'spot',
      label: '打卡 3 個縣市景點',
      hint: '登島漫遊靠近景點光圈即可',
      current: Math.min(3, spots),
      target: 3,
      done: spots >= 3,
    },
    {
      id: 'shop',
      label: '購買 1 件特產',
      hint: '名產圖鑑或限定裝扮皆可',
      current: Math.min(1, souvenirs + shopCosmetics),
      target: 1,
      done: souvenirs + shopCosmetics >= 1,
    },
  ];

  return { unlocked: conditions.some((condition) => condition.done), conditions };
}
