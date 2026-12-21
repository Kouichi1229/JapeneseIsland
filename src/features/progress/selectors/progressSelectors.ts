/**
 * 進度資料的純計算與查詢。
 *
 * 每個 `apply*` 都接收目前進度並回傳下一份進度（不改動傳入物件），
 * 由 `useProgress` 負責寫檔與通知其他實例；因此這些函式可獨立測試，也不碰 React。
 * 遊戲規則（金幣、稀有外觀門檻、島嶼制霸、收藏上限）集中在此，修改時只需看一處。
 */

import {
  COSMETIC_ITEMS,
  ISLAND_TOTALS,
  RARE_UNLOCK_ORDER,
  findCosmeticLabel,
} from '../../../data/cosmetics';
import { OMAMORI_BY_ID, OMAMORI_IDS } from '../../../data/culture/omamori';
import { SHRINES } from '../../../data/culture/shrines';
import { SOUVENIR_IDS } from '../../../data/islandShops';
import type { UserProgress } from '../../../types';
import { GEOGRAPHY_MASTER_GOSHUIN_ID } from '../../culture/constants';
import { toReiwaLabel } from '../../culture/date/japaneseEra';
import {
  EMA_WISH_LIMIT,
  OMIKUJI_TIE_LIMIT,
  normalizeEmaWish,
  normalizeOmikujiTie,
  sanitizeOmikujiDate,
} from '../../culture/keepsakes';
import type { EmaWish, GoshuinRecord, OmikujiTie } from '../../culture/types';
import { YATAI_FOOD_IDS, YATAI_HEADWEAR_ID } from '../constants';
import { mergeUnlocked } from '../persistence/progressMigration';

export interface IslandQuizProgress {
  /** 島嶼是否列在 ISLAND_TOTALS（未知島嶼無法判定制霸）。 */
  known: boolean;
  completed: number;
  total: number;
  mastered: boolean;
}

/** 依題目 ID 前綴統計某座島的答對題數與制霸狀態。 */
export function getIslandQuizProgress(completedQuizIds: string[], islandId: string): IslandQuizProgress {
  const info = ISLAND_TOTALS[islandId];
  if (!info) return { known: false, completed: 0, total: 0, mastered: false };
  const completed = completedQuizIds.filter((id) => id.startsWith(info.quizPrefix)).length;
  return { known: true, completed, total: info.quizzes, mastered: completed >= info.quizzes };
}

export function applyGrammarCompletion(progress: UserProgress, grammarId: string): UserProgress {
  return {
    ...progress,
    completedGrammarIds: [...new Set([...progress.completedGrammarIds, grammarId])],
  };
}

export interface QuizResultInput {
  quizId: string;
  islandId: string;
  correct: boolean;
}

export interface QuizResultOutcome {
  progress: UserProgress;
  /** 本題觸發解鎖時的外觀名稱，供 `lastUnlocked` 提示使用。 */
  unlockedCosmeticLabel: string | null;
}

/**
 * 套用一次答題結果：首次答對 +15 金幣；每累積 3 題新題目解鎖一件稀有外觀；
 * 該島全部題目答對時頒發徽章與富士金冠。
 */
export function applyQuizResult(progress: UserProgress, input: QuizResultInput): QuizResultOutcome {
  const { quizId, islandId, correct } = input;
  const alreadyCompleted = progress.completedQuizIds.includes(quizId);
  const completedQuizIds = correct
    ? [...new Set([...progress.completedQuizIds, quizId])]
    : progress.completedQuizIds;
  const incorrectQuizIds = correct
    ? progress.incorrectQuizIds.filter((entry) => entry !== quizId)
    : [...new Set([...progress.incorrectQuizIds, quizId])];

  let unlockedCosmetics = mergeUnlocked(progress.unlockedCosmetics);
  let earnedBadgeIslandIds = progress.earnedBadgeIslandIds;
  let unlockedCosmeticLabel: string | null = null;
  const coins = progress.coins + (correct && !alreadyCompleted ? 15 : 0);

  if (correct && !alreadyCompleted) {
    if (completedQuizIds.length % 3 === 0) {
      const nextItem = RARE_UNLOCK_ORDER.find((item) => !unlockedCosmetics.includes(item));
      if (nextItem) {
        unlockedCosmetics = [...unlockedCosmetics, nextItem];
        unlockedCosmeticLabel = findCosmeticLabel(nextItem);
      }
    }
    const island = getIslandQuizProgress(completedQuizIds, islandId);
    if (island.known && island.mastered) {
      earnedBadgeIslandIds = [...new Set([...earnedBadgeIslandIds, islandId])];
      if (!unlockedCosmetics.includes('headwear:fuji-crown')) {
        unlockedCosmetics = [...unlockedCosmetics, 'headwear:fuji-crown'];
        unlockedCosmeticLabel = findCosmeticLabel('headwear:fuji-crown');
      }
    }
  }

  return {
    progress: {
      ...progress,
      completedQuizIds,
      incorrectQuizIds,
      earnedBadgeIslandIds,
      coins,
      unlockedCosmetics,
    },
    unlockedCosmeticLabel,
  };
}

