"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CraftDefinition } from "@/features/culture/types";
import {
  WAGASHI_GOLD_TARGET,
  WAGASHI_KNEAD_TURNS,
  WAGASHI_PRESS_MIN_LENGTH,
  WAGASHI_PRESS_TARGET,
  WAGASHI_SEASONS,
  accumulateWagashiKnead,
  addWagashiPress,
  buildWagashiDoughPath,
  createWagashiState,
  getWagashiPetalAngles,
  getWagashiSeason,
  isWagashiComplete,
  isWagashiShaped,
  placeWagashiGold,
  wagashiKneadProgress,
  type WagashiSeason,
  type WagashiSeasonId,
  type WagashiState,
} from "@/features/culture/crafts/wagashiSculpt";
import { playBeatHit, playDangoChime, playIslandTap, playKarutaVictory, playUiClick } from "@/utils/soundEffects";
import { CraftBurstLayer, useCraftFeedback } from "./craftFeedback";
import { clamp, mixHex, svgPoint, toPercent, type CraftPoint as Point } from "./craftMath";

type WagashiStep = "season" | "shape" | "press" | "gold" | "done";

const WAGASHI_VIEW = { w: 200, h: 200 };
const PRESS_START_RADIUS = 32;

const STEP_LABELS = ["① 選季節", "② 揉捏塑形", "③ 三角棒壓紋", "④ 點綴金箔", "⑤ 完成"];
const STEP_ORDER: WagashiStep[] = ["season", "shape", "press", "gold", "done"];

function angleOf(point: Point): number {
  return (Math.atan2(point.y - 100, point.x - 100) * 180) / Math.PI;
}

function shortestAngleDelta(current: number, previous: number): number {
  let delta = current - previous;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return delta;
}

