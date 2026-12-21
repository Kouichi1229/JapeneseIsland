"use client";

import {
  Component,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { CraftDefinition } from "@/features/culture/types";
import {
  INDIGO_DYE_DEEP_MS,
  INDIGO_DYE_LIGHT_MS,
  INDIGO_FOLDS,
  INDIGO_MAX_BANDS,
  INDIGO_MAX_DYE_MS,
  INDIGO_MIN_DYE_MS,
  buildIndigoPatternFromBands,
  classifyIndigoDye,
  getIndigoFold,
  indigoDyeProgress,
  type IndigoBand,
  type IndigoDyeLevel,
  type IndigoFoldType,
  type IndigoPattern,
} from "@/features/culture/crafts/indigoDye";
import { playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useMobileAutoCenter } from "@/hooks/useMobileAutoCenter";
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, type CraftPoint as Point } from "./craftMath";

type IndigoStep = "fold" | "tie" | "dye" | "reveal";
type GlStatus = "checking" | "ok" | "unsupported";

const EMPTY_BANDS: IndigoBand[] = [];

const CLOTH_VIEW = { w: 240, h: 200 };
const DYE_VIEW = { w: 240, h: 260 };
const TIE_MIN_DISTANCE = 24;
const DYE_IMMERSE_OFFSET = 0.5;

const LEVEL_LABEL: Record<IndigoDyeLevel, string> = {
  light: "淺藍（藍が浅い）",
  deep: "深藍（藍が濃い）",
};

function clothOutline(fold: IndigoFoldType): string {
  return fold === "triangle"
    ? "M 42 168 L 120 32 L 198 168 Z"
    : "M 46 44 L 194 36 L 198 158 L 50 166 Z";
}

function clothBasePoints(fold: IndigoFoldType): Point[] {
  return fold === "triangle"
    ? [{ x: 42, y: 168 }, { x: 120, y: 32 }, { x: 198, y: 168 }]
    : [{ x: 46, y: 44 }, { x: 194, y: 36 }, { x: 198, y: 158 }, { x: 50, y: 166 }];
}

