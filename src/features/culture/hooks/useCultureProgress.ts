"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/hooks/useProgress";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import { GEOGRAPHY_MASTER_GOSHUIN_ID, GEOGRAPHY_MASTER_STREAK_TARGET } from "../constants";
import { templeGoshuinItem } from "@/data/culture/templeGoshuin";
import { toReiwaLabel } from "../date/japaneseEra";
import { createAvatarWardrobeAdapter, isKnownCosmeticId } from "../adapters/avatarWardrobeAdapter";
import { CULTURE_UPDATED_EVENT } from "../adapters/saveCodeAdapter";
import { completeCraftWithStore } from "../crafts/craftCompletion";
import { createPassportAdapter } from "../adapters/passportAdapter";
import { isShrineRitualCompleted } from "../shrineRitualGate";
import { applyGoshuinMirror } from "../shrine/shamushoGoshuin";
import { createDefaultCultureProgress, loadCultureProgress, saveCultureProgress, getBrowserStorage } from "../persistence/cultureStorage";
import type { CultureProgress, CultureProgressActions, CultureProgressView, GoshuinRecord, PrefectureId } from "../types";

export interface CultureProgressHook extends CultureProgressView, CultureProgressActions {
  /** 連續答對達標後寫入地理達人御朱印（獨立 ID／source，不佔用八神社）。 */
  collectGeographyMasterGoshuin(): Promise<{ ok: boolean; reason?: string }>;
  /**
   * 四大古剎與「除夜百八鐘」紀念印寫入護照（獨立 ID／source，不佔用八神社）。
   * 復用既有的御朱印收藏陣列，不新增任何 LocalStorage key。
   */
  collectTempleGoshuin(templeId: string): Promise<{ ok: boolean; reason?: string }>;
  /** 載入時的容錯診斷（壞 JSON、未知版本等），供除錯顯示。 */
  diagnostics: string[];
}

export interface UseCultureProgressOptions {
  /** 注入時鐘方便測試；預設為系統時間。 */
  now?: () => Date;
}

function appendUnique<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list : [...list, value];
}

/**
 * 文化島進度唯一入口：UI 只使用此 hook，不直接操作 passport / wardrobe store。
 * 文化進度存於獨立 key（jli-culture-progress）；御朱印與配件則經 Adapter 寫入既有 jli-progress。
 */
