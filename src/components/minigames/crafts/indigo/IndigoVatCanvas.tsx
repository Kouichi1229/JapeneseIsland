/**
 * 2D 備援的染缸畫布：木箍染缸、液面波紋與可拖曳下潛的布塊。
 *
 * 只有 WebGL 不可用時才會掛載；樣式與 class 名稱沿用原本的內嵌 SVG。
 */

import type { IndigoBand, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import { clothOutline } from "./indigoClothGeometry";
import { DYE_IMMERSE_OFFSET, DYE_VIEW } from "./indigoGameData";
import { TieBand } from "./IndigoTieBand";

export interface IndigoVatCanvasProps {
  foldType: IndigoFoldType;
  pinchedCloth: string;
  bands: IndigoBand[];
  clothOffset: number;
  dragging: boolean;
  dyeProgress: number;
  clothTop: string;
  clothBottom: string;
  onDyeDown: (event: React.PointerEvent<SVGGElement>) => void;
  onDyeMove: (event: React.PointerEvent<SVGGElement>) => void;
  onDyeUp: (event: React.PointerEvent<SVGGElement>) => void;
}

export function IndigoVatCanvas({
  foldType,
  pinchedCloth,
  bands,
  clothOffset,
  dragging,
  dyeProgress,
  clothTop,
  clothBottom,
  onDyeDown,
  onDyeMove,
  onDyeUp,
}: IndigoVatCanvasProps) {
  return <svg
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
    onPointerDown={onDyeDown}
    onPointerMove={onDyeMove}
    onPointerUp={onDyeUp}
    onPointerCancel={onDyeUp}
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
</svg>;
}
