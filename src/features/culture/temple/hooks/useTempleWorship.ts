"use client";

/**
 * 古寺參拜、108 除夜鐘與四大古剎御朱印的 UI 狀態封裝（施工單 2/3＋3/3）。
 *
 * 頁面只呼叫這裡的動作：切換神佛模式、選擇參拜的古剎、跳轉五步、
 * 演出 3D 禮儀動作、作答／親手敲鐘、在納經所領印與領取除夜百八鐘紀念印。
 * 規則全部在 `../engine/` 的純函式裡，這裡只負責把新狀態寫回 React state、
 * 播放鐘聲，並經由注入的 `collectTempleGoshuin` 把御朱印寫進冒險者護照。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_TEMPLE_GOSHUIN_ID,
  templeGoshuinItem,
  type TempleGoshuinId,
  type TempleGoshuinItem,
} from "@/data/culture/templeGoshuin";
import {
  TEMPLE_GOSHUIN_REWARD_COINS,
  templeStep,
  type TempleGestureId,
  type TempleStepId,
} from "@/data/culture/templePilgrimage";
import { playTempleBellTone, primeTempleBellRecording } from "../audio/templeBellTone";
import {
  advanceTempleBellQuestion,
  answerTempleBellQuestion,
  claimTempleBellHandReward,
  createTempleBellQuestState,
  setTempleBellMode,
  strikeTempleBellByHand,
  strikeTempleBellFinal,
  type TempleBellMode,
  type TempleBellQuestState,
} from "../engine/templeBellQuest";
import {
  joyaSealClaimable,
  templeGoshuinOwned,
  templeSealClaimable,
} from "../engine/templeGoshuinCollection";
import { templeGestureFocusMillis } from "../engine/templeGesture";
import {
  completeTempleStep,
  nextTempleStep,
  templeStepAdvance,
  templeStepAdvanceable,
  templeStepState,
} from "../engine/templeWorshipMode";

export interface TempleGestureCue {
  id: TempleGestureId;
  token: number;
}

export interface TempleGoshuinClaimResult {
  ok: boolean;
  reason?: string;
}

export interface TempleWorshipApi {
  currentStep: TempleStepId;
  completedSteps: TempleStepId[];
  /** 目前參拜的古剎（大本堂掛牌與納經所都會顯示這座古剎的名稱）。 */
  selectedTempleId: TempleGoshuinId;
  selectedTemple: TempleGoshuinItem;
  /** 這座古剎的御朱印是否已收進冒險者護照。 */
  goshuinOwned: boolean;
  /** 領印彈窗目前顯示哪一款御朱印（null 代表關閉）。 */
  sealTempleId: TempleGoshuinId | null;
  /** 剛剛在納經所／鐘樓領到印（彈窗顯示祝賀訊息）。 */
  sealJustClaimed: boolean;
  joyaOwned: boolean;
  joyaClaimable: boolean;
  stepOpen: boolean;
  bellOpen: boolean;
  bellState: TempleBellQuestState;
  gesture: TempleGestureCue | null;
  gesturePlaying: boolean;
  /** 動作特寫視窗：true 時步驟彈窗暫時收合、鏡頭拉近到角色正面，演出完自動復原。 */
  gestureFocus: boolean;
  /**
   * 當前步驟是否可以按「下一步 →」推進。
   *
   * 3D 禮儀動作演完的同一幀就會被解除鎖定（`gesturePlaying = false`）並回到 true，
   * 因此動畫結束後「下一步 →」永遠可以點；只有五步全部完成時才為 false。
   */
  stepAdvanceable: boolean;
  /** 點步驟時遞增：3D 場景把角色帶到該地標前。 */
  teleport: { step: TempleStepId; key: number } | null;
  selectTemple: (id: TempleGoshuinId) => void;
  selectStep: (stepId: TempleStepId) => void;
  closeStep: () => void;
  performGesture: () => void;
  nextStep: () => void;
  openBell: () => void;
  closeBell: () => void;
  answerBell: (optionId: string) => void;
  advanceBell: () => void;
  finalStrike: () => void;
  handStrike: () => void;
  changeBellMode: (mode: TempleBellMode) => void;
  /** 納經所領印：寫入護照後打開御朱印彈窗。 */
  claimGoshuin: () => Promise<TempleGoshuinClaimResult>;
  /** 領取「除夜百八鐘・心願成就」特別紀念印。 */
  claimJoyaSeal: () => Promise<TempleGoshuinClaimResult>;
  /** 圖鑑點「預覽御朱印」時直接打開彈窗（不寫入護照）。 */
  openSealPreview: (id: TempleGoshuinId) => void;
  closeSeal: () => void;
}