export interface DailyBottleOutcome {
  progress: UserProgress;
  unlockedCosmeticLabel: string | null;
}

/** 完成每日漂流瓶：+50 金幣並解鎖下一件稀有外觀。 */
export function applyDailyBottleReward(progress: UserProgress): DailyBottleOutcome {
  const unlockedCosmetics = mergeUnlocked(progress.unlockedCosmetics);
  const nextItem = RARE_UNLOCK_ORDER.find((item) => !unlockedCosmetics.includes(item));
  let unlockedCosmeticLabel: string | null = null;
  if (nextItem) {
    unlockedCosmetics.push(nextItem);
    unlockedCosmeticLabel = findCosmeticLabel(nextItem);
  }
  return {
    progress: {
      ...progress,
      coins: progress.coins + 50,
      dailyBottleCompletions: (progress.dailyBottleCompletions ?? 0) + 1,
      unlockedCosmetics,
    },
    unlockedCosmeticLabel,
  };
}

export interface YataiTastingOutcome {
  progress: UserProgress;
  tastings: string[];
  firstTaste: boolean;
  /** 四座屋台剛好全數品嚐（只在完成當下為 true，供一次性提示使用）。 */
  justCompleted: boolean;
  total: number;
}

/** 記錄一次屋台試吃：首次 +5 金幣，四座全數品嚐後解鎖限定髮飾。 */
export function applyYataiTasting(
  progress: UserProgress,
  tastings: string[],
  foodId: string,
): YataiTastingOutcome {
  const firstTaste = !tastings.includes(foodId);
  const nextTastings = firstTaste ? [...tastings, foodId] : tastings;
  const completed = nextTastings.length >= YATAI_FOOD_IDS.length;
  const needsUnlock = completed && !progress.unlockedCosmetics.includes(YATAI_HEADWEAR_ID);
  if (!firstTaste && !needsUnlock) {
    return { progress, tastings: nextTastings, firstTaste, justCompleted: false, total: nextTastings.length };
  }
  return {
    progress: {
      ...progress,
      coins: progress.coins + (firstTaste ? 5 : 0),
      unlockedCosmetics: completed && !progress.unlockedCosmetics.includes(YATAI_HEADWEAR_ID)
        ? [...progress.unlockedCosmetics, YATAI_HEADWEAR_ID]
        : progress.unlockedCosmetics,
    },
    tastings: nextTastings,
    firstTaste,
    justCompleted: completed && (firstTaste || needsUnlock),
    total: nextTastings.length,
  };
}

export interface SpotVisitOutcome {
  progress: UserProgress;
  newlyVisited: boolean;
}

/** 首次造訪景點 +10 金幣；重複造訪不變更。 */
export function applySpotVisit(progress: UserProgress, spotId: string): SpotVisitOutcome {
  const visitedSpotIds = progress.visitedSpotIds ?? [];
  if (visitedSpotIds.includes(spotId)) return { progress, newlyVisited: false };
  return {
    progress: {
      ...progress,
      visitedSpotIds: [...visitedSpotIds, spotId],
      coins: progress.coins + 10,
    },
    newlyVisited: true,
  };
}

export interface PurchaseOutcome {
  progress: UserProgress;
  purchased: boolean;
}