function smoothClosedPath(points: Point[]): string {
  if (points.length < 3) return "";
  const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = mid(points[points.length - 1], points[0]);
  let d = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const nextMid = mid(current, points[(index + 1) % points.length]);
    d += ` Q ${current.x.toFixed(2)} ${current.y.toFixed(2)} ${nextMid.x.toFixed(2)} ${nextMid.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

/**
 * 依玩家實際綁上的橡皮筋位置，把布塊輪廓往內拉出凹陷。
 * 橡皮筋越靠近布邊、拉得越緊，凹陷越明顯；同一份輸入必定產生相同路徑。
 */
function buildPinchedClothPath(fold: IndigoFoldType, bands: IndigoBand[]): string {
  const base = clothBasePoints(fold);
  const centers = bands.map((band) => {
    const radians = (band.angle * Math.PI) / 180;
    return {
      x: band.x * CLOTH_VIEW.w,
      y: band.y * CLOTH_VIEW.h,
      tension: band.tension,
      cos: Math.cos(radians),
      sin: Math.sin(radians),
    };
  });
  const samples: Point[] = [];
  const perEdge = 12;
  for (let edge = 0; edge < base.length; edge += 1) {
    const from = base[edge];
    const to = base[(edge + 1) % base.length];
    for (let step = 0; step < perEdge; step += 1) {
      const ratio = step / perEdge;
      const point = { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
      let nearest: (typeof centers)[number] | null = null;
      let nearestDistance = 54;
      for (const center of centers) {
        const dx = center.x - point.x;
        const dy = center.y - point.y;
        // 沿綁線方向的影響範圍較長，垂直方向較窄：斜綁時凹陷會順著綁線延伸。
        const along = dx * center.cos + dy * center.sin;
        const across = -dx * center.sin + dy * center.cos;
        const distance = Math.hypot(across, along * 0.52);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = center;
        }
      }
      if (nearest) {
        const falloff = 1 - nearestDistance / 54;
        const pull = falloff * falloff * (9 + nearest.tension * 13);
        const length = Math.max(0.001, Math.hypot(nearest.x - point.x, nearest.y - point.y));
        samples.push({
          x: point.x + ((nearest.x - point.x) / length) * pull,
          y: point.y + ((nearest.y - point.y) / length) * pull,
        });
      } else {
        samples.push(point);
      }
    }
  }
  return smoothClosedPath(samples);
}

export interface IndigoDyeGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function IndigoDyeGame({ craft, onFinished }: IndigoDyeGameProps) {
  const { bursts, burst } = useCraftFeedback();
  const mobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMobileAutoCenter(rootRef, mobile);
  const [step, setStep] = useState<IndigoStep>("fold");
  const [foldType, setFoldType] = useState<IndigoFoldType | null>(null);
  const [previewFold, setPreviewFold] = useState<IndigoFoldType>("triangle");
  const [bands, setBands] = useState<IndigoBand[]>([]);
  const [drag, setDrag] = useState<{ start: Point; current: Point } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dyeMs, setDyeMs] = useState(0);
  const [clothOffset, setClothOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pattern, setPattern] = useState<IndigoPattern | null>(null);
  const [glStatus, setGlStatus] = useState<GlStatus>("checking");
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
      setNotice(`只浸了 ${(elapsed / 1000).toFixed(1)} 秒，布還沒吃色（至少要 ${INDIGO_MIN_DYE_MS / 1000} 秒）。再拉進染缸一次。`);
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
      setNotice("再拉長一點，橡皮筋才會緊緊箍住布。");
      return;
    }
    if (bands.length >= INDIGO_MAX_BANDS) {
      setNotice(`最多綁 ${INDIGO_MAX_BANDS} 條橡皮筋，這樣就夠了。`);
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

  return <div ref={rootRef} className="indigo-game">
    <ol className="craft-step-track" aria-label="藍染步驟">
      {(["fold", "tie", "dye", "reveal"] as IndigoStep[]).map((entry, index) => <li
        key={entry}
        className={entry === step ? "is-current" : ["fold", "tie", "dye", "reveal"].indexOf(step) > index ? "is-done" : ""}
      >{["① 摺布", "② 綁橡皮筋", "③ 浸染", "④ 展開"][index]}</li>)}
    </ol>

    {step === "fold" && <div className="craft-step-panel">
      <p className="craft-step-copy">先選一種摺法。摺法決定花紋的對稱方式，之後展開就會看到結果。<span className="craft-ja">布を折ります。</span></p>
      {glStatus === "checking"
        ? <div className="craft-stage"><StagePlaceholder label="3D 染坊準備中…" /></div>
        : use3d && <div className="craft-stage craft-stage-preview">
          <IndigoStage3D
            step="fold"
            foldType={null}
            previewFold={previewFold}
            bands={EMPTY_BANDS}
            drag={null}
            clothOffset={0}
            dyeProgress={0}
            clothColor={clothTop}
            pattern={null}
            droplets={false}
            interactive={false}
            hint="折り方を見比べる"
            onCanvasError={() => setCanvasFailed(true)}
          />
        </div>}
      <div className="craft-landscape-dock">
        <div className="indigo-fold-grid">
          {INDIGO_FOLDS.map((entry) => <button
            key={entry.id}
            type="button"
            className="indigo-fold-card"
            onMouseEnter={() => setPreviewFold(entry.id)}
            onFocus={() => setPreviewFold(entry.id)}
            onClick={() => chooseFold(entry.id)}
          >
            <FoldDiagram fold={entry.id} />
            <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
            <span>{entry.nameZh}</span>
            <small>{entry.descriptionZh}</small>
          </button>)}
        </div>
      </div>
      {use3d && <p className="craft-note">滑過摺法卡片，3D 白布會同步切換三角柱或蛇腹褶皺；點選後進入綁橡皮筋。</p>}
    </div>}

    {step === "tie" && fold && foldType && <div className="craft-step-panel">
      <p className="craft-step-copy">
        用手指或滑鼠從布的一側往任意方向拉出綁線：橫向、縱向或斜角交叉都可以，最多綁 {INDIGO_MAX_BANDS} 條。拖曳時布面會亮起預覽綁線，拉得越長越緊越亮。放開就「ギュッ！」箍住布。
        <span className="craft-ja">輪ゴムで縛ります。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 染坊準備中…" />
          : use3d
            ? <IndigoStage3D
              step="tie"
              foldType={foldType}
              previewFold={previewFold}
              bands={bands}
              drag={drag}
              clothOffset={0}
              dyeProgress={0}
              clothColor={clothTop}
              pattern={null}
              droplets={false}
              interactive
              hint={drag ? "ギュッ！" : "布をドラッグして輪ゴムをかける"}
              onPointerDown={handleStageTieDown}
              onPointerMove={handleStageTieMove}
              onPointerUp={handleStageTieUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <svg
              viewBox={`0 0 ${CLOTH_VIEW.w} ${CLOTH_VIEW.h}`}
              className="indigo-cloth-svg touch-none"
              role="application"
              aria-label="綁橡皮筋畫布：從布的一側拖曳到另一側"
            >
              <defs>
                <linearGradient id="indigo-cloth" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fbfdff" />
                  <stop offset="55%" stopColor="#e9f1f7" />
                  <stop offset="100%" stopColor="#d6e3ed" />
                </linearGradient>
                <linearGradient id="indigo-rubber" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e6b077" />
                  <stop offset="45%" stopColor="#b9803f" />
                  <stop offset="100%" stopColor="#7c5127" />
                </linearGradient>
                <radialGradient id="indigo-pinch" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3a4a58" stopOpacity="0.42" />
                  <stop offset="65%" stopColor="#5a6b78" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#7f8f9b" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d={pinchedCloth || clothOutline(foldType)}
                fill="url(#indigo-cloth)"
                stroke="#9fb6c8"
                strokeWidth="2"
                className="indigo-cloth-hit"
                onPointerDown={handleTieDown}
                onPointerMove={handleTieMove}
                onPointerUp={handleTieUp}
                onPointerCancel={handleTieUp}
              />
              {foldType === "triangle"
                ? <g pointerEvents="none" stroke="#b7c9d8" strokeWidth="1" strokeDasharray="4 4" opacity="0.8">
                  <path d="M 120 32 L 120 168" />
                  <path d="M 60 120 L 180 120" />
                  <path d="M 81 100 L 159 100" />
                </g>
                : <g pointerEvents="none" stroke="#b7c9d8" strokeWidth="1" strokeDasharray="4 4" opacity="0.8">
                  {[0, 1, 2, 3].map((index) => <path key={index} d={`M ${52 + index * 36} 40 L ${52 + index * 36} 162`} />)}
                </g>}
              {bands.map((band, index) => <TieBand key={`band-${index}`} band={band} />)}
              {drag && <ElasticGuide start={drag.start} current={drag.current} />}
            </svg>}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">已綁 {bands.length} / {INDIGO_MAX_BANDS} 條・每條的角度、位置與緊度都會改變展開後的防染白紋（交叉綁會多出星芒）</p>
      <div className="craft-button-row">
        <button
          type="button"
          className="craft-primary-button"
          onClick={() => { setStep("dye"); setNotice(null); playUiClick(); }}
          disabled={bands.length === 0}
        >綁好了，下一步（染缸へ）</button>
        <button
          type="button"
          className="craft-secondary-button"
          onClick={() => { setBands([]); setNotice(null); playUiClick(); }}
          disabled={bands.length === 0}
        >全部拆掉重綁</button>
      </div>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "dye" && fold && foldType && <div className="craft-step-panel">
      <p className="craft-step-copy">
        按住布塊往下拖進染缸，或按住布塊不放讓它慢慢沉入；維持按壓，顏色會從水色漸變成濃紺。放開即決定深淺（最長 {INDIGO_MAX_DYE_MS / 1000} 秒）。
        <span className="craft-ja">藍に浸します。</span>
      </p>
      <div className="craft-stage">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 染坊準備中…" />
          : use3d
            ? <IndigoStage3D
              step="dye"
              foldType={foldType}
              previewFold={previewFold}
              bands={bands}
              drag={null}
              clothOffset={clothOffset}
              dyeProgress={dyeProgress}
              clothColor={clothTop}
              pattern={null}
              droplets={droplets}
              interactive
              hint={dragging ? "藍に浸しています…" : "布を下へドラッグ／長押しで浸す"}
              onPointerDown={handleStageDyeDown}
              onPointerMove={handleStageDyeMove}
              onPointerUp={handleStageDyeUp}
              onCanvasError={() => setCanvasFailed(true)}
            />
            : <svg
              viewBox={`0 0 ${DYE_VIEW.w} ${DYE_VIEW.h}`}
              className="indigo-vat-svg touch-none"
              role="application"
              aria-label="藍染缸：按住布塊往下拖並維持按壓"
            >
              <defs>
                <radialGradient id="indigo-vat-liquid" cx="50%" cy="38%" r="62%">
                  <stop offset="0%" stopColor="#2f6b9a" />
                  <stop offset="55%" stopColor="#1d4a75" />
                  <stop offset="100%" stopColor="#0f2745" />
                </radialGradient>
                <radialGradient id="indigo-vat-rim" cx="50%" cy="50%" r="50%">
                  <stop offset="72%" stopColor="#5c3f2b" />
                  <stop offset="100%" stopColor="#3a2618" />
                </radialGradient>
                <linearGradient id="indigo-dye-cloth" x1="0" y1="0" x2="0.4" y2="1">
                  <stop offset="0%" stopColor={clothTop} />
                  <stop offset="100%" stopColor={clothBottom} />
                </linearGradient>
                <filter id="indigo-cloth-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0b1c2e" floodOpacity="0.35" />
                </filter>
              </defs>
              <ellipse cx="120" cy="198" rx="110" ry="58" fill="url(#indigo-vat-rim)" />
              <ellipse cx="120" cy="192" rx="98" ry="50" fill="url(#indigo-vat-liquid)" />
              <g className="indigo-vat-waves" pointerEvents="none">
                <path d="M -80 188 q 40 -10 80 0 t 80 0 t 80 0 t 80 0 v 70 h -320 z" fill="#4f8fc0" opacity="0.4" />
                <path d="M -80 196 q 40 10 80 0 t 80 0 t 80 0 t 80 0 v 64 h -320 z" fill="#2b5f8f" opacity="0.5" />
              </g>
              <ellipse cx="120" cy="192" rx="98" ry="50" fill="none" stroke="#9cc9e8" strokeWidth="1.6" opacity="0.5" />
              {clothOffset >= DYE_IMMERSE_OFFSET && <ellipse
                className="indigo-vat-ripple"
                cx="120"
                cy="192"
                rx="54"
                ry="18"
                fill="none"
                stroke="#cfe9ff"
                strokeWidth="2"
                opacity="0.55"
              />}
              <g
                transform={`translate(0 ${clothOffset * 105})`}
                className={`indigo-dye-cloth ${dragging ? "is-dragging" : ""}`}
                onPointerDown={handleDyeDown}
                onPointerMove={handleDyeMove}
                onPointerUp={handleDyeUp}
                onPointerCancel={handleDyeUp}
              >
                <g transform="translate(0 -22)">
                  <path
                    d={pinchedCloth || clothOutline(foldType)}
                    fill="url(#indigo-dye-cloth)"
                    stroke="#7d97ab"
                    strokeWidth="2"
                    filter="url(#indigo-cloth-shadow)"
                  />
                  {bands.map((band, index) => <TieBand key={`dye-band-${index}`} band={band} />)}
                  <path
                    d={pinchedCloth || clothOutline(foldType)}
                    fill="#ffffff"
                    opacity={0.16 * dyeProgress}
                    pointerEvents="none"
                  />
                </g>
              </g>
            </svg>}
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="indigo-dye-meta">
        <p className="indigo-timer">浸染 {(dyeMs / 1000).toFixed(1)} 秒</p>
        <p className="indigo-level">{liveLevel ? LEVEL_LABEL[liveLevel] : "還沒吃色（布を浸す）"}</p>
        <div className="indigo-dye-marks" aria-hidden="true">
          <span style={{ left: `${(INDIGO_DYE_LIGHT_MS / INDIGO_MAX_DYE_MS) * 100}%` }}>{INDIGO_DYE_LIGHT_MS / 1000}s</span>
          <span style={{ left: `${(INDIGO_DYE_DEEP_MS / INDIGO_MAX_DYE_MS) * 100}%` }}>{INDIGO_DYE_DEEP_MS / 1000}s</span>
          <i style={{ width: `${Math.min(100, dyeProgress * 100)}%` }} />
        </div>
      </div>
      <p className="craft-note">{dragging ? "維持按壓中…放開即取出" : "按住布塊往下拖進染缸，或長按布塊壓入"}</p>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "reveal" && pattern && fold && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {fold.nameZh}＋{LEVEL_LABEL[pattern.dyeLevel]}，展開後是{pattern.symmetry === "radial-180" ? "旋轉 180° 仍對稱的放射花紋" : "上下鏡射的條紋花紋"}。
        <span className="craft-ja">布を広げます。</span>
      </p>
      <div className="indigo-reveal">
        {glStatus === "checking"
          ? <StagePlaceholder label="3D 染坊準備中…" />
          : use3d
            ? <div className="craft-stage">
              <IndigoStage3D
                step="reveal"
                foldType={foldType}
                previewFold={previewFold}
                bands={EMPTY_BANDS}
                drag={null}
                clothOffset={0}
                dyeProgress={1}
                clothColor={clothTop}
                pattern={pattern}
                droplets={false}
                interactive={false}
                hint="ドラッグで 360° 鑑賞"
                onCanvasError={() => setCanvasFailed(true)}
              />
              <CraftBurstLayer bursts={bursts} />
            </div>
            : <IndigoPatternSvg pattern={pattern} />}
        <dl className="indigo-facts">
          <div><dt>折法</dt><dd><span lang="ja" className="font-jp">{fold.nameJa}</span>・{fold.nameZh}</dd></div>
          <div><dt>染色</dt><dd>{LEVEL_LABEL[pattern.dyeLevel]}</dd></div>
          <div><dt>橡皮筋</dt><dd>{pattern.bandCount} 條</dd></div>
          <div><dt>花紋種子</dt><dd>{pattern.seed}</dd></div>
        </dl>
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🌀 完成並領取獎勵
      </button>
    </div>}

    {showFallbackNote && <p className="craft-note">WebGL 無法初始化，已切換為 2D 染坊；完成流程與獎勵不受影響。</p>}
  </div>;
}
function TieBand({ band }: { band: IndigoBand }) {
  const cx = band.x * CLOTH_VIEW.w;
  const cy = band.y * CLOTH_VIEW.h;
  const width = 44 + band.tension * 26;
  const height = 7 + band.tension * 3;
  return <g transform={`translate(${cx} ${cy}) rotate(${band.angle})`} pointerEvents="none">
    <g className="indigo-tied-band">
      <ellipse cx="0" cy="0" rx={20 + band.tension * 12} ry={13 + band.tension * 7} fill="url(#indigo-pinch)" />
      <ellipse
        className="indigo-dent-ring"
        cx="0"
        cy="0"
        rx={17 + band.tension * 9}
        ry={10 + band.tension * 5}
        fill="none"
        stroke="#6d7d8a"
        strokeWidth="1.1"
        opacity={0.22 + band.tension * 0.24}
        strokeDasharray="2 3"
      />
      <g stroke="#7f8f9b" strokeWidth="0.9" opacity={0.35 + band.tension * 0.3} fill="none">
        <path d={`M ${-width / 2} -2 q 9 -7 18 0`} />
        <path d={`M ${-width / 2} 3 q 9 7 18 0`} />
        <path d={`M ${width / 2} -2 q -9 -7 -18 0`} />
        <path d={`M ${width / 2} 3 q -9 7 -18 0`} />
        <path d="M -14 -9 q 6 4 12 0" />
        <path d="M -14 9 q 6 -4 12 0" />
      </g>
      <path d="M -18 -10 q 18 -6 36 0" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.45" />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={height / 2} fill="url(#indigo-rubber)" stroke="#6b4a2c" strokeWidth="0.8" />
      <rect x={-width / 2 + 3} y={-height / 2 + 1.7} width={width - 6} height={Math.max(1.4, height * 0.22)} rx={1} fill="#ffffff66" />
    </g>
  </g>;
}

function ElasticGuide({ start, current }: { start: Point; current: Point }) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  const distance = Math.hypot(dx, dy);
  const tension = clamp((distance - TIE_MIN_DISTANCE) / 110, 0.12, 1);
  const thickness = clamp(9 - distance / 16, 2, 9);
  const normalX = distance > 0 ? -dy / distance : 0;
  const normalY = distance > 0 ? dx / distance : 0;
  const sag = clamp(distance / 12, 0, 9);
  const mid = {
    x: (start.x + current.x) / 2 + normalX * sag,
    y: (start.y + current.y) / 2 + normalY * sag,
  };
  const d = `M ${start.x} ${start.y} Q ${mid.x} ${mid.y} ${current.x} ${current.y}`;
  return <g pointerEvents="none">
    <path d={d} fill="none" stroke="#ffd58a" strokeWidth={thickness + 6} strokeLinecap="round" opacity={0.1 + tension * 0.3} />
    <path d={d} fill="none" stroke="#6b4a2c" strokeWidth={thickness + 1.5} strokeLinecap="round" opacity="0.35" />
    <path d={d} fill="none" stroke="#b9803f" strokeWidth={thickness} strokeLinecap="round" opacity="0.95" />
    <path d={d} fill="none" stroke="#fff0d0" strokeWidth={Math.max(1, thickness * 0.32)} strokeLinecap="round" opacity={0.6 + tension * 0.4} />
    <circle cx={start.x} cy={start.y} r={4.5} fill="#8a5a30" />
    <circle cx={current.x} cy={current.y} r={4.5 + tension * 1.5} fill="#8a5a30" />
  </g>;
}

function FoldDiagram({ fold }: { fold: IndigoFoldType }) {
  return <svg viewBox="0 0 80 80" className="indigo-fold-diagram" aria-hidden="true">
    <rect x="10" y="10" width="60" height="60" rx="4" fill="#eef4f8" stroke="#9cb8cc" strokeWidth="1.5" />
    {fold === "triangle"
      ? <path d="M10 70 L40 10 L70 70 Z" fill="#9cc3dd" stroke="#3f6f96" strokeWidth="1.5" />
      : [0, 1, 2, 3].map((index) => <rect
        key={index}
        x={12}
        y={12 + index * 14}
        width={56}
        height={10}
        fill={index % 2 === 0 ? "#9cc3dd" : "#cfe4f2"}
        stroke="#3f6f96"
        strokeWidth="1"
      />)}
  </svg>;
}

const PATTERN_SIZE = 200;

interface BandMark {
  cx: number;
  cy: number;
  angle: number;
  length: number;
  width: number;
  tension: number;
}

/** 把每條橡皮筋的角度／位置／緊度換算成展開後的防染條紋幾何。 */
function bandMarks(pattern: IndigoPattern): BandMark[] {
  return pattern.bands.map((band) => ({
    cx: band.x * PATTERN_SIZE,
    cy: band.y * PATTERN_SIZE,
    angle: band.angle,
    length: 26 + band.tension * 42,
    width: 4.5 + band.tension * 7.5,
    tension: band.tension,
  }));
}

/** 兩條綁線交會處的雙重防染星芒：交叉綁法會多出這塊亮白。 */
function bandCrossings(marks: BandMark[]): { x: number; y: number; r: number }[] {
  const crossings: { x: number; y: number; r: number }[] = [];
  for (let first = 0; first < marks.length; first += 1) {
    for (let second = first + 1; second < marks.length; second += 1) {
      const a = marks[first];
      const b = marks[second];
      const aRadians = (a.angle * Math.PI) / 180;
      const bRadians = (b.angle * Math.PI) / 180;
      const ax = Math.cos(aRadians);
      const ay = Math.sin(aRadians);
      const bx = Math.cos(bRadians);
      const by = Math.sin(bRadians);
      const determinant = ax * by - ay * bx;
      if (Math.abs(determinant) < 0.12) continue;
      const dx = b.cx - a.cx;
      const dy = b.cy - a.cy;
      const along = (dx * by - dy * bx) / determinant;
      const across = (dx * ay - dy * ax) / determinant;
      if (Math.abs(along) > a.length * 0.5 || Math.abs(across) > b.length * 0.5) continue;
      crossings.push({
        x: a.cx + ax * along,
        y: a.cy + ay * along,
        r: 3.5 + Math.min(a.tension, b.tension) * 5,
      });
    }
  }
  return crossings;
}

function IndigoPatternSvg({ pattern }: { pattern: IndigoPattern }) {
  const deep = pattern.dyeLevel === "deep";
  const marks = bandMarks(pattern);
  const crossings = bandCrossings(marks);
  return <svg
    viewBox={pattern.viewBox}
    className="indigo-pattern-svg"
    role="img"
    aria-label={`藍染花紋：${pattern.foldType}、${pattern.dyeLevel}`}
  >
    <defs>
      <linearGradient id="indigo-fabric" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={deep ? "#2f5d8a" : "#6d9bbd"} />
        <stop offset="55%" stopColor={deep ? "#1d3f63" : "#527ea8"} />
        <stop offset="100%" stopColor={deep ? "#0d1f38" : "#3f6b96"} />
      </linearGradient>
      <radialGradient id="indigo-resist" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
        <stop offset="70%" stopColor="#f4f9fd" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#e2eef8" stopOpacity="0.55" />
      </radialGradient>
      <pattern id="indigo-weave" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M 0 3 H 6 M 3 0 V 6" stroke="#ffffff" strokeWidth="0.35" opacity="0.1" />
      </pattern>
      <filter id="indigo-resist-shadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0.6" dy="1" stdDeviation="0.9" floodColor="#0b1c2e" floodOpacity="0.5" />
      </filter>
    </defs>
    <rect x="0" y="0" width="200" height="200" fill="url(#indigo-fabric)" />
    <rect x="0" y="0" width="200" height="200" fill="url(#indigo-weave)" />
    <g filter="url(#indigo-resist-shadow)">
      {pattern.shapes.map((shape, index) => {
        const fill = shape.role === "resist" ? "url(#indigo-resist)" : shape.fill;
        return shape.kind === "circle"
          ? <circle
            key={`band-${index}`}
            cx={shape.cx}
            cy={shape.cy}
            r={shape.r}
            fill={fill}
            stroke={shape.stroke}
            strokeWidth={shape.strokeWidth}
            opacity={shape.opacity}
          />
          : <path
            key={`motif-${index}`}
            d={shape.d}
            fill={fill}
            opacity={shape.opacity}
            stroke={shape.role === "motif" ? (deep ? "#0a1b30" : "#2f5d8a") : undefined}
            strokeWidth={shape.role === "motif" ? 0.5 : undefined}
            strokeOpacity={shape.role === "motif" ? 0.45 : undefined}
          />;
      })}
    </g>
    <g pointerEvents="none">
      {marks.map((mark, index) => <g
        key={`mark-${index}`}
        transform={`translate(${mark.cx} ${mark.cy}) rotate(${mark.angle})`}
      >
        <path
          d={`M ${-mark.length / 2} 0 Q 0 ${-mark.width} ${mark.length / 2} 0 Q 0 ${mark.width} ${-mark.length / 2} 0 Z`}
          fill="url(#indigo-resist)"
          opacity={0.2 + mark.tension * 0.42}
        />
        <path
          d={`M ${-mark.length * 0.46} 0 L ${mark.length * 0.46} 0`}
          stroke="#ffffff"
          strokeWidth={0.9 + mark.tension * 1.4}
          strokeLinecap="round"
          opacity={0.5 + mark.tension * 0.4}
        />
        {[-1, 1].map((sign) => <path
          key={`seep-${sign}`}
          d={`M ${sign * mark.length * 0.3} ${-mark.width * 0.9} L ${sign * mark.length * 0.3} ${mark.width * 0.9}`}
          stroke="#ffffff"
          strokeWidth={0.8 + mark.tension * 0.8}
          strokeLinecap="round"
          opacity={0.24 + mark.tension * 0.34}
        />)}
      </g>)}
      {crossings.map((cross, index) => <circle
        key={`cross-${index}`}
        cx={cross.x}
        cy={cross.y}
        r={cross.r}
        fill="#ffffff"
        opacity={0.72}
      />)}
    </g>
  </svg>;
}

/* ------------------------------------------------------------------ */
/* 3D 染坊：木箍大染缸、竹製晾布架、摺布／橡皮筋／浸染／風中展示 */
/* ------------------------------------------------------------------ */

const VAT_LIQUID_Y = 0.78;
const CLOTH_REST_Y = 1.42;
const CLOTH_DIP_Y = 0.42;
const RACK_Z = -1.62;
const RACK_BAR_Y = 2.28;
const HANGING_CLOTH_W = 1.42;
const HANGING_CLOTH_H = 1.5;
const HANGING_CLOTH_CENTER_Y = RACK_BAR_Y - HANGING_CLOTH_H / 2 - 0.02;
const CLOTH_LENGTH = 1.34;
const CLOTH_BAND_SPREAD_Y = 0.58;
/** 預覽綁線與橡皮筋環的取樣密度。 */
const BAND_LOOP_SAMPLES = 22;
const GUIDE_SAMPLES = 18;

const VAT_STAVES = Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2);
const DROPLET_COUNT = 26;

const WORK_VIEW = {
  position: new THREE.Vector3(3.0, 2.45, 4.3),
  target: new THREE.Vector3(0, 1.0, 0),
};
const REVEAL_VIEW = {
  position: new THREE.Vector3(2.5, 2.0, 2.9),
  target: new THREE.Vector3(0, 1.45, RACK_Z),
};

function makeRandom(initial: number) {
  let seed = initial >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const DROPLET_SEEDS = (() => {
  const random = makeRandom(20261219);
  return Array.from({ length: DROPLET_COUNT }, () => ({
    x: (random() - 0.5) * 0.9,
    z: (random() - 0.5) * 0.36,
    speed: 0.7 + random() * 0.7,
    phase: random(),
  }));
})();

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const loseContext = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

function stagePoint(event: ReactPointerEvent<HTMLDivElement>, view: { w: number; h: number }): Point {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: clamp(((event.clientX - rect.left) / Math.max(1, rect.width)) * view.w, 0, view.w),
    y: clamp(((event.clientY - rect.top) / Math.max(1, rect.height)) * view.h, 0, view.h),
  };
}

function StagePlaceholder({ label }: { label: string }) {
  return <div style={{
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "radial-gradient(circle at 42% 26%, #fbf7ec 0%, #e2dac6 58%, #c2b79f 100%)",
    color: "#5a4b36",
    fontSize: ".78rem",
    fontWeight: 800,
  }}>{label}</div>;
}

function SceneDisposer() {
  const { gl, scene } = useThree();
  useEffect(() => () => {
    const disposeMaterial = (material: THREE.Material) => {
      Object.values(material as unknown as Record<string, unknown>).forEach((value) => {
        if (value instanceof THREE.Texture) value.dispose();
      });
      material.dispose();
    };
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach(disposeMaterial);
      else if (material) disposeMaterial(material);
    });
    try {
      gl.dispose();
      gl.forceContextLoss();
    } catch {
      // 某些瀏覽器在 canvas 已移除後會拒絕 context loss，忽略即可。
    }
  }, [gl, scene]);
  return null;
}

function CameraRig({ reveal, onSettled }: { reveal: boolean; onSettled: () => void }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 1.0, 0));
  const settled = useRef(false);
  const onSettledRef = useRef(onSettled);

  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    settled.current = false;
  }, [reveal]);

  useFrame((_, delta) => {
    if (reveal && settled.current) return;
    const view = reveal ? REVEAL_VIEW : WORK_VIEW;
    const alpha = 1 - Math.exp(-3.6 * Math.min(0.1, Math.max(0.001, delta)));
    camera.position.lerp(view.position, alpha);
    target.current.lerp(view.target, alpha);
    camera.lookAt(target.current);
    if (reveal && camera.position.distanceTo(view.position) < 0.05) {
      settled.current = true;
      onSettledRef.current();
    }
  });
  return null;
}

function IndigoFloor() {
  return <group>
    <mesh position={[0, -0.12, 0]}>
      <boxGeometry args={[6.4, 0.24, 4.9]} />
      <meshStandardMaterial color="#7a5334" roughness={0.92} />
    </mesh>
    {[-1.7, -0.85, 0, 0.85, 1.7].map((z) => <mesh key={`plank-${z}`} position={[0, 0.004, z]}>
      <boxGeometry args={[6.2, 0.02, 0.03]} />
      <meshStandardMaterial color="#5f3f27" roughness={0.9} />
    </mesh>)}
  </group>;
}

function VatRipples({ active }: { active: boolean }) {
  const meshes = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      const material = mesh.material as THREE.MeshBasicMaterial;
      if (!active) {
        mesh.visible = false;
        material.opacity = 0;
        return;
      }
      mesh.visible = true;
      const phase = (clock.elapsedTime * 0.55 + index / 3) % 1;
      mesh.scale.setScalar(0.35 + phase * 1.05);
      material.opacity = (1 - phase) * 0.42;
    });
  });
  return <group position={[0, VAT_LIQUID_Y + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    {[0, 1, 2].map((index) => <mesh
      key={`ripple-${index}`}
      ref={(node) => { meshes.current[index] = node; }}
    >
      <ringGeometry args={[0.55, 0.6, 24]} />
      <meshBasicMaterial color="#a8d4f2" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

function IndigoVat({ immersed }: { immersed: boolean }) {
  return <group>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.16, 24]} />
      <meshBasicMaterial color="#1a1410" transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.87, 0.84, 0.06, 20]} />
      <meshStandardMaterial color="#4a3020" roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.46, 0]}>
      <cylinderGeometry args={[0.98, 0.86, 0.9, 20, 1, true]} />
      <meshStandardMaterial color="#7a4f2d" roughness={0.86} side={THREE.DoubleSide} flatShading />
    </mesh>
    {VAT_STAVES.map((angle, index) => <mesh
      key={`stave-${index}`}
      position={[Math.cos(angle) * 0.93, 0.46, Math.sin(angle) * 0.93]}
      rotation={[0, -angle, 0]}
    >
      <boxGeometry args={[0.1, 0.86, 0.06]} />
      <meshStandardMaterial color={index % 2 === 0 ? "#6b4328" : "#81552f"} roughness={0.88} flatShading />
    </mesh>)}
    {[0.22, 0.55, 0.86].map((y, index) => <mesh key={`hoop-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[[0.9, 0.94, 0.97][index], 0.032, 6, 20]} />
      <meshStandardMaterial color="#3c3a38" metalness={0.35} roughness={0.55} />
    </mesh>)}
    <mesh position={[0, VAT_LIQUID_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.87, 32]} />
      <meshStandardMaterial color="#16395c" roughness={0.26} metalness={0.18} transparent opacity={0.58} />
    </mesh>
    <mesh position={[0, VAT_LIQUID_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.87, 32]} />
      <meshBasicMaterial color="#2a5f8e" transparent opacity={0.2} depthWrite={false} />
    </mesh>
    <VatRipples active={immersed} />
  </group>;
}

