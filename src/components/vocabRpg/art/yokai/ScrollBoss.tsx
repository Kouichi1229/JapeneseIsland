import React from 'react';
import { Blush, DizzyEyes, WavyMouth, YokaiFrame, type YokaiMood } from './shared';

/** 首領百目卷軸大妖：三叉鬼角、金色貓眼巨瞳、紫羅蘭鬼手與三面御守護盾。 */
export function ScrollBossIllustration({
  state,
  label,
  shieldsLeft = 3,
}: {
  state: YokaiMood;
  label: string;
  shieldsLeft?: number;
}) {
  return (
    <YokaiFrame state={state} label={label} idPrefix="scroll">
      <defs>
        <linearGradient id="scroll-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
        <linearGradient id="scroll-aged" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D97706" stopOpacity="0.9" />
          <stop offset="18%" stopColor="#FEF3C7" stopOpacity="0" />
          <stop offset="82%" stopColor="#FEF3C7" stopOpacity="0" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="scroll-crown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id="scroll-eye" cx="42%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <linearGradient id="scroll-claw" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#A78BFA" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#EDE9FE" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="scroll-shield" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.7" />
          <stop offset="70%" stopColor="#DC2626" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 半透明紫羅蘭鬼火利爪手掌 */}
      <g className="vrpg-ghost" stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round" opacity="0.9">
        <path
          d="M28 132 C14 142 10 158 20 170 C24 160 30 156 34 158 C30 168 32 178 42 182 C42 172 46 166 52 164 C50 174 54 182 64 184 C60 172 62 164 68 158 C58 150 46 140 28 132 Z"
          fill="url(#scroll-claw)"
        />
        <path d="M34 150 C30 156 30 162 34 168 M46 154 C44 160 44 166 48 172" fill="none" stroke="#EDE9FE" strokeWidth="2" opacity="0.7" />
      </g>
      <g className="vrpg-ghost vrpg-ghost-delay" stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round" opacity="0.9">
        <path
          d="M212 132 C226 142 230 158 220 170 C216 160 210 156 206 158 C210 168 208 178 198 182 C198 172 194 166 188 164 C190 174 186 182 176 184 C180 172 178 164 172 158 C182 150 194 140 212 132 Z"
          fill="url(#scroll-claw)"
        />
        <path d="M206 150 C210 156 210 162 206 168 M194 154 C196 160 196 166 192 172" fill="none" stroke="#EDE9FE" strokeWidth="2" opacity="0.7" />
      </g>

      {/* 三面環繞的發光朱紅御守護盾 */}
      <g className="vrpg-shield-ring" aria-hidden="true">
        {[0, 1, 2].map((index) => {
          const angle = index * 120 - 90;
          const rad = (angle * Math.PI) / 180;
          const x = 120 + Math.cos(rad) * 94;
          const y = 130 + Math.sin(rad) * 82;
          const broken = index >= shieldsLeft;
          return (
            <g key={index} transform={`translate(${x} ${y}) rotate(${angle + 90})`}>
              <g className={broken ? 'vrpg-shield vrpg-shield-broken' : 'vrpg-shield'}>
                <circle r="25" fill="url(#scroll-shield)" />
                <rect x="-10" y="-17" width="20" height="34" rx="3" fill="#DC2626" stroke="#FBBF24" strokeWidth="2" />
                <rect x="-6.5" y="-13" width="13" height="26" rx="1.5" fill="#FEF3C7" opacity="0.92" />
                <path d="M0 -9 V9 M-3.5 -4 H3.5 M-3.5 4 H3.5" stroke="#B91C1C" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            </g>
          );
        })}
      </g>

      {/* 橫向展開的暗金古卷軸 */}
      <g stroke="#2B1B17" strokeWidth="3.5" strokeLinejoin="round">
        <rect x="34" y="92" width="172" height="86" rx="9" fill="url(#scroll-paper)" />
        <rect x="34" y="92" width="172" height="86" rx="9" fill="url(#scroll-aged)" />
      </g>
      <g fill="none" stroke="#B45309" strokeWidth="2" opacity="0.65">
        <path d="M42 102 H198" />
        <path d="M42 168 H198" />
      </g>

      {/* 左右雕花紅木軸心與金色軸頭 */}
      <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <rect x="20" y="84" width="18" height="102" rx="8" fill="#7F1D1D" />
        <rect x="202" y="84" width="18" height="102" rx="8" fill="#7F1D1D" />
        <rect x="20" y="84" width="18" height="10" rx="5" fill="url(#scroll-crown)" />
        <rect x="20" y="176" width="18" height="10" rx="5" fill="url(#scroll-crown)" />
        <rect x="202" y="84" width="18" height="10" rx="5" fill="url(#scroll-crown)" />
        <rect x="202" y="176" width="18" height="10" rx="5" fill="url(#scroll-crown)" />
        <circle cx="29" cy="84" r="6" fill="url(#scroll-crown)" />
        <circle cx="211" cy="84" r="6" fill="url(#scroll-crown)" />
      </g>

      {/* 三叉金色鬼角皇冠 */}
      <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M120 28 C112 46 112 62 120 76 C128 62 128 46 120 28 Z" fill="url(#scroll-crown)" />
        <path d="M96 38 C86 54 90 70 104 80 C110 66 106 50 96 38 Z" fill="url(#scroll-crown)" />
        <path d="M144 38 C154 54 150 70 136 80 C130 66 134 50 144 38 Z" fill="url(#scroll-crown)" />
        <rect x="92" y="74" width="56" height="12" rx="5" fill="url(#scroll-crown)" />
        <circle cx="120" cy="80" r="4" fill="#B91C1C" />
      </g>

      {/* 半透明朱紅古文咒語與法陣紋章 */}
      <circle cx="120" cy="134" r="52" fill="none" stroke="#B91C1C" strokeWidth="2" strokeDasharray="6 5" opacity="0.3" />
      <g fill="#B91C1C" opacity="0.55" fontFamily="'Klee One', 'Yomogi', serif" fontSize="13" textAnchor="middle">
        <text x="52" y="116">封</text>
        <text x="52" y="134">魔</text>
        <text x="52" y="152">退</text>
        <text x="52" y="170">散</text>
        <text x="188" y="116">百</text>
        <text x="188" y="134">目</text>
        <text x="188" y="152">封</text>
        <text x="188" y="170">印</text>
      </g>

      {/* 中央金色貓眼巨瞳／暈眩 × × */}
      {state === 'idle' ? (
        <g stroke="#2B1B17" strokeWidth="2">
          <path d="M80 118 C96 102 144 102 160 118" fill="none" stroke="#7C3AED" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
          <path d="M82 150 C98 162 142 162 158 150" fill="none" stroke="#7C3AED" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
          <ellipse cx="120" cy="134" rx="35" ry="27" fill="url(#scroll-eye)" />
          <ellipse cx="120" cy="134" rx="7" ry="22" fill="#1C1917" />
          <circle cx="108" cy="124" r="5" fill="#FFFFFF" />
          <circle cx="130" cy="144" r="2.6" fill="#FFFFFF" opacity="0.85" />
          <path d="M85 122 C100 111 140 111 155 122" fill="none" stroke="#2B1B17" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <DizzyEyes left={100} right={140} cy={132} size={13} />
      )}

      <Blush x1={64} x2={176} y={164} rx={10} ry={5} />
      {state === 'idle' ? null : <WavyMouth cx={120} cy={166} width={52} />}
    </YokaiFrame>
  );
}
