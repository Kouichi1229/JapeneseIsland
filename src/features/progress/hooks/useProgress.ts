'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterAppearance, UserProgress } from '../../../types';
import type { EmaWish, GoshuinRecord, OmikujiTie } from '../../culture/types';
import { LOVE_UPDATED_EVENT, writeLoveState } from '../../love/persistence/loveStorage';
import { attachLoveState, splitLoveState } from '../../love/persistence/loveSaveAdapter';
import type { LoveNpcId } from '../../love/types';
import { attachOkinawaState, splitOkinawaState } from '../../okinawa/adapters/saveCodeAdapter';
import { OKINAWA_UPDATED_EVENT } from '../../okinawa/constants';
import { writeOkinawaState } from '../../okinawa/persistence/okinawaStorage';
import { PROGRESS_UPDATED_EVENT } from '../constants';
import {
  createDefaultProgress,
  decodeSaveCode,
  encodeSaveCode,
  normalizeProgress,
} from '../persistence/progressMigration';
import {
  clearDevSnapshot,
  hasDevSnapshot,
  readDevSnapshot,
  readSecretIslandState,
  readStoredProgress,
  readYataiTastings,
  writeDevSnapshotIfAbsent,
  writeSecretIslandState,
  writeStoredProgress,
  writeYataiTastings,
} from '../persistence/progressStorage';
import {
  applyCoinGain,
  applyCoinSpend,
  applyCosmeticPurchase,
  applyDailyBottleReward,
  applyDevUnlock,
  applyEmaWish,
  applyEventCosmeticGrant,
  applyFreeCosmeticUnlock,
  applyGoshuinCollection,
  applyGrammarCompletion,
  applyOmamoriPurchase,
  applyOmikujiFreeDraw,
  applyOmikujiTie,
  applyQuizResult,
  applySouvenirGrant,
  applySouvenirPurchase,
  applySpotVisit,
  applyYataiTasting,
  buildAllGoshuinRecords,
} from '../selectors/progressSelectors';

/**
 * 全站學習進度唯一入口（`jli-progress`）。
 *
 * 職責只有三件事：React 狀態、跨實例同步、呼叫 selectors 算下一份進度。
 * 存檔讀寫在 `persistence/`，遊戲規則與統計在 `selectors/`。
 * 既有 `import { useProgress } from '@/hooks/useProgress'` 由相容 barrel 轉接。
 */
