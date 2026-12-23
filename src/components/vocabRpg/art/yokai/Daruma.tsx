import React from 'react';
import { Blush, DizzyEyes, WavyMouth, YokaiFrame, type YokaiMood } from './shared';

/** 煩惱達摩：上窄下寬的不倒翁，火焰冠毛＋金環大眼＋雲紋肚兜。 */
export function DarumaIllustration({ state, label }: { state: YokaiMood; label: string }) {
  return (
    <YokaiFrame state={state} label={label} idPrefix="daruma">
      <defs>
        <radialGradient id="daruma-body" cx="38%" cy="24%" r="82%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="38%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </radialGradient>
        <linearGradient id="daruma-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id="daruma-face" cx="42%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="62%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </radialGradient>
        <radialGradient id="daruma-eye" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <linearGradient id="daruma-bib" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* 火焰冠毛 */}
      <g stroke="#2B1B17" strokeWidth="2" strokeLinejoin="round">
        <path d="M120 14 C111 30 111 43 120 53 C129 43 129 30 120 14 Z" fill="url(#daruma-gold)" />
        <path d="M102 24 C91 36 93 48 106 55 C111 45 109 33 102 24 Z" fill="url(#daruma-gold)" />
        <path d="M138 24 C149 36 147 48 134 55 C129 45 131 33 138 24 Z" fill="url(#daruma-gold)" />
      </g>

      {/* 胖嘟嘟不倒翁身軀 */}
      <path
        d="M120 42 C92 42 69 70 63 112 C57 158 78 197 120 205 C162 197 183 158 177 112 C171 70 148 42 120 42 Z"
        fill="url(#daruma-body)"
        stroke="#2B1B17"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M79 172 C92 194 148 194 161 172 C150 199 90 199 79 172 Z"
        fill="#7F1D1D"
        opacity="0.35"
      />

      {/* 兩側立體金紋小耳 */}
      <g stroke="#2B1B17" strokeWidth="2">
        <circle cx="58" cy="124" r="11" fill="url(#daruma-gold)" />
        <circle cx="182" cy="124" r="11" fill="url(#daruma-gold)" />
        <path d="M54 120 c4 -4 8 -4 10 0" fill="none" stroke="#B45309" />
        <path d="M176 120 c4 -4 8 -4 10 0" fill="none" stroke="#B45309" />
      </g>

      {/* 米白心形臉盤 */}
      <path
        d="M120 72 C108 56 82 62 82 88 C82 118 106 138 120 152 C134 138 158 118 158 88 C158 62 132 56 120 72 Z"
        fill="url(#daruma-face)"
        stroke="#2B1B17"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M94 84 C102 74 116 74 120 84" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" strokeLinecap="round" />

      {/* 粗黑火焰狀八字濃眉 */}
      <g fill="#2B1B17">
        <path d="M81 98 C89 84 105 80 115 88 L112 95 C103 90 92 93 86 102 Z" />
        <path d="M159 98 C151 84 135 80 125 88 L128 95 C137 90 148 93 154 102 Z" />
      </g>

      {/* 金環大眼／暈眩 × × */}
      {state === 'idle' ? (
        <g stroke="#2B1B17" strokeWidth="2">
          <circle cx="101" cy="113" r="14" fill="url(#daruma-eye)" />
          <circle cx="139" cy="113" r="14" fill="url(#daruma-eye)" />
          <circle cx="101" cy="114" r="6.4" fill="#1C1917" />
          <circle cx="139" cy="114" r="6.4" fill="#1C1917" />
          <circle cx="98" cy="110" r="3.4" fill="#FFFFFF" />
          <circle cx="136" cy="110" r="3.4" fill="#FFFFFF" />
          <circle cx="104" cy="117" r="1.4" fill="#FFFFFF" opacity="0.85" />
          <circle cx="142" cy="117" r="1.4" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : (
        <DizzyEyes left={101} right={139} cy={113} size={11} />
      )}

      <Blush x1={84} x2={156} y={131} rx={10} ry={5.5} />

      {/* 八字翹鬍鬚與小嘴 */}
      <g fill="none" stroke="#2B1B17" strokeWidth="2" strokeLinecap="round">
        <path d="M112 143 C104 136 94 136 87 142 C94 145 102 147 110 149" />
        <path d="M128 143 C136 136 146 136 153 142 C146 145 138 147 130 149" />
        {state === 'idle' ? <path d="M116 152 C118 155 122 155 124 152" /> : null}
      </g>
      {state === 'idle' ? null : <WavyMouth cx={120} cy={155} width={34} />}

      {/* 金色雲紋圍兜與毛筆「迷」字 */}
      <path
        d="M82 163 C96 155 144 155 158 163 L150 197 C136 205 104 205 90 197 Z"
        fill="url(#daruma-bib)"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round">
        <path d="M92 170 c-6 0 -7 8 -1 9 c5 1 7 -4 4 -7" />
        <path d="M148 170 c6 0 7 8 1 9 c-5 1 -7 -4 -4 -7" />
        <path d="M90 190 c8 -6 22 -7 30 -2" />
        <path d="M150 190 c-8 -6 -22 -7 -30 -2" />
      </g>
      <text
        x="120"
        y="193"
        textAnchor="middle"
        fontFamily="'Klee One', 'Yomogi', serif"
        fontSize="26"
        fontWeight="700"
        fill="#7C2D12"
        stroke="#FEF3C7"
        strokeWidth="0.6"
      >
        迷
      </text>
    </YokaiFrame>
  );
}