export function useCultureProgress(options: UseCultureProgressOptions = {}): CultureProgressHook {
  const now = options.now ?? (() => new Date());
  const [progress, setProgress] = useState<CultureProgress>(createDefaultCultureProgress);
  const [diagnostics, setDiagnostics] = useState<string[]>([]);
  const progressRef = useRef<CultureProgress>(progress);
  /** 當下連續答對數（不持久化；best 才是持久化欄位）。 */
  const geographyStreakRef = useRef(0);
  const silhouetteStreakRef = useRef(0);
  const { progress: userProgress, collectCulturalGoshuin, grantCosmetic } = useProgress();

  useEffect(() => {
    const sync = () => {
      const result = loadCultureProgress(getBrowserStorage());
      progressRef.current = result.progress;
      setProgress(result.progress);
      setDiagnostics(result.diagnostics);
    };
    sync();
    window.addEventListener(CULTURE_UPDATED_EVENT, sync);
    return () => window.removeEventListener(CULTURE_UPDATED_EVENT, sync);
  }, []);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const save = useCallback((update: (value: CultureProgress) => CultureProgress) => {
    const next = update(progressRef.current);
    progressRef.current = next;
    setProgress(next);
    saveCultureProgress(getBrowserStorage(), next);
  }, []);

  const passport = useMemo(() => createPassportAdapter({
    getGoshuinRecords: () => userProgress.culturalGoshuin ?? [],
    hasGoshuin: (id) => (userProgress.culturalGoshuin ?? []).some((record) => record.shrineId === id),
    addGoshuinRecord: (record) => collectCulturalGoshuin(record),
  }), [userProgress.culturalGoshuin, collectCulturalGoshuin]);

  const unlockedCosmeticsRef = useRef<string[]>(userProgress.unlockedCosmetics ?? []);

  useEffect(() => {
    unlockedCosmeticsRef.current = userProgress.unlockedCosmetics ?? [];
  }, [userProgress.unlockedCosmetics]);

  const wardrobe = useMemo(() => createAvatarWardrobeAdapter({
    // grantCosmetic 會同步寫入，但 userProgress 要到下次 render 才更新；
    // 用 ref 讓 unlockItem 的「授予後再確認」讀到最新清單。
    getUnlockedItemIds: () => unlockedCosmeticsRef.current,
    hasItem: (itemId) => isKnownCosmeticId(itemId),
    grantItem: (itemId) => {
      if (!grantCosmetic(itemId)) return false;
      if (!unlockedCosmeticsRef.current.includes(itemId)) {
        unlockedCosmeticsRef.current = [...unlockedCosmeticsRef.current, itemId];
      }
      return true;
    },
  }), [grantCosmetic]);

  /**
   * 御朱印寫入的唯一出口。
   *
   * 護照（`jli-progress`）與文化進度鏡像（`jli-culture-progress`）必須同步：
   * 舊版只在護照沒有紀錄時才寫鏡像，一旦兩份資料不同步（換裝置、匯入存檔碼、
   * 只有護照寫成功），圖鑑 `X / 8` 與第 5 步「社務所」就永遠算不進去。
   * 現在即使護照已有紀錄，也會用既有的收藏日期把鏡像補回來（冪等、不重複）。
   */
  const writeGoshuin = useCallback(async (
    id: string,
    title: string,
    source: "culture-island" | "geography-master" | "temple-island",
  ): Promise<{ ok: boolean; reason?: string }> => {
    const at = now();
    let eraLabel: string;
    try {
      eraLabel = toReiwaLabel(at);
    } catch {
      return { ok: false, reason: "before-reiwa" };
    }

    const existing = passport.getGoshuinRecords().find((entry) => entry.shrineId === id);
    if (!existing) {
      const result = await passport.addGoshuin({
        id,
        title,
        collectedAtISO: at.toISOString(),
        source,
      });
      if (!result.ok) return { ok: false, reason: result.reason };
    }

    const record: GoshuinRecord = {
      shrineId: id,
      collectedAtISO: existing?.collectedAtISO ?? at.toISOString(),
      eraLabel: existing?.eraLabel ?? eraLabel,
      designVersion: 1,
    };
    save((value) => applyGoshuinMirror(value, record, source));
    return existing ? { ok: true, reason: "already-collected" } : { ok: true };
  }, [now, passport, save]);

  const markPrefectureExplored = useCallback((id: PrefectureId) => {
    save((value) => ({ ...value, exploredPrefectureIds: appendUnique(value.exploredPrefectureIds, id) }));
  }, [save]);

  const markShrineVisited = useCallback((id: string) => {
    if (!SHRINE_BY_ID[id]) return;
    save((value) => ({ ...value, visitedShrineIds: appendUnique(value.visitedShrineIds, id) }));
  }, [save]);

  const markShrineEggCompleted = useCallback((id: string) => {
    if (!SHRINE_BY_ID[id]) return;
    save((value) => ({ ...value, completedShrineEggIds: appendUnique(value.completedShrineEggIds, id) }));
  }, [save]);

  const collectGoshuin = useCallback((shrineId: string) => {
    const shrine = SHRINE_BY_ID[shrineId];
    if (!shrine) return Promise.resolve({ ok: false, reason: "unknown-shrine" });
    // 資料層再擋一次：沒完成參拜禮儀就不得寫入護照（UI 也會鎖住收藏按鈕）。
    if (!isShrineRitualCompleted(progressRef.current.visitedShrineIds, shrineId)) {
      return Promise.resolve({ ok: false, reason: "ritual-required" });
    }
    return writeGoshuin(shrineId, shrine.nameZh, "culture-island");
  }, [writeGoshuin]);

  const collectGeographyMasterGoshuin = useCallback(() => {
    if (!progressRef.current.geographyMasterGoshuinUnlocked
      && progressRef.current.geographyQuizBestStreak < GEOGRAPHY_MASTER_STREAK_TARGET) {
      return Promise.resolve({ ok: false, reason: "streak-not-reached" });
    }
    return writeGoshuin(GEOGRAPHY_MASTER_GOSHUIN_ID, "地理達人", "geography-master");
  }, [writeGoshuin]);

  const collectTempleGoshuin = useCallback((templeId: string) => {
    const temple = templeGoshuinItem(templeId);
    if (!temple) return Promise.resolve({ ok: false, reason: "unknown-temple" });
    return writeGoshuin(temple.id, temple.nameJa, "temple-island");
  }, [writeGoshuin]);

  const completeCraft = useCallback((craftId: string) => completeCraftWithStore(craftId, {
    getCompletedCraftIds: () => progressRef.current.completedCraftIds,
    wardrobe,
    markCraftCompleted: (completedId, rewardId) => save((value) => ({
      ...value,
      completedCraftIds: appendUnique(value.completedCraftIds, completedId),
      unlockedRewardIds: appendUnique(value.unlockedRewardIds, rewardId),
    })),
  }), [save, wardrobe]);

  const recordGeographyAnswer = useCallback((isCorrect: boolean) => {
    geographyStreakRef.current = isCorrect ? geographyStreakRef.current + 1 : 0;
    const streak = geographyStreakRef.current;
    save((value) => ({
      ...value,
      geographyQuizBestStreak: Math.max(value.geographyQuizBestStreak, streak),
      geographyMasterGoshuinUnlocked: value.geographyMasterGoshuinUnlocked
        || streak >= GEOGRAPHY_MASTER_STREAK_TARGET,
    }));
  }, [save]);

  const recordSilhouetteAnswer = useCallback((isCorrect: boolean) => {
    silhouetteStreakRef.current = isCorrect ? silhouetteStreakRef.current + 1 : 0;
    const streak = silhouetteStreakRef.current;
    save((value) => ({
      ...value,
      silhouetteQuizBestStreak: Math.max(value.silhouetteQuizBestStreak, streak),
    }));
  }, [save]);

  const isGoshuinCollected = useCallback((shrineId: string) => (
    passport.hasGoshuin(shrineId)
    || progress.collectedGoshuin.some((record) => record.shrineId === shrineId)
  ), [passport, progress.collectedGoshuin]);

  return {
    ...progress,
    diagnostics,
    isGoshuinCollected,
    isCraftCompleted: (craftId) => progress.completedCraftIds.includes(craftId),
    isRewardUnlocked: (itemId) => progress.unlockedRewardIds.includes(itemId) || wardrobe.isUnlocked(itemId),
    markPrefectureExplored,
    markShrineVisited,
    markShrineEggCompleted,
    collectGoshuin,
    collectGeographyMasterGoshuin,
    collectTempleGoshuin,
    completeCraft,
    recordGeographyAnswer,
    recordSilhouetteAnswer,
  };
}
