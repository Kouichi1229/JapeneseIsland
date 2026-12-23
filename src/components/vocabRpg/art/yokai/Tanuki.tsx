import React from 'react';
import { Blush, DizzyEyes, WavyMouth, YokaiFrame, type YokaiMood } from './shared';

/** 搗蛋狸貓：圓滾滾坐姿、葉片頭飾、注連繩鈴鐺與蓬鬆條紋大尾巴。 */
export function TanukiIllustration({ state, label }: { state: YokaiMood; label: string }) {
  return (
    <YokaiFrame state={state} label={label} idPrefix="tanuki">
      <defs>
        <radialGradient id="tanuki-body" cx="40%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="42%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </radialGradient>
        <radialGradient id="tanuki-belly" cx="45%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="70%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FCD34D" />
        </radialGradient>
        <linearGradient id="tanuki-tail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="55%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="tanuki-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="55%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <radialGradient id="tanuki-bell" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <clipPath id="tanuki-tail-clip">
          <path d="M164 176 C196 190 228 166 226 132 C224 100 196 84 170 102 C190 112 198 132 188 148 C182 160 172 168 164 176 Z" />
        </clipPath>
      </defs>

      {/* 蓬鬆條紋大尾巴（待機時左右搖擺） */}
      <g className="vrpg-tail">
        <path
          d="M164 176 C196 190 228 166 226 132 C224 100 196 84 170 102 C190 112 198 132 188 148 C182 160 172 168 164 176 Z"
          fill="url(#tanuki-tail)"
          stroke="#2B1B17"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <g clipPath="url(#tanuki-tail-clip)" fill="none" stroke="#451A03" strokeWidth="7" strokeLinecap="round" opacity="0.8">
          <path d="M190 92 C198 108 198 124 188 140" />
          <path d="M208 100 C216 118 216 138 204 154" />
          <path d="M178 100 C184 112 184 124 178 136" />
        </g>
        <path d="M214 116 C220 122 220 132 214 138" fill="none" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* 圓滾滾身軀 */}
      <path
        d="M120 66 C86 66 61 95 59 136 C57 178 82 206 120 208 C158 206 183 178 181 136 C179 95 154 66 120 66 Z"
        fill="url(#tanuki-body)"
        stroke="#2B1B17"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <ellipse cx="120" cy="161" rx="43" ry="40" fill="url(#tanuki-belly)" stroke="#2B1B17" strokeWidth="2" />
      <path d="M92 150 C102 140 138 140 148 150" fill="none" stroke="#FEF9C3" strokeWidth="2" opacity="0.7" strokeLinecap="round" />

      {/* 圓三角立體耳朵與粉色內耳 */}
      <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M70 82 C64 54 76 36 94 46 C106 53 110 69 103 82 Z" fill="url(#tanuki-body)" />
        <path d="M170 82 C176 54 164 36 146 46 C134 53 130 69 137 82 Z" fill="url(#tanuki-body)" />
        <path d="M78 76 C75 60 82 50 92 55 C99 59 101 69 97 78 Z" fill="#FDA4AF" />
        <path d="M162 76 C165 60 158 50 148 55 C141 59 139 69 143 78 Z" fill="#FDA4AF" />
      </g>

      {/* 頭頂斜戴翠綠葉片 */}
      <g transform="rotate(-12 160 52)" stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M138 62 C148 34 176 28 192 40 C180 64 156 78 138 62 Z" fill="url(#tanuki-leaf)" />
        <path d="M142 60 C156 52 172 44 188 40" fill="none" stroke="#166534" strokeWidth="2" strokeLinecap="round" />
        <path d="M156 56 L150 46" fill="none" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M168 50 L164 40" fill="none" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M178 45 L176 36" fill="none" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* 深褐狸貓眼罩 */}
      <path
        d="M74 106 C92 96 148 96 166 106 C158 126 145 133 120 133 C95 133 82 126 74 106 Z"
        fill="#451A03"
        opacity="0.9"
        stroke="#2B1B17"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* 圓亮大眼／暈眩 × × */}
      {state === 'idle' ? (
        <g stroke="#2B1B17" strokeWidth="2">
          <ellipse cx="96" cy="113" rx="11" ry="9" fill="#FFFDF5" />
          <ellipse cx="144" cy="113" rx="11" ry="9" fill="#FFFDF5" />
          <circle cx="97" cy="114" r="5.6" fill="#1C1917" />
          <circle cx="143" cy="114" r="5.6" fill="#1C1917" />
          <circle cx="94.5" cy="111" r="2.8" fill="#FFFFFF" />
          <circle cx="140.5" cy="111" r="2.8" fill="#FFFFFF" />
        </g>
      ) : (
        <DizzyEyes left={96} right={144} cy={113} size={10} />
      )}

      <Blush x1={84} x2={156} y={137} rx={10} ry={5.5} />

      {/* 米白口鼻、黑鼻頭與嘴 */}
      <ellipse cx="120" cy="143" rx="30" ry="21" fill="#FEF3C7" stroke="#2B1B17" strokeWidth="2" />
      <path d="M112 134 C116 130 124 130 128 134 C126 140 114 140 112 134 Z" fill="#1C1917" />
      {state === 'idle' ? (
        <path d="M120 140 C120 146 114 149 109 146 M120 140 C120 146 126 149 131 146" fill="none" stroke="#2B1B17" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <WavyMouth cx={120} cy={149} width={34} />
      )}

      {/* 紅白注連繩項圈與金鈴鐺 */}
      <path d="M80 92 C95 106 145 106 160 92" fill="none" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
      <path d="M80 92 C95 106 145 106 160 92" fill="none" stroke="#FEF3C7" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="7 5" />
      <g stroke="#2B1B17" strokeWidth="2">
        <circle cx="120" cy="106" r="10" fill="url(#tanuki-bell)" />
        <path d="M114 106 H126" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        <circle cx="116" cy="102" r="2.6" fill="#FFFFFF" />
      </g>

      {/* 右手提著迷你和風小酒壺 */}
      <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M169 160 C162 160 160 170 166 174 C159 178 160 190 170 190 C180 190 181 178 174 174 C180 170 178 160 171 160 Z" fill="#E7E5E4" />
        <rect x="164" y="170" width="12" height="6" rx="2" fill="#DC2626" />
        <path d="M167 165 C169 163 171 163 173 165" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
      </g>
      <text x="170" y="187" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7C2D12">酒</text>

      {/* 小腳掌 */}
      <ellipse cx="92" cy="204" rx="16" ry="7" fill="#92400E" stroke="#2B1B17" strokeWidth="2" />
      <ellipse cx="148" cy="204" rx="16" ry="7" fill="#92400E" stroke="#2B1B17" strokeWidth="2" />
    </YokaiFrame>
  );
}
