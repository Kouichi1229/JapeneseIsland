'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, UserProgress } from '../types';
import type { EmaWish, GoshuinRecord, OmikujiTie } from '../features/culture/types';
import { OMAMORI_BY_ID, OMAMORI_IDS } from '../data/culture/omamori';
import {
  EMA_WISH_LIMIT,
  OMIKUJI_TIE_LIMIT,
  normalizeEmaWish,
  normalizeOmikujiTie,
  sanitizeEmaWishes,
  sanitizeOmamoriIds,
  sanitizeOmikujiDate,
  sanitizeOmikujiTies,
} from '../features/culture/keepsakes';
import {
  COSMETIC_ITEMS,
  DEFAULT_APPEARANCE,
  ISLAND_TOTALS,
  OUTFIT_ITEMS,
  RARE_UNLOCK_ORDER,
  STARTER_COSMETIC_IDS,
  findCosmeticLabel,
  isEyebrowStyleValue,
  isEyeColorValue,
  isEyeStyleValue,
  isHairColorValue,
  isHeadwearValue,
  isMouthStyleValue,
  isOutfitValue,
  isPetValue,
  isSkinToneValue,
  normalizeCosmeticId,
  normalizeHairstyle,
  shirtColorForOutfit,
} from '../data/cosmetics';
import { SOUVENIR_IDS } from '../data/islandShops';

const STORAGE_KEY = 'jli-progress';

const initial: UserProgress = {
  completedGrammarIds: [],
  completedQuizIds: [],
  incorrectQuizIds: [],
  earnedBadgeIslandIds: [],
  visitedSpotIds: [],
  coins: 0,
  unlockedCosmetics: STARTER_COSMETIC_IDS,
  purchasedSouvenirIds: [],
  purchasedOmamoriIds: [],
  emaWishes: [],
  omikujiTies: [],
  omikujiLastFreeDate: '',
  appearance: DEFAULT_APPEARANCE,
  dailyBottleCompletions: 0,
  culturalGoshuin: [],
  updatedAt: new Date().toISOString(),
};

function mergeUnlocked(list?: string[]): string[] {
  return [...new Set([...STARTER_COSMETIC_IDS, ...(list ?? []).map(normalizeCosmeticId)])];
}

function mergeAppearance(raw?: Partial<CharacterAppearance> | null): CharacterAppearance {
  const merged = { ...DEFAULT_APPEARANCE, ...(raw ?? {}) };
  if (!raw?.outfit) {
    const legacy = OUTFIT_ITEMS.find((item) => item.shirtColor === raw?.shirtColor);
    merged.outfit = legacy?.value ?? DEFAULT_APPEARANCE.outfit;
  }
  merged.hairStyle = normalizeHairstyle(merged.hairStyle);
  if (!isHairColorValue(merged.hairColor)) merged.hairColor = DEFAULT_APPEARANCE.hairColor;
  if (!isHeadwearValue(merged.headwear)) merged.headwear = DEFAULT_APPEARANCE.headwear;
  if (!isOutfitValue(merged.outfit)) merged.outfit = DEFAULT_APPEARANCE.outfit;
  if (!isPetValue(merged.pet)) merged.pet = DEFAULT_APPEARANCE.pet;
  if (!isSkinToneValue(merged.skinTone)) merged.skinTone = DEFAULT_APPEARANCE.skinTone;
  if (!isEyeStyleValue(merged.eyeStyle)) {
    // 舊版第 5 款「星星眼」已整併，超出範圍時退到最接近的第 4 款。
    const legacyEye = Number(merged.eyeStyle);
    merged.eyeStyle = legacyEye > 4 ? 4 : DEFAULT_APPEARANCE.eyeStyle;
  }
  if (!isEyebrowStyleValue(merged.eyebrowStyle)) merged.eyebrowStyle = DEFAULT_APPEARANCE.eyebrowStyle;
  if (!isMouthStyleValue(merged.mouthStyle)) merged.mouthStyle = DEFAULT_APPEARANCE.mouthStyle;
  if (!isEyeColorValue(merged.eyeColor)) merged.eyeColor = DEFAULT_APPEARANCE.eyeColor;
  merged.shirtColor = shirtColorForOutfit(merged.outfit);
  return merged;
}

function encodeSaveCode(data: UserProgress): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return 'JLI1-' + btoa(binary);
}

