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
    || temple.signature.open
    || Boolean(temple.sealTempleId);

  /** 走進五步感應圈：只在沒有彈窗時自動開啟該步驟。 */
  const handleReachStep = useCallback((stepId: typeof temple.currentStep) => {
    setNearStepId(stepId);
    if (temple.stepOpen || temple.bellOpen || temple.sealTempleId) return;
    temple.selectStep(stepId);
  }, [temple]);

  /**
   * 角色沿參道走到定點：這裡才把該站的參拜視窗彈回來。
   * 按「下一步 →」的瞬間彈窗已經收合，玩家看到的是角色走到下一站、站定後開窗。
   */
  const handleArriveStep = useCallback((stepId: typeof temple.currentStep) => {
    temple.arriveAtStep(stepId);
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

  /** 開啟專屬體驗面板：先收掉其他彈窗，畫面只留這一張。 */
  const handleOpenSignature = useCallback(() => {
    playUiClick();
    temple.closeStep();
    temple.closeBell();
    temple.signature.openSignature();
  }, [temple]);

  /** 淺草・金龍古寺沒有額外互動：面板直接帶玩家去走基礎五步。 */
  const handleSignatureGoSteps = useCallback(() => {
    playUiClick();
    temple.signature.closeSignature();
    temple.selectStep("sanmon");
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
    handleArriveStep,
    handleOpenBell,
    handleSelectStep,
    handleSelectTemple,
    handleOpenSignature,
    handleSignatureGoSteps,
  };
}

export type TempleIslandController = ReturnType<typeof useTempleIslandController>;