function BambooRack() {
  return <group position={[0, 0, RACK_Z]}>
    {[-0.96, 0.96].map((x) => <group key={`post-${x}`}>
      <mesh position={[x, 1.18, 0]}>
        <cylinderGeometry args={[0.055, 0.07, 2.36, 7]} />
        <meshStandardMaterial color="#a9a35a" roughness={0.82} flatShading />
      </mesh>
      {[0.62, 1.42].map((y) => <mesh key={`node-${y}`} position={[x, y, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.06, 7]} />
        <meshStandardMaterial color="#7f7a3e" roughness={0.86} />
      </mesh>)}
      <mesh position={[x, 0.03, 0]}>
        <boxGeometry args={[0.22, 0.06, 0.52]} />
        <meshStandardMaterial color="#6d5a3a" roughness={0.9} />
      </mesh>
    </group>)}
    <mesh position={[0, RACK_BAR_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.06, 2.16, 7]} />
      <meshStandardMaterial color="#b6ae62" roughness={0.8} flatShading />
    </mesh>
    {[-0.94, 0.94].map((x) => <mesh key={`bar-joint-${x}`} position={[x, RACK_BAR_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.075, 0.075, 0.07, 7]} />
      <meshStandardMaterial color="#7f7a3e" roughness={0.86} />
    </mesh>)}
    <mesh position={[0, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 1.88, 6]} />
      <meshStandardMaterial color="#8e8848" roughness={0.86} />
    </mesh>
  </group>;
}