function decodeSaveCode(raw: string): Partial<UserProgress> {
  const trimmed = raw.trim();
  if (trimmed.startsWith('JLI1-')) {
    const binary = atob(trimmed.slice(5));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Partial<UserProgress>;
  }
  return JSON.parse(trimmed) as Partial<UserProgress>;
}

const PROGRESS_EVENT = 'jli-progress-updated';

function normalizeProgress(parsed: Partial<UserProgress>): UserProgress {
  return {
    ...initial,
    ...parsed,
    unlockedCosmetics: mergeUnlocked(parsed.unlockedCosmetics),
    purchasedSouvenirIds: parsed.purchasedSouvenirIds ?? [],
    purchasedOmamoriIds: sanitizeOmamoriIds(parsed.purchasedOmamoriIds, OMAMORI_IDS),
    emaWishes: sanitizeEmaWishes(parsed.emaWishes),
    omikujiTies: sanitizeOmikujiTies(parsed.omikujiTies),
    omikujiLastFreeDate: sanitizeOmikujiDate(parsed.omikujiLastFreeDate),
    culturalGoshuin: parsed.culturalGoshuin ?? [],
    appearance: mergeAppearance(parsed.appearance),
  };
}

function readStoredProgress(): UserProgress | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const legacyLook = localStorage.getItem('jli-character');
    if (stored) return normalizeProgress(JSON.parse(stored) as Partial<UserProgress>);
    if (legacyLook) {
      return normalizeProgress({ appearance: mergeAppearance(JSON.parse(legacyLook)) });
    }
  } catch {
    /* fallback to clean local progress state */
  }
  return null;
}