const NO_STEPS: TempleStepId[] = [];

export function useTempleWorship({
  addCoins,
  collectedGoshuinIds = [],
  collectTempleGoshuin,
}: {
  /** 由頁面注入的加幣函式（沿用既有 `jli-progress` 金幣，不動存檔結構）。 */
  addCoins: (amount: number) => void;
  /** 冒險者護照既有的御朱印紀錄 ID（收藏狀態唯一來源）。 */
  collectedGoshuinIds?: Iterable<string>;
  /** 由文化進度 hook 注入的護照寫入函式。 */
  collectTempleGoshuin: (id: TempleGoshuinId) => Promise<TempleGoshuinClaimResult>;
}): TempleWorshipApi {
  const [selectedTempleId, setSelectedTempleId] = useState<TempleGoshuinId>(DEFAULT_TEMPLE_GOSHUIN_ID);
  /** 五步進度依古剎分開記錄：換一座古剎就從山門重新走一次。 */
  const [stepProgress, setStepProgress] = useState<Record<string, TempleStepId[]>>({});
  const [currentStep, setCurrentStep] = useState<TempleStepId>("sanmon");
  const [sealTempleId, setSealTempleId] = useState<TempleGoshuinId | null>(null);
  const [sealJustClaimed, setSealJustClaimed] = useState(false);
  const [stepOpen, setStepOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [bellState, setBellState] = useState<TempleBellQuestState>(createTempleBellQuestState);
  const [gesture, setGesture] = useState<TempleGestureCue | null>(null);
  const [gesturePlaying, setGesturePlaying] = useState(false);
  const [gestureFocus, setGestureFocus] = useState(false);
  const [teleport, setTeleport] = useState<{ step: TempleStepId; key: number } | null>(null);
  const teleportKey = useRef(0);
  const gestureTimer = useRef<number | null>(null);
  /** 演出前步驟彈窗是否開著：演完要把彈窗原樣放回來，玩家才能接著按「下一步 →」。 */
  const stepOpenBeforeGesture = useRef(false);

  const completedSteps = stepProgress[selectedTempleId] ?? NO_STEPS;
  const selectedTemple = templeGoshuinItem(selectedTempleId) ?? templeGoshuinItem(DEFAULT_TEMPLE_GOSHUIN_ID)!;
  const goshuinOwned = templeGoshuinOwned(collectedGoshuinIds, selectedTempleId);
  const joyaOwned = templeGoshuinOwned(collectedGoshuinIds, "joya-108-bell");
  const joyaClaimable = joyaSealClaimable(bellState, collectedGoshuinIds);
  const stepAdvanceable = templeStepAdvanceable(completedSteps);

  // 鐘樓一進場就預載真實青銅鐘聲，第一次敲鐘不必等音檔。
  useEffect(() => {
    primeTempleBellRecording();
    return () => {
      if (gestureTimer.current !== null) window.clearTimeout(gestureTimer.current);
    };
  }, []);

  /**
   * 解除演出鎖定：動作一結束就同步把 `gesturePlaying` 與特寫視窗收回，
   * 並把步驟彈窗放回原位，讓「下一步 →」在同一幀恢復可點。
   * 計時器、場景卸載與換步驟都走這一個出口，不會有殘留的禁用狀態。
   */
  const finishGesture = useCallback(() => {
    if (gestureTimer.current !== null) {
      window.clearTimeout(gestureTimer.current);
      gestureTimer.current = null;
    }
    setGesturePlaying(false);
    setGestureFocus(false);
    // 演出前彈窗是開著的才放回來；放回來後立刻清旗標，避免之後重複開窗。
    if (stepOpenBeforeGesture.current) {
      stepOpenBeforeGesture.current = false;
      setStepOpen(true);
    }
  }, []);

  const updateSteps = useCallback((templeId: string, steps: TempleStepId[]) => {
    setStepProgress((previous) => ({ ...previous, [templeId]: steps }));
  }, []);

  const completeStep = useCallback((stepId: TempleStepId) => {
    setStepProgress((previous) => {
      const steps = previous[selectedTempleId] ?? NO_STEPS;
      return { ...previous, [selectedTempleId]: completeTempleStep(steps, stepId) };
    });
  }, [selectedTempleId]);

  const travelTo = useCallback((stepId: TempleStepId) => {
    teleportKey.current += 1;
    setTeleport({ step: stepId, key: teleportKey.current });
  }, []);

  /** 換一座古剎：進度各自獨立，換過去就從山門重新走一次。 */
  const selectTemple = useCallback((id: TempleGoshuinId) => {
    finishGesture();
    setSelectedTempleId(id);
    setCurrentStep(nextTempleStep(stepProgress[id] ?? NO_STEPS) ?? "sanmon");
    setStepOpen(false);
    setBellOpen(false);
  }, [finishGesture, stepProgress]);

  const selectStep = useCallback((stepId: TempleStepId) => {
    if (templeStepState(stepId, completedSteps) === "locked") return;
    // 換步驟時先把上一個動作的鎖定收乾淨，避免演出狀態跨步驟殘留。
    finishGesture();
    setCurrentStep(stepId);
    travelTo(stepId);
    setBellOpen(false);
    setStepOpen(true);
  }, [completedSteps, finishGesture, travelTo]);

  const closeStep = useCallback(() => {
    finishGesture();
    setStepOpen(false);
  }, [finishGesture]);

  /**
   * 演出 3D 禮儀動作：山門鞠躬、常香爐撥煙、撞鐘、大本堂合掌或領印。
   *
   * 演出期間同步打開特寫視窗（`gestureFocus`）：步驟彈窗暫時收合、3D 場景繼續跑，
   * 玩家才看得到角色的完整動作。時間一到就呼叫 `finishGesture()`：同一幀解除
   * `gesturePlaying` 鎖定、把彈窗放回原位，當前步驟維持可前進，
   * 「下一步 →」隨時都能點，流程不會卡死。
   */
  const performGesture = useCallback(() => {
    const gestureId = templeStep(currentStep).gesture;
    stepOpenBeforeGesture.current = stepOpen;
    setGesture((previous) => ({ id: gestureId, token: (previous?.token ?? 0) + 1 }));
    setGesturePlaying(true);
    setGestureFocus(true);
    if (gestureTimer.current !== null) window.clearTimeout(gestureTimer.current);
    gestureTimer.current = window.setTimeout(() => {
      gestureTimer.current = null;
      finishGesture();
    }, templeGestureFocusMillis());
  }, [currentStep, finishGesture, stepOpen]);

  // 保險：任何殘留的演出鎖定（例如切分頁後計時器被凍結）在下一次 render 就會被收回。
  useEffect(() => {
    if (!gesturePlaying) return;
    const failsafe = window.setTimeout(() => finishGesture(), templeGestureFocusMillis() + 400);
    return () => window.clearTimeout(failsafe);
  }, [gesturePlaying, finishGesture]);

  const nextStep = useCallback(() => {
    const advance = templeStepAdvance(completedSteps, currentStep);
    updateSteps(selectedTempleId, advance.completed);
    finishGesture();
    setStepOpen(false);
    if (!advance.next) return;
    setCurrentStep(advance.next);
    travelTo(advance.next);
  }, [completedSteps, currentStep, finishGesture, selectedTempleId, travelTo, updateSteps]);

  const openBell = useCallback(() => {
    finishGesture();
    setStepOpen(false);
    setBellOpen(true);
  }, [finishGesture]);

  /** 關掉鐘樓面板：只要敲過一次鐘，第三步就算完成，動線自動往下走。 */
  const closeBell = useCallback(() => {
    setBellOpen(false);
    if (bellState.strikeToken === 0) return;
    completeStep("bellTower");
  }, [bellState.strikeToken, completeStep]);

  const answerBell = useCallback((optionId: string) => {
    setBellState((previous) => {
      const result = answerTempleBellQuestion(previous, optionId);
      if (result.struck) playTempleBellTone(result.state.awaitingFinalStrike ? 0.95 : 0.8);
      return result.state;
    });
  }, []);

  const advanceBell = useCallback(() => {
    setBellState((previous) => advanceTempleBellQuestion(previous));
  }, []);

  const finalStrike = useCallback(() => {
    setBellState((previous) => {
      if (!previous.awaitingFinalStrike) return previous;
      playTempleBellTone(1);
      return strikeTempleBellFinal(previous);
    });
  }, []);

  const handStrike = useCallback(() => {
    setBellState((previous) => {
      const next = strikeTempleBellByHand(previous);
      playTempleBellTone(Math.min(1, 0.55 + next.handStrikes / 260));
      const reward = claimTempleBellHandReward(next);
      if (reward.coins > 0) addCoins(reward.coins);
      return reward.state;
    });
  }, [addCoins]);

  const changeBellMode = useCallback((next: TempleBellMode) => {
    setBellState((previous) => setTempleBellMode(previous, next));
  }, []);

  /**
   * 納經所：五步都完成就能向僧侶領印。已收藏時改為打開御朱印彈窗重溫；
   * 還沒走完五步就先帶玩家到納經所，面板會標示還缺哪幾步。
   */
  const claimGoshuin = useCallback(async (): Promise<TempleGoshuinClaimResult> => {
    if (goshuinOwned) {
      setSealJustClaimed(false);
      setSealTempleId(selectedTempleId);
      return { ok: true, reason: "already-collected" };
    }
    if (!templeSealClaimable(completedSteps)) {
      selectStep("nokyosho");
      return { ok: false, reason: "pilgrimage-incomplete" };
    }
    const result = await collectTempleGoshuin(selectedTempleId);
    if (!result.ok) return result;
    addCoins(TEMPLE_GOSHUIN_REWARD_COINS);
    completeStep("nokyosho");
    setGesture((previous) => ({ id: "receiveSeal", token: (previous?.token ?? 0) + 1 }));
    setStepOpen(false);
    setSealJustClaimed(true);
    setSealTempleId(selectedTempleId);
    return result;
  }, [addCoins, collectTempleGoshuin, completeStep, completedSteps, goshuinOwned, selectStep, selectedTempleId]);

  /** 除夜百八鐘紀念印：問答敲下第 108 下或親手連敲滿 108 下後可領。 */
  const claimJoyaSeal = useCallback(async (): Promise<TempleGoshuinClaimResult> => {
    if (joyaOwned) {
      setSealJustClaimed(false);
      setSealTempleId("joya-108-bell");
      return { ok: true, reason: "already-collected" };
    }
    if (!joyaSealClaimable(bellState, collectedGoshuinIds)) {
      return { ok: false, reason: "bells-incomplete" };
    }
    const result = await collectTempleGoshuin("joya-108-bell");
    if (!result.ok) return result;
    setSealJustClaimed(true);
    setSealTempleId("joya-108-bell");
    return result;
  }, [bellState, collectTempleGoshuin, collectedGoshuinIds, joyaOwned]);

  const openSealPreview = useCallback((id: TempleGoshuinId) => {
    setSealJustClaimed(false);
    setSealTempleId(id);
  }, []);

  const closeSeal = useCallback(() => {
    setSealJustClaimed(false);
    setSealTempleId(null);
  }, []);

  return useMemo(() => ({
    currentStep,
    completedSteps,
    selectedTempleId,
    selectedTemple,
    goshuinOwned,
    sealTempleId,
    sealJustClaimed,
    joyaOwned,
    joyaClaimable,
    stepOpen,
    bellOpen,
    bellState,
    gesture,
    gesturePlaying,
    gestureFocus,
    stepAdvanceable,
    teleport,
    selectTemple,
    selectStep,
    closeStep,
    performGesture,
    nextStep,
    openBell,
    closeBell,
    answerBell,
    advanceBell,
    finalStrike,
    handStrike,
    changeBellMode,
    claimGoshuin,
    claimJoyaSeal,
    openSealPreview,
    closeSeal,
  }), [
    currentStep, completedSteps, selectedTempleId, selectedTemple, goshuinOwned, sealTempleId,
    sealJustClaimed, joyaOwned, joyaClaimable, stepOpen, bellOpen, bellState, gesture, gesturePlaying,
    gestureFocus, stepAdvanceable, teleport,
    selectTemple, selectStep, closeStep, performGesture, nextStep, openBell,
    closeBell, answerBell, advanceBell, finalStrike, handStrike, changeBellMode, claimGoshuin,
    claimJoyaSeal, openSealPreview, closeSeal,
  ]);
}