function buildFoldGeometry(foldType: IndigoFoldType): THREE.BufferGeometry {
  if (foldType === "triangle") {
    const geometry = new THREE.CylinderGeometry(0.34, 0.34, CLOTH_LENGTH, 3, 22, false);
    geometry.rotateZ(Math.PI / 2);
    geometry.computeVertexNormals();
    return geometry;
  }
  const geometry = new THREE.BoxGeometry(CLOTH_LENGTH, 0.62, 0.34, 28, 6, 2);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const pleat = Math.sin((x / CLOTH_LENGTH) * Math.PI * 9) * 0.06;
    position.setZ(index, z + pleat * (0.62 + 0.38 * Math.cos((y / 0.62) * Math.PI)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

interface BandFrame {
  cx: number;
  cy: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
}

/** 把 2D 綁帶（位置＋角度）換算成布塊的局部座標框架。 */
function bandFrame(band: IndigoBand): BandFrame {
  const radians = (band.angle * Math.PI) / 180;
  return {
    cx: (band.x - 0.5) * CLOTH_LENGTH,
    cy: (0.5 - band.y) * CLOTH_BAND_SPREAD_Y,
    ux: Math.cos(radians),
    uy: Math.sin(radians),
    nx: -Math.sin(radians),
    ny: Math.cos(radians),
  };
}

/**
 * 布面被勒進去的深度（0–1）。離綁線越近、緊度越高，凹痕越深；
 * 凹痕沿 angle 的方向延伸，所以斜綁與交叉綁都會留下各自的勒痕。
 */
function bandPinch(frame: BandFrame, x: number, y: number, tension: number): number {
  const across = (x - frame.cx) * frame.nx + (y - frame.cy) * frame.ny;
  const width = 0.052 + (1 - tension) * 0.036;
  const falloff = Math.max(0, 1 - Math.abs(across) / width);
  const smooth = falloff * falloff * (3 - 2 * falloff);
  return smooth * (0.46 + tension * 0.54);
}

/** 沿 Z 軸往布面打一條射線，取得該點的布料表面高度。 */
function surfaceZ(probe: THREE.Mesh, raycaster: THREE.Raycaster, x: number, y: number, from: 1 | -1): number | null {
  raycaster.set(new THREE.Vector3(x, y, from * 1.6), new THREE.Vector3(0, 0, -from));
  const hit = raycaster.intersectObject(probe, false)[0];
  return hit ? hit.point.z : null;
}

/**
 * 用射線量出布塊在綁線方向的弦長，再沿上／下表面取樣，
 * 組出一圈真正貼著布面的橡皮筋（不再是懸空的呼拉圈）。
 * 環的半徑會依緊度縮小，並沉入頂點 pinch 造成的凹痕。
 */
function buildBandLoop(probe: THREE.Mesh, band: IndigoBand): THREE.BufferGeometry | null {
  const frame = bandFrame(band);
  const raycaster = new THREE.Raycaster();
  raycaster.far = 3.4;

  const origin = new THREE.Vector3(frame.cx, frame.cy, 0);
  raycaster.set(origin, new THREE.Vector3(frame.ux, frame.uy, 0));
  const forward = raycaster.intersectObject(probe, false)[0];
  raycaster.set(origin, new THREE.Vector3(-frame.ux, -frame.uy, 0));
  const backward = raycaster.intersectObject(probe, false)[0];
  // 綁線不一定穿過布塊正中，前後弦長要分開量，環才會貼滿整個斷面。
  const headDistance = forward?.distance ?? 0.2;
  const tailDistance = backward?.distance ?? 0.2;
  if (!Number.isFinite(headDistance) || !Number.isFinite(tailDistance)) return null;
  if (headDistance < 0.02 || tailDistance < 0.02) return null;

  const radius = 0.021 + band.tension * 0.008;
  const sink = 1 - (0.46 + band.tension * 0.54) * 0.5;
  const top: THREE.Vector3[] = [];
  const bottom: THREE.Vector3[] = [];
  for (let index = 0; index <= BAND_LOOP_SAMPLES; index += 1) {
    const ratio = index / BAND_LOOP_SAMPLES;
    const along = (-tailDistance + (tailDistance + headDistance) * ratio) * 0.97;
    const x = frame.cx + frame.ux * along;
    const y = frame.cy + frame.uy * along;
    const up = surfaceZ(probe, raycaster, x, y, 1) ?? 0.02;
    const down = surfaceZ(probe, raycaster, x, y, -1) ?? -0.02;
    top.push(new THREE.Vector3(x, y, up * sink + radius * 0.55));
    bottom.push(new THREE.Vector3(x, y, down * sink - radius * 0.55));
  }

  // 兩端各補一個中點，讓環繞過布邊時圓滑收口而不是硬折。
  const capOut = radius * 1.1;
  const head = top[top.length - 1];
  const tail = bottom[bottom.length - 1];
  const startTop = top[0];
  const startBottom = bottom[0];
  const endCap = new THREE.Vector3(
    head.x + frame.ux * capOut,
    head.y + frame.uy * capOut,
    (head.z + tail.z) / 2,
  );
  const startCap = new THREE.Vector3(
    startTop.x - frame.ux * capOut,
    startTop.y - frame.uy * capOut,
    (startTop.z + startBottom.z) / 2,
  );

  const center = new THREE.Vector3(frame.cx, frame.cy, 0);
  const points = [...top, endCap, ...bottom.slice().reverse(), startCap]
    .map((point) => point.clone().sub(center));
  const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.32);
  return new THREE.TubeGeometry(curve, 96, radius, 6, true);
}

function RubberBand({ probe, band }: { probe: THREE.Mesh; band: IndigoBand }) {
  const frame = useMemo(() => bandFrame(band), [band]);
  const loop = useMemo(() => buildBandLoop(probe, band), [probe, band]);
  const meshRef = useRef<THREE.Mesh>(null);
  const age = useRef(0);

  useEffect(() => () => loop?.dispose(), [loop]);

  useFrame((_, delta) => {
    age.current = Math.min(1, age.current + delta * 3.4);
    const mesh = meshRef.current;
    if (!mesh) return;
    // 放開瞬間略大的環「ギュッ！」彈性收縮回布面。
    const decay = Math.exp(-age.current * 7.5);
    mesh.scale.setScalar(1 + decay * 0.3 * Math.cos(age.current * 13));
  });

  if (!loop) return null;
  return <mesh ref={meshRef} geometry={loop} position={[frame.cx, frame.cy, 0]}>
    <meshStandardMaterial
      color="#c98d4e"
      roughness={0.58 - band.tension * 0.12}
      metalness={0.05}
      emissive="#6b3f14"
      emissiveIntensity={0.16 + band.tension * 0.24}
    />
  </mesh>;
}

function RubberBands({ probe, bands }: { probe: THREE.Mesh; bands: IndigoBand[] }) {
  return <group>
    {bands.map((band, index) => <RubberBand key={`rubber-${index}`} probe={probe} band={band} />)}
  </group>;
}

interface GuideShape {
  tension: number;
  tube: THREE.BufferGeometry;
  halo: THREE.BufferGeometry;
  ends: THREE.Vector3[];
}

/** 拖曳中的即時預覽：沿布面投影出一條發光綁線，拉得越長越細越亮。 */
function buildGuide(probe: THREE.Mesh, start: Point, current: Point): GuideShape | null {
  const toLocal = (point: Point) => ({
    x: (point.x / CLOTH_VIEW.w - 0.5) * CLOTH_LENGTH,
    y: (0.5 - point.y / CLOTH_VIEW.h) * CLOTH_BAND_SPREAD_Y,
  });
  const from = toLocal(start);
  const to = toLocal(current);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 0.004) return null;

  const raycaster = new THREE.Raycaster();
  raycaster.far = 3.4;
  const heights: Array<number | null> = [];
  for (let index = 0; index <= GUIDE_SAMPLES; index += 1) {
    const ratio = index / GUIDE_SAMPLES;
    const x = from.x + (to.x - from.x) * ratio;
    const y = from.y + (to.y - from.y) * ratio;
    heights.push(surfaceZ(probe, raycaster, x, y, 1));
  }
  // 起點落在布外時，沿用最近的命中高度，避免預覽線穿進布裡。
  const firstHit = heights.findIndex((height) => height !== null);
  if (firstHit < 0) return null;
  const filled = heights.map((height, index) => {
    if (height !== null) return height;
    const fallback = index < firstHit
      ? heights[firstHit]
      : heights.slice(0, index).reverse().find((entry) => entry !== null);
    return fallback ?? 0.02;
  });
  const points = filled.map((height, index) => {
    const ratio = index / GUIDE_SAMPLES;
    return new THREE.Vector3(
      from.x + (to.x - from.x) * ratio,
      from.y + (to.y - from.y) * ratio,
      height + 0.026,
    );
  });

  const tension = clamp(
    (length - (TIE_MIN_DISTANCE / CLOTH_VIEW.w) * CLOTH_LENGTH) / ((110 / CLOTH_VIEW.w) * CLOTH_LENGTH),
    0.12,
    1,
  );
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.28);
  const radius = 0.032 - tension * 0.015;
  return {
    tension,
    tube: new THREE.TubeGeometry(curve, 40, radius, 6, false),
    halo: new THREE.TubeGeometry(curve, 40, radius * 2.3, 6, false),
    ends: [points[0], points[points.length - 1]],
  };
}

