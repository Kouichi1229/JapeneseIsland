'use client';

import React from 'react';

/** 日系貼紙風共用描邊色：所有圖示共用同一組線寬與色票，縮到 56px 仍能維持辨識度。 */
const INK = '#4a3525';
const BLUSH = '#f7b3bd';

type IconProps = {
  className?: string;
};

function parseHex(hex: string): [number, number, number] {
  const raw = hex.replace('#', '').trim();
  const full = raw.length === 3 ? raw.split('').map((char) => char + char).join('') : raw;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [107, 66, 38];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixColor(hex: string, target: [number, number, number], ratio: number) {
  const [r, g, b] = parseHex(hex);
  const channel = (from: number, to: number) =>
    Math.round(from + (to - from) * ratio).toString(16).padStart(2, '0');
  return `#${channel(r, target[0])}${channel(g, target[1])}${channel(b, target[2])}`;
}

const lighten = (hex: string, ratio: number) => mixColor(hex, [255, 255, 255], ratio);
const darken = (hex: string, ratio: number) => mixColor(hex, [18, 11, 7], ratio);

function isDarkColor(hex: string) {
  const [r, g, b] = parseHex(hex);
  return r * 0.299 + g * 0.587 + b * 0.114 < 96;
}

/** 每個元件實例都拿到獨立前綴，避免同頁多張縮圖的漸層／濾鏡 id 互相覆蓋。 */
function useStickerUid() {
  return `stk${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/**
 * 共用立體貼紙材質：柔和皮膚、金屬黃金、銀白光澤、漆器朱紅、藍染、暖木漸層，
 * 加上統一的柔和投影濾鏡。所有色票都以 objectBoundingBox 計算，縮圖時光澤不會跑位。
 */
function StickerDefs({ uid, hairColor = '#6b4226' }: { uid: string; hairColor?: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#ffeedf" />
        <stop offset="55%" stopColor="#fbe0cc" />
        <stop offset="100%" stopColor="#f5d0b5" />
      </linearGradient>
      <radialGradient id={`${uid}-skinGlow`} cx="34%" cy="26%" r="78%">
        <stop offset="0%" stopColor="#fffaf3" />
        <stop offset="62%" stopColor="#fbe1cd" />
        <stop offset="100%" stopColor="#f5d0b5" />
      </radialGradient>
      <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0.55" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="48%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id={`${uid}-goldSoft`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#fff8cc" />
        <stop offset="50%" stopColor="#fbd45a" />
        <stop offset="100%" stopColor="#d99a1e" />
      </linearGradient>
      <linearGradient id={`${uid}-silver`} x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="42%" stopColor="#e6eef5" />
        <stop offset="74%" stopColor="#aab8c5" />
        <stop offset="100%" stopColor="#8b99a6" />
      </linearGradient>
      <radialGradient id={`${uid}-silverShine`} cx="32%" cy="24%" r="72%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#dbe6ef" />
        <stop offset="100%" stopColor="#9fb0bf" />
      </radialGradient>
      <linearGradient id={`${uid}-lacquer`} x1="0" y1="0" x2="0.45" y2="1">
        <stop offset="0%" stopColor="#ff8b6b" />
        <stop offset="45%" stopColor="#d63a2f" />
        <stop offset="100%" stopColor="#8f1d1a" />
      </linearGradient>
      <linearGradient id={`${uid}-indigo`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#8fb8e6" />
        <stop offset="46%" stopColor="#3f6fa8" />
        <stop offset="100%" stopColor="#1e3a63" />
      </linearGradient>
      <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0.55" y2="1">
        <stop offset="0%" stopColor="#f7dcb8" />
        <stop offset="48%" stopColor="#d9a869" />
        <stop offset="100%" stopColor="#a8703c" />
      </linearGradient>
      <linearGradient id={`${uid}-hair`} x1="0.12" y1="0" x2="0.68" y2="1">
        <stop offset="0%" stopColor={lighten(hairColor, 0.34)} />
        <stop offset="45%" stopColor={hairColor} />
        <stop offset="100%" stopColor={darken(hairColor, 0.28)} />
      </linearGradient>
      <linearGradient id={`${uid}-hairShine`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="45%" stopColor="#ffffff" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}-snow`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#eaf6fc" />
        <stop offset="100%" stopColor="#cfe6f5" />
      </linearGradient>
      <linearGradient id={`${uid}-matcha`} x1="0" y1="0" x2="0.45" y2="1">
        <stop offset="0%" stopColor="#eaf7d2" />
        <stop offset="48%" stopColor="#a8d27f" />
        <stop offset="100%" stopColor="#5c8a45" />
      </linearGradient>
      <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#fffdf6" />
        <stop offset="55%" stopColor="#f6ead4" />
        <stop offset="100%" stopColor="#e2cfa9" />
      </linearGradient>
      <linearGradient id={`${uid}-orange`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#ffd9a8" />
        <stop offset="48%" stopColor="#fb923c" />
        <stop offset="100%" stopColor="#c2410c" />
      </linearGradient>
      <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#d9eeb0" />
        <stop offset="52%" stopColor="#8aa86a" />
        <stop offset="100%" stopColor="#4f6b3a" />
      </linearGradient>
      <linearGradient id={`${uid}-sakura`} x1="0" y1="0" x2="0.45" y2="1">
        <stop offset="0%" stopColor="#fff1f5" />
        <stop offset="50%" stopColor="#f7a8bd" />
        <stop offset="100%" stopColor="#d96a8a" />
      </linearGradient>
      <linearGradient id={`${uid}-lavender`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#efe6ff" />
        <stop offset="50%" stopColor="#b9a0e0" />
        <stop offset="100%" stopColor="#7f5fbb" />
      </linearGradient>
      <linearGradient id={`${uid}-tea`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#cfe6a8" />
        <stop offset="48%" stopColor="#8fbf74" />
        <stop offset="100%" stopColor="#4b6b3b" />
      </linearGradient>
      <linearGradient id={`${uid}-purple`} x1="0" y1="0" x2="0.45" y2="1">
        <stop offset="0%" stopColor="#e6c8f2" />
        <stop offset="48%" stopColor="#9b5fb0" />
        <stop offset="100%" stopColor="#6b3a80" />
      </linearGradient>
      <linearGradient id={`${uid}-caramel`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#f7d08a" />
        <stop offset="48%" stopColor="#c47a2c" />
        <stop offset="100%" stopColor="#7a3f14" />
      </linearGradient>
      <linearGradient id={`${uid}-charcoal`} x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#6b7078" />
        <stop offset="45%" stopColor="#2c3036" />
        <stop offset="100%" stopColor="#0d0f12" />
      </linearGradient>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#f2fbff" />
        <stop offset="55%" stopColor="#dff2fb" />
        <stop offset="100%" stopColor="#a9d6ea" />
      </linearGradient>
      <radialGradient id={`${uid}-glass`} cx="34%" cy="26%" r="80%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
        <stop offset="52%" stopColor="#e3f4fc" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#a9d6ea" stopOpacity="0.94" />
      </radialGradient>
      <radialGradient id={`${uid}-ground`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#4a3525" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#4a3525" stopOpacity="0" />
      </radialGradient>
      <filter id={`${uid}-shadow`} x="-30%" y="-30%" width="160%" height="175%">
        <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#4a3525" floodOpacity="0.16" />
      </filter>
    </defs>
  );
}

function Svg({
  className = 'h-full w-full',
  viewBox = '0 0 100 100',
  children,
}: IconProps & { viewBox?: string; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {children}
    </svg>
  );
}

/** 素臉基底：左右小圓耳＋無五官漸層臉型，12 款髮型縮圖共用同一張臉。 */
function HairFace({ uid }: { uid: string }) {
  const skin = `url(#${uid}-skin)`;
  return (
    <g filter={`url(#${uid}-shadow)`}>
      <circle cx="23.5" cy="57" r="5.8" fill={skin} stroke={INK} strokeWidth="2.4" />
      <circle cx="76.5" cy="57" r="5.8" fill={skin} stroke={INK} strokeWidth="2.4" />
      <path
        d="M26 41 C24.5 64, 33.5 82, 50 82 C66.5 82, 75.5 64, 74 41 C74 24, 63 18, 50 18 C37 18, 26 24, 26 41 Z"
        fill={skin}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M33.5 32 C36.5 27, 42.5 24.2, 49 24" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="35.5" cy="63" rx="4.6" ry="2.6" fill={BLUSH} opacity="0.4" />
      <ellipse cx="64.5" cy="63" rx="4.6" ry="2.6" fill={BLUSH} opacity="0.4" />
    </g>
  );
}

/** 耳前微尖鬢角：貼在臉緣，讓每款髮型都有日系插畫的收邊。 */
function Sideburns({ hair }: { hair: string }) {
  return (
    <g>
      <path
        d="M27.4 42 C25.6 47, 24.8 52.4, 25.8 57.6 C27.6 54.8, 29.2 51.2, 30.6 47.2 Z"
        fill={hair}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M72.6 42 C74.4 47, 75.2 52.4, 74.2 57.6 C72.4 54.8, 70.8 51.2, 69.4 47.2 Z"
        fill={hair}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** 頭頂弧形高光帶（天使光環）：白色漸層弧線＋細亮線，模擬髮絲反光。 */
function HairShine({ uid, d, width = 3.6 }: { uid: string; d: string; width?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={`url(#${uid}-hairShine)`} strokeWidth={width} opacity="0.9" />
      <path d={d} stroke="#ffffff" strokeOpacity="0.3" strokeWidth={width * 0.42} />
    </g>
  );
}

function Sparkle({ x, y, r = 1.5, opacity = 0.9 }: { x: number; y: number; r?: number; opacity?: number }) {
  return (
    <path
      d={`M${x} ${y - r * 2.2} L${x + r * 0.55} ${y - r * 0.55} L${x + r * 2.2} ${y} L${x + r * 0.55} ${y + r * 0.55} L${x} ${y + r * 2.2} L${x - r * 0.55} ${y + r * 0.55} L${x - r * 2.2} ${y} L${x - r * 0.55} ${y - r * 0.55} Z`}
      fill="#fffdf5"
      opacity={opacity}
    />
  );
}

/**
 * 1. 12 款日系貼紙插畫髮型 SVG
 * 後髮層先畫、素臉居中、前髮最後疊上，確保馬尾與丸子頭不會蓋住臉型；
 * 每款都有蓬鬆外輪廓、耳前鬢角、內部髮流線與頭頂天使光環。
 */
export function HairPreviewSvg({
  hairId,
  hairColor = '#362f32',
  className = 'h-full w-full',
}: IconProps & {
  hairId: string;
  hairColor?: string;
}) {
  const uid = useStickerUid();
  const hair = `url(#${uid}-hair)`;
  const gold = `url(#${uid}-gold)`;
  const silver = `url(#${uid}-silver)`;
  const lacquer = `url(#${uid}-lacquer)`;
  const isVeryDark = isDarkColor(hairColor);
  const flow = isVeryDark ? 'rgba(255,255,255,.34)' : 'rgba(74,53,37,.42)';
  const shine = isVeryDark ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.7)';
  const shadow = `url(#${uid}-shadow)`;

  const back = (
    <g filter={shadow}>
      {hairId === 'ponytail' && (
        <>
          <path
            d="M60 26 C71 16, 85 18, 89 31 C93 44, 87 59, 79 68 C75 73, 69 77, 64 79 C70 66, 74 54, 71 44 C69 36, 65 30, 58 27 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M70 34 C79 31, 84 39, 82 49" stroke={flow} strokeWidth="2" strokeLinecap="round" />
          <path d="M74 30 C80 29, 85 33, 87 39" stroke={shine} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M67 26 C74 24, 80 27, 83 32" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <rect x="57" y="23" width="9" height="6.5" rx="3" transform="rotate(24 57 23)" fill={gold} stroke={INK} strokeWidth="1.8" />
        </>
      )}

      {hairId === 'ronin' && (
        <>
          <path
            d="M58 23 C73 11, 90 19, 93 38 C96 57, 88 73, 77 83 C72 88, 66 91, 61 92 C69 78, 73 64, 71 52 C69 42, 65 32, 56 27 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M71 31 C81 35, 84 48, 81 61" stroke={flow} strokeWidth="2" strokeLinecap="round" />
          <path d="M66 80 C70 70, 72 58, 70 48" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M77 30 C83 34, 86 42, 85 50" stroke={shine} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="55" y="20" width="10" height="6" rx="2" transform="rotate(26 55 20)" fill={silver} stroke={INK} strokeWidth="1.8" />
        </>
      )}

      {hairId === 'buns' && (
        <>
          <circle cx="23" cy="23" r="11.5" fill={hair} stroke={INK} strokeWidth="2.4" />
          <circle cx="77" cy="23" r="11.5" fill={hair} stroke={INK} strokeWidth="2.4" />
          <path d="M17 23 C19 16, 27 15, 30 21 C31 26, 25 31, 20 27" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M83 23 C81 16, 73 15, 70 21 C69 26, 75 31, 80 27" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19 16 C23 13, 27 14, 29 17" stroke={shine} strokeWidth="2" strokeLinecap="round" />
          <path d="M81 16 C77 13, 73 14, 71 17" stroke={shine} strokeWidth="2" strokeLinecap="round" />
          <path d="M28 33 L35 27" stroke={gold} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M72 33 L65 27" stroke={gold} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}

      {hairId === 'twintails' && (
        <>
          <path
            d="M27 42 C15 47, 9 62, 13 79 C16 72, 20 73, 23 79 C27 69, 27 55, 31 47 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M73 42 C85 47, 91 62, 87 79 C84 72, 80 73, 77 79 C73 69, 73 55, 69 47 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M20 50 C16 60, 16 70, 19 77" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M80 50 C84 60, 84 70, 81 77" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 48 C19 57, 19 66, 21 73" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <path d="M78 48 C81 57, 81 66, 79 73" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <circle cx="27" cy="43" r="4.4" fill={lacquer} stroke={INK} strokeWidth="1.8" />
          <circle cx="73" cy="43" r="4.4" fill={lacquer} stroke={INK} strokeWidth="1.8" />
          <circle cx="25.6" cy="41.6" r="1.3" fill="#ffffff" opacity="0.8" />
          <circle cx="71.6" cy="41.6" r="1.3" fill="#ffffff" opacity="0.8" />
        </>
      )}

      {hairId === 'braids' && (
        <>
          {[58, 67, 76].map((y, index) => (
            <g key={`left-${y}`}>
              <ellipse cx={24 - index * 0.4} cy={y} rx="4.8" ry="5.8" fill={hair} stroke={INK} strokeWidth="2.1" />
              <path d={`M${21.4 - index * 0.4} ${y - 1.6} Q${24 - index * 0.4} ${y + 1.4} ${26.6 - index * 0.4} ${y - 1.6}`} stroke={flow} strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
          {[58, 67, 76].map((y, index) => (
            <g key={`right-${y}`}>
              <ellipse cx={76 + index * 0.4} cy={y} rx="4.8" ry="5.8" fill={hair} stroke={INK} strokeWidth="2.1" />
              <path d={`M${73.4 + index * 0.4} ${y - 1.6} Q${76 + index * 0.4} ${y + 1.4} ${78.6 + index * 0.4} ${y - 1.6}`} stroke={flow} strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
          <path d="M21 82 L27 82 L24 88 Z" fill={lacquer} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M73 82 L79 82 L76 88 Z" fill={lacquer} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="23" cy="83" r="1.1" fill="#ffffff" opacity="0.7" />
          <circle cx="75" cy="83" r="1.1" fill="#ffffff" opacity="0.7" />
        </>
      )}

      {(hairId === 'bob' || hairId === 'hime') && (
        <>
          <path
            d={
              hairId === 'hime'
                ? 'M21 44 C19 62, 21 79, 28 85 L72 85 C79 79, 81 62, 79 44 C79 30, 66 22, 50 22 C34 22, 21 30, 21 44 Z'
                : 'M22 44 C20 60, 23 72, 29 77 L71 77 C77 72, 80 60, 78 44 C78 30, 66 22, 50 22 C34 22, 22 30, 22 44 Z'
            }
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M25 48 C23 60, 25 70, 29 75" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M75 48 C77 60, 75 70, 71 75" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M26 45 C25 56, 26 65, 28 71" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
        </>
      )}

      {hairId === 'samurai' && (
        <>
          <ellipse cx="50" cy="12" rx="9" ry="7.5" fill={hair} stroke={INK} strokeWidth="2.4" />
          <path d="M43 12 C46 7.5, 54 7.5, 57 12" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M45 8.5 C48 6.5, 53 6.5, 56 8.5" stroke={shine} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="42.5" y="17" width="15" height="4.4" rx="2.2" fill={gold} stroke={INK} strokeWidth="1.6" />
        </>
      )}

      {hairId === 'fox_ears' && (
        <>
          <path d="M26 33 L20 8 L41 23 Z" fill={hair} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M28 28 L25 15 L36 23 Z" fill="#fbcfe8" stroke="#e7a5bb" strokeWidth="1.2" />
          <path d="M74 33 L80 8 L59 23 Z" fill={hair} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M72 28 L75 15 L64 23 Z" fill="#fbcfe8" stroke="#e7a5bb" strokeWidth="1.2" />
          <path d="M27 26 L23 14" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          <path d="M73 26 L77 14" stroke={shine} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </>
      )}
    </g>
  );

  const front = (
    <g filter={shadow}>
      {hairId === 'short' && (
        <>
          <path
            d="M23 55 C20.5 43, 22 31, 27.5 24.5 C31 17.5, 39 14, 47 14.5 C50 12.6, 54 12.8, 57.5 15.5 C65.5 15, 72.5 20.5, 75.5 27.5 C79.5 35, 79.5 46, 76.5 55 C73.8 48.6, 71.8 45.6, 69.6 43.2 C66.4 50.6, 60.2 53.4, 55.6 46.4 C52.8 40.2, 51.4 34, 50 27.4 C48.4 34, 46.8 40.2, 43.6 46.8 C39 53.2, 33.2 50.6, 30.2 43.6 C28 46, 25.6 50, 23 55 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M45 17 C41 24, 40 32, 42.6 41" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M55 17 C59 24, 60 31, 58.6 39" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23.5, 41 18.5, 50 18" />
          <Sparkle x={34} y={21} r={1.3} />
          <Sparkle x={63} y={19} r={1} opacity={0.75} />
        </>
      )}

      {hairId === 'parted' && (
        <>
          <path
            d="M23 55 C20.5 42, 22 30, 28 24 C34 18, 41 15, 50 16.5 C59 15, 66 18, 72 24 C78 30, 79.5 42, 77 55 C74.6 48, 72.6 45, 70.2 42.6 C67 51, 60.6 54, 56.2 46 C53.6 40, 52.6 34, 50 27 C47.4 34, 46.4 40, 43.8 46 C39.4 54, 33 51, 29.8 42.6 C27.4 45, 25.4 48, 23 55 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 17 L50 28" stroke={flow} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M39 21 C34.5 29, 33.5 38, 35.6 47" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M61 21 C65.5 29, 66.5 38, 64.4 47" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <HairShine uid={uid} d="M29 34 C32 24.5, 40 19.5, 49 18.5" width={3.2} />
          <HairShine uid={uid} d="M71 34 C68 24.5, 60 19.5, 51 18.5" width={3.2} />
          <Sparkle x={36} y={22} r={1.1} />
        </>
      )}

      {hairId === 'spiky' && (
        <>
          <path
            d="M23 54 L19 41 L26 37 L23.5 24 L35 22.5 L40 11.5 L50 17.5 L59.5 10 L65 21.5 L76.5 23 L74 36.5 L81 41 L77 54 L71 43.5 L62.5 49.5 L54.5 40 L48.5 49.5 L40.5 40 L33 48.5 L27.5 43 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M43 19 L39 34" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M57 19 L60 33" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M50 20 L50 36" stroke={flow} strokeWidth="1.5" strokeLinecap="round" />
          <HairShine uid={uid} d="M31 30 C35 22, 42 18, 50 18" width={3.2} />
          <Sparkle x={37} y={18} r={1.2} />
          <Sparkle x={65} y={20} r={1} opacity={0.8} />
        </>
      )}

      {hairId === 'samurai' && (
        <>
          <path
            d="M24 54 C22 38, 27 24, 36 20 C42 17, 58 17, 64 20 C73 24, 78 38, 76 54 C73 48, 70 44, 66 42 C60 34, 54 32, 50 32 C46 32, 40 34, 34 42 C30 44, 27 48, 24 54 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M37 21 L44 31" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M63 21 L56 31" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M50 18 L50 31" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <HairShine uid={uid} d="M29 34 C32 24, 40 19, 50 18.5" width={3.2} />
          <Sparkle x={40} y={22} r={1.1} />
        </>
      )}

      {hairId === 'ronin' && (
        <>
          <path
            d="M23 57 C20 40, 25 24, 35 19 C42 15, 58 15, 65 19 C75 24, 80 40, 77 57 C74 61, 71.5 61.5, 69.5 58 C71 49, 70 43, 68 38 C64 45, 59 48, 55 42 C52 37, 51 33, 50 28 C48 34, 46 39, 43 44 C39 50, 33 47, 30.5 40 C28.5 46, 27 53, 26 58 C25 61, 24 60, 23 57 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M24 50 C21 58, 21 68, 23.5 75 C26 68, 27.4 60, 28 52 Z" fill={hair} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M76 50 C79 58, 79 68, 76.5 75 C74 68, 72.6 60, 72 52 Z" fill={hair} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M47 18 C44 25, 43.5 32, 45 40" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M60 21 C63 28, 63.5 34, 62 40" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M25 53 C24 62, 24 69, 25 73" stroke={shine} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
          <HairShine uid={uid} d="M30 33 C33 23.5, 41 18.5, 50 18" />
          <Sparkle x={38} y={21} r={1.2} />
        </>
      )}

      {hairId === 'fox_ears' && (
        <>
          <path
            d="M24 52 C22 33, 33 18, 50 18 C67 18, 78 33, 76 52 C73 46, 70.5 43.5, 68 42 C64 48.5, 58.5 51, 54.5 45 C52 40.5, 51 35.5, 50 30 C49 35.5, 48 40.5, 45.5 45 C41.5 51, 36 48.5, 32 42 C29.5 43.5, 27 46, 24 52 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 20 L50 38" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M41 21 C37 28, 36 34, 38 41" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M59 21 C63 28, 64 34, 62 41" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23.5, 41 18.5, 50 18" />
          <Sparkle x={36} y={21} r={1.1} />
        </>
      )}

      {hairId === 'bob' && (
        <>
          <path
            d="M22 58 C20 40, 24 26, 33 20 C39 16, 61 16, 67 20 C76 26, 80 40, 78 58 C76 62, 73 64, 71 62 L70.5 46 L29.5 46 L29 62 C27 64, 24 62, 22 58 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M37 45 L37 36" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M44 45 L44 34" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M50 45 L50 33" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M56 45 L56 34" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M63 45 L63 36" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <HairShine uid={uid} d="M29 34 C32 24, 40 18.5, 50 18" />
          <Sparkle x={40} y={20} r={1.2} />
        </>
      )}

      {hairId === 'hime' && (
        <>
          <path
            d="M22 70 L21.5 44 C21.5 30, 30 19, 40 17 C45 16, 55 16, 60 17 C70 19, 78.5 30, 78.5 44 L78 70 L71 70 L71 56 L67.5 56 L67.5 44 C60 47.5, 40 47.5, 32.5 44 L32.5 56 L29 56 L29 70 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M32.5 48 L32.5 66" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M67.5 48 L67.5 66" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M42 42 L42 31" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M50 42 L50 29" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M58 42 L58 31" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <HairShine uid={uid} d="M29 33 C32 23.5, 40 18, 50 17.5" />
          <g transform="translate(71 29)">
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse key={angle} cx="0" cy="-5.4" rx="3.2" ry="4.8" fill={gold} stroke={INK} strokeWidth="1.3" transform={`rotate(${angle})`} />
            ))}
            <circle r="2.7" fill="#fff4c2" stroke={INK} strokeWidth="1.2" />
            <circle cx="-0.8" cy="-0.8" r="0.9" fill="#ffffff" opacity="0.85" />
          </g>
          <path d="M74 35 L78 47" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="78.4" cy="49" r="2.2" fill={`url(#${uid}-goldSoft)`} stroke={INK} strokeWidth="1.2" />
          <Sparkle x={62} y={22} r={1.2} />
        </>
      )}

      {hairId === 'ponytail' && (
        <>
          <path
            d="M24 52 C22 31, 33 16, 50 16 C67 16, 78 31, 76 52 C73.5 46, 71 43.5, 68.5 42 C65 49, 59 51.5, 54.5 45 C52 40.5, 51 35, 50 29 C49 35, 48 40.5, 45.5 45 C41 51.5, 35 49, 31.5 42 C29 43.5, 26.5 46, 24 52 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M43 19 C39.5 27, 39.5 34, 42 41" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M57 19 C60.5 27, 61 34, 58.5 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23, 41 17.5, 50 17" />
          <Sparkle x={38} y={20} r={1.1} />
          <Sparkle x={64} y={22} r={0.9} opacity={0.7} />
        </>
      )}

      {hairId === 'buns' && (
        <>
          <path
            d="M24 52 C21 32, 32 16, 50 16 C68 16, 79 32, 76 52 C73 46, 70.5 43.5, 68 42 C64.5 48.5, 58.5 51, 54.5 45 C52 40.5, 51 35.5, 50 30 C49 35.5, 48 40.5, 45.5 45 C41.5 51, 35.5 48.5, 32 42 C29.5 43.5, 27 46, 24 52 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 18 L50 40" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M40 20 C36 27, 35 34, 37 40" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M60 20 C64 27, 65 34, 63 40" stroke={flow} strokeWidth="1.6" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23, 41 17.5, 50 17" />
          <Sparkle x={36} y={20} r={1.1} />
        </>
      )}

      {hairId === 'twintails' && (
        <>
          <path
            d="M24 53 C22 32, 32 16, 50 16 C68 16, 78 32, 76 53 C73 47, 70 44.5, 67.5 43 C63.5 49.5, 57.5 52, 53.5 45.5 C51.5 41, 51 35.5, 50 30 C49 35.5, 48.5 41, 46.5 45.5 C42.5 52, 36.5 49.5, 32.5 43 C30 44.5, 27 47, 24 53 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M41 20 C37 28, 36 35, 38 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M59 20 C63 28, 64 35, 62 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23, 41 17.5, 50 17" />
          <Sparkle x={37} y={21} r={1.1} />
        </>
      )}

      {hairId === 'braids' && (
        <>
          <path
            d="M24 54 C21 33, 32 16, 50 16 C68 16, 79 33, 76 54 C73 48, 70 45.5, 67.5 44 C64 50, 58.5 52.5, 54.5 46 C52 41.5, 51 36, 50 30.5 C49 36, 48 41.5, 45.5 46 C41.5 52.5, 36 50, 32.5 44 C30 45.5, 27 48, 24 54 Z"
            fill={hair}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M43 20 C39 27, 39 34, 42 41" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M57 20 C61 27, 61 34, 58 41" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <HairShine uid={uid} d="M30 33 C33 23, 41 17.5, 50 17" />
          <Sparkle x={39} y={21} r={1.1} />
        </>
      )}
    </g>
  );

  return (
    <Svg className={className}>
      <StickerDefs uid={uid} hairColor={hairColor} />
      {back}
      <HairFace uid={uid} />
      <Sideburns hair={hair} />
      {front}
    </Svg>
  );
}


/** 頭飾佩戴示意用的淡色圓臉，讓髮夾、頭帶與帽子的位置一眼可讀。 */
function HeadGuide({ uid, opacity = 0.55 }: { uid: string; opacity?: number }) {
  const skin = `url(#${uid}-skin)`;
  return (
    <g opacity={opacity}>
      <circle cx="25.5" cy="60" r="5" fill={skin} stroke={INK} strokeWidth="2.2" />
      <circle cx="74.5" cy="60" r="5" fill={skin} stroke={INK} strokeWidth="2.2" />
      <circle cx="50" cy="62" r="25" fill={`url(#${uid}-skinGlow)`} stroke={INK} strokeWidth="2.2" />
      <ellipse cx="40" cy="72" rx="4.2" ry="2.3" fill={BLUSH} opacity="0.45" />
      <ellipse cx="60" cy="72" rx="4.2" ry="2.3" fill={BLUSH} opacity="0.45" />
    </g>
  );
}

/**
 * 2. 頭飾貼紙插畫 SVG（含佩戴位置示意：橫綁額頭頭帶、斜戴能面（小面）、雪山護目鏡毛帽等）
 * 以 id＋name 關鍵字比對，商店與衣櫃共用同一份插畫。
 */
export function HeadwearPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const uid = useStickerUid();
  const key = `${id} ${name}`.toLowerCase();

  const gold = `url(#${uid}-gold)`;
  const goldSoft = `url(#${uid}-goldSoft)`;
  const silver = `url(#${uid}-silver)`;
  const silverShine = `url(#${uid}-silverShine)`;
  const lacquer = `url(#${uid}-lacquer)`;
  const indigo = `url(#${uid}-indigo)`;
  const wood = `url(#${uid}-wood)`;
  const snow = `url(#${uid}-snow)`;
  const cream = `url(#${uid}-cream)`;
  const leaf = `url(#${uid}-leaf)`;
  const sakura = `url(#${uid}-sakura)`;
  const lavender = `url(#${uid}-lavender)`;
  const hair = `url(#${uid}-hair)`;
  const shadow = `url(#${uid}-shadow)`;

  let art: React.ReactNode;

  if (key.includes('none') || key.includes('不戴')) {
    art = (
      <>
        <circle cx="50" cy="56" r="27" fill="none" stroke="#b9a98d" strokeWidth="2.4" strokeDasharray="5 5" />
        <path d="M31 37 L69 75" stroke="#b9a98d" strokeWidth="2.4" strokeLinecap="round" />
      </>
    );
  } else if (key.includes('fushimi') || key.includes('伏見')) {
    // 伏見白狐面具：斜戴右上方額角（保留原本白狐面具造型）
    art = (
      <g filter={shadow}>
        <g transform="rotate(-12 60 32)">
          <path
            d="M36 26 L40 6 L52 17 L60 4 L68 17 L80 6 L84 26 C88 44 76 54 60 58 C44 54 32 44 36 26 Z"
            fill={snow}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M40 24 L38 12 L47 18 Z" fill={lacquer} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M80 24 L82 12 L73 18 Z" fill={lacquer} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="52" cy="33" rx="3.4" ry="2.8" fill="#2c2731" />
          <ellipse cx="68" cy="33" rx="3.4" ry="2.8" fill="#2c2731" />
          <circle cx="51" cy="32" r="1.1" fill="#ffffff" opacity="0.9" />
          <circle cx="67" cy="32" r="1.1" fill="#ffffff" opacity="0.9" />
          <path d="M56 44 Q60 48 64 44" stroke={lacquer} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M60 44 L60 50" stroke={lacquer} strokeWidth="2" strokeLinecap="round" />
          <path d="M42 28 L32 25 M78 28 L88 25" stroke={goldSoft} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M42 39 Q47 42 52 39" stroke="#d94a3d" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M68 39 Q73 42 78 39" stroke="#d94a3d" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M44 22 C50 18, 56 18, 60 21" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <circle cx="60" cy="24" r="2.2" fill={goldSoft} stroke={INK} strokeWidth="1.2" />
        </g>
      </g>
    );
  } else if (key.includes('fox') || key.includes('noh') || key.includes('能面') || key.includes('狐')) {
    // 能面（小面）：斜戴右上方額角，溫潤象牙白鵝蛋臉＋烏黑中分髮線＋殿上引眉＋朱紅櫻桃小口
    art = (
      <g filter={shadow}>
        <g transform="rotate(-12 62 32)">
          {/* 側邊朱紅掛繩 */}
          <path d="M44 28 C37 26, 36 33, 43 35" stroke={lacquer} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M80 28 C87 26, 88 33, 81 35" stroke={lacquer} strokeWidth="2.2" strokeLinecap="round" />
          {/* 象牙白鵝蛋臉面具主體 */}
          <path
            d="M62 8 C50 8, 43 17, 43 31 C43 45, 51 55, 62 55 C73 55, 81 45, 81 31 C81 17, 74 8, 62 8 Z"
            fill={cream}
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* 額頭高光 */}
          <path d="M51 16 C54 12, 59 11, 63 11" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          {/* 烏黑中分髮絲 */}
          <path d="M62 8.5 C54 11, 48 18, 46 27" stroke={hair} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M62 8.5 C70 11, 76 18, 78 27" stroke={hair} strokeWidth="2.5" strokeLinecap="round" />
          {/* 高挑殿上眉（引眉） */}
          <ellipse cx="54.5" cy="21" rx="2.4" ry="1.4" transform="rotate(-10 54.5 21)" fill={INK} />
          <ellipse cx="69.5" cy="21" rx="2.4" ry="1.4" transform="rotate(10 69.5 21)" fill={INK} />
          {/* 細長丹鳳眼 */}
          <path d="M50 29.5 Q54.5 27.8, 58.5 29.8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M74 29.5 Q69.5 27.8, 65.5 29.8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          {/* 柔和腮紅 */}
          <ellipse cx="51.5" cy="36" rx="3.2" ry="1.9" fill={BLUSH} opacity="0.6" />
          <ellipse cx="72.5" cy="36" rx="3.2" ry="1.9" fill={BLUSH} opacity="0.6" />
          {/* 秀氣鼻樑線 */}
          <path d="M62 29 V38 L60.2 39" stroke="#b59e84" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* 朱紅櫻桃小口 */}
          <path d="M58 45 Q62 42.8, 66 45 Q62 46.4, 58 45 Z" fill={lacquer} />
          <path d="M58.8 46.8 Q62 49, 65.2 46.8 Q62 45.8, 58.8 46.8 Z" fill={lacquer} />
        </g>
      </g>
    );
  } else if (key.includes('kabuto') || key.includes('兜')) {
    // 武士兜：純白盔身（白鷺城）或金色盔身，搭配金色前立
    const shirasagi = key.includes('shirasagi') || key.includes('白鷺');
    const shell = shirasagi ? snow : gold;
    const trim = shirasagi ? silver : goldSoft;
    art = (
      <g filter={shadow}>
        <path d="M22 44 C13 45, 9 52, 14 59 C19 55, 23 50, 27 46 Z" fill={trim} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M78 44 C87 45, 91 52, 86 59 C81 55, 77 50, 73 46 Z" fill={trim} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M18 46 C22 58, 34 64, 50 64 C66 64, 78 58, 82 46 L80 52 C72 61, 62 66, 50 66 C38 66, 28 61, 20 52 Z" fill={trim} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 54 C30 61, 40 64, 50 64 C60 64, 70 61, 78 54" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        <path d="M22 48 C24 28, 34 16, 50 16 C66 16, 76 28, 78 48 Z" fill={shell} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M34 46 C35 32, 40 23, 48 19" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <path d="M50 17 L50 46 M38 20 L42 46 M62 20 L58 46" stroke={shirasagi ? '#c9d6e0' : '#c98b1e'} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <path d="M50 16 C45 6, 36 3, 29 6 C36 9, 41 13, 44 20 Z" fill={goldSoft} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 16 C55 6, 64 3, 71 6 C64 9, 59 13, 56 20 Z" fill={goldSoft} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="50" cy="16" r="3.2" fill={goldSoft} stroke={INK} strokeWidth="1.4" />
        <circle cx="50" cy="28" r="4.4" fill={lacquer} stroke={INK} strokeWidth="1.8" />
        <circle cx="48.6" cy="26.6" r="1.2" fill="#ffffff" opacity="0.8" />
        <circle cx="30" cy="42" r="1.5" fill="#fff7cc" opacity="0.85" />
        <circle cx="70" cy="42" r="1.5" fill="#fff7cc" opacity="0.85" />
        <circle cx="36" cy="38" r="1.2" fill="#fff7cc" opacity="0.7" />
        <circle cx="64" cy="38" r="1.2" fill="#fff7cc" opacity="0.7" />
      </g>
    );
  } else if (key.includes('crown') || key.includes('皇冠') || key.includes('冠')) {
    // 富士山御來光皇冠用藍白山峰造型，其餘皇冠用五峰金冠
    const fuji = key.includes('fuji') || key.includes('富士');
    const goraiko = key.includes('goraiko') || key.includes('御來光');
    art = fuji ? (
      <g filter={shadow}>
        {goraiko && (
          <g>
            <circle cx="50" cy="27" r="17" fill={goldSoft} opacity="0.45" />
            <path d="M50 6 L50 14 M50 40 L50 48 M29 27 L37 27 M63 27 L71 27" stroke={goldSoft} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}
        <path d="M26 46 L34 20 L44 32 L50 17 L56 32 L66 20 L74 46 Z" fill={indigo} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M34 20 L40 27 L36 31 L44 32 L50 17 L56 32 L64 31 L60 27 L66 20 L70 30 L62 36 L50 29 L38 36 L30 30 Z" fill={snow} opacity="0.95" />
        <path d="M38 33 L50 27 L62 33" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
        <rect x="23" y="44" width="54" height="11" rx="5.5" fill={gold} stroke={INK} strokeWidth="2" />
        <path d="M27 47 H73" stroke="#fff7cc" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
        <circle cx="50" cy="15" r="3.6" fill={lacquer} stroke={INK} strokeWidth="1.4" />
        <circle cx="49" cy="14" r="1" fill="#ffffff" opacity="0.85" />
      </g>
    ) : (
      <g filter={shadow}>
        <path d="M24 46 L28 18 L40 31 L50 13 L60 31 L72 18 L76 46 Z" fill={gold} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M31 40 L34 24 L40 32" stroke="#fff7cc" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M69 40 L66 24 L60 32" stroke="#fff7cc" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <rect x="23" y="44" width="54" height="11" rx="5.5" fill={goldSoft} stroke={INK} strokeWidth="2" />
        <path d="M27 47 H73" stroke="#fff7cc" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <circle cx="38" cy="38" r="3.2" fill={lacquer} stroke={INK} strokeWidth="1.2" />
        <circle cx="50" cy="31" r="3.2" fill={indigo} stroke={INK} strokeWidth="1.2" />
        <circle cx="62" cy="38" r="3.2" fill={leaf} stroke={INK} strokeWidth="1.2" />
        <circle cx="37" cy="37" r="0.9" fill="#ffffff" opacity="0.8" />
        <circle cx="49" cy="30" r="0.9" fill="#ffffff" opacity="0.8" />
        <circle cx="61" cy="37" r="0.9" fill="#ffffff" opacity="0.8" />
      </g>
    );
  } else if (key.includes('wreath') || key.includes('花環') || key.includes('花圈')) {
    art = (
      <g filter={shadow}>
        <path d="M22 50 C22 26, 34 15, 50 15 C66 15, 78 26, 78 50" fill="none" stroke={leaf} strokeWidth="8" strokeLinecap="round" />
        <path d="M26 42 C28 28, 37 19, 50 17" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
        {[26, 34, 42, 50, 58, 66, 74].map((x, index) => (
          <g key={x}>
            <ellipse cx={x} cy={24 + (index % 2) * 7} rx="5.2" ry="3.6" fill={lavender} stroke="#8f76c4" strokeWidth="1.2" />
            <ellipse cx={x - 1.2} cy={22.6 + (index % 2) * 7} rx="1.6" ry="1" fill="#ffffff" opacity="0.7" />
          </g>
        ))}
        {[30, 46, 62].map((x) => (
          <path key={x} d={`M${x} 30 Q${x + 4} 36 ${x + 1} 41`} stroke={leaf} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        ))}
        <circle cx="22" cy="50" r="4.4" fill={lavender} stroke="#8f76c4" strokeWidth="1.2" />
        <circle cx="78" cy="50" r="4.4" fill={lavender} stroke="#8f76c4" strokeWidth="1.2" />
        <circle cx="20.8" cy="48.8" r="1.2" fill="#ffffff" opacity="0.75" />
      </g>
    );
  } else if (key.includes('antler') || key.includes('鹿角')) {
    art = (
      <g filter={shadow}>
        <path
          d="M36 34 C28 26, 26 16, 30 8 C32 16, 36 20, 40 22 C36 16, 36 8, 40 2 C40 10, 44 16, 48 20"
          fill="none"
          stroke={wood}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M64 34 C72 26, 74 16, 70 8 C68 16, 64 20, 60 22 C64 16, 64 8, 60 2 C60 10, 56 16, 52 20"
          fill="none"
          stroke={wood}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M37 30 C33 24, 32 18, 33 13" stroke="#fff3dc" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M63 30 C67 24, 68 18, 67 13" stroke="#fff3dc" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M27 43 C32 34, 42 30, 50 30 C58 30, 68 34, 73 43" fill="none" stroke={cream} strokeWidth="9" strokeLinecap="round" />
        <path d="M28 41 C33 33, 42 29, 50 29 C58 29, 67 33, 72 41" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.75" />
        <circle cx="26" cy="22" r="1.6" fill="#ffffff" opacity="0.85" />
        <circle cx="74" cy="26" r="1.4" fill="#ffffff" opacity="0.75" />
      </g>
    );
  } else if (key.includes('goggle') || key.includes('護目鏡') || key.includes('snow') || key.includes('雪山') || key.includes('毛帽')) {
    // 雪山探險＝護目鏡毛帽；銀色護目鏡＝未來感單獨護目鏡
    const withBeanie = key.includes('snow') || key.includes('雪山') || key.includes('毛帽');
    art = withBeanie ? (
      <g filter={shadow}>
        <path d="M22 46 C22 24, 34 14, 50 14 C66 14, 78 24, 78 46 Z" fill={indigo} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M28 42 C29 28, 37 20, 48 18" stroke="#cfe0f5" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        {[32, 40, 48, 56, 64].map((x) => (
          <path key={x} d={`M${x} 18 Q${x - 1.5} 30 ${x} 42`} stroke="#6f92c4" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        ))}
        <rect x="19" y="41" width="62" height="12" rx="6" fill={snow} stroke={INK} strokeWidth="2.2" />
        <path d="M24 45 H76" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
        <circle cx="50" cy="14" r="5.8" fill={snow} stroke={INK} strokeWidth="2" />
        <circle cx="48.4" cy="12.4" r="1.4" fill="#ffffff" opacity="0.9" />
        <rect x="30" y="46" width="40" height="5" rx="2.5" fill={silver} stroke={INK} strokeWidth="1.6" />
        <circle cx="36" cy="57" r="9.6" fill={silverShine} stroke={INK} strokeWidth="2.6" />
        <circle cx="64" cy="57" r="9.6" fill={silverShine} stroke={INK} strokeWidth="2.6" />
        <circle cx="33" cy="53" r="3.4" fill="#ffffff" opacity="0.85" />
        <circle cx="61" cy="53" r="3.4" fill="#ffffff" opacity="0.85" />
        <path d="M45 57 H55" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="33" cy="60" r="1.4" fill="#bfe3f7" opacity="0.9" />
        <circle cx="61" cy="60" r="1.4" fill="#bfe3f7" opacity="0.9" />
      </g>
    ) : (
      <g filter={shadow}>
        <path d="M18 44 C26 34, 74 34, 82 44" fill="none" stroke={silver} strokeWidth="4.4" strokeLinecap="round" />
        <circle cx="34" cy="50" r="14.4" fill={silverShine} stroke={INK} strokeWidth="3" />
        <circle cx="66" cy="50" r="14.4" fill={silverShine} stroke={INK} strokeWidth="3" />
        <circle cx="29" cy="45" r="4.4" fill="#ffffff" opacity="0.92" />
        <circle cx="61" cy="45" r="4.4" fill="#ffffff" opacity="0.92" />
        <circle cx="38" cy="55" r="2" fill="#bfe3f7" opacity="0.8" />
        <circle cx="70" cy="55" r="2" fill="#bfe3f7" opacity="0.8" />
        <path d="M48 50 H52" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M80 44 L92 39 M20 44 L8 39" stroke={silver} strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="92" cy="39" r="2.2" fill={lacquer} stroke={INK} strokeWidth="1.2" />
        <circle cx="8" cy="39" r="2.2" fill={lacquer} stroke={INK} strokeWidth="1.2" />
      </g>
    );
  } else if (
    key.includes('tenugui') ||
    key.includes('手拭') ||
    key.includes('頭巾') ||
    key.includes('headband') ||
    key.includes('頭帶') ||
    key.includes('鉢巻')
  ) {
    // 橫綁額頭和風頭帶＋右側布結與飄帶；小江戶頭巾用藍染布巾配白色紋樣
    const tenugui = key.includes('tenugui') || key.includes('手拭') || key.includes('頭巾');
    const band = tenugui ? indigo : lacquer;
    art = (
      <g filter={shadow}>
        <path d="M25 47 Q50 43 75 47 L75 55 Q50 51 25 55 Z" fill={band} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M28 49 Q50 45.5 72 49" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        <path d="M76 51 C84 45, 91 43, 96 45 C91 49, 89 51, 87 54 C91 56, 94 59, 96 62 C89 61, 82 57, 76 55 Z" fill={band} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M80 51 C85 48, 90 47, 93 47" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        <circle cx="76" cy="51" r="4.6" fill={band} stroke={INK} strokeWidth="2" />
        <circle cx="74.6" cy="49.6" r="1.2" fill="#ffffff" opacity="0.7" />
        {tenugui && (
          <g stroke="#f4f7fb" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
            <path d="M33 51 q3 -2 6 0 q3 2 6 0" />
            <path d="M47 51 q3 -2 6 0 q3 2 6 0" />
            <path d="M61 51 q3 -2 6 0" />
          </g>
        )}
        {!tenugui && <circle cx="50" cy="51" r="3" fill="#f8ecdf" stroke={INK} strokeWidth="1.4" />}
      </g>
    );
  } else if (key.includes('桶') || key.includes('bucket')) {
    // 溫泉小木桶頭飾＋熱氣
    art = (
      <g filter={shadow}>
        <path d="M28 26 L72 26 L65 56 L35 56 Z" fill={wood} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        {[35, 42, 50, 58, 65].map((x) => (
          <path key={x} d={`M${x} 27 L${x + (x - 50) * 0.1} 55`} stroke="#a97f52" strokeWidth="1.3" opacity="0.6" />
        ))}
        <ellipse cx="50" cy="27" rx="22" ry="5.6" fill={indigo} stroke={INK} strokeWidth="2" opacity="0.92" />
        <ellipse cx="44" cy="26" rx="7" ry="2" fill="#cfe6f5" opacity="0.65" />
        <rect x="25" y="21" width="50" height="9" rx="4.5" fill={wood} stroke={INK} strokeWidth="2.2" />
        <path d="M29 24.5 H71" stroke="#fff3dc" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        <path d="M31 40 L69 40" stroke={silver} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M32 39 L68 39" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
        <path
          d="M40 17 C38 11, 44 9, 42 3 M53 15 C51 9, 57 7, 55 1 M66 17 C64 11, 70 9, 68 3"
          stroke="#cfd9e6"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="50" cy="30" r="1.2" fill="#ffffff" opacity="0.8" />
      </g>
    );
  } else if (key.includes('straw') || key.includes('草帽') || key.includes('斗笠') || key.includes('bamboo') || key.includes('竹笠')) {
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="42" rx="42" ry="13" fill={wood} stroke={INK} strokeWidth="2.6" />
        <ellipse cx="50" cy="40.5" rx="36" ry="9" fill="#f0cf9a" opacity="0.55" />
        <path d="M30 42 C32 21, 40 13, 50 13 C60 13, 68 21, 70 42 Z" fill={goldSoft} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M36 38 C37 25, 43 18, 50 16" stroke="#fff7cc" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        {[34, 42, 50, 58, 66].map((x) => (
          <path key={x} d={`M${x} 18 L${x + (x - 50) * 0.18} 41`} stroke="#c99a4a" strokeWidth="1.2" opacity="0.55" />
        ))}
        <path d="M28 44 Q50 48 72 44" stroke="#c99a4a" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <rect x="30" y="36" width="40" height="7" rx="3.5" fill={lacquer} stroke={INK} strokeWidth="1.8" />
        <path d="M33 38.5 H67" stroke="#ffd9c4" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      </g>
    );
  } else if (key.includes('eboshi') || key.includes('烏帽子')) {
    art = (
      <g filter={shadow}>
        <path d="M33 46 C33 25, 39 11, 50 11 C61 11, 67 25, 67 46 Z" fill="#1d1c24" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M39 40 C39 27, 43 17, 50 14" stroke="#5b5a66" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <path d="M26 46 C34 52, 66 52, 74 46 L72 55 C64 59, 36 59, 28 55 Z" fill="#23222b" stroke={INK} strokeWidth="2" />
        <path d="M30 49 C38 53, 62 53, 70 49" stroke={goldSoft} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="50" cy="17" r="3.2" fill={goldSoft} stroke={INK} strokeWidth="1.2" />
        <circle cx="42" cy="30" r="1.8" fill={goldSoft} />
        <circle cx="58" cy="26" r="1.6" fill={goldSoft} />
        <circle cx="48" cy="24" r="1.2" fill={goldSoft} />
        <circle cx="60" cy="36" r="1.4" fill={goldSoft} />
        <circle cx="40" cy="38" r="1.1" fill={goldSoft} />
      </g>
    );
  } else if (key.includes('hood') || key.includes('面罩')) {
    art = (
      <g filter={shadow}>
        <path
          d="M20 54 C20 28, 34 16, 50 16 C66 16, 80 28, 80 54 C80 60, 78 64, 76 68 H24 C22 64, 20 60, 20 54 Z"
          fill={indigo}
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M27 50 C27 31, 37 21, 50 19" stroke="#cfe0f5" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
        <path d="M26 34 C34 26, 44 22, 50 22" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
        <rect x="24" y="48" width="52" height="14" rx="7" fill={cream} stroke={INK} strokeWidth="2" />
        <path d="M28 51 H72" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <circle cx="40" cy="55" r="2.8" fill="#2c2731" />
        <circle cx="60" cy="55" r="2.8" fill="#2c2731" />
        <circle cx="41" cy="54" r="1" fill="#ffffff" />
        <circle cx="61" cy="54" r="1" fill="#ffffff" />
      </g>
    );
  } else if (key.includes('topknot') || key.includes('髮髻')) {
    art = (
      <g filter={shadow}>
        <circle cx="50" cy="29" r="10.5" fill={hair} stroke={INK} strokeWidth="2.4" />
        <path d="M43 27 C46 22, 54 22, 57 27" stroke="#8d7a74" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        <path d="M44 32 C47 28, 53 28, 56 32" stroke="#8d7a74" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <rect x="42" y="37" width="16" height="6" rx="3" fill={gold} stroke={INK} strokeWidth="1.8" />
        <path d="M45 39 H55" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <path d="M42 43 L58 43" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.3" />
      </g>
    );
  } else if (key.includes('momiji') || key.includes('紅葉')) {
    art = (
      <g filter={shadow}>
        <g transform="rotate(8 66 30)">
          <path
            d="M66 10 L72 18 L82 15 L78 25 L88 30 L78 34 L80 44 L70 38 L62 46 L60 34 L50 32 L58 25 L54 15 L64 19 Z"
            fill={lacquer}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M66 22 L66 40 M66 28 L56 24 M66 28 L76 24 M66 34 L58 38 M66 34 L74 38" stroke="#8f1d1a" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <path d="M62 14 L68 20 L64 24" stroke="#ffd9c4" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
          <path d="M64 34 L58 48" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="57.4" cy="49.6" r="2.4" fill={goldSoft} stroke={INK} strokeWidth="1.2" />
        </g>
        <Sparkle x={88} y={22} r={1.3} />
      </g>
    );
  } else if (key.includes('apple') || key.includes('りんご') || key.includes('蘋果') || key.includes('candy')) {
    // 祭典蘋果糖髮飾：糖衣光澤＋木籤＋金箔星芒
    art = (
      <g filter={shadow}>
        <g transform="rotate(10 70 30)">
          <path d="M69 43 L65 60" stroke={wood} strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="72" cy="29" r="12.5" fill={lacquer} stroke={INK} strokeWidth="2.4" />
          <path d="M62 25 C64 20, 69 17, 75 17" stroke="#ffd9c4" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="67" cy="24" rx="4.6" ry="3.2" fill="#ffffff" opacity="0.55" transform="rotate(-24 67 24)" />
          <path d="M74 18 C80 11, 89 12, 91 17 C85 22, 78 22, 74 18 Z" fill={leaf} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M78 18 C82 16, 86 16, 88 17" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          <path d="M74 18 L72 13" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="78" cy="33" r="1.3" fill="#ffffff" opacity="0.7" />
        </g>
        <Sparkle x={87} y={40} r={1.5} />
        <Sparkle x={58} y={16} r={1.1} opacity={0.8} />
      </g>
    );
  } else if (key.includes('wagashi') || key.includes('練切') || key.includes('菓子')) {
    // 櫻花練切髮飾：三瓣和菓子＋葉片＋金箔點綴
    art = (
      <g filter={shadow}>
        <g transform="translate(66 30)">
          {[-60, 0, 60].map((angle) => (
            <ellipse key={angle} cx="0" cy="-6" rx="6.4" ry="9.4" fill={sakura} stroke={INK} strokeWidth="1.8" transform={`rotate(${angle})`} />
          ))}
          <ellipse cx="-2.4" cy="-10" rx="2.2" ry="1.4" fill="#ffffff" opacity="0.7" />
          <circle cx="0" cy="0" r="4.2" fill={goldSoft} stroke={INK} strokeWidth="1.4" />
        </g>
        <path d="M62 34 Q54 30 52 37 Q58 43 63 39 Z" fill={leaf} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M59 36 Q56 37 54 39" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <circle cx="78" cy="44" r="2.2" fill={goldSoft} />
        <circle cx="83" cy="37" r="1.6" fill={goldSoft} />
        <Sparkle x={50} y={24} r={1.2} />
      </g>
    );
  } else {
    // 櫻花髮飾（sakura-pin 等通用款）
    art = (
      <g filter={shadow}>
        <g transform="translate(66 30)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="0" cy="-6.4" rx="5.2" ry="8" fill={sakura} stroke={INK} strokeWidth="1.8" transform={`rotate(${angle})`} />
          ))}
          <circle r="4.2" fill={goldSoft} stroke={INK} strokeWidth="1.6" />
          <circle cx="-1.2" cy="-1.2" r="1.2" fill="#ffffff" opacity="0.8" />
        </g>
        <path d="M60 38 L50 49" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="49" cy="50.5" r="3.2" fill={goldSoft} stroke={INK} strokeWidth="1.4" />
        <Sparkle x={82} y={24} r={1.2} />
      </g>
    );
  }

  const showGuide = !(key.includes('none') || key.includes('不戴'));

  return (
    <Svg className={className} viewBox="0 0 120 120">
      <StickerDefs uid={uid} hairColor="#2b2730" />
      {showGuide && <HeadGuide uid={uid} />}
      {art}
    </Svg>
  );
}

