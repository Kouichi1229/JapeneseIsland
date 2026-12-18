"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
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
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, type CraftPoint as Point } from "./craftMath";

type IndigoStep = "fold" | "tie" | "dye" | "reveal";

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
  const centers = bands.map((band) => ({ x: band.x * CLOTH_VIEW.w, y: band.y * CLOTH_VIEW.h, tension: band.tension }));
  const samples: Point[] = [];
  const perEdge = 10;
  for (let edge = 0; edge < base.length; edge += 1) {
    const from = base[edge];
    const to = base[(edge + 1) % base.length];
    for (let step = 0; step < perEdge; step += 1) {
      const ratio = step / perEdge;
      const point = { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
      let nearest: { x: number; y: number; tension: number } | null = null;
      let nearestDistance = 52;
      for (const center of centers) {
        const distance = Math.hypot(center.x - point.x, center.y - point.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = center;
        }
      }
      if (nearest) {
        const falloff = 1 - nearestDistance / 52;
        const pull = falloff * falloff * (8 + nearest.tension * 12);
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
  const [step, setStep] = useState<IndigoStep>("fold");
  const [foldType, setFoldType] = useState<IndigoFoldType | null>(null);
  const [bands, setBands] = useState<IndigoBand[]>([]);
  const [drag, setDrag] = useState<{ start: Point; current: Point } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dyeMs, setDyeMs] = useState(0);
  const [clothOffset, setClothOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pattern, setPattern] = useState<IndigoPattern | null>(null);

  const dyeMsRef = useRef(0);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const immersedRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragRef = useRef<{ start: Point; current: Point } | null>(null);

  const fold = foldType ? getIndigoFold(foldType) : null;

  useEffect(() => {
    if (step !== "dye") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const delta = now - last;
      last = now;
      if (draggingRef.current && offsetRef.current >= DYE_IMMERSE_OFFSET && dyeMsRef.current < INDIGO_MAX_DYE_MS) {
        dyeMsRef.current = Math.min(INDIGO_MAX_DYE_MS, dyeMsRef.current + delta);
        setDyeMs(dyeMsRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [step]);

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
    setBands([]);
    setDrag(null);
    setStep("tie");
    setNotice(null);
    playUiClick();
  };

  const handleTieDown = (event: ReactPointerEvent<SVGPathElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, CLOTH_VIEW);
    dragRef.current = { start: point, current: point };
    setDrag(dragRef.current);
    playIslandTap();
  };

  const handleTieMove = (event: ReactPointerEvent<SVGPathElement>) => {
    const current = dragRef.current;
    if (!current) return;
    dragRef.current = { start: current.start, current: svgPoint(event, CLOTH_VIEW) };
    setDrag(dragRef.current);
  };

  const handleTieUp = (event: ReactPointerEvent<SVGPathElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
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
    setBands([...bands, band]);
    setNotice(null);
    burst("ギュッ！", { x: band.x * 100, y: band.y * 100, tone: "ink", hapticMs: 30 });
    playDangoChime();
  };

  const handleDyeDown = (event: ReactPointerEvent<SVGGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartYRef.current = svgPoint(event, DYE_VIEW).y;
    draggingRef.current = true;
    setDragging(true);
    setNotice(null);
    playIslandTap();
  };

  const handleDyeMove = (event: ReactPointerEvent<SVGGElement>) => {
    if (!draggingRef.current) return;
    const point = svgPoint(event, DYE_VIEW);
    const next = clamp((point.y - dragStartYRef.current) / 90, 0, 1);
    offsetRef.current = next;
    setClothOffset(next);
    if (next >= DYE_IMMERSE_OFFSET && !immersedRef.current) {
      immersedRef.current = true;
      burst("ジャブン…", { x: 50, y: 64, tone: "ink", hapticMs: 25 });
    } else if (next < DYE_IMMERSE_OFFSET && immersedRef.current) {
      immersedRef.current = false;
    }
  };

  const handleDyeUp = (event: ReactPointerEvent<SVGGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    finishDye();
  };

  const dyeProgress = indigoDyeProgress(dyeMs);
  const pinchedCloth = foldType ? buildPinchedClothPath(foldType, bands) : "";
  const clothTop = mixHex("#f8fbfd", "#0f2544", dyeProgress);
  const clothBottom = mixHex("#dfeaf2", "#22486f", dyeProgress);
  const liveLevel = classifyIndigoDye(dyeMs);

  return <div className="indigo-game">
    <ol className="craft-step-track" aria-label="藍染步驟">
      {(["fold", "tie", "dye", "reveal"] as IndigoStep[]).map((entry, index) => <li
        key={entry}
        className={entry === step ? "is-current" : ["fold", "tie", "dye", "reveal"].indexOf(step) > index ? "is-done" : ""}
      >{["① 摺布", "② 綁橡皮筋", "③ 浸染", "④ 展開"][index]}</li>)}
    </ol>

    {step === "fold" && <div className="craft-step-panel">
      <p className="craft-step-copy">先選一種摺法。摺法決定花紋的對稱方式，之後展開就會看到結果。<span className="craft-ja">布を折ります。</span></p>
      <div className="indigo-fold-grid">
        {INDIGO_FOLDS.map((entry) => <button
          key={entry.id}
          type="button"
          className="indigo-fold-card"
          onClick={() => chooseFold(entry.id)}
        >
          <FoldDiagram fold={entry.id} />
          <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
          <span>{entry.nameZh}</span>
          <small>{entry.descriptionZh}</small>
        </button>)}
      </div>
    </div>}

    {step === "tie" && fold && foldType && <div className="craft-step-panel">
      <p className="craft-step-copy">
        用手指或滑鼠從布的一側拉到另一側：拉得越長，橡皮筋越細越緊。放開就「ギュッ！」箍住布。
        <span className="craft-ja">輪ゴムで縛ります。</span>
      </p>
      <div className="craft-stage">
        <svg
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
        </svg>
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">已綁 {bands.length} / {INDIGO_MAX_BANDS} 條・每條的位置與角度都會影響展開後的防染白紋</p>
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
        按住布塊往下拖進染缸，並維持按壓：顏色會從水色漸變成濃紺。放開即決定深淺（最長 {INDIGO_MAX_DYE_MS / 1000} 秒）。
        <span className="craft-ja">藍に浸します。</span>
      </p>
      <div className="craft-stage">
        <svg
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
        </svg>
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
      <p className="craft-note">{dragging ? "維持按壓中…放開即取出" : "按住布塊往下拖進染缸"}</p>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "reveal" && pattern && fold && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {fold.nameZh}＋{LEVEL_LABEL[pattern.dyeLevel]}，展開後是{pattern.symmetry === "radial-180" ? "旋轉 180° 仍對稱的放射花紋" : "上下鏡射的條紋花紋"}。
        <span className="craft-ja">布を広げます。</span>
      </p>
      <div className="indigo-reveal">
        <IndigoPatternSvg pattern={pattern} />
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
    <path d={d} fill="none" stroke="#6b4a2c" strokeWidth={thickness + 1.5} strokeLinecap="round" opacity="0.35" />
    <path d={d} fill="none" stroke="#b9803f" strokeWidth={thickness} strokeLinecap="round" opacity="0.95" />
    <path d={d} fill="none" stroke="#f0d6b4" strokeWidth={Math.max(1, thickness * 0.32)} strokeLinecap="round" opacity="0.9" />
    <circle cx={start.x} cy={start.y} r={4.5} fill="#8a5a30" />
    <circle cx={current.x} cy={current.y} r={4.5} fill="#8a5a30" />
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

function IndigoPatternSvg({ pattern }: { pattern: IndigoPattern }) {
  const deep = pattern.dyeLevel === "deep";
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
  </svg>;
}
