"use client";

/**
 * 抹茶小遊戲的流程控制器。
 *
 * 只負責狀態機、計時與輸入事件；畫面拆到 `./matcha/`：
 * - 純資料與常數：`matchaGameData`、`matchaGeometry`、`three/matchaSceneGeometry`
 * - 2D 備援畫布：`MatchaBowlSvg`
 * - 3D 料理台：`three/MatchaStage3D`
 * - 各步驟面板：`MatchaPowderPanel`、`MatchaWaterPanel`、`MatchaWhiskPanel`、`MatchaDonePanel`
 *
 * 對外介面（props 與匯出位置）維持不變，`MatchaWorkshop` 不需修改。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  MATCHA_WHISK_TARGET_STROKES,
  createWhiskMotion,
  resetWhiskMotion,
  sampleWhiskMotion,
  whiskMotionIntensity,
  whiskMotionProgress,
} from "@/features/culture/crafts/matchaWhisk";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { useMobileAutoCenter } from "@/hooks/useMobileAutoCenter";
import { useI18n } from "@/i18n";
import { useCraftFeedback } from "./craftFeedback";
import { clamp, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";
import { detectWebGL, useIsMobile, stagePoint } from "./matcha/matchaEnvironment";
import {
  BOWL_VIEW,
  POWDER_TARGET,
  STEPS,
  WATER_POUR_MS,
  type GlStatus,
  type MatchaStep,
} from "./matcha/matchaGameData";
import type { MatchaCanvasHandlers } from "./matcha/MatchaBowlSvg";
import { MatchaDonePanel } from "./matcha/MatchaDonePanel";
import { MatchaPowderPanel } from "./matcha/MatchaPowderPanel";
import type { MatchaStageProps } from "./matcha/MatchaStage";
import { MatchaWaterPanel } from "./matcha/MatchaWaterPanel";
import { MatchaWhiskPanel } from "./matcha/MatchaWhiskPanel";

export interface MatchaWhiskGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function MatchaWhiskGame({ craft, onFinished }: MatchaWhiskGameProps) {
  const { t } = useI18n();
  const { bursts, burst } = useCraftFeedback();
  const mobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMobileAutoCenter(rootRef, mobile);
  const [step, setStep] = useState<MatchaStep>("powder");
  const [motes, setMotes] = useState<Point[]>([]);
  const [waterLevel, setWaterLevel] = useState(0);
  const [pouring, setPouring] = useState(false);
  const [powdering, setPowdering] = useState(false);
  const [whisking, setWhisking] = useState(false);
  const [strokes, setStrokes] = useState(0);
  const [progress, setProgress] = useState(0);
  const [intensity, setIntensity] = useState(0);
  const [chasen, setChasen] = useState<Point>({ x: 100, y: 96 });
  const [tilt, setTilt] = useState(0);
  const [glStatus, setGlStatus] = useState<GlStatus>("checking");
  const [canvasFailed, setCanvasFailed] = useState(false);

  const motesRef = useRef<Point[]>([]);
  const lastMoteRef = useRef<Point | null>(null);
  const powderingRef = useRef(false);
  const waterLevelRef = useRef(0);
  const pouringRef = useRef(false);
  const pourNotifiedRef = useRef(false);
  const motionRef = useRef(createWhiskMotion());
  const whiskingRef = useRef(false);
  const lastBurstStrokeRef = useRef(0);
  const foamBurstRef = useRef(0);

  useEffect(() => {
    setGlStatus(detectWebGL() ? "ok" : "unsupported");
  }, []);

  useEffect(() => {
    if (step !== "water") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      if (pouringRef.current && waterLevelRef.current < 1) {
        waterLevelRef.current = Math.min(1, waterLevelRef.current + delta / WATER_POUR_MS);
        setWaterLevel(waterLevelRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (step !== "powder" || motes.length < POWDER_TARGET) return;
    powderingRef.current = false;
    setPowdering(false);
    setStep("water");
    burst("ふんわり…", { x: 50, y: 44, tone: "matcha", hapticMs: 20 });
    playDangoChime();
  }, [burst, motes, step]);

  useEffect(() => {
    if (step !== "water" || waterLevel < 1) return;
    pouringRef.current = false;
    setPouring(false);
    setStep("whisk");
    burst("こぽこぽ…", { x: 50, y: 52, tone: "matcha", hapticMs: 25 });
    playDangoChime();
  }, [burst, step, waterLevel]);

  useEffect(() => {
    if (step !== "whisk" || strokes < MATCHA_WHISK_TARGET_STROKES) return;
    whiskingRef.current = false;
    setWhisking(false);
    setTilt(0);
    setStep("done");
    burst("ふわふわ！", { x: 50, y: 38, tone: "matcha", hapticMs: 40 });
    playKarutaVictory();
  }, [burst, step, strokes]);

  useEffect(() => {
    if (step !== "whisk") return;
    const milestone = progress >= 0.82 ? 0.82 : progress >= 0.5 ? 0.5 : 0;
    if (milestone > foamBurstRef.current) {
      foamBurstRef.current = milestone;
      burst(milestone >= 0.82 ? "ふわふわ！" : "もこもこ…", {
        x: milestone >= 0.82 ? 74 : 26,
        y: milestone >= 0.82 ? 32 : 62,
        tone: "matcha",
        hapticMs: 18,
      });
    }
  }, [burst, progress, step]);

  const addPowder = useCallback((point: Point) => {
    if (motesRef.current.length >= POWDER_TARGET) return;
    const last = lastMoteRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 9) return;
    lastMoteRef.current = point;
    const next = [...motesRef.current, point];
    motesRef.current = next;
    setMotes(next);
    playBeatHit(1 + (next.length % 3));
    if (next.length % 3 === 0) {
      const percent = toPercent(point, BOWL_VIEW);
      burst("サラサラ…", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 15 });
    }
  }, [burst]);

  const beginPowder = useCallback((point: Point) => {
    powderingRef.current = true;
    setPowdering(true);
    addPowder(point);
  }, [addPowder]);

  const endPowder = useCallback(() => {
    powderingRef.current = false;
    setPowdering(false);
  }, []);

  const beginWater = useCallback(() => {
    pouringRef.current = true;
    setPouring(true);
    playIslandTap();
    if (!pourNotifiedRef.current) {
      pourNotifiedRef.current = true;
      burst("トポトポ…", { x: 50, y: 42, tone: "matcha", hapticMs: 20 });
    }
  }, [burst]);

  const endWater = useCallback(() => {
    pouringRef.current = false;
    setPouring(false);
  }, []);

  const beginWhisk = useCallback((point: Point) => {
    whiskingRef.current = true;
    setWhisking(true);
    setChasen(point);
    motionRef.current = resetWhiskMotion(motionRef.current);
    motionRef.current = sampleWhiskMotion(motionRef.current, { ...point, t: performance.now() });
    playIslandTap();
  }, []);

  const moveWhisk = useCallback((point: Point) => {
    setChasen(point);
    if (!whiskingRef.current) return;
    const previous = motionRef.current;
    const next = sampleWhiskMotion(previous, { ...point, t: performance.now() });
    motionRef.current = next;
    setIntensity(whiskMotionIntensity(next));
    setTilt(clamp(next.velocityX * 40, -20, 20));
    if (next.strokes === previous.strokes) return;
    setStrokes(next.strokes);
    setProgress(whiskMotionProgress(next));
    if (next.strokes % 6 === 0 && next.strokes !== lastBurstStrokeRef.current) {
      lastBurstStrokeRef.current = next.strokes;
      const percent = toPercent(point, BOWL_VIEW);
      burst("シャカシャカ！", { x: percent.x, y: percent.y, tone: "matcha", hapticMs: 30 });
      playBeatHit(1 + Math.min(3, Math.floor(next.strokes / 6)));
    }
  }, [burst]);

  const endWhisk = useCallback(() => {
    whiskingRef.current = false;
    setWhisking(false);
    setTilt(0);
  }, []);

  const handlePowderDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!powderingRef.current) return;
    addPowder(svgPoint(event, BOWL_VIEW));
  };

  const handlePowderUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endPowder();
  };

  const handleWaterDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginWater();
  };

  const handleWaterMove = () => {
    if (pouringRef.current) setPouring(true);
  };

  const handleWaterUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endWater();
  };

  const handleWhiskDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginWhisk(svgPoint(event, BOWL_VIEW));
  };

  const handleWhiskMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    moveWhisk(svgPoint(event, BOWL_VIEW));
  };

  const handleWhiskUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endWhisk();
  };

  const handleStageDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = stagePoint(event);
    if (step === "powder") beginPowder(point);
    else if (step === "water") beginWater();
    else if (step === "whisk") beginWhisk(point);
  };

  const handleStageMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const point = stagePoint(event);
    if (step === "powder") {
      if (powderingRef.current) addPowder(point);
    } else if (step === "whisk") {
      moveWhisk(point);
    }
  };

  const handleStageUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (step === "powder") endPowder();
    else if (step === "water") endWater();
    else if (step === "whisk") endWhisk();
  };

  const use3d = glStatus === "ok" && !canvasFailed;
  const showFallbackNote = glStatus === "unsupported" || canvasFailed;

  const handleCanvasError = useCallback(() => setCanvasFailed(true), []);
  const finishGame = () => { playUiClick(); onFinished(); };

  const handlers: MatchaCanvasHandlers = {
    powder: { down: handlePowderDown, move: handlePowderMove, up: handlePowderUp },
    water: { down: handleWaterDown, move: handleWaterMove, up: handleWaterUp },
    whisk: { down: handleWhiskDown, move: handleWhiskMove, up: handleWhiskUp },
  };

  const stage: MatchaStageProps = {
    step,
    glStatus,
    use3d,
    powderCount: motes.length,
    powdering,
    waterLevel,
    pouring,
    progress,
    intensity,
    whisking,
    tilt,
    chasen,
    motes,
    bursts,
    handlers,
    onPointerDown: handleStageDown,
    onPointerMove: handleStageMove,
    onPointerUp: handleStageUp,
    onCanvasError: handleCanvasError,
  };

  return <div ref={rootRef} className="matcha-game">
    <ol className="craft-step-track" aria-label={t("抹茶點茶步驟")}>
      {STEPS.map((entry) => <li
        key={entry.id}
        className={entry.id === step ? "is-current" : STEPS.findIndex((item) => item.id === step) > STEPS.findIndex((item) => item.id === entry.id) ? "is-done" : ""}
      >{entry.label}</li>)}
    </ol>

    {step === "powder" && <MatchaPowderPanel stage={stage} showFallbackNote={showFallbackNote} />}
    {step === "water" && <MatchaWaterPanel stage={stage} showFallbackNote={showFallbackNote} />}
    {step === "whisk" && <MatchaWhiskPanel stage={stage} strokes={strokes} showFallbackNote={showFallbackNote} />}
    {step === "done" && <MatchaDonePanel stage={stage} craft={craft} showFallbackNote={showFallbackNote} onFinish={finishGame} />}
  </div>;
}
