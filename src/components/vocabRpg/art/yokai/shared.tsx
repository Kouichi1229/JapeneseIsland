import React from 'react';

export type YokaiMood = 'idle' | 'hit' | 'stunned';

const STAR_PATH = 'M0 -9 L2.7 -3.1 L9.1 -2.8 L4.3 1.4 L5.9 7.8 L0 4.4 L-5.9 7.8 L-4.3 1.4 L-9.1 -2.8 L-2.7 -3.1 Z';

/** 所有妖怪立繪共用的畫布：統一 240×240、地面投影與暈眩星星。 */
export function YokaiFrame({
  state,
  label,
  idPrefix,
  children,
}: {
  state: YokaiMood;
  label: string;
  idPrefix: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 240 240"
      className="vrpg-yokai-svg"
      role="img"
      aria-label={label}
      data-state={state}
    >
      <defs>
        <radialGradient id={`${idPrefix}-ground`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2B1B17" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#2B1B17" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#2B1B17" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="217" rx="76" ry="14" fill={`url(#${idPrefix}-ground)`} />
      <g className="vrpg-yokai-breathe">{children}</g>
      {state === 'idle' ? null : <DizzyStars />}
    </svg>
  );
}

/** 三顆旋轉金色五角星：命中／暈眩時浮在頭頂。 */
export function DizzyStars() {
  return (
    <g className="vrpg-dizzy-stars" aria-hidden="true">
      {[{ x: 94, y: 52 }, { x: 120, y: 38 }, { x: 146, y: 52 }].map((point, index) => (
        <g key={point.x} transform={`translate(${point.x} ${point.y})`}>
          <g className="vrpg-star" style={{ animationDelay: `${index * 0.18}s` }}>
            <path d={STAR_PATH} fill="#FBBF24" stroke="#2B1B17" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** 粗黑 × × 暈眩眼，座標由各妖怪依臉部位置傳入。 */
export function DizzyEyes({
  left = 96,
  right = 144,
  cy = 116,
  size = 12,
}: {
  left?: number;
  right?: number;
  cy?: number;
  size?: number;
}) {
  return (
    <g stroke="#2B1B17" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
      <path d={`M${left - size} ${cy - size} L${left + size} ${cy + size}`} />
      <path d={`M${left + size} ${cy - size} L${left - size} ${cy + size}`} />
      <path d={`M${right - size} ${cy - size} L${right + size} ${cy + size}`} />
      <path d={`M${right + size} ${cy - size} L${right - size} ${cy + size}`} />
    </g>
  );
}

/** 暈眩時的波浪嘴。 */
export function WavyMouth({ cx = 120, cy = 154, width = 46 }: { cx?: number; cy?: number; width?: number }) {
  const quarter = width / 4;
  const start = cx - width / 2;
  const d = `M${start} ${cy} q${quarter / 2} -7 ${quarter} 0 t${quarter} 0 t${quarter} 0 t${quarter} 0`;
  return (
    <path
      d={d}
      fill="none"
      stroke="#2B1B17"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** 粉橘腮紅：所有妖怪統一的討喜靈氣。 */
export function Blush({ x1, x2, y, rx = 11, ry = 6 }: { x1: number; x2: number; y: number; rx?: number; ry?: number }) {
  return (
    <g aria-hidden="true">
      <ellipse cx={x1} cy={y} rx={rx} ry={ry} fill="#FB7185" opacity="0.45" />
      <ellipse cx={x2} cy={y} rx={rx} ry={ry} fill="#FB7185" opacity="0.45" />
    </g>
  );
}
