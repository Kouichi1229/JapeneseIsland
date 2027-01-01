"use client";

/**
 * 「古剎・除夜鐘島」頁面的狀態與動作。
 *
 * 3D 步行、五步參拜、108 除夜鐘、四大古剎圖鑑與領印全部集中在這裡；
 * 頁面只負責組裝 JSX。御朱印一律寫進既有的冒險者護照（不動任何存檔結構）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { JoystickVector } from "@/components/ui/VirtualJoystick";
import { useBgm } from "@/components/audio/BgmManager";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useProgress } from "@/hooks/useProgress";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { useTempleWorship } from "@/features/culture/temple/hooks/useTempleWorship";
import { templeStep } from "@/data/culture/templePilgrimage";
import { templeGoshuinItem } from "@/data/culture/templeGoshuin";
import { playUiClick } from "@/utils/soundEffects";

export function useTempleIslandController() {
  const mobile = useMobileViewport();
  const culture = useCultureProgress();
  const userProgress = useProgress();
  const { setScene } = useBgm();
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const [nearStepId, setNearStepId] = useState<string | null>(null);

  const collectedIds = useMemo(
    () => new Set(culture.collectedGoshuin.map((record) => record.shrineId)),
    [culture.collectedGoshuin],
  );

  const temple = useTempleWorship({
    addCoins: userProgress.addCoins,
    collectedGoshuinIds: collectedIds,
    collectTempleGoshuin: culture.collectTempleGoshuin,
  });

  useEffect(() => {
    setScene("islands");
  }, [setScene]);

  const activeStep = templeStep(temple.currentStep);
  const sealTemple = temple.sealTempleId ? templeGoshuinItem(temple.sealTempleId) : undefined;
  const sealTempleCollected = sealTemple ? collectedIds.has(sealTemple.id) : false;
  /**
   * 任一 2D 彈窗是否擋住畫面：禮儀動作特寫期間步驟彈窗會收合，
   * 3D 場景必須繼續渲染，玩家才看得到角色的鞠躬、撥煙、撞鐘與合掌。
   */
  const modalOpen = (temple.stepOpen && !temple.gestureFocus)
    || temple.bellOpen
    || Boolean(temple.sealTempleId);

  /** 走進五步感應圈：只在沒有彈窗時自動開啟該步驟。 */
  const handleReachStep = useCallback((stepId: typeof temple.currentStep) => {
    setNearStepId(stepId);
    if (temple.stepOpen || temple.bellOpen || temple.sealTempleId) return;
    temple.selectStep(stepId);
  }, [temple]);

  const handleOpenBell = useCallback(() => {
    playUiClick();
    temple.openBell();
  }, [temple]);

  const handleSelectStep = useCallback((stepId: typeof temple.currentStep) => {
    playUiClick();
    temple.selectStep(stepId);
  }, [temple]);

  const handleSelectTemple = useCallback((id: Parameters<typeof temple.selectTemple>[0]) => {
    playUiClick();
    temple.selectTemple(id);
  }, [temple]);

  return {
    mobile,
    culture,
    userProgress,
    temple,
    virtualMoveRef,
    activeStep,
    sealTemple,
    sealTempleCollected,
    modalOpen,
    nearStepId,
    collectedIds,
    handleReachStep,
    handleOpenBell,
    handleSelectStep,
    handleSelectTemple,
  };
}

export type TempleIslandController = ReturnType<typeof useTempleIslandController>;