export function useProgress() {
  const [progress, set] = useState<UserProgress>(initial);
  const [lastUnlocked, setLastUnlocked] = useState<string | null>(null);
  const progressRef = useRef<UserProgress>(initial);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const sync = () => {
      const stored = readStoredProgress();
      if (!stored) return;
      progressRef.current = stored;
      set(stored);
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(PROGRESS_EVENT, sync);
    };
  }, []);

  const save = useCallback((update: (value: UserProgress) => UserProgress) => {
    const next = normalizeProgress(update(progressRef.current));
    next.updatedAt = new Date().toISOString();
    progressRef.current = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      localStorage.setItem('jli-character', JSON.stringify(next.appearance));
    } catch {
      /* ignore quota errors */
    }
    set(next);
    // 同一分頁可能有另一個 useProgress 實例（例如文化島與首頁換裝台），
    // storage 事件不會在來源分頁觸發，因此用自訂事件同步。
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }, []);

  const markGrammar = useCallback((id: string) => {
    save((value) => ({
      ...value,
      completedGrammarIds: [...new Set([...value.completedGrammarIds, id])],
    }));
  }, [save]);

  const markQuiz = useCallback((id: string, correct: boolean, island: string) => {
    let newlyUnlockedLabel: string | null = null;
    save((value) => {
      const alreadyCompleted = value.completedQuizIds.includes(id);
      const nextCompleted = correct ? [...new Set([...value.completedQuizIds, id])] : value.completedQuizIds;
      const nextIncorrect = correct
        ? value.incorrectQuizIds.filter((entry) => entry !== id)
        : [...new Set([...value.incorrectQuizIds, id])];

      let nextUnlocked = mergeUnlocked(value.unlockedCosmetics);
      const nextCoins = value.coins + (correct && !alreadyCompleted ? 15 : 0);
      let nextBadges = value.earnedBadgeIslandIds;

      if (correct && !alreadyCompleted) {
        // Every 3 newly mastered quizzes unlocks a rare cosmetic
        if (nextCompleted.length % 3 === 0) {
          const nextItem = RARE_UNLOCK_ORDER.find((item) => !nextUnlocked.includes(item));
          if (nextItem) {
            nextUnlocked = [...nextUnlocked, nextItem];
            newlyUnlockedLabel = findCosmeticLabel(nextItem);
          }
        }
        // Check if entire island is mastered -> unlock exclusive Fuji Crown + island badge
        const info = ISLAND_TOTALS[island];
        if (info) {
          const islandDoneCount = nextCompleted.filter((qId) => qId.startsWith(info.quizPrefix)).length;
          if (islandDoneCount >= info.quizzes) {
            nextBadges = [...new Set([...nextBadges, island])];
            if (!nextUnlocked.includes('headwear:fuji-crown')) {
              nextUnlocked = [...nextUnlocked, 'headwear:fuji-crown'];
              newlyUnlockedLabel = findCosmeticLabel('headwear:fuji-crown');
            }
          }
        }
      }

      if (correct && !nextBadges.includes(island) && value.earnedBadgeIslandIds.includes(island)) {
        nextBadges = value.earnedBadgeIslandIds;
      }

      return {
        ...value,
        completedQuizIds: nextCompleted,
        incorrectQuizIds: nextIncorrect,
        earnedBadgeIslandIds: nextBadges,
        coins: nextCoins,
        unlockedCosmetics: nextUnlocked,
      };
    });
    if (newlyUnlockedLabel) {
      setLastUnlocked(newlyUnlockedLabel);
    }
  }, [save]);

  const claimDailyBottleReward = useCallback(() => {
    let unlockedLabel: string | null = null;
    save((value) => {
      const nextUnlocked = mergeUnlocked(value.unlockedCosmetics);
      const nextItem = RARE_UNLOCK_ORDER.find((item) => !nextUnlocked.includes(item));
      if (nextItem) {
        nextUnlocked.push(nextItem);
        unlockedLabel = findCosmeticLabel(nextItem);
      }
      return {
        ...value,
        coins: value.coins + 50,
        dailyBottleCompletions: (value.dailyBottleCompletions ?? 0) + 1,
        unlockedCosmetics: nextUnlocked,
      };
    });
    if (unlockedLabel) setLastUnlocked(unlockedLabel);
    return unlockedLabel;
  }, [save]);

  const setAppearance = useCallback((appearance: CharacterAppearance) => {
    save((value) => ({ ...value, appearance }));
  }, [save]);

  const purchaseCosmetic = useCallback((id: string, price: number): boolean => {
    const item = COSMETIC_ITEMS.find((entry) => entry.id === id);
    if (!item || item.eventLimited) return false;
    const current = progressRef.current;
    if (current.unlockedCosmetics.includes(id) || current.coins < price) return false;
    save((value) => (value.unlockedCosmetics.includes(id) || value.coins < price
      ? value
      : {
        ...value,
        coins: value.coins - price,
        unlockedCosmetics: [...value.unlockedCosmetics, id],
      }));
    return true;
  }, [save]);

  const purchaseSouvenir = useCallback((id: string, price: number): boolean => {
    if (!SOUVENIR_IDS.includes(id)) return false;
    const current = progressRef.current;
    const owned = current.purchasedSouvenirIds ?? [];
    if (owned.includes(id) || current.coins < price) return false;
    save((value) => {
      const existing = value.purchasedSouvenirIds ?? [];
      if (existing.includes(id) || value.coins < price) return value;
      return {
        ...value,
        coins: value.coins - price,
        purchasedSouvenirIds: [...existing, id],
      };
    });
    return true;
  }, [save]);

  /** 社務所請領御守：以資料層價格扣金幣，未知 ID 或已持有時拒絕。 */
  const purchaseOmamori = useCallback((id: string): boolean => {
    const item = OMAMORI_BY_ID[id];
    if (!item) return false;
    const current = progressRef.current;
    const owned = current.purchasedOmamoriIds ?? [];
    if (owned.includes(id) || current.coins < item.price) return false;
    save((value) => {
      const existing = value.purchasedOmamoriIds ?? [];
      if (existing.includes(id) || value.coins < item.price) return value;
      return {
        ...value,
        coins: value.coins - item.price,
        purchasedOmamoriIds: [...existing, id],
      };
    });
    return true;
  }, [save]);

  /** 掛上繪馬：以 id 冪等，達到上限或資料無效時拒絕。 */
  const addEmaWish = useCallback((wish: EmaWish): boolean => {
    const normalized = normalizeEmaWish(wish);
    if (!normalized) return false;
    const current = progressRef.current;
    const existing = current.emaWishes ?? [];
    if (existing.some((entry) => entry.id === normalized.id)) return true;
    if (existing.length >= EMA_WISH_LIMIT) return false;
    save((value) => {
      const list = value.emaWishes ?? [];
      if (list.some((entry) => entry.id === normalized.id) || list.length >= EMA_WISH_LIMIT) return value;
      return { ...value, emaWishes: [...list, normalized] };
    });
    return true;
  }, [save]);

  const addCoins = useCallback((amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    save((value) => ({ ...value, coins: value.coins + Math.round(amount) }));
  }, [save]);

  /** 扣除金幣；金額無效或不足時不寫入。 */
  const spendCoins = useCallback((amount: number): boolean => {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const cost = Math.round(amount);
    if (progressRef.current.coins < cost) return false;
    save((value) => (value.coins < cost ? value : { ...value, coins: value.coins - cost }));
    return true;
  }, [save]);

  /** 記錄每日免費抽籤已使用；日期格式不合法時不寫入。 */
  const markOmikujiFreeDraw = useCallback((date: string) => {
    const key = sanitizeOmikujiDate(date);
    if (!key) return;
    save((value) => ({ ...value, omikujiLastFreeDate: key }));
  }, [save]);

  /** 綁上白色紙籤：以 id 冪等，達到上限或資料無效時拒絕。 */
  const addOmikujiTie = useCallback((tie: OmikujiTie): boolean => {
    const normalized = normalizeOmikujiTie(tie);
    if (!normalized) return false;
    const current = progressRef.current;
    const existing = current.omikujiTies ?? [];
    if (existing.some((entry) => entry.id === normalized.id)) return true;
    if (existing.length >= OMIKUJI_TIE_LIMIT) return false;
    save((value) => {
      const list = value.omikujiTies ?? [];
      if (list.some((entry) => entry.id === normalized.id) || list.length >= OMIKUJI_TIE_LIMIT) return value;
      return { ...value, omikujiTies: [...list, normalized] };
    });
    return true;
  }, [save]);

  const visitSpot = useCallback((spotId: string): boolean => {
    let newlyVisited = false;
    save((value) => {
      const existing = value.visitedSpotIds ?? [];
      if (existing.includes(spotId)) return value;
      newlyVisited = true;
      return {
        ...value,
        visitedSpotIds: [...existing, spotId],
        coins: value.coins + 10,
      };
    });
    return newlyVisited;
  }, [save]);

  /** 免費解鎖活動限定配件（工藝獎勵用）：不扣金幣、冪等，非活動限定道具一律拒絕。 */
  const grantCosmetic = useCallback((id: string): boolean => {
    const item = COSMETIC_ITEMS.find((entry) => entry.id === id);
    if (!item || !item.eventLimited) return false;
    if (progressRef.current.unlockedCosmetics.includes(id)) return true;
    save((value) => (value.unlockedCosmetics.includes(id)
      ? value
      : { ...value, unlockedCosmetics: [...value.unlockedCosmetics, id] }));
    return true;
  }, [save]);

  /** 寫入文化島御朱印（冪等：同 shrineId 不重複寫入），成功才回傳 true。 */
  const collectCulturalGoshuin = useCallback((record: GoshuinRecord): boolean => {
    if (!record.shrineId) return false;
    if ((progressRef.current.culturalGoshuin ?? []).some((entry) => entry.shrineId === record.shrineId)) return true;
    save((value) => {
      const existing = value.culturalGoshuin ?? [];
      if (existing.some((entry) => entry.shrineId === record.shrineId)) return value;
      return { ...value, culturalGoshuin: [...existing, record] };
    });
    return true;
  }, [save]);

  const importProgress = useCallback((jsonOrCode: string) => {
    const parsed = decodeSaveCode(jsonOrCode);
    save(() => ({
      ...initial,
      ...parsed,
      unlockedCosmetics: mergeUnlocked(parsed.unlockedCosmetics),
      purchasedSouvenirIds: parsed.purchasedSouvenirIds ?? [],
      purchasedOmamoriIds: sanitizeOmamoriIds(parsed.purchasedOmamoriIds, OMAMORI_IDS),
      emaWishes: sanitizeEmaWishes(parsed.emaWishes),
      omikujiTies: sanitizeOmikujiTies(parsed.omikujiTies),
      omikujiLastFreeDate: sanitizeOmikujiDate(parsed.omikujiLastFreeDate),
      culturalGoshuin: parsed.culturalGoshuin ?? [],
      appearance: mergeAppearance(parsed.appearance),
    }));
  }, [save]);

  const exportProgress = useCallback(() => JSON.stringify(progress, null, 2), [progress]);
  const exportSaveCode = useCallback(() => encodeSaveCode(progress), [progress]);
  const clearLastUnlocked = useCallback(() => setLastUnlocked(null), []);

  return {
    progress,
    lastUnlocked,
    clearLastUnlocked,
    markGrammar,
    markQuiz,
    claimDailyBottleReward,
    setAppearance,
    purchaseCosmetic,
    grantCosmetic,
    collectCulturalGoshuin,
    purchaseSouvenir,
    purchaseOmamori,
    addEmaWish,
    addCoins,
    spendCoins,
    markOmikujiFreeDraw,
    addOmikujiTie,
    visitSpot,
    importProgress,
    exportProgress,
    exportSaveCode,
  };
}
