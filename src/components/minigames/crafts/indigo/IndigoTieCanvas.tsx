/**
 * 2D 備援的綁橡皮筋畫布：布塊、摺線、橡皮筋與拖曳預覽綁線。
 *
 * 只有 WebGL 不可用時才會掛載；樣式與 class 名稱沿用原本的內嵌 SVG。
 */

import type { IndigoBand, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import type { CraftPoint as Point } from "../craftMath";
import { clothOutline } from "./indigoClothGeometry";
import { CLOTH_VIEW } from "./indigoGameData";
import { ElasticGuide, TieBand } from "./IndigoTieBand";

export interface IndigoTieCanvasProps {
  foldType: IndigoFoldType;
  pinchedCloth: string;
  bands: IndigoBand[];
  drag: { start: Point; current: Point } | null;
  onTieDown: (event: React.PointerEvent<SVGPathElement>) => void;
  onTieMove: (event: React.PointerEvent<SVGPathElement>) => void;
  onTieUp: (event: React.PointerEvent<SVGPathElement>) => void;
}

export function IndigoTieCanvas({
  foldType,
  pinchedCloth,
  bands,
  drag,
  onTieDown,
  onTieMove,
  onTieUp,
}: IndigoTieCanvasProps) {
  return <svg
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
    onPointerDown={onTieDown}
    onPointerMove={onTieMove}
    onPointerUp={onTieUp}
    onPointerCancel={onTieUp}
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
</svg>;
}
