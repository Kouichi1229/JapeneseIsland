"use client";

/**
 * 藍染小遊戲的流程控制器。
 *
 * 只負責狀態機、計時與輸入事件；畫面拆到 `./indigo/`：
 * - 純資料與常數：`indigoGameData`、`indigoClothGeometry`、`indigoPatternGeometry`
 * - 2D 備援畫布：`IndigoTieCanvas`、`IndigoVatCanvas`、`IndigoPatternSvg`
 * - 3D 染坊：`three/IndigoStage3D`
 * - 各步驟面板：`IndigoFoldPanel`、`IndigoTiePanel`、`IndigoDyePanel`、`IndigoRevealPanel`
 *
 * 對外介面（props 與匯出位置）維持不變，`IndigoWorkshop` 不需修改。
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  INDIGO_MAX_BANDS,
  INDIGO_MAX_DYE_MS,
  INDIGO_MIN_DYE_MS,
  buildIndigoPatternFromBands,
  classifyIndigoDye,
  getIndigoFold,
  indigoDyeProgress,
  type IndigoBand,
  type IndigoFoldType,
  type IndigoPattern,
} from "@/features/culture/crafts/indigoDye";
import { playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { useMobileAutoCenter } from "@/hooks/useMobileAutoCenter";
import { useI18n } from "@/i18n";
import { useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, type CraftPoint as Point } from "./craftMath";
import { buildPinchedClothPath } from "./indigo/indigoClothGeometry";
import { detectWebGL, stagePoint, useIsMobile } from "./indigo/indigoEnvironment";
import {
  CLOTH_VIEW,
  DEFAULT_PREVIEW_FOLD,
  DYE_IMMERSE_OFFSET,
  DYE_VIEW,
  INDIGO_STEPS,
  TIE_MIN_DISTANCE,
  WEBGL_FALLBACK_NOTE,
  type IndigoGlStatus,
  type IndigoStep,
} from "./indigo/indigoGameData";
import { IndigoDyePanel } from "./indigo/IndigoDyePanel";
import { IndigoFoldPanel } from "./indigo/IndigoFoldPanel";
import { IndigoRevealPanel } from "./indigo/IndigoRevealPanel";
import { IndigoTiePanel } from "./indigo/IndigoTiePanel";

export interface IndigoDyeGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function IndigoDyeGame({ craft, onFinished }: IndigoDyeGameProps) {
  const { t } = useI18n();
  const { bursts, burst } = useCraftFeedback();
  const mobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMobileAutoCenter(rootRef, mobile);
  const [step, setStep] = useState<IndigoStep>("fold");
  const [foldType, setFoldType] = useState<IndigoFoldType | null>(null);
  const [previewFold, setPreviewFold] = useState<IndigoFoldType>(DEFAULT_PREVIEW_FOLD);
  const [bands, setBands] = useState<IndigoBand[]>([]);
  const [drag, setDrag] = useState<{ start: Point; current: Point } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dyeMs, setDyeMs] = useState(0);
  const [clothOffset, setClothOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pattern, setPattern] = useState<IndigoPattern | null>(null);
  const [glStatus, setGlStatus] = useState<IndigoGlStatus>("checking");
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [droplets, setDroplets] = useState(false);

  const dyeMsRef = useRef(0);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const immersedRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragRef = useRef<{ start: Point; current: Point } | null>(null);
  const holdStartRef = useRef(0);
  const movedRef = useRef(false);
  const dropletTimerRef = useRef<number | null>(null);

  const fold = foldType ? getIndigoFold(foldType) : null;

  useEffect(() => {
    setGlStatus(detectWebGL() ? "ok" : "unsupported");
  }, []);

  useEffect(() => () => {
    if (dropletTimerRef.current !== null) window.clearTimeout(dropletTimerRef.current);
  }, []);

  useEffect(() => {
    if (step !== "dye") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      if (draggingRef.current) {
        // 長按壓入：按住不動 0.22 秒後布塊自動沉入液面，拖曳仍是主要操作。
        if (!movedRef.current && offsetRef.current < DYE_IMMERSE_OFFSET && now - holdStartRef.current > 220) {
          offsetRef.current = Math.min(DYE_IMMERSE_OFFSET, offsetRef.current + delta / 420);
          setClothOffset(offsetRef.current);
          if (offsetRef.current >= DYE_IMMERSE_OFFSET && !immersedRef.current) {
            immersedRef.current = true;
            burst("ジャブン…", { x: 50, y: 64, tone: "ink", hapticMs: 25 });
          }
        }
        if (offsetRef.current >= DYE_IMMERSE_OFFSET && dyeMsRef.current < INDIGO_MAX_DYE_MS) {
          dyeMsRef.current = Math.min(INDIGO_MAX_DYE_MS, dyeMsRef.current + delta);
          setDyeMs(dyeMsRef.current);
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [burst, step]);

  const finishDye = useCallback(() => {
    if (!foldType || step !== "dye") return;
    const elapsed = dyeMsRef.current;
    const level = classifyIndigoDye(elapsed);
    if (!level) {
      dyeMsRef.current = 0;
      offsetRef.current = 0;
      immersedRef.current = false;
      setDyeMs(0);
      setClothOffset(0);
      setDroplets(false);
      setNotice(t("只浸了 {seconds} 秒，布還沒吃色（至少要 {min} 秒）。再拉進染缸一次。", { seconds: (elapsed / 1000).toFixed(1), min: INDIGO_MIN_DYE_MS / 1000 }));
      return;
    }
    setPattern(buildIndigoPatternFromBands(foldType, elapsed, bands));
    setNotice(null);
    setStep("reveal");
    playKarutaVictory();
  }, [bands, foldType, step]);

  useEffect(() => {
    if (step !== "dye" || dyeMs < INDIGO_MAX_DYE_MS) return;
    finishDye();
  }, [dyeMs, finishDye, step]);

  const chooseFold = (next: IndigoFoldType) => {
    setFoldType(next);
    setPreviewFold(next);
    setBands([]);
    setDrag(null);
    setStep("tie");
    setNotice(null);
    playUiClick();
  };

  const beginTie = useCallback((point: Point) => {
    dragRef.current = { start: point, current: point };
    setDrag(dragRef.current);
    playIslandTap();
  }, []);

  const moveTie = useCallback((point: Point) => {
    const current = dragRef.current;
    if (!current) return;
    dragRef.current = { start: current.start, current: point };
    setDrag(dragRef.current);
  }, []);

  const endTie = useCallback(() => {
    const dragState = dragRef.current;
    dragRef.current = null;
    if (!dragState) return;
    const { start, current } = dragState;
    const dx = current.x - start.x;
    const dy = current.y - start.y;
    const distance = Math.hypot(dx, dy);
    setDrag(null);
    if (distance < TIE_MIN_DISTANCE) {
      setNotice(t("再拉長一點，橡皮筋才會緊緊箍住布。"));
      return;
    }
    if (bands.length >= INDIGO_MAX_BANDS) {
      setNotice(t("最多綁 {max} 條橡皮筋，這樣就夠了。", { max: INDIGO_MAX_BANDS }));
      return;
    }
    const mid = { x: (start.x + current.x) / 2, y: (start.y + current.y) / 2 };
    const band: IndigoBand = {
      x: clamp(mid.x / CLOTH_VIEW.w, 0.24, 0.76),
      y: clamp(mid.y / CLOTH_VIEW.h, 0.24, 0.76),
      angle: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
      tension: Math.round(clamp((distance - TIE_MIN_DISTANCE) / 110, 0.25, 1) * 100) / 100,
    };
    setBands((currentBands) => [...currentBands, band]);
    setNotice(null);
    burst("ギュッ！", { x: band.x * 100, y: band.y * 100, tone: "ink", hapticMs: 30 });
    playDangoChime();
  }, [bands.length, burst]);

  const handleTieDown = (event: ReactPointerEvent<SVGPathElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginTie(svgPoint(event, CLOTH_VIEW));
  };

  const handleTieMove = (event: ReactPointerEvent<SVGPathElement>) => {
    moveTie(svgPoint(event, CLOTH_VIEW));
  };

  const handleTieUp = (event: ReactPointerEvent<SVGPathElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endTie();
  };

  const handleStageTieDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginTie(stagePoint(event, CLOTH_VIEW));
  };

  const handleStageTieMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    moveTie(stagePoint(event, CLOTH_VIEW));
  };

  const handleStageTieUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endTie();
  };

  const triggerDroplets = useCallback(() => {
    setDroplets(true);
    if (dropletTimerRef.current !== null) window.clearTimeout(dropletTimerRef.current);
    dropletTimerRef.current = window.setTimeout(() => setDroplets(false), 1500);
  }, []);

  const beginDye = useCallback((point: Point) => {
    dragStartYRef.current = point.y;
    draggingRef.current = true;
    movedRef.current = false;
    holdStartRef.current = performance.now();
    setDragging(true);
    setNotice(null);
    playIslandTap();
  }, []);

  const moveDye = useCallback((point: Point) => {
    if (!draggingRef.current) return;
    const next = clamp((point.y - dragStartYRef.current) / 90, 0, 1);
    if (Math.abs(next - offsetRef.current) > 0.01) movedRef.current = true;
    offsetRef.current = next;
    setClothOffset(next);
    if (next >= DYE_IMMERSE_OFFSET && !immersedRef.current) {
      immersedRef.current = true;
      burst("ジャブン…", { x: 50, y: 64, tone: "ink", hapticMs: 25 });
    } else if (next < DYE_IMMERSE_OFFSET && immersedRef.current) {
      immersedRef.current = false;
    }
  }, [burst]);

  const endDye = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (immersedRef.current && dyeMsRef.current > 0) triggerDroplets();
    finishDye();
  }, [finishDye, triggerDroplets]);

  const handleDyeDown = (event: ReactPointerEvent<SVGGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDye(svgPoint(event, DYE_VIEW));
  };

  const handleDyeMove = (event: ReactPointerEvent<SVGGElement>) => {
    moveDye(svgPoint(event, DYE_VIEW));
  };

  const handleDyeUp = (event: ReactPointerEvent<SVGGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endDye();
  };

  const handleStageDyeDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDye(stagePoint(event, DYE_VIEW));
  };

  const handleStageDyeMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    moveDye(stagePoint(event, DYE_VIEW));
  };

  const handleStageDyeUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endDye();
  };

  const dyeProgress = indigoDyeProgress(dyeMs);
  const pinchedCloth = foldType ? buildPinchedClothPath(foldType, bands) : "";
  const clothTop = mixHex("#f8fbfd", "#0f2544", dyeProgress);
  const clothBottom = mixHex("#dfeaf2", "#22486f", dyeProgress);
  const liveLevel = classifyIndigoDye(dyeMs);
  const use3d = glStatus === "ok" && !canvasFailed;
  const showFallbackNote = glStatus === "unsupported" || canvasFailed;

  const handleCanvasError = useCallback(() => setCanvasFailed(true), []);
  const goToDye = () => { setStep("dye"); setNotice(null); playUiClick(); };
  const resetBands = () => { setBands([]); setNotice(null); playUiClick(); };
  const finishGame = () => { playUiClick(); onFinished(); };

  return <div ref={rootRef} className="indigo-game">
    <ol className="craft-step-track" aria-label={t("藍染步驟")}>
      {INDIGO_STEPS.map((entry, index) => <li
        key={entry.id}
        className={entry.id === step ? "is-current" : INDIGO_STEPS.findIndex((item) => item.id === step) > index ? "is-done" : ""}
      >{entry.label}</li>)}
    </ol>

    {step === "fold" && <IndigoFoldPanel
      glStatus={glStatus}
      use3d={use3d}
      previewFold={previewFold}
      clothTop={clothTop}
      onPreviewFold={setPreviewFold}
      onChooseFold={chooseFold}
      onCanvasError={handleCanvasError}
    />}

    {step === "tie" && fold && foldType && <IndigoTiePanel
      fold={fold}
      foldType={foldType}
      previewFold={previewFold}
      bands={bands}
      drag={drag}
      clothTop={clothTop}
      pinchedCloth={pinchedCloth}
      notice={notice}
      glStatus={glStatus}
      use3d={use3d}
      bursts={bursts}
      onStageTieDown={handleStageTieDown}
      onStageTieMove={handleStageTieMove}
      onStageTieUp={handleStageTieUp}
      onTieDown={handleTieDown}
      onTieMove={handleTieMove}
      onTieUp={handleTieUp}
      onNext={goToDye}
      onReset={resetBands}
      onCanvasError={handleCanvasError}
    />}

    {step === "dye" && fold && foldType && <IndigoDyePanel
      fold={fold}
      foldType={foldType}
      previewFold={previewFold}
      bands={bands}
      clothOffset={clothOffset}
      dyeMs={dyeMs}
      dyeProgress={dyeProgress}
      liveLevel={liveLevel}
      dragging={dragging}
      droplets={droplets}
      clothTop={clothTop}
      clothBottom={clothBottom}
      pinchedCloth={pinchedCloth}
      notice={notice}
      glStatus={glStatus}
      use3d={use3d}
      bursts={bursts}
      onStageDyeDown={handleStageDyeDown}
      onStageDyeMove={handleStageDyeMove}
      onStageDyeUp={handleStageDyeUp}
      onDyeDown={handleDyeDown}
      onDyeMove={handleDyeMove}
      onDyeUp={handleDyeUp}
      onCanvasError={handleCanvasError}
    />}

    {step === "reveal" && pattern && fold && <IndigoRevealPanel
      pattern={pattern}
      fold={fold}
      foldType={foldType}
      previewFold={previewFold}
      clothTop={clothTop}
      glStatus={glStatus}
      use3d={use3d}
      bursts={bursts}
      craft={craft}
      onFinish={finishGame}
      onCanvasError={handleCanvasError}
    />}

    {showFallbackNote && <p className="craft-note">{WEBGL_FALLBACK_NOTE}</p>}
  </div>;
}