function ElasticGuide3D({ probe, start, current }: { probe: THREE.Mesh; start: Point; current: Point }) {
  const guide = useMemo(() => buildGuide(probe, start, current), [probe, start, current]);
  const coreRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => () => {
    guide?.tube.dispose();
    guide?.halo.dispose();
  }, [guide]);

  useFrame(({ clock }) => {
    if (!coreRef.current || !guide) return;
    coreRef.current.emissiveIntensity = 1.1 + guide.tension * 2.6 + Math.sin(clock.elapsedTime * 11) * 0.18;
  });

  if (!guide) return null;
  return <group>
    <mesh geometry={guide.tube}>
      <meshStandardMaterial
        ref={coreRef}
        color="#e2a765"
        emissive="#ffb84d"
        emissiveIntensity={1.4}
        roughness={0.36}
        metalness={0.06}
      />
    </mesh>
    <mesh geometry={guide.halo}>
      <meshBasicMaterial
        color="#ffd58a"
        transparent
        opacity={0.1 + guide.tension * 0.24}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
    {guide.ends.map((point, index) => <mesh key={`guide-end-${index}`} position={[point.x, point.y, point.z]}>
      <sphereGeometry args={[0.022 + guide.tension * 0.012, 8, 6]} />
      <meshStandardMaterial color="#fff0d0" emissive="#ffb84d" emissiveIntensity={1.2 + guide.tension} roughness={0.4} />
    </mesh>)}
  </group>;
}

