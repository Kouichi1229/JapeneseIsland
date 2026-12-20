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
import { SHRINES } from '../data/culture/shrines';
import { GEOGRAPHY_MASTER_GOSHUIN_ID } from '../features/culture/constants';
import { toReiwaLabel } from '../features/culture/date/japaneseEra';
import { SECRET_ISLAND_STORAGE_KEY } from '../utils/canalIsland';
import { localDateKey } from '../utils/dailyTreasure';

const STORAGE_KEY = 'jli-progress';
/** 站長測試密技：解鎖前的一般存檔快照，供「一鍵恢復一般存檔」使用。 */
const DEV_SNAPSHOT_KEY = 'jli-dev-previous-progress';
/** 每日尋寶進度使用獨立 key（jli-daily-treasure:YYYY-MM-DD），不寫入 jli-progress 存檔欄位。 */
const TREASURE_STORAGE_PREFIX = 'jli-daily-treasure:';
const TREASURE_EVENT = 'jli-daily-treasure-updated';
/** 屋台試吃進度獨立存放，不新增 UserProgress 欄位，舊存檔結構完全不受影響。 */
const YATAI_TASTING_KEY = 'jli-canal-yatai-tastings';
const YATAI_FOOD_IDS = ['dango', 'apple', 'yakisoba', 'takoyaki'] as const;
const YATAI_HEADWEAR_ID = 'headwear:apple-candy-hairpin';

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

type DevSnapshot = { progress: UserProgress; secretUnlocked: string | null };

function readDevSnapshot(): DevSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEV_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DevSnapshot>;
    if (!parsed.progress) return null;
    return {
      progress: normalizeProgress(parsed.progress),
      secretUnlocked: parsed.secretUnlocked ?? null,
    };
  } catch {
    return null;
  }
}

function hasDevSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(DEV_SNAPSHOT_KEY));
  } catch {
    return false;
  }
}

/** 站長測試模式：八座神社御朱印＋地理達人御朱印一次補齊。 */
function buildAllGoshuin(): GoshuinRecord[] {
  const now = new Date();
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

/**
 * 每日尋寶持久化：每天一個獨立 localStorage key，讀取時順手清掉過期日期，
 * 同一天重新整理不會重複刷取，隔日光點自動重新生成。
 */
function readTreasureIds(date: string): string[] {
  if (typeof window === 'undefined' || !date) return [];
  try {
    for (let index = localStorage.length - 1; index >= 0; index -= 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(TREASURE_STORAGE_PREFIX)) continue;
      const storedDate = key.slice(TREASURE_STORAGE_PREFIX.length);
      if (storedDate !== date && storedDate < date) localStorage.removeItem(key);
    }
    const raw = localStorage.getItem(`${TREASURE_STORAGE_PREFIX}${date}`);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeTreasureIds(date: string, ids: string[]) {
  if (typeof window === 'undefined' || !date) return;
  try {
    localStorage.setItem(`${TREASURE_STORAGE_PREFIX}${date}`, JSON.stringify(ids));
  } catch {
    /* ignore quota errors */
  }
}

function readYataiTastings(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(YATAI_TASTING_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && (YATAI_FOOD_IDS as readonly string[]).includes(id)))];
  } catch {
    return [];
  }
}

function writeYataiTastings(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(YATAI_TASTING_KEY, JSON.stringify(ids));
  } catch {
    /* ignore quota errors */
  }
}

export function useDailyTreasure() {
  const [date, setDate] = useState('');
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const dateRef = useRef('');
  const collectedRef = useRef<string[]>([]);

  useEffect(() => {
    const today = localDateKey();
    dateRef.current = today;
    const stored = readTreasureIds(today);
    collectedRef.current = stored;
    setDate(today);
    setCollectedIds(stored);
  }, []);

  useEffect(() => {
    const sync = () => {
      if (!dateRef.current) return;
      const stored = readTreasureIds(dateRef.current);
      collectedRef.current = stored;
      setCollectedIds(stored);
    };
    const checkRollover = () => {
      const today = localDateKey();
      if (today === dateRef.current) return;
      dateRef.current = today;
      const stored = readTreasureIds(today);
      collectedRef.current = stored;
      setDate(today);
      setCollectedIds(stored);
    };
    window.addEventListener('storage', sync);
    window.addEventListener(TREASURE_EVENT, sync);
    const timer = window.setInterval(checkRollover, 60_000);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(TREASURE_EVENT, sync);
      window.clearInterval(timer);
    };
  }, []);

  const collect = useCallback((id: string) => {
    if (!dateRef.current || collectedRef.current.includes(id)) return;
    const next = [...collectedRef.current, id];
    collectedRef.current = next;
    writeTreasureIds(dateRef.current, next);
    setCollectedIds(next);
    window.dispatchEvent(new Event(TREASURE_EVENT));
  }, []);

  return { date, collectedIds, collect };
}