function groovePath(angleDeg: number, length: number): string {
  const radians = (angleDeg * Math.PI) / 180;
  const inner = 5;
  const outer = 5 + clamp(length, 0, 1) * 49;
  const sweep = 0.16;
  const midRadius = (inner + outer) / 2;
  const x1 = 100 + Math.cos(radians) * inner;
  const y1 = 100 + Math.sin(radians) * inner;
  const cx = 100 + Math.cos(radians + sweep) * midRadius;
  const cy = 100 + Math.sin(radians + sweep) * midRadius;
  const x2 = 100 + Math.cos(radians) * outer;
  const y2 = 100 + Math.sin(radians) * outer;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function polarPoint(radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return { x: 100 + Math.cos(radians) * radius, y: 100 + Math.sin(radians) * radius };
}

/** 三角棒壓出的立體花瓣輪廓：由中心向外張開的飽滿水滴形。 */
function petalPath(angleDeg: number, length: number): string {
  const ratio = clamp(length, 0, 1);
  const inner = 8;
  const outer = 12 + ratio * 44;
  const halfSpread = 13 + ratio * 9;
  const shoulder = (inner + outer) * 0.56;
  const baseLeft = polarPoint(inner, angleDeg - 5);
  const baseRight = polarPoint(inner, angleDeg + 5);
  const shoulderLeft = polarPoint(shoulder, angleDeg - halfSpread);
  const shoulderRight = polarPoint(shoulder, angleDeg + halfSpread);
  const tip = polarPoint(outer, angleDeg);
  return `M ${baseLeft.x.toFixed(2)} ${baseLeft.y.toFixed(2)}`
    + ` Q ${shoulderLeft.x.toFixed(2)} ${shoulderLeft.y.toFixed(2)} ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`
    + ` Q ${shoulderRight.x.toFixed(2)} ${shoulderRight.y.toFixed(2)} ${baseRight.x.toFixed(2)} ${baseRight.y.toFixed(2)} Z`;
}

export interface WagashiSculptGameProps {
  craft: CraftDefinition;
  onFinished: () => void;
}

export default function WagashiSculptGame({ craft, onFinished }: WagashiSculptGameProps) {
  const { bursts, burst } = useCraftFeedback();
  const [step, setStep] = useState<WagashiStep>("season");
  const [state, setState] = useState<WagashiState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [kneadPoint, setKneadPoint] = useState<Point | null>(null);
  const [pressPreview, setPressPreview] = useState<{ angle: number; length: number } | null>(null);
  const [pressPoint, setPressPoint] = useState<Point | null>(null);

  const kneadingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const kneadBurstRef = useRef(0);
  const pressingRef = useRef(false);
  const pressPreviewRef = useRef<{ angle: number; length: number } | null>(null);
  const lastGoldPointRef = useRef<Point | null>(null);

  const season = state ? getWagashiSeason(state.seasonId) : null;
  const kneadProgress = state ? wagashiKneadProgress(state) : 0;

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
    setState(createWagashiState(seasonId));
    setStep("shape");
    setNotice(null);
    kneadBurstRef.current = 0;
    playIslandTap();
  };

  const handleKneadDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    kneadingRef.current = true;
    lastAngleRef.current = angleOf(point);
    setKneadPoint(point);
    playIslandTap();
  };

  const handleKneadMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!kneadingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    setKneadPoint(point);
    const current = angleOf(point);
    const delta = shortestAngleDelta(current, lastAngleRef.current);
    lastAngleRef.current = current;
    const radians = (delta * Math.PI) / 180;
    setState((value) => (value ? accumulateWagashiKnead(value, radians) : value));
  };

  const handleKneadUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    kneadingRef.current = false;
  };

  const handlePressDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    const point = svgPoint(event, WAGASHI_VIEW);
    const distance = Math.hypot(point.x - 100, point.y - 100);
    if (distance > PRESS_START_RADIUS) {
      setNotice("請從和菓子的中心往外劃，像用三角棒壓出花瓣。");
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    pressingRef.current = true;
    pressPreviewRef.current = { angle: angleOf(point), length: 0 };
    setPressPreview(pressPreviewRef.current);
    setPressPoint(point);
    setNotice(null);
    playIslandTap();
  };

  const handlePressMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!pressingRef.current) return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const angle = angleOf(point);
    const length = clamp(Math.hypot(point.x - 100, point.y - 100) / 56, 0, 1);
    pressPreviewRef.current = { angle, length };
    setPressPreview({ angle, length });
    setPressPoint(point);
  };

  const handlePressUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pressingRef.current = false;
    const preview = pressPreviewRef.current;
    pressPreviewRef.current = null;
    setPressPreview(null);
    setPressPoint(null);
    if (!preview || preview.length < WAGASHI_PRESS_MIN_LENGTH) return;
    setState((value) => (value ? addWagashiPress(value, preview.angle, preview.length) : value));
    const percent = toPercent(
      { x: 100 + Math.cos((preview.angle * Math.PI) / 180) * preview.length * 56, y: 100 + Math.sin((preview.angle * Math.PI) / 180) * preview.length * 56 },
      WAGASHI_VIEW,
    );
    burst("スーッ…", { x: percent.x, y: percent.y, tone: "ink", hapticMs: 30 });
    playUiClick();
  };

  const handleGoldDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = svgPoint(event, WAGASHI_VIEW);
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.buttons === 0 && event.pointerType === "mouse") return;
    const point = svgPoint(event, WAGASHI_VIEW);
    const last = lastGoldPointRef.current;
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 16) return;
    lastGoldPointRef.current = point;
    placeGold(point);
  };

  const handleGoldUp = (event: ReactPointerEvent<SVGSVGElement>) => {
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

  const stepIndex = STEP_ORDER.indexOf(step);

  return <div className="wagashi-game">
    <ol className="craft-step-track" aria-label="和菓子步驟">
      {STEP_LABELS.map((label, index) => <li
        key={label}
        className={index === stepIndex ? "is-current" : stepIndex > index ? "is-done" : ""}
      >{label}</li>)}
    </ol>

    {step === "season" && <div className="craft-step-panel">
      <p className="craft-step-copy">選一個季節主題。和菓子最重視「季節感」，顏色與紋樣都跟著季節走。<span className="craft-ja">季節を選びます。</span></p>
      <div className="wagashi-season-grid">
        {WAGASHI_SEASONS.map((entry) => <button
          key={entry.id}
          type="button"
          className="wagashi-season-card"
          style={{ ["--wagashi-petal" as string]: entry.petalColor, ["--wagashi-accent" as string]: entry.accentColor }}
          onClick={() => chooseSeason(entry.id)}
        >
          <span className="wagashi-season-swatch" aria-hidden="true" />
          <strong lang="ja" className="font-jp">{entry.nameJa}</strong>
          <span>{entry.nameZh}</span>
          <small>{entry.motifZh}</small>
        </button>)}
      </div>
    </div>}

    {step === "shape" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        按住麵團繞著中心畫圈揉捏：累計繞行角度，不規則的麵團就會漸漸收斂成飽滿的圓球。
        <span className="craft-ja">生地を丸めます。</span>
      </p>
      <div className="craft-stage">
        <WagashiCanvas
          season={season}
          state={state}
          mode="shape"
          doughPath={buildWagashiDoughPath(state.seasonId, kneadProgress)}
          kneadPoint={kneadPoint}
          handlers={{
            onPointerDown: handleKneadDown,
            onPointerMove: handleKneadMove,
            onPointerUp: handleKneadUp,
            onPointerCancel: handleKneadUp,
          }}
        />
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="matcha-progress">
        <div className="matcha-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(kneadProgress * 100)}>
          <span style={{ width: `${kneadProgress * 100}%` }} />
        </div>
        <p className="matcha-progress-label">揉捏 {Math.round(kneadProgress * 100)}%（目標繞行 {WAGASHI_KNEAD_TURNS} 圈）</p>
      </div>
    </div>}

    {step === "press" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        從和菓子中心往外滑動，用三角棒壓出立體花瓣（{state.pressStrokes.length} / {WAGASHI_PRESS_TARGET} 道）。
        <span className="craft-ja">三角棒で模様を押します。</span>
      </p>
      <div className="craft-stage">
        <WagashiCanvas
          season={season}
          state={state}
          mode="press"
          pressPreview={pressPreview}
          pressPoint={pressPoint}
          handlers={{
            onPointerDown: handlePressDown,
            onPointerMove: handlePressMove,
            onPointerUp: handlePressUp,
            onPointerCancel: handlePressUp,
          }}
        />
        <CraftBurstLayer bursts={bursts} />
      </div>
      <div className="wagashi-slot-row" aria-hidden="true">
        {getWagashiPetalAngles().map((angle, index) => <span
          key={angle}
          className={`wagashi-slot ${state.pressStrokes.some((stroke) => stroke.slot === index) ? "is-done" : ""}`}
        >{index + 1}</span>)}
      </div>
      <div className="craft-button-row">
        <button
          type="button"
          className="craft-primary-button"
          disabled={state.pressStrokes.length < WAGASHI_PRESS_TARGET}
          onClick={() => { setStep("gold"); setNotice(null); playUiClick(); }}
        >花瓣壓好了，點金箔 →</button>
        <button
          type="button"
          className="craft-secondary-button"
          disabled={state.pressStrokes.length === 0}
          onClick={() => { setState((value) => (value ? { ...value, pressStrokes: [] } : value)); playUiClick(); }}
        >重壓花紋</button>
      </div>
      {notice && <p className="craft-notice" role="status">{notice}</p>}
    </div>}

    {step === "gold" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        用竹鑷子夾起金箔，點擊或拖曳放到喜歡的位置（{state.goldPlacements.length} / {WAGASHI_GOLD_TARGET} 片）。
        <span className="craft-ja">金箔を飾ります。</span>
      </p>
      <div className="craft-stage">
        <WagashiCanvas
          season={season}
          state={state}
          mode="gold"
          handlers={{
            onPointerDown: handleGoldDown,
            onPointerMove: handleGoldMove,
            onPointerUp: handleGoldUp,
            onPointerCancel: handleGoldUp,
          }}
        />
        <CraftBurstLayer bursts={bursts} />
      </div>
      <p className="craft-note">金箔越靠近菓子中心越亮；拖曳可連續撒上多片。</p>
    </div>}

    {step === "done" && season && state && <div className="craft-step-panel">
      <p className="craft-step-copy">
        {season.nameZh}練切完成！「<span className="craft-ja font-jp" lang="ja">{season.vocabulary.ja}</span>」（<span className="font-jp" lang="ja">{season.vocabulary.reading}</span>）就是這款菓子的季節主題。
      </p>
      <div className="craft-stage">
        <WagashiCanvas season={season} state={state} mode="done" />
        <CraftBurstLayer bursts={bursts} />
      </div>
      <ul className="craft-word-list">
        {craft.vocabulary.map((word) => <li key={word.ja}>
          <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{word.zh}</span>
        </li>)}
      </ul>
      <button type="button" className="craft-primary-button" onClick={() => { playUiClick(); onFinished(); }}>
        🌸 完成並領取獎勵
      </button>
    </div>}
  </div>;
}