function Droplets({ active }: { active: boolean }) {
  const geometry = useMemo(() => {
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DROPLET_COUNT * 3), 3));
    return buffer;
  }, []);
  const dropsRef = useRef(DROPLET_SEEDS.map((seed) => ({ ...seed, t: seed.phase })));

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (!active) return;
    const position = geometry.attributes.position as THREE.BufferAttribute;
    dropsRef.current.forEach((drop, index) => {
      drop.t += delta * drop.speed;
      if (drop.t > 1) drop.t = 0;
      position.setXYZ(
        index,
        drop.x + Math.sin(drop.t * 9 + drop.phase * 6) * 0.02,
        1.34 - drop.t * 0.82,
        drop.z,
      );
    });
    position.needsUpdate = true;
  });

  if (!active) return null;
  return <points geometry={geometry}>
    <pointsMaterial color="#bfe4ff" size={0.045} transparent opacity={0.9} depthWrite={false} sizeAttenuation />
  </points>;
}

function FoldedCloth({
  foldType,
  bands,
  drag,
  clothY,
  clothColor,
  spin,
}: {
  foldType: IndigoFoldType;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  clothY: number;
  clothColor: string;
  spin: boolean;
}) {
  const geometry = useMemo(() => buildFoldGeometry(foldType), [foldType]);
  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array as ArrayLike<number>),
    [geometry],
  );
  // 未變形的參考布塊：只拿來做射線量測，確保橡皮筋環不會因為勒痕而抖動。
  const probe = useMemo(() => new THREE.Mesh(
    buildFoldGeometry(foldType),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
  ), [foldType]);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const popRef = useRef(1);

  useEffect(() => () => {
    probe.geometry.dispose();
    (probe.material as THREE.Material).dispose();
  }, [probe]);

  useLayoutEffect(() => {
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const frames = bands.map(bandFrame);
    for (let index = 0; index < position.count; index += 1) {
      const bx = basePositions[index * 3];
      const by = basePositions[index * 3 + 1];
      const bz = basePositions[index * 3 + 2];
      let offsetX = 0;
      let offsetY = 0;
      let squeeze = 1;
      for (let band = 0; band < bands.length; band += 1) {
        const frame = frames[band];
        const amount = bandPinch(frame, bx, by, bands[band].tension);
        if (amount < 0.002) continue;
        // 往綁線收腰：兩側布料被拉向綁線，厚度同步被壓扁成凹痕。
        const across = (bx - frame.cx) * frame.nx + (by - frame.cy) * frame.ny;
        const pull = across * amount * 0.62;
        offsetX -= frame.nx * pull;
        offsetY -= frame.ny * pull;
        squeeze *= 1 - amount * 0.5;
      }
      position.setXYZ(index, bx + offsetX, by + offsetY, bz * squeeze);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [bands, basePositions, geometry]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    materialRef.current?.color.set(clothColor);
  }, [clothColor]);

  useEffect(() => {
    popRef.current = 0.8;
  }, [foldType]);

  useFrame(({ clock }, delta) => {
    popRef.current = THREE.MathUtils.lerp(popRef.current, 1, 1 - Math.exp(-9 * delta));
    const group = groupRef.current;
    if (!group) return;
    group.scale.setScalar(popRef.current);
    group.rotation.y = -0.18 + (spin ? Math.sin(clock.elapsedTime * 0.65) * 0.24 : 0);
  });

  return <group ref={groupRef} position={[0, clothY, 0.06]} rotation={[0.08, -0.18, 0.05]}>
    <mesh geometry={geometry}>
      <meshStandardMaterial
        ref={materialRef}
        color={clothColor}
        roughness={0.92}
        metalness={0}
        side={THREE.DoubleSide}
        flatShading
      />
    </mesh>
    <RubberBands probe={probe} bands={bands} />
    {drag && <ElasticGuide3D probe={probe} start={drag.start} current={drag.current} />}
  </group>;
}

