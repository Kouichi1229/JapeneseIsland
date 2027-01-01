"use client";

/**
 * 古寺參拜與 108 除夜鐘的 UI 狀態封裝（施工單 2/3）。
 *
 * 頁面只呼叫這裡的動作：切換神佛模式、跳轉五步、演出 3D 禮儀動作、
 * 作答／親手敲鐘、領取御朱印與金幣。規則全部在 `../engine/` 的純函式裡，
 * 這裡只負責把新狀態寫回 React state 並播放鐘聲。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  TEMPLE_GOSHUIN_REWARD_COINS,
  templeStep,
  type TempleGestureId,
  type TempleStepId,
} from "@/data/culture/templePilgrimage";
import { playTempleBellTone } from "../audio/templeBellTone";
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
import { templeGestureMillis } from "../engine/templeGesture";
import {
  completeTempleStep,
  nextTempleStep,
  templePilgrimageComplete,
  templeStepState,
  type WorshipMode,
} from "../engine/templeWorshipMode";

export interface TempleGestureCue {
  id: TempleGestureId;
  token: number;
}

export interface TempleWorshipApi {
  /** 目前站在哪一區（由 3D 步行控制器回報）。 */
  mode: WorshipMode;
  currentStep: TempleStepId;
  completedSteps: TempleStepId[];
  goshuinOwned: boolean;
  stepOpen: boolean;
  bellOpen: boolean;
  bellState: TempleBellQuestState;
  gesture: TempleGestureCue | null;
  gesturePlaying: boolean;
  /** 點步驟時遞增：3D 場景把角色帶到該地標前。 */
  teleport: { step: TempleStepId; key: number } | null;
  handleZoneChange: (mode: WorshipMode) => void;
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
  claimGoshuin: () => void;
}

export function useTempleWorship({
  addCoins,
}: {
  /** 由頁面注入的加幣函式（沿用既有 `jli-progress` 金幣，不動存檔結構）。 */
  addCoins: (amount: number) => void;
}): TempleWorshipApi {
  const [mode, setMode] = useState<WorshipMode>("shrine");
  const [currentStep, setCurrentStep] = useState<TempleStepId>("sanmon");
  const [completedSteps, setCompletedSteps] = useState<TempleStepId[]>([]);
  const [goshuinOwned, setGoshuinOwned] = useState(false);
  const [stepOpen, setStepOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [bellState, setBellState] = useState<TempleBellQuestState>(createTempleBellQuestState);
  const [gesture, setGesture] = useState<TempleGestureCue | null>(null);
  const [gesturePlaying, setGesturePlaying] = useState(false);
  const [teleport, setTeleport] = useState<{ step: TempleStepId; key: number } | null>(null);
  const teleportKey = useRef(0);
  const gestureTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (gestureTimer.current !== null) window.clearTimeout(gestureTimer.current);
  }, []);

  /** 走進古寺領土就自動切到下一步，走回神社則把面板交還鳥居動線。 */
  const handleZoneChange = useCallback((next: WorshipMode) => {
    setMode(next);
    if (next !== "temple") return;
    const pending = nextTempleStep(completedSteps);
    if (pending) setCurrentStep((previous) => (templeStepState(previous, completedSteps) === "done" ? pending : previous));
  }, [completedSteps]);

  const travelTo = useCallback((stepId: TempleStepId) => {
    teleportKey.current += 1;
    setTeleport({ step: stepId, key: teleportKey.current });
  }, []);

  const selectStep = useCallback((stepId: TempleStepId) => {
    if (templeStepState(stepId, completedSteps) === "locked") return;
    setCurrentStep(stepId);
    travelTo(stepId);
    setBellOpen(false);
    setStepOpen(true);
  }, [completedSteps, travelTo]);

  const closeStep = useCallback(() => setStepOpen(false), []);

  /** 演出 3D 禮儀動作：山門鞠躬、常香爐撥煙、撞鐘、大本堂合掌或領印。 */
  const performGesture = useCallback(() => {
    const gestureId = templeStep(currentStep).gesture;
    setGesture((previous) => ({ id: gestureId, token: (previous?.token ?? 0) + 1 }));
    setGesturePlaying(true);
    if (gestureTimer.current !== null) window.clearTimeout(gestureTimer.current);
    gestureTimer.current = window.setTimeout(() => setGesturePlaying(false), templeGestureMillis(gestureId));
  }, [currentStep]);

  const nextStep = useCallback(() => {
    const advanced = completeTempleStep(completedSteps, currentStep);
    setCompletedSteps(advanced);
    const pending = nextTempleStep(advanced);
    setStepOpen(false);
    if (!pending) return;
    setCurrentStep(pending);
    travelTo(pending);
  }, [completedSteps, currentStep, travelTo]);

  const openBell = useCallback(() => {
    setStepOpen(false);
    setBellOpen(true);
  }, []);

  /** 關掉鐘樓面板：只要敲過一次鐘，第三步就算完成，動線自動往下走。 */
  const closeBell = useCallback(() => {
    setBellOpen(false);
    if (bellState.strikeToken === 0) return;
    setCompletedSteps((steps) => completeTempleStep(steps, "bellTower"));
  }, [bellState.strikeToken]);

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
   * 納經所：走到第五步（前四步都完成）就能向僧侶領御朱印與旅行金幣。
   * 領完即補上第五步，動線五格全亮。
   */
  const claimGoshuin = useCallback(() => {
    if (goshuinOwned) return;
    const atNokyosho = templeStepState("nokyosho", completedSteps) === "current";
    if (!atNokyosho && !templePilgrimageComplete(completedSteps)) {
      // 前四步還沒走完：先帶玩家到納經所，面板會標示還缺哪幾步。
      selectStep("nokyosho");
      return;
    }
    setGoshuinOwned(true);
    addCoins(TEMPLE_GOSHUIN_REWARD_COINS);
    setCompletedSteps(completeTempleStep(completedSteps, "nokyosho"));
    setGesture((previous) => ({ id: "receiveSeal", token: (previous?.token ?? 0) + 1 }));
    setStepOpen(false);
  }, [addCoins, completedSteps, goshuinOwned, selectStep]);

  return {
    mode,
    currentStep,
    completedSteps,
    goshuinOwned,
    stepOpen,
    bellOpen,
    bellState,
    gesture,
    gesturePlaying,
    teleport,
    handleZoneChange,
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
  };
}
