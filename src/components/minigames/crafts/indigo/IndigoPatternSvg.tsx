/**
 * 2D 花紋呈現：WebGL 不可用時的展開結果，以及小尺寸預覽。
 *
 * 只負責把 `IndigoPattern` 畫成 SVG；防染條紋與交叉星芒的幾何
 * 由 `indigoPatternGeometry` 提供，與 3D 布料貼圖共用。
 */

import type { IndigoPattern } from "@/features/culture/crafts/indigoDye";
import { bandCrossings, bandMarks } from "./indigoPatternGeometry";

export function IndigoPatternSvg({ pattern }: { pattern: IndigoPattern }) {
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