export function useProgress() {
  const [progress, set] = useState<UserProgress>(initial);
  const [lastUnlocked, setLastUnlocked] = useState<string | null>(null);
  const [yataiTastings, setYataiTastings] = useState<string[]>([]);
  const [devSnapshotAvailable, setDevSnapshotAvailable] = useState(false);
  const progressRef = useRef<UserProgress>(initial);
  const yataiTastingsRef = useRef<string[]>([]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const syncTastings = () => {
      const stored = readYataiTastings();
      yataiTastingsRef.current = stored;
      setYataiTastings(stored);
    };
    const sync = () => {
      const stored = readStoredProgress();
      if (!stored) return;
      progressRef.current = stored;
      set(stored);
      syncTastings();
    };
    sync();
    syncTastings();
    setDevSnapshotAvailable(hasDevSnapshot());
    window.addEventListener('storage', sync);
    window.addEventListener('storage', syncTastings);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('storage', syncTastings);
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

  /**
   * 記錄一次屋台試吃：首次 +5 金幣，四座屋台全數品嚐後解鎖限定髮飾。
   * 試吃清單寫在獨立 key，`UserProgress` 結構與既有存檔完全相容。
   */
  const recordYataiTasting = useCallback((id: string) => {
    const current = yataiTastingsRef.current;
    const firstTaste = !current.includes(id);
    const next = firstTaste ? [...current, id] : current;
    if (firstTaste) {
      yataiTastingsRef.current = next;
      setYataiTastings(next);
      writeYataiTastings(next);
    }
    const completed = next.length >= YATAI_FOOD_IDS.length;
    const needsUnlock = completed && !progressRef.current.unlockedCosmetics.includes(YATAI_HEADWEAR_ID);
    if (firstTaste || needsUnlock) {
      save((value) => ({
        ...value,
        coins: value.coins + (firstTaste ? 5 : 0),
        unlockedCosmetics: completed && !value.unlockedCosmetics.includes(YATAI_HEADWEAR_ID)
          ? [...value.unlockedCosmetics, YATAI_HEADWEAR_ID]
          : value.unlockedCosmetics,
      }));
    }
    return { firstTaste, completed: completed && (firstTaste || needsUnlock), total: next.length };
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

  /** 免費解鎖任一非活動限定飾品（每日尋寶用）：不扣金幣、冪等。 */
  const unlockCosmetic = useCallback((id: string): boolean => {
    const item = COSMETIC_ITEMS.find((entry) => entry.id === id);
    if (!item || item.eventLimited) return false;
    if (progressRef.current.unlockedCosmetics.includes(id)) return false;
    save((value) => (value.unlockedCosmetics.includes(id)
      ? value
      : { ...value, unlockedCosmetics: [...value.unlockedCosmetics, id] }));
    return true;
  }, [save]);

  /** 免費收錄地方名產（每日尋寶用）：寫入既有伴手禮圖鑑欄位，冪等。 */
  const grantSouvenir = useCallback((id: string): boolean => {
    if (!SOUVENIR_IDS.includes(id)) return false;
    if ((progressRef.current.purchasedSouvenirIds ?? []).includes(id)) return false;
    save((value) => {
      const owned = value.purchasedSouvenirIds ?? [];
      return owned.includes(id) ? value : { ...value, purchasedSouvenirIds: [...owned, id] };
    });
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

  /**
   * 站長／開發者全解鎖：先快照目前存檔，再一次解鎖 42 件外觀、伴手禮圖鑑、
   * 御守、御朱印與 99999 測試金幣。可用 restoreDevSnapshot() 一鍵還原。
   */
  const devAllUnlock = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        // 重複輸入密技時保留第一次的一般存檔快照，避免把測試存檔蓋成還原點。
        if (!localStorage.getItem(DEV_SNAPSHOT_KEY)) {
          localStorage.setItem(DEV_SNAPSHOT_KEY, JSON.stringify({
            progress: progressRef.current,
            secretUnlocked: localStorage.getItem(SECRET_ISLAND_STORAGE_KEY),
          } satisfies DevSnapshot));
        }
      } catch {
        /* 無痕模式或額度不足時仍允許本次全解鎖 */
      }
    }
    const allGoshuin = buildAllGoshuin();
    save((value) => ({
      ...value,
      coins: 99999,
      unlockedCosmetics: COSMETIC_ITEMS.map((item) => item.id),
      purchasedSouvenirIds: [...SOUVENIR_IDS],
      purchasedOmamoriIds: [...OMAMORI_IDS],
      culturalGoshuin: allGoshuin,
      dailyBottleCompletions: Math.max(1, value.dailyBottleCompletions),
    }));
    setDevSnapshotAvailable(true);
  }, [save]);

  const restoreDevSnapshot = useCallback((): boolean => {
    const snapshot = readDevSnapshot();
    if (!snapshot) return false;
    save(() => snapshot.progress);
    try {
      if (snapshot.secretUnlocked === null) localStorage.removeItem(SECRET_ISLAND_STORAGE_KEY);
      else localStorage.setItem(SECRET_ISLAND_STORAGE_KEY, snapshot.secretUnlocked);
      localStorage.removeItem(DEV_SNAPSHOT_KEY);
    } catch {
      /* ignore quota errors */
    }
    setDevSnapshotAvailable(false);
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
    yataiTastings,
    recordYataiTasting,
    clearLastUnlocked,
    markGrammar,
    markQuiz,
    claimDailyBottleReward,
    setAppearance,
    purchaseCosmetic,
    grantCosmetic,
    unlockCosmetic,
    grantSouvenir,
    collectCulturalGoshuin,
    purchaseSouvenir,
    purchaseOmamori,
    addEmaWish,
    addCoins,
    spendCoins,
    markOmikujiFreeDraw,
    addOmikujiTie,
    visitSpot,
    devAllUnlock,
    restoreDevSnapshot,
    devSnapshotAvailable,
    importProgress,
    exportProgress,
    exportSaveCode,
  };
}