/** 以金幣購買外觀；活動限定道具不得購買。 */
export function applyCosmeticPurchase(progress: UserProgress, itemId: string, price: number): PurchaseOutcome {
  const item = COSMETIC_ITEMS.find((entry) => entry.id === itemId);
  if (!item || item.eventLimited) return { progress, purchased: false };
  if (progress.unlockedCosmetics.includes(itemId) || progress.coins < price) {
    return { progress, purchased: false };
  }
  return {
    progress: {
      ...progress,
      coins: progress.coins - price,
      unlockedCosmetics: [...progress.unlockedCosmetics, itemId],
    },
    purchased: true,
  };
}

/** 以金幣購買伴手禮；未知 ID 或已擁有時拒絕。 */
export function applySouvenirPurchase(progress: UserProgress, souvenirId: string, price: number): PurchaseOutcome {
  if (!SOUVENIR_IDS.includes(souvenirId)) return { progress, purchased: false };
  const owned = progress.purchasedSouvenirIds ?? [];
  if (owned.includes(souvenirId) || progress.coins < price) return { progress, purchased: false };
  return {
    progress: {
      ...progress,
      coins: progress.coins - price,
      purchasedSouvenirIds: [...owned, souvenirId],
    },
    purchased: true,
  };
}

/** 社務所請領御守：以資料層價格扣金幣，未知 ID 或已持有時拒絕。 */
export function applyOmamoriPurchase(progress: UserProgress, omamoriId: string): PurchaseOutcome {
  const item = OMAMORI_BY_ID[omamoriId];
  if (!item) return { progress, purchased: false };
  const owned = progress.purchasedOmamoriIds ?? [];
  if (owned.includes(omamoriId) || progress.coins < item.price) {
    return { progress, purchased: false };
  }
  return {
    progress: {
      ...progress,
      coins: progress.coins - item.price,
      purchasedOmamoriIds: [...owned, omamoriId],
    },
    purchased: true,
  };
}

export interface CoinOutcome {
  progress: UserProgress;
  ok: boolean;
}

export function applyCoinGain(progress: UserProgress, amount: number): CoinOutcome {
  if (!Number.isFinite(amount) || amount <= 0) return { progress, ok: false };
  return { progress: { ...progress, coins: progress.coins + Math.round(amount) }, ok: true };
}

/** 扣除金幣；金額無效或不足時不變更。 */
export function applyCoinSpend(progress: UserProgress, amount: number): CoinOutcome {
  if (!Number.isFinite(amount) || amount <= 0) return { progress, ok: false };
  const cost = Math.round(amount);
  if (progress.coins < cost) return { progress, ok: false };
  return { progress: { ...progress, coins: progress.coins - cost }, ok: true };
}

export interface KeepsakeOutcome {
  progress: UserProgress;
  /** false 代表資料無效或已達上限；重複項目視為成功（冪等）。 */
  ok: boolean;
}

/** 掛上繪馬：以 id 冪等，達到上限或資料無效時拒絕。 */
export function applyEmaWish(progress: UserProgress, wish: EmaWish): KeepsakeOutcome {
  const normalized = normalizeEmaWish(wish);
  if (!normalized) return { progress, ok: false };
  const existing = progress.emaWishes ?? [];
  if (existing.some((entry) => entry.id === normalized.id)) return { progress, ok: true };
  if (existing.length >= EMA_WISH_LIMIT) return { progress, ok: false };
  return { progress: { ...progress, emaWishes: [...existing, normalized] }, ok: true };
}

/** 綁上白色紙籤：以 id 冪等，達到上限或資料無效時拒絕。 */
export function applyOmikujiTie(progress: UserProgress, tie: OmikujiTie): KeepsakeOutcome {
  const normalized = normalizeOmikujiTie(tie);
  if (!normalized) return { progress, ok: false };
  const existing = progress.omikujiTies ?? [];
  if (existing.some((entry) => entry.id === normalized.id)) return { progress, ok: true };
  if (existing.length >= OMIKUJI_TIE_LIMIT) return { progress, ok: false };
  return { progress: { ...progress, omikujiTies: [...existing, normalized] }, ok: true };
}

