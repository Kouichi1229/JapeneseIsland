/**
 * 2D 備援畫面上的橡皮筋與拖曳預覽綁線。
 */

import type { IndigoBand } from "@/features/culture/crafts/indigoDye";
import { clamp, type CraftPoint as Point } from "../craftMath";
import { CLOTH_VIEW, TIE_MIN_DISTANCE } from "./indigoGameData";

export function TieBand({ band }: { band: IndigoBand }) {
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

export function ElasticGuide({ start, current }: { start: Point; current: Point }) {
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