function createPatternTexture(pattern: IndigoPattern): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 768;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const scale = size / 200;
  const deep = pattern.dyeLevel === "deep";
  context.save();
  context.scale(scale, scale);

  const background = context.createLinearGradient(0, 0, 200, 200);
  if (deep) {
    background.addColorStop(0, "#2f5d8a");
    background.addColorStop(0.55, "#1d3f63");
    background.addColorStop(1, "#0d1f38");
  } else {
    background.addColorStop(0, "#6d9bbd");
    background.addColorStop(0.55, "#527ea8");
    background.addColorStop(1, "#3f6b96");
  }
  context.fillStyle = background;
  context.fillRect(0, 0, 200, 200);

  context.globalAlpha = 0.12;
  context.strokeStyle = "#ffffff";
  context.lineWidth = 0.35;
  for (let line = 0; line <= 200; line += 6) {
    context.beginPath();
    context.moveTo(line, 0);
    context.lineTo(line, 200);
    context.stroke();
    context.beginPath();
    context.moveTo(0, line);
    context.lineTo(200, line);
    context.stroke();
  }

  for (const shape of pattern.shapes) {
    context.globalAlpha = shape.opacity ?? 1;
    if (shape.kind === "circle") {
      context.beginPath();
      context.arc(shape.cx ?? 100, shape.cy ?? 100, shape.r ?? 0, 0, Math.PI * 2);
      context.fillStyle = shape.fill;
      context.fill();
      if (shape.stroke) {
        context.strokeStyle = shape.stroke;
        context.lineWidth = shape.strokeWidth ?? 1;
        context.stroke();
      }
    } else if (shape.d) {
      const path = new Path2D(shape.d);
      context.fillStyle = shape.fill;
      context.fill(path, shape.fillRule ?? "nonzero");
      if (shape.stroke) {
        context.strokeStyle = shape.stroke;
        context.lineWidth = shape.strokeWidth ?? 1;
        context.stroke(path);
      }
    }
  }

  // 每條橡皮筋的防染條紋：角度決定斜度、位置決定落點、緊度決定寬度與亮度，
  // 交叉綁法還會在交會處疊出雙重防染的星芒。
  const marks = bandMarks(pattern);
  for (const mark of marks) {
    context.save();
    context.translate(mark.cx, mark.cy);
    context.rotate((mark.angle * Math.PI) / 180);
    context.globalAlpha = 0.2 + mark.tension * 0.44;
    context.fillStyle = "#f8fcff";
    context.beginPath();
    context.moveTo(-mark.length / 2, 0);
    context.quadraticCurveTo(0, -mark.width, mark.length / 2, 0);
    context.quadraticCurveTo(0, mark.width, -mark.length / 2, 0);
    context.fill();
    context.globalAlpha = 0.52 + mark.tension * 0.4;
    context.strokeStyle = "#ffffff";
    context.lineWidth = 0.9 + mark.tension * 1.4;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-mark.length * 0.46, 0);
    context.lineTo(mark.length * 0.46, 0);
    context.stroke();
    context.globalAlpha = 0.24 + mark.tension * 0.34;
    context.lineWidth = 0.8 + mark.tension * 0.8;
    for (const sign of [-1, 1]) {
      context.beginPath();
      context.moveTo(sign * mark.length * 0.3, -mark.width * 0.9);
      context.lineTo(sign * mark.length * 0.3, mark.width * 0.9);
      context.stroke();
    }
    context.restore();
  }
  context.globalAlpha = 0.72;
  context.fillStyle = "#ffffff";
  for (const cross of bandCrossings(marks)) {
    context.beginPath();
    context.arc(cross.x, cross.y, cross.r, 0, Math.PI * 2);
    context.fill();
  }

  context.globalAlpha = 1;
  context.strokeStyle = "#0b1c2e";
  context.lineWidth = 1.5;
  context.strokeRect(1, 1, 198, 198);
  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function HangingCloth({ pattern }: { pattern: IndigoPattern }) {
  const texture = useMemo(() => createPatternTexture(pattern), [pattern]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(HANGING_CLOTH_W, HANGING_CLOTH_H, 22, 26), []);
  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array as ArrayLike<number>),
    [geometry],
  );

  useEffect(() => () => texture?.dispose(), [texture]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const time = clock.elapsedTime;
    for (let index = 0; index < position.count; index += 1) {
      const bx = basePositions[index * 3];
      const by = basePositions[index * 3 + 1];
      const hang = clamp((HANGING_CLOTH_H / 2 - by) / HANGING_CLOTH_H, 0, 1);
      const wave = Math.sin(bx * 4.4 + time * 1.7) * 0.055 + Math.sin(bx * 8.2 - time * 2.3) * 0.024;
      const lift = Math.sin(by * 2.2 + time * 1.1) * 0.018;
      position.setXYZ(index, bx, by, (wave + lift) * Math.pow(hang, 1.25));
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return <group position={[0, HANGING_CLOTH_CENTER_Y, RACK_Z + 0.09]} rotation={[0.02, 0.04, 0]}>
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={texture}
        color={texture ? "#ffffff" : "#2f5d8a"}
        side={THREE.DoubleSide}
        roughness={0.9}
        metalness={0}
      />
    </mesh>
    {[-0.5, 0.5].map((x) => <mesh key={`peg-${x}`} position={[x, HANGING_CLOTH_H / 2 - 0.02, 0.03]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.018, 0.018, 0.14, 5]} />
      <meshStandardMaterial color="#8d6b3d" roughness={0.8} />
    </mesh>)}
  </group>;
}

