/**
 * 2D 備援的和菓子作業台：麵團、花瓣壓紋、金箔與三角棒。
 *
 * 只有 WebGL 不可用時才會掛載；樣式與 class 名稱沿用原本的內嵌 SVG。
 */

import type { PointerEvent as ReactPointerEvent } from "react";
import type { WagashiSeason, WagashiState } from "@/features/culture/crafts/wagashiSculpt";
import { buildWagashiDoughPath, getWagashiPetalAngles } from "@/features/culture/crafts/wagashiSculpt";
import { mixHex, type CraftPoint as Point } from "../craftMath";
import { WAGASHI_VIEW } from "./wagashiGameData";
import { groovePath, petalPath } from "./wagashiGeometry";

export interface CanvasHandlers {
  onPointerDown?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerCancel?: (event: ReactPointerEvent<SVGSVGElement>) => void;
}

export interface WagashiCanvasProps {
  season: WagashiSeason;
  state: WagashiState;
  mode: "shape" | "press" | "gold" | "done";
  doughPath?: string;
  kneadPoint?: Point | null;
  pressPreview?: { angle: number; length: number } | null;
  pressPoint?: Point | null;
  handlers?: CanvasHandlers;
}

export function WagashiCanvas({ season, state, mode, doughPath, kneadPoint, pressPreview, pressPoint, handlers }: WagashiCanvasProps) {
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
