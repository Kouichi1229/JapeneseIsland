import React from 'react';
import { Blush, DizzyEyes, WavyMouth, YokaiFrame, type YokaiMood } from './shared';

/** 迷路提燈：上下收口的紙燈籠、黑漆蓋、俏皮斜眼與長紅舌，左右漂浮小鬼火。 */
export function ChochinIllustration({ state, label }: { state: YokaiMood; label: string }) {
  return (
    <YokaiFrame state={state} label={label} idPrefix="chochin">
      <defs>
        <radialGradient id="chochin-paper" cx="38%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="42%" stopColor="#FFEDD5" />
          <stop offset="100%" stopColor="#FDBA74" />
        </radialGradient>
        <linearGradient id="chochin-ghost-blue" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.15" />
        </linearGradient>
        <radialGradient id="chochin-iris" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="60%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#7C2D12" />
        </radialGradient>
        <linearGradient id="chochin-tongue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="45%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
      </defs>

      {/* 左右半透明藍紫小鬼火 */}
      <g className="vrpg-ghost" stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M44 154 C30 140 34 122 48 112 C48 126 58 128 58 142 C58 152 52 158 44 154 Z" fill="url(#chochin-ghost-blue)" />
        <path d="M50 144 C46 138 48 130 54 126 C54 134 58 136 56 144 Z" fill="#E0F2FE" opacity="0.8" />
      </g>
      <g className="vrpg-ghost vrpg-ghost-delay" stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M198 138 C212 124 208 106 194 96 C194 110 184 112 184 126 C184 136 190 142 198 138 Z" fill="url(#chochin-ghost-blue)" />
        <path d="M192 128 C196 122 194 114 188 110 C188 118 184 120 186 128 Z" fill="#E0F2FE" opacity="0.8" />
      </g>

      {/* 橢圓紙燈籠本體 */}
      <path
        d="M88 62 C66 84 58 110 58 132 C58 164 80 190 120 202 C160 190 182 164 182 132 C182 110 174 84 152 62 Z"
        fill="url(#chochin-paper)"
        stroke="#2B1B17"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* 四道弧形竹骨橫紋 */}
      <g fill="none" stroke="#D97706" strokeWidth="2" opacity="0.85">
        <path d="M66 96 C90 106 150 106 174 96" />
        <path d="M59 122 C86 132 154 132 181 122" />
        <path d="M60 150 C86 160 154 160 180 150" />
        <path d="M68 178 C92 188 148 188 172 178" />
      </g>

      {/* 朱紅色和風雲紋邊框 */}
      <g fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round">
        <path d="M88 62 C98 72 110 74 120 66 C130 74 142 72 152 62" />
        <path d="M90 192 C102 182 112 180 120 188 C128 180 138 182 150 192" />
        <path d="M72 104 c-6 4 -6 12 2 14" />
        <path d="M168 104 c6 4 6 12 -2 14" />
      </g>

      {/* 上下黑漆木蓋、金邊與提環 */}
      <g stroke="#2B1B17" strokeWidth="2">
        <rect x="82" y="48" width="76" height="15" rx="5" fill="#1C1917" />
        <rect x="82" y="194" width="76" height="15" rx="5" fill="#1C1917" />
        <rect x="86" y="51" width="68" height="3" rx="1.5" fill="#FBBF24" stroke="none" />
        <rect x="86" y="199" width="68" height="3" rx="1.5" fill="#FBBF24" stroke="none" />
        <circle cx="120" cy="38" r="9" fill="none" stroke="#FBBF24" strokeWidth="3.4" />
        <path d="M120 29 C120 22 112 20 108 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
        <path d="M108 24 C104 28 106 34 111 34" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* 俏皮斜眼／暈眩 × × */}
      {state === 'idle' ? (
        <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
          <path d="M82 118 C94 99 122 99 134 116 C120 132 94 132 82 118 Z" fill="#FFFDF5" />
          <circle cx="108" cy="116" r="9.5" fill="url(#chochin-iris)" />
          <circle cx="109" cy="117" r="4.6" fill="#1C1917" />
          <circle cx="105.5" cy="113" r="3.1" fill="#FFFFFF" />
          <path d="M86 115 C90 111 94 110 98 111 M118 112 C122 110 126 111 129 114" fill="none" stroke="#DC2626" strokeWidth="1.4" opacity="0.7" />
          <path d="M80 102 C90 94 104 93 114 98" fill="none" stroke="#2B1B17" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : (
        <DizzyEyes left={104} right={136} cy={116} size={11} />
      )}

      <Blush x1={76} x2={164} y={140} rx={10} ry={5.5} />

      {/* 咧開的大嘴與立體彎曲長紅舌 */}
      {state === 'idle' ? (
        <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
          <path d="M80 150 C96 176 144 176 160 150 C140 161 100 161 80 150 Z" fill="#7F1D1D" />
          <path d="M88 153 C104 160 136 160 152 153" fill="none" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M110 160 C104 180 98 194 110 204 C121 212 133 200 126 184 C121 173 124 166 130 161 C124 158 116 158 110 160 Z"
            fill="url(#chochin-tongue)"
            stroke="#2B1B17"
            strokeWidth="2"
          />
          <path d="M113 168 C110 180 108 190 114 197" fill="none" stroke="#FDA4AF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>
      ) : (
        <WavyMouth cx={120} cy={156} width={46} />
      )}

      {/* 燈籠紙面高光 */}
      <path d="M78 88 C82 78 90 72 98 68" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </YokaiFrame>
  );
}