export function useProgress() {
  const [progress, set] = useState<UserProgress>(createDefaultProgress);
  const [lastUnlocked, setLastUnlocked] = useState<string | null>(null);
  const [yataiTastings, setYataiTastings] = useState<string[]>([]);
  const [devSnapshotAvailable, setDevSnapshotAvailable] = useState(false);
  const progressRef = useRef<UserProgress>(progress);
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
    window.addEventListener(PROGRESS_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('storage', syncTastings);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, sync);
    };
  }, []);

  const save = useCallback((update: (value: UserProgress) => UserProgress) => {
    const next = normalizeProgress(update(progressRef.current));
    next.updatedAt = new Date().toISOString();
    progressRef.current = next;
    writeStoredProgress(next);
    set(next);
    // 同一分頁可能有另一個 useProgress 實例（例如文化島與首頁換裝台），
    // storage 事件不會在來源分頁觸發，因此用自訂事件同步。
    window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
  }, []);

  const markGrammar = useCallback((id: string) => {
    save((value) => applyGrammarCompletion(value, id));
  }, [save]);

  const markQuiz = useCallback((id: string, correct: boolean, island: string) => {
    let unlockedLabel: string | null = null;
    save((value) => {
      const outcome = applyQuizResult(value, { quizId: id, islandId: island, correct });
      unlockedLabel = outcome.unlockedCosmeticLabel;
      return outcome.progress;
    });
    if (unlockedLabel) setLastUnlocked(unlockedLabel);
  }, [save]);

  const claimDailyBottleReward = useCallback(() => {
    let unlockedLabel: string | null = null;
    save((value) => {
      const outcome = applyDailyBottleReward(value);
      unlockedLabel = outcome.unlockedCosmeticLabel;
      return outcome.progress;
    });
    if (unlockedLabel) setLastUnlocked(unlockedLabel);
    return unlockedLabel;
  }, [save]);

  /**
   * 記錄一次屋台試吃：首次 +5 金幣，四座屋台全數品嚐後解鎖限定髮飾。
   * 試吃清單寫在獨立 key，`UserProgress` 結構與既有存檔完全相容。
   */
  const recordYataiTasting = useCallback((id: string) => {
    const outcome = applyYataiTasting(progressRef.current, yataiTastingsRef.current, id);
    if (outcome.firstTaste) {
      yataiTastingsRef.current = outcome.tastings;
      setYataiTastings(outcome.tastings);
      writeYataiTastings(outcome.tastings);
    }
    if (outcome.firstTaste || outcome.justCompleted) {
      save(() => outcome.progress);
    }
    return { firstTaste: outcome.firstTaste, completed: outcome.justCompleted, total: outcome.total };
  }, [save]);

  const setAppearance = useCallback((appearance: CharacterAppearance) => {
    save((value) => ({ ...value, appearance }));
  }, [save]);

  /**
   * 只更新裝備信物欄位：以函式更新讀取最新存檔，
   * 避免衣櫃關閉時用整份舊外觀把剛選好的信物覆蓋回 null。
   */
  const setEquippedKeepsake = useCallback((keepsakeId: LoveNpcId | null) => {
    save((value) => ({ ...value, appearance: { ...value.appearance, equippedKeepsake: keepsakeId } }));
  }, [save]);

  const purchaseCosmetic = useCallback((id: string, price: number): boolean => {
    if (!applyCosmeticPurchase(progressRef.current, id, price).purchased) return false;
    save((value) => applyCosmeticPurchase(value, id, price).progress);
    return true;
  }, [save]);

  const purchaseSouvenir = useCallback((id: string, price: number): boolean => {
    if (!applySouvenirPurchase(progressRef.current, id, price).purchased) return false;
    save((value) => applySouvenirPurchase(value, id, price).progress);
    return true;
  }, [save]);

  const purchaseOmamori = useCallback((id: string): boolean => {
    if (!applyOmamoriPurchase(progressRef.current, id).purchased) return false;
    save((value) => applyOmamoriPurchase(value, id).progress);
    return true;
  }, [save]);

  const addEmaWish = useCallback((wish: EmaWish): boolean => {
    const outcome = applyEmaWish(progressRef.current, wish);
    if (!outcome.ok) return false;
    if (outcome.progress !== progressRef.current) save(() => outcome.progress);
    return true;
  }, [save]);

  const addCoins = useCallback((amount: number) => {
    const outcome = applyCoinGain(progressRef.current, amount);
    if (!outcome.ok) return;
    save(() => outcome.progress);
  }, [save]);

  /** 扣除金幣；金額無效或不足時不寫入。 */
  const spendCoins = useCallback((amount: number): boolean => {
    const outcome = applyCoinSpend(progressRef.current, amount);
    if (!outcome.ok) return false;
    save(() => outcome.progress);
    return true;
  }, [save]);

  /** 記錄每日免費抽籤已使用；日期格式不合法時不寫入。 */
  const markOmikujiFreeDraw = useCallback((date: string) => {
    const outcome = applyOmikujiFreeDraw(progressRef.current, date);
    if (!outcome.ok) return;
    save(() => outcome.progress);
  }, [save]);

  const addOmikujiTie = useCallback((tie: OmikujiTie): boolean => {
    const outcome = applyOmikujiTie(progressRef.current, tie);
    if (!outcome.ok) return false;
    if (outcome.progress !== progressRef.current) save(() => outcome.progress);
    return true;
  }, [save]);

  const visitSpot = useCallback((spotId: string): boolean => {
    let newlyVisited = false;
    save((value) => {
      const outcome = applySpotVisit(value, spotId);
      newlyVisited = outcome.newlyVisited;
      return outcome.progress;
    });
    return newlyVisited;
  }, [save]);

  /** 免費解鎖活動限定配件（工藝獎勵用）：不扣金幣、冪等，非活動限定道具一律拒絕。 */
  const grantCosmetic = useCallback((id: string): boolean => {
    const outcome = applyEventCosmeticGrant(progressRef.current, id);
    if (!outcome.ok) return false;
    if (outcome.progress !== progressRef.current) save(() => outcome.progress);
    return true;
  }, [save]);

  /** 免費解鎖任一非活動限定飾品（每日尋寶用）：不扣金幣、冪等。 */
  const unlockCosmetic = useCallback((id: string): boolean => {
    const outcome = applyFreeCosmeticUnlock(progressRef.current, id);
    if (!outcome.ok) return false;
    save(() => outcome.progress);
    return true;
  }, [save]);

  /** 免費收錄地方名產（每日尋寶用）：寫入既有伴手禮圖鑑欄位，冪等。 */
  const grantSouvenir = useCallback((id: string): boolean => {
    const outcome = applySouvenirGrant(progressRef.current, id);
    if (!outcome.ok) return false;
    save(() => outcome.progress);
    return true;
  }, [save]);

  /** 寫入文化島御朱印（冪等：同 shrineId 不重複寫入），成功才回傳 true。 */
  const collectCulturalGoshuin = useCallback((record: GoshuinRecord): boolean => {
    const outcome = applyGoshuinCollection(progressRef.current, record);
    if (!outcome.ok) return false;
    if (outcome.progress !== progressRef.current) save(() => outcome.progress);
    return true;
  }, [save]);

  /**
   * 站長／開發者全解鎖：先快照目前存檔，再一次解鎖全部外觀、伴手禮圖鑑、
   * 御守、御朱印與 99999 測試金幣。可用 restoreDevSnapshot() 一鍵還原。
   */
  const devAllUnlock = useCallback(() => {
    writeDevSnapshotIfAbsent({
      progress: progressRef.current,
      secretUnlocked: readSecretIslandState(),
    });
    const allGoshuin = buildAllGoshuinRecords();
    save((value) => applyDevUnlock(value, allGoshuin));
    setDevSnapshotAvailable(true);
  }, [save]);

  const restoreDevSnapshot = useCallback((): boolean => {
    const snapshot = readDevSnapshot();
    if (!snapshot) return false;
    save(() => snapshot.progress);
    writeSecretIslandState(snapshot.secretUnlocked);
    clearDevSnapshot();
    setDevSnapshotAvailable(false);
    return true;
  }, [save]);

  const importProgress = useCallback((jsonOrCode: string) => {
    const parsed = decodeSaveCode(jsonOrCode) as Record<string, unknown>;
    const { rest, okinawa } = splitOkinawaState(parsed);
    const { rest: progressRest, love } = splitLoveState(rest);
    save(() => normalizeProgress(progressRest as Partial<UserProgress>));
    // 沖繩旅行島與戀愛心動島狀態各自存在獨立 key；匯入時拆回自己的存檔。
    if (okinawa) {
      writeOkinawaState(okinawa);
      window.dispatchEvent(new Event(OKINAWA_UPDATED_EVENT));
    }
    if (love) {
      writeLoveState(love);
      window.dispatchEvent(new Event(LOVE_UPDATED_EVENT));
    }
  }, [save]);

  const exportProgress = useCallback(() => JSON.stringify(progress, null, 2), [progress]);
  // JLI1- 存檔碼附上沖繩島與戀愛心動島的狀態；jli-progress 本身結構不變。
  const exportSaveCode = useCallback(
    () => encodeSaveCode(attachLoveState(attachOkinawaState(progress))),
    [progress],
  );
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
    setEquippedKeepsake,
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