/** 水汪汪大眼：深色眼珠＋左上大片高光＋右下小反光。 */
function PetEye({ cx, cy, r = 4.2, color = '#3a2b22' }: { cx: number; cy: number; r?: number; color?: string }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.12} fill={color} />
      <circle cx={cx - r * 0.32} cy={cy - r * 0.42} r={r * 0.44} fill="#ffffff" />
      <circle cx={cx + r * 0.34} cy={cy + r * 0.38} r={r * 0.2} fill="#ffffff" opacity="0.8" />
    </g>
  );
}

/**
 * 3. 隨身小跟班貼紙插畫 SVG（漸層毛色＋圓潤粗描邊＋水汪汪大眼＋腮紅）
 */
export function CompanionPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const uid = useStickerUid();
  const key = `${id} ${name}`.toLowerCase();
  const shadow = `url(#${uid}-shadow)`;
  const ground = `url(#${uid}-ground)`;
  const cream = `url(#${uid}-cream)`;
  const snow = `url(#${uid}-snow)`;
  const tea = `url(#${uid}-tea)`;
  const orange = `url(#${uid}-orange)`;
  const silver = `url(#${uid}-silver)`;
  const goldSoft = `url(#${uid}-goldSoft)`;
  const sakura = `url(#${uid}-sakura)`;
  const lacquer = `url(#${uid}-lacquer)`;

  const blush = (cx: number, cy: number, rx = 4.6, ry = 2.8) => (
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={BLUSH} opacity="0.62" />
  );

  let art: React.ReactNode;

  if (key.includes('none') || key.includes('無')) {
    art = (
      <>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#b9a98d" strokeWidth="2.4" strokeDasharray="5 5" />
        <path d="M31 31 L69 69" stroke="#b9a98d" strokeWidth="2.4" strokeLinecap="round" />
      </>
    );
  } else if (key.includes('matcha') || key.includes('tea') || key.includes('抹茶')) {
    // 抹茶茶碗精靈：漸層茶碗＋翡翠茶湯反光
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="88" rx="31" ry="7" fill={ground} />
        <path d="M18 44 H82 L74 80 H26 Z" fill={cream} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M25 52 C29 66, 33 74, 37 78" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
        <ellipse cx="50" cy="44" rx="32" ry="10" fill={tea} stroke={INK} strokeWidth="3" />
        <ellipse cx="50" cy="43" rx="24" ry="6.6" fill="#a8d27f" />
        <ellipse cx="44" cy="41.5" rx="8" ry="2.2" fill="#eaf7d2" opacity="0.55" />
        <PetEye cx={42} cy={55} r={4} />
        <PetEye cx={58} cy={55} r={4} />
        {blush(33, 61)}
        {blush(67, 61)}
        <path d="M46 63 Q50 67 54 63" stroke="#4b6b3b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M33 46 C35 50, 36 53, 36 56" stroke="#5c8a45" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
        <path
          d="M36 32 C33 24, 40 22, 37 14 M50 28 C47 20, 54 18, 51 10 M64 32 C61 24, 68 22, 65 14"
          stroke="#cfd9c4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="76" cy="52" r="1.4" fill="#ffffff" opacity="0.6" />
      </g>
    );
  } else if (key.includes('shiba') || key.includes('dog') || key.includes('柴')) {
    // 柴犬：金棕漸層＋白臉頰＋立體鼻頭
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="88" rx="29" ry="7" fill={ground} />
        <ellipse cx="50" cy="72" rx="25" ry="17" fill={orange} stroke={INK} strokeWidth="3" />
        <path d="M31 76 C38 84, 62 84, 69 76" stroke="#fff3e0" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        <path d="M31 32 L34 13 L47 24 Z" fill={orange} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M69 32 L66 13 L53 24 Z" fill={orange} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M34 28 L36 18 L43 24 Z" fill="#fff3e0" opacity="0.85" />
        <path d="M66 28 L64 18 L57 24 Z" fill="#fff3e0" opacity="0.85" />
        <circle cx="50" cy="46" r="21" fill={orange} stroke={INK} strokeWidth="3" />
        <path d="M33 40 C35 30, 42 25, 50 25" stroke="#ffe0bd" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <ellipse cx="50" cy="55" rx="12" ry="9" fill={cream} stroke={INK} strokeWidth="2" />
        <PetEye cx={42} cy={45} r={4.2} />
        <PetEye cx={58} cy={45} r={4.2} />
        {blush(33, 54)}
        {blush(67, 54)}
        <ellipse cx="50" cy="51.5" rx="3.8" ry="2.9" fill="#3a2b22" />
        <ellipse cx="48.9" cy="50.5" rx="1.3" ry="0.9" fill="#ffffff" opacity="0.8" />
        <path d="M46 59 Q50 63 54 59" stroke="#6b4226" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M50 55 L50 58" stroke="#6b4226" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M74 64 C85 59, 88 70, 81 77 C78 80, 73 79, 72 75" fill={orange} stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M78 67 C83 64, 85 69, 82 72" stroke="#fff3e0" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 84 C34 88, 38 89, 40 86 M60 84 C60 88, 64 89, 66 86" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes('fox') || key.includes('kitsune') || key.includes('狐')) {
    // 九尾狐跟班：橘白漸層＋蓬鬆大尾巴
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="88" rx="29" ry="7" fill={ground} />
        <path d="M74 62 C88 52, 98 60, 95 72 C93 81, 84 87, 76 84 C82 78, 84 70, 74 62 Z" fill={orange} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M80 63 C89 57, 94 63, 92 71 C90 77, 84 81, 79 80 C84 74, 85 68, 80 63 Z" fill="#fff7ed" opacity="0.9" />
        <path d="M77 64 C83 61, 87 64, 88 68" stroke="#ffd9a8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="50" cy="72" rx="24" ry="17" fill={cream} stroke={INK} strokeWidth="3" />
        <path d="M32 77 C39 84, 61 84, 68 77" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M31 32 L33 11 L47 24 Z" fill={orange} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M69 32 L67 11 L53 24 Z" fill={orange} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M34 28 L35 17 L43 24 Z" fill={sakura} />
        <path d="M66 28 L65 17 L57 24 Z" fill={sakura} />
        <circle cx="50" cy="46" r="21" fill={cream} stroke={INK} strokeWidth="3" />
        <path d="M33 41 C35 31, 42 26, 50 25" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        <PetEye cx={42} cy={45} r={4.2} />
        <PetEye cx={58} cy={45} r={4.2} />
        {blush(33, 54)}
        {blush(67, 54)}
        <ellipse cx="50" cy="52" rx="3.4" ry="2.5" fill="#7a3f2a" />
        <ellipse cx="49" cy="51.2" rx="1.1" ry="0.8" fill="#ffffff" opacity="0.8" />
        <path d="M47 57 Q50 60 53 57" stroke="#c2410c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M33 51 L23 49 M33 55 L23 56 M67 51 L77 49 M67 55 L77 56" stroke="#c2410c" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
      </g>
    );
  } else if (key.includes('gull') || key.includes('bird') || key.includes('海鷗') || key.includes('鳥')) {
    // 小海鷗：漸層羽翼＋金黃鳥喙
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="88" rx="27" ry="6" fill={ground} />
        <ellipse cx="50" cy="66" rx="23" ry="18" fill={snow} stroke={INK} strokeWidth="3" />
        <path d="M36 58 C40 52, 47 50, 52 52" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
        <path d="M28 62 C18 64, 13 70, 15 79 C24 77, 32 72, 36 66 Z" fill={silver} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 62 C82 64, 87 70, 85 79 C76 77, 68 72, 64 66 Z" fill={silver} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M22 67 C27 65, 31 65, 34 66" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M78 67 C73 65, 69 65, 66 66" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <circle cx="50" cy="42" r="17" fill={snow} stroke={INK} strokeWidth="3" />
        <path d="M38 34 C41 29, 47 27, 53 28" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <path d="M62 39 L80 44 L62 49 Z" fill={goldSoft} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M64 42 L75 44.5" stroke="#fff7cc" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        <PetEye cx={43} cy={41} r={3.8} />
        <PetEye cx={57} cy={41} r={3.8} />
        {blush(35, 48, 3.8, 2.3)}
        {blush(65, 48, 3.8, 2.3)}
        <path d="M42 84 L38 93 M58 84 L62 93" stroke={goldSoft} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M35 93 H41 M59 93 H65" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  } else {
    // 白兔（預設）：漸層長耳＋粉紅內耳＋腮紅
    art = (
      <g filter={shadow}>
        <ellipse cx="50" cy="88" rx="28" ry="7" fill={ground} />
        <ellipse cx="50" cy="70" rx="24" ry="17" fill={cream} stroke={INK} strokeWidth="3" />
        <path d="M33 74 C40 81, 60 81, 67 74" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <ellipse cx="40" cy="22" rx="7.8" ry="17.5" fill={cream} stroke={INK} strokeWidth="3" transform="rotate(-10 40 22)" />
        <ellipse cx="60" cy="22" rx="7.8" ry="17.5" fill={cream} stroke={INK} strokeWidth="3" transform="rotate(10 60 22)" />
        <ellipse cx="40" cy="24" rx="3.2" ry="9.4" fill={sakura} transform="rotate(-10 40 24)" />
        <ellipse cx="60" cy="24" rx="3.2" ry="9.4" fill={sakura} transform="rotate(10 60 24)" />
        <path d="M38 13 C39 9, 41 8, 42 10" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
        <circle cx="50" cy="48" r="20" fill={cream} stroke={INK} strokeWidth="3" />
        <path d="M36 40 C39 34, 45 31, 50 31" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <PetEye cx={42} cy={47} r={4.2} />
        <PetEye cx={58} cy={47} r={4.2} />
        {blush(32, 55)}
        {blush(68, 55)}
        <path d="M47 56 Q50 59 53 56" stroke="#d9737f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M50 52 L50 55" stroke="#c98a6a" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="50" cy="53.4" rx="1.8" ry="1.3" fill={lacquer} opacity="0.85" />
        <path d="M34 84 C34 88, 38 89, 40 86 M60 84 C60 88, 64 89, 66 86" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  return (
    <Svg className={className}>
      <StickerDefs uid={uid} />
      {art}
    </Svg>
  );
}

/**
 * 4. 地方名產貼紙插畫 SVG（供「和風伴手禮圖鑑冊」與「各島名產店」共用）
 * 以 id＋name 關鍵字比對；全部加上立體漸層、白色高光與柔和投影。
 */
export function SouvenirPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const uid = useStickerUid();
  const key = `${id} ${name}`.toLowerCase();

  const gold = `url(#${uid}-gold)`;
  const goldSoft = `url(#${uid}-goldSoft)`;
  const silver = `url(#${uid}-silver)`;
  const silverShine = `url(#${uid}-silverShine)`;
  const lacquer = `url(#${uid}-lacquer)`;
  const indigo = `url(#${uid}-indigo)`;
  const wood = `url(#${uid}-wood)`;
  const snow = `url(#${uid}-snow)`;
  const cream = `url(#${uid}-cream)`;
  const leaf = `url(#${uid}-leaf)`;
  const sakura = `url(#${uid}-sakura)`;
  const tea = `url(#${uid}-tea)`;
  const matcha = `url(#${uid}-matcha)`;
  const purple = `url(#${uid}-purple)`;
  const caramel = `url(#${uid}-caramel)`;
  const charcoal = `url(#${uid}-charcoal)`;
  const sky = `url(#${uid}-sky)`;
  const glass = `url(#${uid}-glass)`;
  const ground = `url(#${uid}-ground)`;
  const shadow = `url(#${uid}-shadow)`;

  let art: React.ReactNode;

  if (key.includes('shika') || key.includes('鹿')) {
    // 奈良鹿仙貝：木紋煎餅＋立體小鹿剪影
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="108" rx="40" ry="6" fill={ground} />
        <circle cx="60" cy="60" r="42" fill={wood} stroke={INK} strokeWidth="3" />
        <circle cx="60" cy="60" r="33" fill="#f0e2bd" opacity="0.75" />
        <path d="M32 44 C38 33, 49 27, 60 27" stroke="#fff8e8" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <path d="M30 66 C34 78, 44 88, 56 90" stroke="#c9ae7c" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        <path d="M86 40 C92 52, 92 70, 84 82" stroke="#c9ae7c" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
        <path
          d="M46 74 Q46 52 58 50 Q68 50 70 60 L76 60 L82 54 L80 64 L74 68 L70 68 Q68 80 56 82 Q48 82 46 74 Z"
          fill="#8a5f3c"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M54 52 L48 34 M52 50 L44 42 M62 50 L68 32 M64 52 L72 42" stroke="#8a5f3c" strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="59" r="2.4" fill="#2b1e1a" />
        <circle cx="62.2" cy="58.2" r="0.8" fill="#ffffff" />
        <path d="M72 62 Q78 63 80 60" stroke="#6b4529" strokeWidth="2" strokeLinecap="round" />
        <path d="M56 70 Q60 72 64 70" stroke="#f3dcc2" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        <rect x="28" y="88" width="64" height="12" rx="3" fill={cream} stroke="#c9ae7c" strokeWidth="1.5" transform="rotate(-6 60 94)" />
        <path d="M36 92 H78" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        <circle cx="26" cy="32" r="3" fill={sakura} opacity="0.9" />
        <circle cx="96" cy="80" r="3.4" fill={sakura} opacity="0.85" />
      </g>
    );
  } else if (key.includes('蟹') || key.includes('カツ') || key.includes('katsu') || key.includes('crab')) {
    // 越前蟹與醬汁豬排丼
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="108" rx="44" ry="6" fill={ground} />
        <path d="M18 60 Q60 102 102 60 Q98 92 60 96 Q22 92 18 60 Z" fill={lacquer} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 68 C32 84, 50 91, 62 92" stroke="#ffd9c4" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
        <ellipse cx="60" cy="60" rx="42" ry="12" fill={cream} stroke={INK} strokeWidth="2" />
        <ellipse cx="60" cy="58" rx="34" ry="8" fill="#fffdf7" />
        <ellipse cx="48" cy="56" rx="12" ry="3.4" fill="#ffffff" opacity="0.8" />
        <g transform="rotate(-8 44 52)">
          <rect x="30" y="44" width="26" height="15" rx="4" fill={goldSoft} stroke={INK} strokeWidth="2" />
          <path d="M34 48 h18 M34 53 h18" stroke="#b5762a" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32 46 h8" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        </g>
        <g transform="rotate(6 66 50)">
          <rect x="54" y="42" width="26" height="15" rx="4" fill={goldSoft} stroke={INK} strokeWidth="2" />
          <path d="M58 46 h18 M58 51 h18" stroke="#b5762a" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M56 44 h8" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        </g>
        <g transform="rotate(-4 74 60)">
          <rect x="62" y="54" width="24" height="13" rx="4" fill={gold} stroke={INK} strokeWidth="2" />
          <path d="M66 58 h16" stroke="#b5762a" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <path d="M36 60 Q60 68 84 58" fill="none" stroke="#6b3a1f" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        <path d="M34 70 Q40 66 46 70 Q40 76 34 70 Z" fill={leaf} opacity="0.9" />
        <path d="M96 40 C108 34 112 46 104 52 C100 55 94 53 94 48 C96 45 96 43 96 40 Z" fill={lacquer} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M100 42 C104 41 106 44 105 47" stroke="#ffd9c4" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <path d="M92 34 C88 28 82 28 80 32 C86 32 88 36 90 40 Z" fill={lacquer} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M44 36 C40 28 46 26 43 18 M60 32 C56 24 62 22 59 14" stroke="#e8eef2" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="72" r="1.6" fill="#ffffff" opacity="0.6" />
        <circle cx="26" cy="78" r="2.4" fill={sakura} opacity="0.8" />
      </g>
    );
  } else if (key.includes('senbei') || key.includes('煎餅')) {
    // 稻荷狐狸煎餅
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="108" rx="40" ry="6" fill={ground} />
        <circle cx="60" cy="64" r="40" fill={goldSoft} stroke={INK} strokeWidth="3" />
        <circle cx="60" cy="64" r="31" fill="#f2c874" opacity="0.55" />
        <path d="M34 50 C39 40, 48 34, 58 33" stroke="#fff8e8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M30 40 L42 18 L54 38 Z" fill={gold} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M90 40 L78 18 L66 38 Z" fill={gold} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M35 36 L42 24 L48 36 Z" fill={cream} opacity="0.85" />
        <path d="M85 36 L78 24 L72 36 Z" fill={cream} opacity="0.85" />
        <ellipse cx="48" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <ellipse cx="72" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <circle cx="46.4" cy="55.4" r="1.8" fill="#ffffff" />
        <circle cx="70.4" cy="55.4" r="1.8" fill="#ffffff" />
        <path d="M55 70 Q60 76 65 70" stroke="#3a2b22" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="74" r="5" fill="#3a2b22" />
        <circle cx="58.6" cy="72.6" r="1.4" fill="#ffffff" opacity="0.7" />
        <path d="M36 82 Q60 98 84 82 L80 98 Q60 108 40 98 Z" fill={lacquer} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="34" y="88" width="52" height="6" rx="3" fill="#20262a" opacity="0.85" />
        <circle cx="24" cy="30" r="4" fill={sakura} />
        <circle cx="98" cy="86" r="5" fill={sakura} opacity="0.9" />
      </g>
    );
  } else if (key.includes('shamoji') || key.includes('飯勺') || key.includes('しゃもじ')) {
    // 宮島必勝大飯勺：木紋漸層＋朱紅必勝標章
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="110" rx="34" ry="5" fill={ground} />
        <g transform="rotate(-16 60 60)">
          <rect x="54" y="58" width="12" height="48" rx="6" fill={wood} stroke={INK} strokeWidth="2.2" />
          <path d="M57 64 L57 102 M63 62 L63 100" stroke="#b07a3f" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="60" cy="44" rx="28" ry="35" fill={wood} stroke={INK} strokeWidth="3" />
          <ellipse cx="60" cy="42" rx="20" ry="26" fill="#ffe9c8" opacity="0.45" />
          <path d="M40 30 C42 22, 48 18, 55 18" stroke="#fff3dc" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
          <path d="M38 52 C42 64, 48 72, 55 76 M82 52 C78 64, 72 72, 65 76" stroke="#b07a3f" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" fill="none" />
          <rect x="41" y="34" width="38" height="22" rx="4" fill={lacquer} stroke={INK} strokeWidth="1.6" />
          <path d="M44 37 H76" stroke="#ffd9c4" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
          <text x="60" y="50" textAnchor="middle" fontSize="14" fontWeight="900" fontFamily="serif" fill="#fff8e8">必勝</text>
        </g>
        <circle cx="25" cy="88" r="8" fill={sakura} />
        <circle cx="35" cy="96" r="5" fill="#f7c6d3" />
        <path d="M92 20 Q102 26 98 38" stroke={leaf} strokeWidth="4" strokeLinecap="round" />
        <Sparkle x={92} y={22} r={1.5} />
      </g>
    );
  } else if (key.includes('tamatsubaki') || key.includes('椿')) {
    // 姬路玉椿和菓子
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="94" rx="42" ry="11" fill={ground} />
        <ellipse cx="60" cy="94" rx="42" ry="11" fill={cream} stroke="#c9ae7c" strokeWidth="1.8" />
        <ellipse cx="60" cy="91" rx="34" ry="8" fill={snow} opacity="0.8" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="60" cy="34" rx="13" ry="20" fill={sakura} stroke={INK} strokeWidth="2" transform={`rotate(${angle} 60 58)`} />
        ))}
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={`h-${angle}`} cx="60" cy="24" rx="4.6" ry="2.4" fill="#ffffff" opacity="0.55" transform={`rotate(${angle} 60 58)`} />
        ))}
        <circle cx="60" cy="58" r="14" fill={goldSoft} stroke={INK} strokeWidth="2" />
        <circle cx="60" cy="58" r="6" fill="#e2a93a" />
        <circle cx="56" cy="54" r="1.6" fill="#ffffff" opacity="0.8" />
        <path d="M24 80 Q34 70 46 80 Q36 92 24 80 Z" fill={leaf} stroke={INK} strokeWidth="1.4" />
        <path d="M30 80 Q36 78 42 80" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
        <path d="M96 82 Q86 72 74 82 Q84 94 96 82 Z" fill={leaf} stroke={INK} strokeWidth="1.4" />
        <Sparkle x={94} y={26} r={1.4} />
      </g>
    );
  } else if (key.includes('melon') || key.includes('メロン') || key.includes('哈密瓜') || key.includes('霜淇淋')) {
    // 富良野哈密瓜霜淇淋
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="112" rx="30" ry="5" fill={ground} />
        <path d="M46 62 L60 114 L74 62 Z" fill={wood} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M51 70 L57 100 M69 70 L63 100 M48 82 L72 82 M52 96 L68 96" stroke="#b07a3f" strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
        <path d="M40 64 Q42 30 60 22 Q78 30 80 64 Z" fill={matcha} stroke={INK} strokeWidth="3" />
        <path d="M47 64 Q49 36 60 30 Q71 36 73 64" fill="none" stroke="#6fae4a" strokeWidth="4" />
        <path d="M45 50 C47 40, 53 33, 60 30" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <path d="M88 28 A17 17 0 0 0 88 64 Z" fill={tea} stroke={INK} strokeWidth="2" />
        <path d="M88 36 A10 10 0 0 0 88 56 Z" fill="#f6a04a" />
        <path d="M88 40 A7 7 0 0 0 88 52 Z" fill="#ffcf8a" opacity="0.7" />
        <circle cx="86" cy="44" r="1" fill="#7a3f14" />
        <circle cx="87" cy="49" r="1" fill="#7a3f14" />
        <path d="M90 20 Q100 10 110 14" stroke="#8f7bb5" strokeWidth="3" strokeLinecap="round" />
        <circle cx="110" cy="14" r="3.5" fill={sakura} />
        <circle cx="104" cy="8" r="2.5" fill="#b9a0e0" />
        <circle cx="112" cy="24" r="2.5" fill="#b9a0e0" />
        <path d="M56 40 C58 36, 62 34, 65 34" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </g>
    );
  } else if (key.includes('imo') || key.includes('いも') || key.includes('紫薯')) {
    // 川越紫薯銅鑼燒
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="100" rx="42" ry="7" fill={ground} />
        <ellipse cx="60" cy="70" rx="45" ry="26" fill={goldSoft} stroke={INK} strokeWidth="3" />
        <ellipse cx="60" cy="64" rx="39" ry="19" fill="#f2cd8a" />
        <path d="M22 70 Q60 96 98 70 Q60 110 22 70" fill={purple} stroke={INK} strokeWidth="2" />
        <path d="M34 74 Q60 92 86 74" fill="none" stroke="#e6c8f2" strokeWidth="3" />
        <path d="M30 62 C34 54, 42 50, 50 50" stroke="#fff8e8" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        <path d="M44 40 Q40 30 46 24 M60 38 Q56 26 62 20 M76 40 Q72 30 78 24" stroke="#d8c7a8" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="44" cy="58" rx="8" ry="4" fill="#d99a3a" opacity="0.6" />
        <Sparkle x={94} y={36} r={1.3} />
      </g>
    );
  } else if (key.includes('dome') || key.includes('水晶球') || key.includes('スノードーム')) {
    // 白川鄉合掌村雪景水晶球：半透明玻璃球＋合掌木屋＋金黃底座
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="110" rx="42" ry="6" fill={ground} />
        <circle cx="60" cy="54" r="38" fill={glass} stroke="#9ec8dd" strokeWidth="4" />
        <path d="M24 76 Q40 46 60 46 Q80 46 96 76 Z" fill={snow} />
        <path d="M42 80 L52 56 L62 80 Z" fill={wood} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M44 78 L52 60 L60 78 Z" fill="#fbfdff" opacity="0.8" />
        <rect x="50" y="70" width="12" height="12" fill="#7a5c42" stroke={INK} strokeWidth="1.4" />
        <rect x="53" y="72" width="5" height="6" fill="#ffd77a" />
        <path d="M68 80 L74 64 L80 80 Z" fill={wood} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M69 78 L74 67 L79 78 Z" fill="#fbfdff" opacity="0.8" />
        <path d="M30 84 Q60 96 90 84" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.8" />
        <path d="M34 44 C40 32, 50 26, 60 25" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
        <circle cx="34" cy="36" r="2.6" fill="#ffffff" />
        <circle cx="84" cy="28" r="3.2" fill="#ffffff" />
        <circle cx="78" cy="46" r="2.2" fill="#ffffff" />
        <circle cx="44" cy="22" r="2.2" fill="#ffffff" />
        <circle cx="60" cy="34" r="1.8" fill="#ffffff" />
        <circle cx="88" cy="62" r="2" fill="#ffffff" opacity="0.9" />
        <Sparkle x={26} y={34} r={1.6} />
        <Sparkle x={72} y={20} r={1.2} />
        <rect x="22" y="92" width="76" height="16" rx="8" fill={wood} stroke={INK} strokeWidth="2" />
        <rect x="36" y="97" width="48" height="6" rx="3" fill={goldSoft} />
        <path d="M40 99 H80" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      </g>
    );
  } else if (key.includes('hachitama') || key.includes('球体') || key.includes('展望')) {
    // 台場球體展望台模型
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="106" rx="40" ry="6" fill={ground} />
        <rect x="22" y="90" width="76" height="12" rx="6" fill={silver} stroke={INK} strokeWidth="2" />
        <path d="M34 90 L34 34 M86 90 L86 34 M34 52 L86 52 M34 70 L86 70" stroke={silver} strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="52" r="25" fill={silverShine} stroke={INK} strokeWidth="3" />
        <circle cx="51" cy="43" r="8" fill="#ffffff" opacity="0.8" />
        <path d="M42 68 Q60 80 78 68" stroke="#8b99a6" strokeWidth="2" />
        <path d="M44 40 H76 M44 52 H76 M44 64 H76" stroke="#8b99a6" strokeWidth="1.4" opacity="0.55" />
        <circle cx="60" cy="86" r="4" fill={lacquer} />
        <circle cx="60" cy="22" r="5" fill="#7dd3fc" stroke={INK} strokeWidth="1.4" />
        <circle cx="92" cy="26" r="3" fill={goldSoft} />
        <circle cx="28" cy="30" r="2" fill={sakura} />
      </g>
    );
  } else if (key.includes('raicho') || key.includes('ライチョウ') || key.includes('雷鳥')) {
    // 立山室堂雪白雷鳥：雪山背景＋立體白羽＋紅眉
    art = (
      <g filter={shadow}>
        <ellipse cx="58" cy="106" rx="42" ry="7" fill={ground} />
        <path d="M14 70 L34 32 L50 58 L64 26 L92 70 Z" fill={sky} stroke="#9ec8dd" strokeWidth="2" strokeLinejoin="round" />
        <path d="M34 32 L42 46 L36 52 L50 58 L64 26 L72 44 L66 50 L78 60 L52 62 L28 54 L40 48 Z" fill={snow} opacity="0.95" />
        <ellipse cx="58" cy="96" rx="40" ry="8" fill={snow} />
        <ellipse cx="56" cy="72" rx="31" ry="24" fill={snow} stroke={INK} strokeWidth="2.4" />
        <path d="M40 62 Q54 50 68 64 Q56 82 40 62 Z" fill={silver} stroke={INK} strokeWidth="2" />
        <path d="M46 70 Q56 64 66 72" fill="none" stroke="#8b99a6" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        <path d="M44 82 Q56 76 68 82" fill="none" stroke="#8b99a6" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M48 58 Q56 52 64 58" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="78" cy="46" r="17" fill={snow} stroke={INK} strokeWidth="2.4" />
        <path d="M92 48 L104 53 L92 56 Z" fill={goldSoft} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M94 50 L101 52" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <circle cx="82" cy="42" r="3.2" fill="#2b1e1a" />
        <circle cx="83.2" cy="40.8" r="1.1" fill="#ffffff" />
        <path d="M72 38 Q76 32 82 34" fill="none" stroke={lacquer} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M52 94 L48 108 M64 94 L68 108" stroke={goldSoft} strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="28" r="2.6" fill="#c9e6f5" />
        <circle cx="98" cy="84" r="2.6" fill="#c9e6f5" />
        <circle cx="34" cy="102" r="2" fill="#c9e6f5" />
        <circle cx="96" cy="18" r="2" fill="#c9e6f5" />
        <Sparkle x={20} y={58} r={1.2} />
      </g>
    );
  } else if (key.includes('pudding') || key.includes('プリン') || key.includes('布丁') || key.includes('地獄')) {
    // 別府地獄蒸布丁與大分團子汁
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="106" rx="42" ry="6" fill={ground} />
        <rect x="34" y="30" width="50" height="72" rx="8" fill={leaf} stroke={INK} strokeWidth="3" />
        <path d="M40 36 C38 60, 39 84, 42 96" stroke="#d9eeb0" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
        <rect x="41" y="38" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="41" y="88" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="45" y="54" width="28" height="38" rx="6" fill={caramel} stroke={INK} strokeWidth="2" />
        <ellipse cx="59" cy="56" rx="14" ry="5.4" fill="#7a3f14" />
        <path d="M49 58 C49 74, 51 84, 55 89" stroke="#f7d08a" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <ellipse cx="59" cy="58" rx="10" ry="2.6" fill="#ffcf8a" opacity="0.5" />
        <path d="M30 30 Q22 18 30 8 Q36 20 30 30 Z" fill={leaf} stroke={INK} strokeWidth="1.6" />
        <path d="M88 28 Q98 16 110 20 Q100 30 88 28 Z" fill={leaf} stroke={INK} strokeWidth="1.6" />
        <path d="M92 66 L102 60" stroke={wood} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="93" cy="65" r="4.2" fill={cream} stroke={INK} strokeWidth="1.6" />
        <circle cx="99" cy="62" r="4.2" fill={cream} stroke={INK} strokeWidth="1.6" />
        <circle cx="104" cy="58" r="4.2" fill={cream} stroke={INK} strokeWidth="1.6" />
        <circle cx="34" cy="72" r="2.5" fill="#dff2fb" />
        <circle cx="90" cy="44" r="2" fill="#dff2fb" />
        <Sparkle x={96} y={78} r={1.2} />
      </g>
    );
  } else if (key.includes('tamago') || key.includes('たまご') || key.includes('玉子') || key.includes('黑蛋')) {
    // 大涌谷長壽黑玉子
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="104" rx="44" ry="7" fill={ground} />
        <ellipse cx="60" cy="88" rx="44" ry="14" fill={wood} stroke={INK} strokeWidth="2" />
        <path d="M22 86 Q60 94 98 86 M26 92 Q60 100 94 92" stroke="#a97f52" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        <ellipse cx="42" cy="72" rx="18" ry="23" fill={charcoal} stroke={INK} strokeWidth="2" />
        <ellipse cx="74" cy="76" rx="16" ry="21" fill={charcoal} stroke={INK} strokeWidth="2" />
        <ellipse cx="58" cy="58" rx="15" ry="18" fill={charcoal} stroke={INK} strokeWidth="2" />
        <ellipse cx="36" cy="64" rx="5" ry="7" fill="#8b9099" opacity="0.5" />
        <ellipse cx="68" cy="68" rx="4" ry="6" fill="#8b9099" opacity="0.45" />
        <ellipse cx="54" cy="50" rx="4" ry="5" fill="#8b9099" opacity="0.45" />
        <path d="M34 62 C36 56, 40 53, 45 52" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        <path d="M67 66 C69 61, 72 58, 76 57" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M46 34 Q42 24 48 18 M60 30 Q56 18 62 12 M76 34 Q72 24 78 18" stroke="#f4f9fc" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <circle cx="90" cy="84" r="3" fill={goldSoft} />
        <circle cx="26" cy="86" r="2.5" fill={goldSoft} />
      </g>
    );
  } else if (key.includes('gyokuro') || key.includes('棒茶') || key.includes('金箔')) {
    // 加賀棒茶與金箔和菓子
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="106" rx="42" ry="6" fill={ground} />
        <rect x="34" y="32" width="52" height="68" rx="9" fill={wood} stroke={INK} strokeWidth="3" />
        <path d="M40 38 C38 58, 39 80, 42 94" stroke="#fff3dc" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
        <rect x="34" y="48" width="52" height="22" fill={cream} />
        <text x="60" y="63" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6b4a32">加賀棒茶</text>
        <rect x="40" y="20" width="40" height="14" rx="4" fill={gold} stroke={INK} strokeWidth="2" />
        <path d="M44 24 H76" stroke="#fff7cc" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        <path d="M34 84 Q60 96 86 84" stroke="#4a3121" strokeWidth="3" />
        <circle cx="94" cy="86" r="16" fill={cream} stroke={INK} strokeWidth="2" />
        <ellipse cx="94" cy="82" rx="11" ry="4" fill={goldSoft} />
        <path d="M86 74 Q90 66 98 68" stroke={gold} strokeWidth="2" />
        <rect x="88" y="78" width="12" height="8" rx="2" fill={goldSoft} stroke="#c9a24d" strokeWidth="1.5" />
        <path d="M22 44 Q30 34 40 40 Q30 50 22 44 Z" fill={leaf} stroke={INK} strokeWidth="1.2" />
        <path d="M22 58 Q32 50 40 58 Q30 66 22 58 Z" fill={leaf} stroke={INK} strokeWidth="1.2" />
        <path d="M26 46 Q32 44 36 46" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <Sparkle x={102} y={62} r={1.4} />
      </g>
    );
  } else if (key.includes('fuji') || key.includes('富士') || key.includes('羊羹')) {
    // 富士山雙色羊羹
    art = (
      <g filter={shadow}>
        <ellipse cx="58" cy="104" rx="42" ry="6" fill={ground} />
        <rect x="26" y="44" width="66" height="56" rx="6" fill={indigo} stroke={INK} strokeWidth="3" />
        <rect x="26" y="44" width="66" height="24" rx="6" fill={snow} stroke="#d7e8f2" strokeWidth="2" />
        <path d="M38 82 L54 54 L62 64 L68 56 L84 82 Z" fill={snow} opacity="0.95" />
        <path d="M48 64 L54 54 L60 62 L66 56 L72 66" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 50 C36 46, 44 46, 50 48" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M30 70 C40 74, 52 74, 60 70" stroke="#8fb8e6" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
        <path d="M26 68 L92 68" stroke="#35506f" strokeWidth="2" opacity="0.5" />
        <path d="M98 30 L98 96" stroke={silver} strokeWidth="4" strokeLinecap="round" />
        <path d="M98 30 L110 24 L110 38 Z" fill={silverShine} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M100 32 L107 28" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <circle cx="36" cy="30" r="3" fill={sakura} />
        <circle cx="88" cy="22" r="2" fill={sakura} />
        <Sparkle x={82} y={38} r={1.2} />
      </g>
    );
  } else {
    // 通用和風伴手禮盒貼紙
    art = (
      <g filter={shadow}>
        <ellipse cx="60" cy="104" rx="42" ry="6" fill={ground} />
        <rect x="26" y="44" width="68" height="54" rx="8" fill={cream} stroke={INK} strokeWidth="3" />
        <path d="M32 50 C30 64, 31 82, 34 92" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        <rect x="52" y="44" width="16" height="54" fill={lacquer} opacity="0.9" />
        <path d="M52 48 H68" stroke="#ffd9c4" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <path d="M26 44 L94 98 M94 44 L26 98" stroke="#c9b48c" strokeWidth="2" opacity="0.5" />
        <path d="M60 44 L60 98" stroke="#f8ecdf" strokeWidth="3" />
        <path d="M46 44 Q60 22 74 44 Q60 54 46 44 Z" fill={lacquer} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M52 42 Q58 30 66 36" stroke="#ffd9c4" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        <circle cx="60" cy="40" r="4" fill={goldSoft} stroke={INK} strokeWidth="1.6" />
        <circle cx="58.8" cy="38.8" r="1.1" fill="#ffffff" opacity="0.8" />
        <circle cx="28" cy="26" r="3" fill={sakura} />
        <circle cx="94" cy="30" r="2.4" fill={sakura} />
        <Sparkle x={88} y={60} r={1.2} />
      </g>
    );
  }

  return (
    <Svg className={className} viewBox="0 0 120 120">
      <StickerDefs uid={uid} />
      {art}
    </Svg>
  );
}