interface IndigoSceneProps {
  step: IndigoStep;
  foldType: IndigoFoldType | null;
  previewFold: IndigoFoldType;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  clothOffset: number;
  dyeProgress: number;
  clothColor: string;
  pattern: IndigoPattern | null;
  droplets: boolean;
}

function IndigoScene({
  step,
  foldType,
  previewFold,
  bands,
  drag,
  clothOffset,
  clothColor,
  pattern,
  droplets,
}: IndigoSceneProps) {
  const reveal = step === "reveal";
  const [orbitReady, setOrbitReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const activeFold = foldType ?? previewFold;
  const clothY = CLOTH_REST_Y - clothOffset * (CLOTH_REST_Y - CLOTH_DIP_Y);
  const immersed = step === "dye" && clothOffset >= DYE_IMMERSE_OFFSET;

  useEffect(() => {
    if (!reveal) setOrbitReady(false);
  }, [reveal]);

  useEffect(() => {
    if (reveal) setAutoRotate(true);
  }, [reveal]);

  return <>
    <SceneDisposer />
    <CameraRig reveal={reveal} onSettled={() => setOrbitReady(true)} />

    <ambientLight intensity={0.68} />
    <hemisphereLight args={["#fff7e8", "#4a3a2a", 0.62]} />
    <directionalLight position={[3.4, 5.2, 4.2]} intensity={1.2} color="#fff2d8" />
    <directionalLight position={[-3.8, 2.8, -3.4]} intensity={0.34} color="#ffe0b8" />
    <pointLight position={[0, 2.2, 1.0]} intensity={0.34} color="#fff4dd" distance={7} />

    <IndigoFloor />
    <BambooRack />
    <IndigoVat immersed={immersed} />

    {reveal && pattern
      ? <>
        <HangingCloth pattern={pattern} />
        <Droplets active={droplets} />
      </>
      : <>
        <FoldedCloth
          foldType={activeFold}
          bands={bands}
          drag={drag}
          clothY={clothY}
          clothColor={clothColor}
          spin={step === "fold"}
        />
        <Droplets active={droplets} />
      </>}

    {reveal && orbitReady && <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={1.2}
      minDistance={1.8}
      maxDistance={6.8}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, HANGING_CLOTH_CENTER_Y, RACK_Z]}
      onStart={() => setAutoRotate(false)}
    />}
  </>;
}

class IndigoCanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Indigo 3D canvas failed, falling back to 2D.", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface IndigoStage3DProps extends IndigoSceneProps {
  interactive: boolean;
  hint: string;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onCanvasError: () => void;
}

function IndigoStage3D({
  interactive,
  hint,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
  ...sceneProps
}: IndigoStage3DProps) {
  const mobile = useIsMobile();
  const pageHidden = usePageHidden();

  return <div
    className="craft-stage-3d"
    style={{
      position: "relative",
      width: "100%",
      aspectRatio: "1 / 1",
      borderRadius: 18,
      overflow: "hidden",
      background: "radial-gradient(circle at 42% 26%, #fbf7ec 0%, #e2dac6 58%, #c2b79f 100%)",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      cursor: sceneProps.step === "reveal" ? "grab" : interactive ? "crosshair" : "default",
      boxShadow: "inset 0 0 46px #2a201326",
    }}
  >
    <IndigoCanvasBoundary onError={onCanvasError}>
      <Canvas
        frameloop={pageHidden ? "never" : "always"}
        dpr={canvasDpr(mobile)}
        gl={canvasGl(mobile)}
        onCreated={guardWebGLContext}
        camera={{ position: [3.0, 2.45, 4.3], fov: 38, near: 0.1, far: 60 }}
        style={{ display: "block", touchAction: "none" }}
      >
        <SceneResourceCleanup />
        <IndigoScene {...sceneProps} />
      </Canvas>
    </IndigoCanvasBoundary>

    {interactive && <div
      role="application"
      aria-label={hint}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "absolute", inset: 0, zIndex: 2, touchAction: "none", cursor: "crosshair" }}
    />}

    <p style={{
      position: "absolute",
      left: 10,
      bottom: 8,
      zIndex: 3,
      margin: 0,
      padding: "4px 9px",
      borderRadius: 999,
      background: "#241b18d9",
      color: "#f7ead9",
      fontFamily: "var(--font-jp)",
      fontSize: ".68rem",
      fontWeight: 800,
      letterSpacing: ".05em",
      pointerEvents: "none",
    }}>{hint}</p>
  </div>;
}
