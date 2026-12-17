'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, UserProgress } from '../types';
import type { GoshuinRecord } from '../features/culture/types';
import {
  COSMETIC_ITEMS,
  DEFAULT_APPEARANCE,
  ISLAND_TOTALS,
  OUTFIT_ITEMS,
  RARE_UNLOCK_ORDER,
  STARTER_COSMETIC_IDS,
  findCosmeticLabel,
  normalizeCosmeticId,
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

export function useProgress() {
  const [progress, set] = useState<UserProgress>(initial);
  const [lastUnlocked, setLastUnlocked] = useState<string | null>(null);
  const progressRef = useRef<UserProgress>(initial);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const legacyLook = localStorage.getItem('jli-character');
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<UserProgress>;
        set({
          ...initial,
          ...parsed,
          unlockedCosmetics: mergeUnlocked(parsed.unlockedCosmetics),
          purchasedSouvenirIds: parsed.purchasedSouvenirIds ?? [],
          culturalGoshuin: parsed.culturalGoshuin ?? [],
          appearance: mergeAppearance(parsed.appearance ?? (legacyLook ? JSON.parse(legacyLook) : null)),
        });
      } else if (legacyLook) {
        set((curr) => ({ ...curr, appearance: mergeAppearance(JSON.parse(legacyLook)) }));
      }
    } catch {
      /* fallback to clean local progress state */
    }
  }, []);

  const save = useCallback((update: (value: UserProgress) => UserProgress) => {
    set((current) => {
      const updated = update(current);
      const next = {
        ...updated,
        unlockedCosmetics: mergeUnlocked(updated.unlockedCosmetics),
        purchasedSouvenirIds: updated.purchasedSouvenirIds ?? [],
        culturalGoshuin: updated.culturalGoshuin ?? [],
        appearance: mergeAppearance(updated.appearance),
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        localStorage.setItem('jli-character', JSON.stringify(next.appearance));
      } catch {
        /* ignore quota errors */
      }
      return next;
    });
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

  const addCoins = useCallback((amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    save((value) => ({ ...value, coins: value.coins + Math.round(amount) }));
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
    addCoins,
    visitSpot,
    importProgress,
    exportProgress,
    exportSaveCode,
  };
}