interface CanvasHandlers {
  onPointerDown?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerCancel?: (event: ReactPointerEvent<SVGSVGElement>) => void;
}

interface WagashiCanvasProps {
  season: WagashiSeason;
  state: WagashiState;
  mode: "shape" | "press" | "gold" | "done";
  doughPath?: string;
  kneadPoint?: Point | null;
  pressPreview?: { angle: number; length: number } | null;
  pressPoint?: Point | null;
  handlers?: CanvasHandlers;
}

function WagashiCanvas({ season, state, mode, doughPath, kneadPoint, pressPreview, pressPoint, handlers }: WagashiCanvasProps) {
  const interactive = mode !== "done";
  const showPetals = mode !== "shape";
  const remainingSlots = getWagashiPetalAngles().filter((_, index) => (
    !state.pressStrokes.some((stroke) => stroke.slot === index)
  ));

  return <svg
    viewBox={`0 0 ${WAGASHI_VIEW.w} ${WAGASHI_VIEW.h}`}
    className={`wagashi-svg touch-none ${interactive ? "is-interactive" : ""}`}
    role="application"
    aria-label={`${season.nameZh}練切${mode === "shape" ? "塑形" : mode === "press" ? "壓紋" : mode === "gold" ? "點金箔" : "完成"}畫布`}
    {...handlers}
  >
    <defs>
      <radialGradient id="wagashi-skin" cx="40%" cy="34%" r="70%">
        <stop offset="0%" stopColor={mixHex(season.petalColor, season.accentColor, 0.55)} stopOpacity="0.8" />
        <stop offset="44%" stopColor={season.petalColor} stopOpacity="0.86" />
        <stop offset="78%" stopColor="#fffaf2" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
      </radialGradient>
      <radialGradient id="wagashi-filling" cx="50%" cy="50%" r="58%">
        <stop offset="0%" stopColor={mixHex(season.accentColor, "#6d2f1f", 0.5)} stopOpacity="0.62" />
        <stop offset="52%" stopColor={season.accentColor} stopOpacity="0.34" />
        <stop offset="100%" stopColor={season.petalColor} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wagashi-groove" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#fff3e6" stopOpacity="0.9" />
        <stop offset="46%" stopColor={mixHex(season.accentColor, "#ffffff", 0.28)} stopOpacity="0.5" />
        <stop offset="100%" stopColor={mixHex(season.accentColor, "#4a1f10", 0.38)} stopOpacity="0.58" />
      </linearGradient>
      <linearGradient id="wagashi-bamboo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f3dda6" />
        <stop offset="50%" stopColor="#d9b26a" />
        <stop offset="100%" stopColor="#a97b3f" />
      </linearGradient>
      <radialGradient id="wagashi-highlight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wagashi-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff0b8" />
        <stop offset="45%" stopColor="#e3c257" />
        <stop offset="100%" stopColor="#a87f22" />
      </linearGradient>
      <linearGradient id="wagashi-wood" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stopColor="#d8b183" />
        <stop offset="55%" stopColor="#b8854f" />
        <stop offset="100%" stopColor="#93633a" />
      </linearGradient>
      <radialGradient id="wagashi-wood-inner" cx="46%" cy="42%" r="60%">
        <stop offset="0%" stopColor="#e6c69c" />
        <stop offset="100%" stopColor="#bd8b58" />
      </radialGradient>
      <filter id="wagashi-soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#6b4a2c" floodOpacity="0.35" />
      </filter>
      <filter id="wagashi-plate-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#2f1c0c" floodOpacity="0.35" />
      </filter>
    </defs>

    {mode === "done" && <g>
      <ellipse cx="100" cy="112" rx="88" ry="60" fill="#2f1c0c" opacity="0.22" />
      <ellipse cx="100" cy="104" rx="88" ry="58" fill="url(#wagashi-wood)" filter="url(#wagashi-plate-shadow)" />
      <ellipse cx="100" cy="102" rx="74" ry="47" fill="url(#wagashi-wood-inner)" />
      <ellipse cx="100" cy="102" rx="74" ry="47" fill="none" stroke="#8a5c31" strokeWidth="1" opacity="0.5" />
    </g>}

    <ellipse cx="100" cy={mode === "done" ? 104 : 112} rx="52" ry="13" fill="#5b3a1e" opacity="0.16" />

    {mode === "shape"
      ? <g>
        <path d={doughPath ?? buildWagashiDoughPath(season.id, 0)} fill="url(#wagashi-filling)" opacity="0.7" />
        <path
          d={doughPath ?? buildWagashiDoughPath(season.id, 0)}
          fill="url(#wagashi-skin)"
          stroke="#ecd9bf"
          strokeWidth="1.4"
          filter="url(#wagashi-soft-shadow)"
        />
      </g>
      : <g>
        <circle cx="100" cy="100" r="44" fill="url(#wagashi-filling)" opacity={mode === "done" ? 0.85 : 0.7} />
        <circle cx="100" cy="100" r="56" fill="url(#wagashi-skin)" stroke="#f1e3cd" strokeWidth="1.4" filter="url(#wagashi-soft-shadow)" />
      </g>}

    <ellipse cx="82" cy="80" rx="24" ry="15" fill="url(#wagashi-highlight)" opacity={mode === "shape" ? 0.5 : 0.62} />
    <ellipse cx="118" cy="120" rx="20" ry="10" fill="#7a4a2a" opacity="0.08" />

    {mode === "shape" && <g pointerEvents="none">
      <circle
        cx="100"
        cy="100"
        r="70"
        fill="none"
        stroke={season.accentColor}
        strokeWidth="2"
        strokeDasharray="6 9"
        opacity="0.3"
        transform={`rotate(${((state.kneadAngle * 180) / Math.PI) % 360} 100 100)`}
      />
      {kneadPoint && <g>
        <circle cx={kneadPoint.x} cy={kneadPoint.y} r="11" fill="#ffffff" opacity="0.35" />
        <circle cx={kneadPoint.x} cy={kneadPoint.y} r="5.5" fill={season.accentColor} opacity="0.8" />
      </g>}
    </g>}

    {showPetals && <g>
      {state.pressStrokes.map((stroke, index) => {
        const d = petalPath(stroke.angle, stroke.length);
        const crease = groovePath(stroke.angle, stroke.length);
        return <g key={`groove-${index}`}>
          <path d={d} fill="#5a2d17" opacity="0.2" transform="translate(1.8 2.6)" />
          <path d={d} fill="url(#wagashi-groove)" opacity="0.72" />
          <path d={crease} fill="none" stroke="#6d3b22" strokeWidth="2.2" strokeLinecap="round" opacity="0.42" />
          <path d={crease} fill="none" stroke="#fff8ef" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" transform="translate(1.2 -1.2)" />
        </g>;
      })}
    </g>}

    {mode === "press" && <g pointerEvents="none">
      {remainingSlots.map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return <line
          key={`guide-${angle}`}
          x1={100 + Math.cos(radians) * 12}
          y1={100 + Math.sin(radians) * 12}
          x2={100 + Math.cos(radians) * 48}
          y2={100 + Math.sin(radians) * 48}
          stroke={season.accentColor}
          strokeWidth="1.4"
          strokeDasharray="3 5"
          opacity="0.35"
        />;
      })}
      {pressPreview && <g>
        <path d={petalPath(pressPreview.angle, pressPreview.length)} fill="url(#wagashi-groove)" opacity="0.4" />
        <path d={groovePath(pressPreview.angle, pressPreview.length)} fill="none" stroke="#6d3b22" strokeWidth="5" strokeLinecap="round" opacity="0.28" />
        <path d={groovePath(pressPreview.angle, pressPreview.length)} fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      </g>}
      {pressPoint && <PressTool point={pressPoint} angle={pressPreview?.angle ?? 0} />}
    </g>}

    {(mode === "gold" || mode === "done") && <g>
      {state.goldPlacements.map((flake, index) => <g
        key={`gold-${index}`}
        transform={`translate(${flake.x} ${flake.y}) rotate(${(index * 37) % 90 - 45})`}
      >
        <rect x="-5" y="-5" width="10" height="10" rx="1" fill="url(#wagashi-gold)" stroke="#b8912f" strokeWidth="0.5" />
        <path d="M -3 -3 L 3 -1 L 1 3 L -2 2 Z" fill="#fff6cf" opacity="0.75" />
      </g>)}
    </g>}

    {mode === "gold" && <g pointerEvents="none">
      {season.goldFlakes.map((flake, index) => {
        if (index < state.goldPlacements.length) return null;
        return <circle
          key={`gold-hint-${index}`}
          cx={flake.x}
          cy={flake.y}
          r="8"
          fill="#ffffff66"
          stroke={season.accentColor}
          strokeWidth="1.2"
          strokeDasharray="2 3"
          opacity="0.75"
        />;
      })}
    </g>}

    {mode === "done" && <g pointerEvents="none">
      <path d="M 132 70 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 z" fill="#fff3c2" opacity="0.85" />
      <path d="M 66 118 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 z" fill="#fff3c2" opacity="0.7" />
    </g>}
  </svg>;
}

function PressTool({ point, angle }: { point: Point; angle: number }) {
  return <g
    transform={`translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(1)})`}
    className="wagashi-press-tool"
    pointerEvents="none"
  >
    <path d="M 0 0 L 12 -7 L 52 -5 L 52 5 L 12 7 Z" fill="url(#wagashi-bamboo)" stroke="#8a6532" strokeWidth="1" />
    <path d="M 0 0 L 12 -7 L 12 7 Z" fill="#f6e6bd" opacity="0.9" />
    <path d="M 15 -3 L 48 -3" stroke="#fff8e8" strokeWidth="1.2" opacity="0.6" />
    <path d="M 15 3 L 48 3" stroke="#8a6532" strokeWidth="0.8" opacity="0.4" />
    <circle cx="0" cy="0" r="2.4" fill="#6d4a24" />
  </g>;
}