/** 記錄每日免費抽籤已使用；日期格式不合法時拒絕。 */
export function applyOmikujiFreeDraw(progress: UserProgress, date: string): KeepsakeOutcome {
  const key = sanitizeOmikujiDate(date);
  if (!key) return { progress, ok: false };
  return { progress: { ...progress, omikujiLastFreeDate: key }, ok: true };
}

export interface CosmeticGrantOutcome {
  progress: UserProgress;
  /** false 代表道具不存在或不符合此解鎖管道的資格。 */
  ok: boolean;
}

/** 免費解鎖活動限定配件（工藝獎勵用）：不扣金幣、冪等。 */
export function applyEventCosmeticGrant(progress: UserProgress, itemId: string): CosmeticGrantOutcome {
  const item = COSMETIC_ITEMS.find((entry) => entry.id === itemId);
  if (!item || !item.eventLimited) return { progress, ok: false };
  if (progress.unlockedCosmetics.includes(itemId)) return { progress, ok: true };
  return {
    progress: { ...progress, unlockedCosmetics: [...progress.unlockedCosmetics, itemId] },
    ok: true,
  };
}

/** 免費解鎖任一非活動限定飾品（每日尋寶用）：已擁有時回報失敗，與原行為一致。 */
export function applyFreeCosmeticUnlock(progress: UserProgress, itemId: string): CosmeticGrantOutcome {
  const item = COSMETIC_ITEMS.find((entry) => entry.id === itemId);
  if (!item || item.eventLimited) return { progress, ok: false };
  if (progress.unlockedCosmetics.includes(itemId)) return { progress, ok: false };
  return {
    progress: { ...progress, unlockedCosmetics: [...progress.unlockedCosmetics, itemId] },
    ok: true,
  };
}

/** 免費收錄地方名產（每日尋寶用）：寫入既有伴手禮圖鑑欄位，已擁有時回報失敗。 */
export function applySouvenirGrant(progress: UserProgress, souvenirId: string): CosmeticGrantOutcome {
  if (!SOUVENIR_IDS.includes(souvenirId)) return { progress, ok: false };
  const owned = progress.purchasedSouvenirIds ?? [];
  if (owned.includes(souvenirId)) return { progress, ok: false };
  return {
    progress: { ...progress, purchasedSouvenirIds: [...owned, souvenirId] },
    ok: true,
  };
}

/** 寫入文化島御朱印：同 shrineId 冪等，缺 shrineId 時拒絕。 */
export function applyGoshuinCollection(progress: UserProgress, record: GoshuinRecord): KeepsakeOutcome {
  if (!record.shrineId) return { progress, ok: false };
  const existing = progress.culturalGoshuin ?? [];
  if (existing.some((entry) => entry.shrineId === record.shrineId)) return { progress, ok: true };
  return {
    progress: { ...progress, culturalGoshuin: [...existing, record] },
    ok: true,
  };
}

/** 站長／開發者全解鎖：金幣、外觀、伴手禮、御守與御朱印一次補齊。 */
export function applyDevUnlock(progress: UserProgress, allGoshuin: GoshuinRecord[]): UserProgress {
  return {
    ...progress,
    coins: 99999,
    unlockedCosmetics: COSMETIC_ITEMS.map((item) => item.id),
    purchasedSouvenirIds: [...SOUVENIR_IDS],
    purchasedOmamoriIds: [...OMAMORI_IDS],
    culturalGoshuin: allGoshuin,
    dailyBottleCompletions: Math.max(1, progress.dailyBottleCompletions),
  };
}

/** 站長測試模式：八座神社御朱印＋地理達人御朱印一次補齊。 */
export function buildAllGoshuinRecords(now: Date = new Date()): GoshuinRecord[] {
  let eraLabel = '';
  try {
    eraLabel = toReiwaLabel(now);
  } catch {
    eraLabel = '令和';
  }
  return [...SHRINES.map((shrine) => shrine.id), GEOGRAPHY_MASTER_GOSHUIN_ID].map((shrineId) => ({
    shrineId,
    collectedAtISO: now.toISOString(),
    eraLabel,
    designVersion: 1 as const,
  }));
}
