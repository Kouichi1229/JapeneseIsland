/**
 * 2D 備援的抹茶茶碗：篩粉、注水、刷茶與完成四個畫面。
 *
 * 只有 WebGL 不可用時才會掛載；樣式與 class 名稱沿用原本的內嵌 SVG。
 */

import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { mixHex, type CraftPoint as Point } from "../craftMath";
import { BOWL_VIEW, type MatchaStep } from "./matchaGameData";
import { FINE_FOAM_BUBBLES, FOAM_BUBBLES } from "./matchaGeometry";

interface StepHandlers {
  down: (event: ReactPointerEvent<SVGSVGElement>) => void;
  move: (event: ReactPointerEvent<SVGSVGElement>) => void;
  up: (event: ReactPointerEvent<SVGSVGElement>) => void;
}

export interface MatchaCanvasHandlers {
  powder: StepHandlers;
  water: StepHandlers;
  whisk: StepHandlers;
}

export interface MatchaCanvasProps {
  step: MatchaStep;
  motes: Point[];
  waterLevel: number;
  pouring: boolean;
  progress: number;
  intensity: number;
  chasen: Point;
  tilt: number;
  handlers: MatchaCanvasHandlers;
}

export function MatchaCanvas({
  step,
  motes,
  waterLevel,
  pouring,
  progress,
  intensity,
  chasen,
  tilt,
  handlers,
}: MatchaCanvasProps) {
  const teaCenter = mixHex("#2e4a1c", "#a9d878", progress);
  const teaEdge = mixHex("#1c3112", "#c6e39b", progress);
  const foamCount = Math.floor(progress * FOAM_BUBBLES.length);
  const fineFoamCount = Math.floor(Math.max(0, progress - 0.18) / 0.82 * FINE_FOAM_BUBBLES.length);

  if (step === "powder") {
    return <svg
      viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
      className="matcha-svg touch-none"
      role="application"
      aria-label="抹茶碗：在碗內點擊或拖曳撒抹茶粉"
      {...handlers.powder}
    >
      <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
      <Bowl>
        <circle cx="100" cy="100" r="78" fill="#eef3e2" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
        {motes.map((mote, index) => <g key={`mote-${index}`}>
          <circle cx={mote.x} cy={mote.y} r={7 + (index % 3)} fill="url(#matcha-mote)" opacity="0.85" />
          <circle cx={mote.x - 2} cy={mote.y - 2} r="2.4" fill="#d7edb0" opacity="0.7" />
        </g>)}
      </Bowl>
      <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">タップ＆ドラッグ</text>
    </svg>;
  }

  if (step === "water") {
    return <svg
      viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
      className="matcha-svg touch-none"
      role="application"
      aria-label="抹茶碗：按住注水"
      {...handlers.water}
    >
      <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
      <Bowl>
        <circle cx="100" cy="100" r="78" fill="#eef3e2" />
        {waterLevel > 0 && <circle cx="100" cy="100" r={18 + waterLevel * 58} fill="url(#matcha-tea)" />}
        {waterLevel > 0 && <ellipse cx="80" cy="80" rx="24" ry="14" fill="#ffffff" opacity={0.12 * waterLevel} />}
        <circle cx="100" cy="100" r="78" fill="none" stroke="#b7a17c" strokeWidth="1.2" opacity="0.6" />
      </Bowl>
      {pouring && <g pointerEvents="none">
        <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#c9e6f2" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
        <path d="M 100 -6 q -10 26 0 54" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <ellipse cx="100" cy={36 + waterLevel * 30} rx={12 + waterLevel * 8} ry="4" fill="#dff1f8" opacity="0.5" />
      </g>}
      <text x="100" y="188" textAnchor="middle" className="matcha-svg-hint">押し続けてお湯を注ぐ</text>
    </svg>;
  }

  if (step === "whisk") {
    return <svg
      viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`}
      className="matcha-svg touch-none"
      role="application"
      aria-label="抹茶碗：按住並快速來回刷動茶筅"
      {...handlers.whisk}
    >
      <MatchaDefs teaCenter={teaCenter} teaEdge={teaEdge} />
      <Bowl>
        <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
        <ellipse cx="76" cy="72" rx="34" ry="22" fill="#ffffff" opacity={0.12 + 0.14 * (1 - progress)} />
        <g clipPath="url(#matcha-tea-clip)">
          <circle cx="100" cy="100" r={18 + progress * 62} fill="url(#matcha-foam)" opacity={0.15 + progress * 0.8} />
          <circle className="matcha-foam-sheen" cx="100" cy="100" r={10 + progress * 60} fill="url(#matcha-foam-sheen)" opacity={Math.max(0, progress - 0.1)} />
          {FOAM_BUBBLES.slice(0, foamCount).map((bubble, index) => <circle
            key={`bubble-${index}`}
            cx={bubble.x}
            cy={bubble.y}
            r={bubble.r}
            fill="url(#matcha-bubble)"
            stroke="#ffffff"
            strokeWidth="0.5"
            opacity="0.88"
          />)}
          {FINE_FOAM_BUBBLES.slice(0, fineFoamCount).map((bubble, index) => <circle
            key={`fine-bubble-${index}`}
            cx={bubble.x}
            cy={bubble.y}
            r={bubble.r}
            fill="url(#matcha-fine-bubble)"
            opacity="0.82"
          />)}
        </g>
        <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
      </Bowl>
      <Chasen point={chasen} tilt={tilt} intensity={intensity} />
      <text x="100" y="192" textAnchor="middle" className="matcha-svg-hint">シャカシャカ！</text>
    </svg>;
  }

  return <svg viewBox={`0 0 ${BOWL_VIEW.w} ${BOWL_VIEW.h}`} className="matcha-svg" role="img" aria-label="完成的一碗抹茶">
    <MatchaDefs teaCenter={mixHex("#2e4a1c", "#a9d878", 1)} teaEdge={mixHex("#1c3112", "#c6e39b", 1)} />
    <Bowl>
      <circle cx="100" cy="100" r="78" fill="url(#matcha-tea)" />
      <g clipPath="url(#matcha-tea-clip)">
        <circle cx="100" cy="100" r="78" fill="url(#matcha-foam)" opacity="0.9" />
        <circle className="matcha-foam-sheen" cx="100" cy="100" r="70" fill="url(#matcha-foam-sheen)" opacity="0.9" />
        {FOAM_BUBBLES.map((bubble, index) => <circle
          key={`done-bubble-${index}`}
          cx={bubble.x}
          cy={bubble.y}
          r={bubble.r}
          fill="url(#matcha-bubble)"
          stroke="#ffffff"
          strokeWidth="0.5"
          opacity="0.9"
        />)}
        {FINE_FOAM_BUBBLES.map((bubble, index) => <circle
          key={`done-fine-bubble-${index}`}
          cx={bubble.x}
          cy={bubble.y}
          r={bubble.r}
          fill="url(#matcha-fine-bubble)"
          opacity="0.84"
        />)}
      </g>
      <circle cx="100" cy="100" r="78" fill="none" stroke="#8a744f" strokeWidth="1.4" opacity="0.45" />
    </Bowl>
  </svg>;
}

function MatchaDefs({ teaCenter, teaEdge }: { teaCenter: string; teaEdge: string }) {
  return <defs>
    <radialGradient id="matcha-ceramic" cx="42%" cy="36%" r="70%">
      <stop offset="0%" stopColor="#fbf5e7" />
      <stop offset="70%" stopColor="#e7d7b6" />
      <stop offset="100%" stopColor="#cdb894" />
    </radialGradient>
    <radialGradient id="matcha-tea" cx="42%" cy="38%" r="62%">
      <stop offset="0%" stopColor={teaCenter} />
      <stop offset="70%" stopColor={teaEdge} />
      <stop offset="100%" stopColor={mixHex(teaEdge, "#12240f", 0.5)} />
    </radialGradient>
    <radialGradient id="matcha-foam" cx="46%" cy="40%" r="60%">
      <stop offset="0%" stopColor="#fbfff0" stopOpacity="0.96" />
      <stop offset="65%" stopColor="#e2f2c8" stopOpacity="0.86" />
      <stop offset="100%" stopColor="#c9e3a8" stopOpacity="0.5" />
    </radialGradient>
    <radialGradient id="matcha-bubble" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="60%" stopColor="#f2fbe0" />
      <stop offset="100%" stopColor="#cfe7ac" />
    </radialGradient>
    <radialGradient id="matcha-fine-bubble" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
      <stop offset="55%" stopColor="#eaf8cf" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#b9d98d" stopOpacity="0.55" />
    </radialGradient>
    <radialGradient id="matcha-foam-sheen" cx="38%" cy="30%" r="62%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
      <stop offset="55%" stopColor="#dff4bd" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#a9d878" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="chasen-bamboo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#b98d4e" />
      <stop offset="45%" stopColor="#f0d79c" />
      <stop offset="100%" stopColor="#a97b3f" />
    </linearGradient>
    <radialGradient id="matcha-mote" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#a7cf74" />
      <stop offset="100%" stopColor="#4d7a30" />
    </radialGradient>
    <filter id="matcha-bowl-shadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2a2013" floodOpacity="0.35" />
    </filter>
    <clipPath id="matcha-tea-clip"><circle cx="100" cy="100" r="78" /></clipPath>
  </defs>;
}

function Bowl({ children }: { children: ReactNode }) {
  return <g>
    <circle cx="100" cy="100" r="94" fill="url(#matcha-ceramic)" filter="url(#matcha-bowl-shadow)" />
    <circle cx="100" cy="100" r="94" fill="none" stroke="#c9b38c" strokeWidth="2.5" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="#b7a17c" strokeWidth="1" opacity="0.7" />
    {children}
  </g>;
}

function Chasen({ point, tilt, intensity }: { point: Point; tilt: number; intensity: number }) {
  const tines = Array.from({ length: 11 }, (_, index) => 34 + (index * 112) / 10);
  return <g transform={`translate(${point.x} ${point.y}) rotate(${tilt})`} pointerEvents="none">
    <ellipse cx="0" cy="18" rx="22" ry="8" fill="#20301a" opacity="0.18" />
    <rect x="-3.5" y="-62" width="7" height="50" rx="3.5" fill="url(#chasen-bamboo)" stroke="#8a6532" strokeWidth="0.6" />
    <ellipse cx="0" cy="-11" rx="16" ry="5.2" fill="#d9bd7e" stroke="#a97b3f" strokeWidth="0.6" opacity="0.95" />
    {tines.map((degrees, index) => {
      const radians = (degrees * Math.PI) / 180;
      const length = 26 + (index % 2) * 4 + intensity * 5;
      return <line
        key={`tine-${index}`}
        x1="0"
        y1="-10"
        x2={Math.cos(radians) * length * 0.58}
        y2={-10 + Math.sin(radians) * length * 0.85}
        stroke="#e6cc8f"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.95"
      />;
    })}
  </g>;
}
