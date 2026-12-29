"use client";

/**
 * 和菓子小遊戲的流程控制器。
 *
 * 只負責狀態機、計時與輸入事件；畫面拆到 `./wagashi/`：
 * - 純資料與常數：`wagashiGameData`、`wagashiGeometry`、`wagashiSceneGeometry`
 * - 2D 備援畫布：`WagashiCanvas`
 * - 3D 和菓子台：`three/WagashiStage3D`
 * - 各步驟面板：`WagashiSeasonPanel`、`WagashiShapePanel`、`WagashiPressPanel`、`WagashiGoldPanel`、`WagashiDonePanel`
 *
 * 對外介面（props 與匯出位置）維持不變，`WagashiWorkshop` 不需修改。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  WAGASHI_GOLD_TARGET,
  WAGASHI_PRESS_MIN_LENGTH,
  accumulateWagashiKnead,
  addWagashiPress,
  createWagashiState,
  getWagashiSeason,
  isWagashiComplete,
  isWagashiShaped,
  placeWagashiGold,
  wagashiKneadProgress,
  type WagashiSeasonId,
  type WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { useMobileAutoCenter } from "@/hooks/useMobileAutoCenter";
import { useI18n } from "@/i18n";
import { useCraftFeedback } from "./craftFeedback";
import { clamp, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";
import { detectWebGL, useIsMobile } from "./wagashi/wagashiEnvironment";
import { angleOf, shortestAngleDelta } from "./wagashi/wagashiGeometry";
import {
  EMPTY_GOLD,
  EMPTY_STROKES,
  PRESS_START_RADIUS,
  STEP_LABELS,
  STEP_ORDER,
  WAGASHI_VIEW,
  WEBGL_FALLBACK_NOTE,
  type GlStatus,
  type WagashiStep,
} from "./wagashi/wagashiGameData";
import { WagashiDonePanel } from "./wagashi/WagashiDonePanel";
import { WagashiGoldPanel } from "./wagashi/WagashiGoldPanel";
import { WagashiPressPanel } from "./wagashi/WagashiPressPanel";
import { WagashiSeasonPanel } from "./wagashi/WagashiSeasonPanel";
import { WagashiShapePanel } from "./wagashi/WagashiShapePanel";

export interface WagashiSculptGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function WagashiSculptGame({ craft, onFinished }: WagashiSculptGameProps) {
  const { t } = useI18n();
  const { bursts, burst } = useCraftFeedback();
  const mobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMobileAutoCenter(rootRef, mobile);
  const [step, setStep] = useState<WagashiStep>("season");
  const [state, setState] = useState<WagashiState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [kneadPoint, setKneadPoint] = useState<Point | null>(null);
  const [pressPreview, setPressPreview] = useState<{ angle: number; length: number } | null>(null);
  const [pressPoint, setPressPoint] = useState<Point | null>(null);
  const [previewSeasonId, setPreviewSeasonId] = useState<WagashiSeasonId>("spring");
  const [glStatus, setGlStatus] = useState<GlStatus>("checking");
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [turntableDeg, setTurntableDeg] = useState(0);
  const [pressing, setPressing] = useState(false);

  const kneadingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const kneadBurstRef = useRef(0);
  const pressingRef = useRef(false);
  const pressPreviewRef = useRef<{ angle: number; length: number } | null>(null);
  const lastGoldPointRef = useRef<Point | null>(null);

  const season = state ? getWagashiSeason(state.seasonId) : null;
  const previewSeason = getWagashiSeason(state?.seasonId ?? previewSeasonId);
  const kneadProgress = state ? wagashiKneadProgress(state) : 0;
  const kneadAngle = state?.kneadAngle ?? 0;
  const pressStrokes = state?.pressStrokes ?? EMPTY_STROKES;
  const goldPlacements = state?.goldPlacements ?? EMPTY_GOLD;
  const use3d = glStatus === "ok" && !canvasFailed;
  const tutorialActive = step === "press" && pressStrokes.length === 0 && !pressing;
  // 2D 備援沒有木盤旋轉，角度一律以畫面座標為準。
  const turnOffset = use3d ? turntableDeg : 0;

  useEffect(() => {
    setGlStatus(detectWebGL() ? "ok" : "unsupported");
  }, []);

  useEffect(() => {
    if (!state || step !== "shape") return;
    const milestone = Math.floor(state.kneadTurns * 2);
    if (milestone <= kneadBurstRef.current) return;
    kneadBurstRef.current = milestone;
    burst("コロコロ…", { x: 50, y: 48, tone: "ink", hapticMs: 18 });
    playBeatHit(1 + Math.min(3, milestone));
  }, [burst, state, step]);

  useEffect(() => {
    if (!state || step !== "shape" || !isWagashiShaped(state)) return;
    setStep("press");
    burst("まんまる！", { x: 50, y: 46, tone: "ink", hapticMs: 30 });
    playDangoChime();
  }, [burst, state, step]);

  useEffect(() => {
    if (!state || step !== "gold" || !isWagashiComplete(state)) return;
    setStep("done");
    burst("キラキラ！", { x: 50, y: 38, tone: "gold", hapticMs: 30 });
    playKarutaVictory();
  }, [burst, state, step]);

  const chooseSeason = (seasonId: WagashiSeasonId) => {
    setPreviewSeasonId(seasonId);
    setState(createWagashiState(seasonId));
    setStep("shape");
    setNotice(null);
    kneadBurstRef.current = 0;
    playIslandTap();
  };

  const handleKneadDown = (event: ReactPointerEvent<Element>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    kneadingRef.current = true;
    lastAngleRef.current = angleOf(point);
    setKneadPoint(point);
    playIslandTap();
  };

  const handleKneadMove = (event: ReactPointerEvent<Element>) => {
    if (!kneadingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    setKneadPoint(point);
    const current = angleOf(point);
    const delta = shortestAngleDelta(current, lastAngleRef.current);
    lastAngleRef.current = current;
    const radians = (delta * Math.PI) / 180;
    setState((value) => (value ? accumulateWagashiKnead(value, radians) : value));
  };

  const handleKneadUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    kneadingRef.current = false;
  };

  const handlePressDown = (event: ReactPointerEvent<Element>) => {
    const point = svgPoint(event, WAGASHI_VIEW);
    const distance = Math.hypot(point.x - 100, point.y - 100);
    if (distance > PRESS_START_RADIUS) {
      setNotice(t("請從和菓子的中心往外劃，像用三角棒壓出花瓣。"));
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    pressingRef.current = true;
    setPressing(true);
    pressPreviewRef.current = { angle: angleOf(point) + turnOffset, length: 0 };
    setPressPreview(pressPreviewRef.current);
    setPressPoint(point);
    setNotice(null);
    playIslandTap();
  };

  const handlePressMove = (event: ReactPointerEvent<Element>) => {
    if (!pressingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const angle = angleOf(point) + turnOffset;
    const length = clamp(Math.hypot(point.x - 100, point.y - 100) / 56, 0, 1);
    pressPreviewRef.current = { angle, length };
    setPressPreview({ angle, length });
    setPressPoint(point);
  };

  const handlePressUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pressingRef.current = false;
    setPressing(false);
    const preview = pressPreviewRef.current;
    pressPreviewRef.current = null;
    setPressPreview(null);
    setPressPoint(null);
    if (!preview || preview.length < WAGASHI_PRESS_MIN_LENGTH) return;
    setState((value) => (value ? addWagashiPress(value, preview.angle, preview.length) : value));
    const screenAngle = preview.angle - turnOffset;
    const percent = toPercent(
      { x: 100 + Math.cos((screenAngle * Math.PI) / 180) * preview.length * 56, y: 100 + Math.sin((screenAngle * Math.PI) / 180) * preview.length * 56 },
      WAGASHI_VIEW,
    );
    burst("スーッ…", { x: percent.x, y: percent.y, tone: "ink", hapticMs: 30 });
    playUiClick();
  };

  const handleTurnBoard = () => {
    setTurntableDeg((value) => (value + 72) % 360);
    playUiClick();
  };

  const handleGoldDown = (event: ReactPointerEvent<Element>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldMove = (event: ReactPointerEvent<Element>) => {
    if (event.buttons === 0 && event.pointerType === "mouse") return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const last = lastGoldPointRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 16) return;
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldUp = (event: ReactPointerEvent<Element>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    lastGoldPointRef.current = null;
  };

  const placeGold = (point: Point) => {
    if (!state || state.goldPlacements.length >= WAGASHI_GOLD_TARGET) return;
    setState((value) => {
      if (!value || value.goldPlacements.length >= WAGASHI_GOLD_TARGET) return value;
      return placeWagashiGold(value, point);
    });
    const percent = toPercent(point, WAGASHI_VIEW);
    burst("キラッ！", { x: percent.x, y: percent.y, tone: "gold", hapticMs: 25 });
    playDangoChime();
  };

  const handleCanvasError = useCallback(() => setCanvasFailed(true), []);
  const goToGold = () => { setStep("gold"); setNotice(null); playUiClick(); };
  const resetPress = () => { setState((value) => (value ? { ...value, pressStrokes: [] } : value)); playUiClick(); };
  const finishGame = () => { playUiClick(); onFinished(); };

  const stepIndex = STEP_ORDER.indexOf(step);

  return <div ref={rootRef} className="wagashi-game">
    <ol className="craft-step-track" aria-label={t("和菓子步驟")}>
      {STEP_LABELS.map((label, index) => <li
        key={label}
        className={index === stepIndex ? "is-current" : stepIndex > index ? "is-done" : ""}
      >{label}</li>)}
    </ol>

    {step === "season" && <WagashiSeasonPanel
      glStatus={glStatus}
      use3d={use3d}
      previewSeason={previewSeason}
      onPreviewSeason={setPreviewSeasonId}
      onChooseSeason={chooseSeason}
      onCanvasError={handleCanvasError}
    />}

    {step === "shape" && season && state && <WagashiShapePanel
      season={season}
      state={state}
      glStatus={glStatus}
      use3d={use3d}
      kneadProgress={kneadProgress}
      kneadAngle={kneadAngle}
      pressStrokes={pressStrokes}
      goldPlacements={goldPlacements}
      kneadPoint={kneadPoint}
      bursts={bursts}
      handlers={{
        onPointerDown: handleKneadDown,
        onPointerMove: handleKneadMove,
        onPointerUp: handleKneadUp,
        onPointerCancel: handleKneadUp,
      }}
      onPointerDown={handleKneadDown}
      onPointerMove={handleKneadMove}
      onPointerUp={handleKneadUp}
      onCanvasError={handleCanvasError}
    />}

    {step === "press" && season && state && <WagashiPressPanel
      season={season}
      state={state}
      glStatus={glStatus}
      use3d={use3d}
      kneadProgress={kneadProgress}
      kneadAngle={kneadAngle}
      pressStrokes={pressStrokes}
      pressPreview={pressPreview}
      goldPlacements={goldPlacements}
      turntableDeg={turntableDeg}
      tutorialActive={tutorialActive}
      pressPoint={pressPoint}
      notice={notice}
      bursts={bursts}
      handlers={{
        onPointerDown: handlePressDown,
        onPointerMove: handlePressMove,
        onPointerUp: handlePressUp,
        onPointerCancel: handlePressUp,
      }}
      onPointerDown={handlePressDown}
      onPointerMove={handlePressMove}
      onPointerUp={handlePressUp}
      onTurn={handleTurnBoard}
      onNext={goToGold}
      onReset={resetPress}
      onCanvasError={handleCanvasError}
    />}

    {step === "gold" && season && state && <WagashiGoldPanel
      season={season}
      state={state}
      glStatus={glStatus}
      use3d={use3d}
      kneadProgress={kneadProgress}
      kneadAngle={kneadAngle}
      pressStrokes={pressStrokes}
      goldPlacements={goldPlacements}
      turntableDeg={turntableDeg}
      bursts={bursts}
      handlers={{
        onPointerDown: handleGoldDown,
        onPointerMove: handleGoldMove,
        onPointerUp: handleGoldUp,
        onPointerCancel: handleGoldUp,
      }}
      onPointerDown={handleGoldDown}
      onPointerMove={handleGoldMove}
      onPointerUp={handleGoldUp}
      onCanvasError={handleCanvasError}
    />}

    {step === "done" && season && state && <WagashiDonePanel
      season={season}
      state={state}
      craft={craft}
      glStatus={glStatus}
      use3d={use3d}
      kneadProgress={kneadProgress}
      kneadAngle={kneadAngle}
      pressStrokes={pressStrokes}
      goldPlacements={goldPlacements}
      turntableDeg={turntableDeg}
      bursts={bursts}
      onFinish={finishGame}
      onCanvasError={handleCanvasError}
    />}

    {(glStatus === "unsupported" || canvasFailed) && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
  </div>;
}
