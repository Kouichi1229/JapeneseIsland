'use client';

const INK = '#3d352e';
const PAPER = '#f7f0e4';
const FUR = '#6e5a4b';
const STRIPE = '#2c221b';
const CREAM = '#ede4d3';
const NOSE = '#b56956';
const EYE = '#9db36b';
const GOLD = '#d9a441';
const PINK = '#d98b8b';
const BLUE = '#8fb8c9';
const GRAY = '#b9b2a7';

type CatMood =
  | 'calm' | 'excited' | 'sleepy' | 'yawn' | 'shock' | 'smug'
  | 'sad' | 'sneaky' | 'curious' | 'happy' | 'dizzy' | 'flat' | 'lick';

const SCENE_KEYS = [
  'わくわく', 'ぐっすり', 'うっかり', 'すっきり', 'しみじみ', 'こつこつ',
  'じわじわ', 'てきぱき', 'うろうろ', 'そわそわ', 'にんまり', 'くすくす',
  'へとへと', 'まざまざと', 'すんなり', 'うやむや',
] as const;
type SceneKey = typeof SCENE_KEYS[number];

const KATAKANA: Record<SceneKey, string> = {
  わくわく: 'ワクワク', ぐっすり: 'グッスリ', うっかり: 'ウッカリ', すっきり: 'スッキリ',
  しみじみ: 'シミジミ', こつこつ: 'コツコツ', じわじわ: 'ジワジワ', てきぱき: 'テキパキ',
  うろうろ: 'ウロウロ', そわそわ: 'ソワソワ', にんまり: 'ニンマリ', くすくす: 'クスクス',
  へとへと: 'ヘトヘト', まざまざと: 'マザマザ', すんなり: 'スンナリ', うやむや: 'ウヤムヤ',
};

export default function CatComicPanel({ word, active }: { word: string; active: boolean }) {
  const scene = SCENE_KEYS.find((key) => word.includes(key)) ?? 'わくわく';
  return <div className={`cat-comic ${active ? 'is-active' : ''}`} data-scene={scene} aria-hidden="true">
    <svg viewBox="0 0 200 200" role="presentation" focusable="false">
      <rect width="200" height="200" fill={active ? '#f3e7d3' : '#f8f2e7'} />
      <g className="comic-stage"><Scene scene={scene} active={active} /></g>
    </svg>
    <span className="cat-comic-kana font-jp" lang="ja">{KATAKANA[scene]}</span>
  </div>;
}

function Scene({ scene, active }: { scene: SceneKey; active: boolean }) {
  switch (scene) {
    case 'わくわく': return <WakuWaku active={active} />;
    case 'ぐっすり': return <Gussuri active={active} />;
    case 'うっかり': return <Ukkari active={active} />;
    case 'すっきり': return <Sukkiri active={active} />;
    case 'しみじみ': return <Shimijimi active={active} />;
    case 'こつこつ': return <Kotsukotsu active={active} />;
    case 'じわじわ': return <Jiwajiwa active={active} />;
    case 'てきぱき': return <Tekipaki active={active} />;
    case 'うろうろ': return <Urouro active={active} />;
    case 'そわそわ': return <Sowasowa active={active} />;
    case 'にんまり': return <Ninnmari active={active} />;
    case 'くすくす': return <Kusukusu active={active} />;
    case 'へとへと': return <Hetoheto active={active} />;
    case 'まざまざと': return <Mazamaza active={active} />;
    case 'すんなり': return <Sunnari active={active} />;
    case 'うやむや': return <Uyamuya active={active} />;
  }
}

/* ---------- shared cat ---------- */

function CatHead({ x, y, scale = 1, rotate = 0, mood = 'calm', active }: {
  x: number; y: number; scale?: number; rotate?: number; mood?: CatMood; active: boolean;
}) {
  const fill = active ? FUR : PAPER;
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <path d="M-27 -16 L-33 -43 L-11 -28 Z" fill={fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M27 -16 L33 -43 L11 -28 Z" fill={fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {active && <>
      <path d="M-26 -22 L-29 -35 L-18 -28 Z" fill={NOSE} opacity=".8" />
      <path d="M26 -22 L29 -35 L18 -28 Z" fill={NOSE} opacity=".8" />
    </>}
    <ellipse cx="0" cy="0" rx="32" ry="27" fill={fill} stroke={INK} strokeWidth="3" />
    {active && <g stroke={STRIPE} strokeWidth="2.4" fill="none" strokeLinecap="round">
      <path d="M-11 -16 L-5.5 -21 L0 -16 L5.5 -21 L11 -16" />
      <path d="M-22 -8 l8 3M-24 -1 l9 2M22 -8 l-8 3M24 -1 l-9 2" />
    </g>}
    <ellipse cx="0" cy="11" rx="17" ry="11" fill={active ? CREAM : 'none'} stroke={INK} strokeWidth={active ? 1.5 : 2.2} opacity={active ? 1 : .55} />
    <CatEyes mood={mood} active={active} />
    <path d="M-3.5 6 L3.5 6 L0 10 Z" fill={active ? NOSE : PAPER} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    <CatMouth mood={mood} active={active} />
    {active && <g stroke={INK} strokeWidth="3.2" strokeLinecap="round" opacity=".3">
      <path d="M-14 12 L-36 5M-14 16 L-38 16M-14 20 L-35 26" />
      <path d="M14 12 L36 5M14 16 L38 16M14 20 L35 26" />
    </g>}
    <g stroke={active ? '#fdfaf4' : INK} strokeWidth={active ? 1.7 : 1.3} strokeLinecap="round" opacity={active ? .95 : .65}>
      <path d="M-14 12 L-36 5M-14 16 L-38 16M-14 20 L-35 26" />
      <path d="M14 12 L36 5M14 16 L38 16M14 20 L35 26" />
    </g>
  </g>;
}

function CatEyes({ mood, active }: { mood: CatMood; active: boolean }) {
  const eyeFill = active ? EYE : 'none';
  const pupil = active ? '#17120e' : INK;
  const cy = -4;

  if (mood === 'sleepy' || mood === 'happy' || mood === 'lick') {
    return <g stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round">
      <path d={mood === 'sleepy' ? 'M-18 -1 q7 6 14 0' : 'M-18 -1 q7 -7 14 0'} />
      <path d={mood === 'sleepy' ? 'M4 -1 q7 6 14 0' : 'M4 -1 q7 -7 14 0'} />
    </g>;
  }
  if (mood === 'shock') {
    return <g>
      {[-11, 11].map((cx) => <g key={cx}>
        <ellipse cx={cx} cy={cy} rx="7" ry="7" fill={active ? '#fdfaf4' : 'none'} stroke={INK} strokeWidth="2.2" />
        <circle cx={cx} cy={cy} r="2.2" fill={pupil} />
      </g>)}
    </g>;
  }
  if (mood === 'dizzy') {
    return <g stroke={INK} strokeWidth="2" fill="none">
      <path d="M-18 -4 a6 6 0 1 1 6 6 a3.5 3.5 0 1 1 -3.5 -3.5" />
      <path d="M4 -4 a6 6 0 1 1 6 6 a3.5 3.5 0 1 1 -3.5 -3.5" />
    </g>;
  }
  if (mood === 'flat') {
    return <g stroke={INK} strokeWidth="2.4" strokeLinecap="round">
      <path d="M-17 -8 l10 10M-7 -8 l-10 10" />
      <path d="M7 -8 l10 10M17 -8 l-10 10" />
    </g>;
  }

  const wide = mood === 'excited' || mood === 'curious';
  const rx = wide ? 7 : 6.5;
  const ry = wide ? 7 : 5.5;
  const pupilRx = mood === 'excited' ? 4.2 : mood === 'sneaky' ? 1.8 : 2.6;
  const pupilRy = mood === 'excited' ? 4.2 : 4;
  const halfLid = !wide && mood !== 'sneaky';
  return <g>
    {[-11, 11].map((cx, index) => <g key={cx}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={mood === 'sneaky' ? 2.6 : ry} fill={eyeFill} stroke={INK} strokeWidth="2.2" />
      <ellipse cx={cx} cy={cy} rx={pupilRx} ry={pupilRy} fill={pupil} />
      {active && <circle cx={cx - 2} cy={cy - 2} r="1.3" fill="#fff" opacity=".85" />}
      {halfLid && <>
        <path
          d={index === 0
            ? mood === 'smug' ? 'M-18 -12 L-18 -5 Q-11 -7 -4 -3 L-4 -12 Z'
              : mood === 'sad' ? 'M-18 -12 L-18 -3 Q-11 -7 -4 -5 L-4 -12 Z'
                : 'M-18 -12 L-18 -5 Q-11 -8 -4 -5 L-4 -12 Z'
            : mood === 'smug' ? 'M18 -12 L18 -5 Q11 -7 4 -3 L4 -12 Z'
              : mood === 'sad' ? 'M18 -12 L18 -3 Q11 -7 4 -5 L4 -12 Z'
                : 'M18 -12 L18 -5 Q11 -8 4 -5 L4 -12 Z'}
          fill={active ? FUR : PAPER}
        />
        <path
          d={index === 0
            ? mood === 'smug' ? 'M-18 -5 Q-11 -7 -4 -3'
              : mood === 'sad' ? 'M-18 -3 Q-11 -7 -4 -5'
                : 'M-18 -5 Q-11 -8 -4 -5'
            : mood === 'smug' ? 'M18 -5 Q11 -7 4 -3'
              : mood === 'sad' ? 'M18 -3 Q11 -7 4 -5'
                : 'M18 -5 Q11 -8 4 -5'}
          fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round"
        />
      </>}
    </g>)}
  </g>;
}

function CatMouth({ mood, active }: { mood: CatMood; active: boolean }) {
  if (mood === 'yawn') return <g>
    <ellipse cx="0" cy="16" rx="6" ry="8" fill={active ? '#7a3f3f' : PAPER} stroke={INK} strokeWidth="2" />
    {active && <ellipse cx="0" cy="20" rx="4" ry="3" fill={PINK} />}
  </g>;
  if (mood === 'shock') return <ellipse cx="0" cy="16" rx="4" ry="5" fill={active ? '#7a3f3f' : PAPER} stroke={INK} strokeWidth="1.8" />;
  if (mood === 'smug') return <path d="M-6 14 q6 5 12 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />;
  if (mood === 'sad') return <path d="M-6 17 q6 -4 12 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />;
  if (mood === 'happy' || mood === 'lick') return <g>
    <path d="M-6 14 q6 5 12 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    {mood === 'lick' && <path d="M2 17 q4 6 0 9 q-4 -2 0 -9" fill={active ? PINK : PAPER} stroke={INK} strokeWidth="1.2" />}
  </g>;
  if (mood === 'flat') return <g>
    <path d="M-5 14 q5 4 10 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M2 17 q5 7 0 9 q-5 -2 0 -9" fill={active ? PINK : PAPER} stroke={INK} strokeWidth="1.2" />
  </g>;
  return <g fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round">
    <path d="M0 10 v3" />
    <path d="M0 13 q-5 4 -8 0M0 13 q5 4 8 0" />
  </g>;
}

function CatSit({ active, x = 100, y = 132, scale = 1, mood = 'calm', tail = 'curl', headTilt = 0 }: {
  active: boolean; x?: number; y?: number; scale?: number; mood?: CatMood; tail?: 'curl' | 'up'; headTilt?: number;
}) {
  return <g className="cat-actor" transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className="cat-tail">
      <path d={tail === 'up' ? 'M26 8 C52 2 58 -24 42 -38' : 'M26 12 C56 20 56 38 34 38'} fill="none" stroke={active ? FUR : INK} strokeWidth={active ? 10 : 3} strokeLinecap="round" />
      {active && (tail === 'up'
        ? <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round"><path d="M38 -8 q8 2 12 6M45 -22 q6 2 9 6" /></g>
        : <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round"><path d="M38 20 q8 4 10 10M44 30 q6 2 8 5" /></g>)}
    </g>
    <ellipse cx="0" cy="10" rx="30" ry="34" fill={active ? FUR : PAPER} stroke={INK} strokeWidth="3" />
    {active && <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M-18 0 q8 7 0 14M18 0 q-8 7 0 14M-10 -18 q6 5 0 10" />
    </g>}
    {active && <ellipse cx="0" cy="20" rx="13" ry="18" fill={CREAM} opacity=".9" />}
    <ellipse cx="-11" cy="42" rx="8" ry="5" fill={active ? CREAM : PAPER} stroke={INK} strokeWidth="2.2" />
    <ellipse cx="11" cy="42" rx="8" ry="5" fill={active ? CREAM : PAPER} stroke={INK} strokeWidth="2.2" />
    <CatHead x={0} y={-26} scale={.92} mood={mood} active={active} rotate={headTilt} />
  </g>;
}

function CatLoaf({ active, x = 100, y = 145, scale = 1, mood = 'sleepy', headTilt = 0 }: {
  active: boolean; x?: number; y?: number; scale?: number; mood?: CatMood; headTilt?: number;
}) {
  return <g className="cat-actor" transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className="cat-tail">
      <path d="M32 18 q18 8 2 16" fill="none" stroke={active ? FUR : INK} strokeWidth={active ? 10 : 3} strokeLinecap="round" />
      {active && <path d="M40 24 q8 2 10 6" stroke={STRIPE} strokeWidth="3" fill="none" />}
    </g>
    <ellipse cx="0" cy="8" rx="38" ry="24" fill={active ? FUR : PAPER} stroke={INK} strokeWidth="3" />
    {active && <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M-24 0 q8 6 0 12M0 -2 q8 6 0 12M24 0 q-8 6 0 12" />
    </g>}
    {active && <ellipse cx="0" cy="22" rx="24" ry="9" fill={CREAM} opacity=".8" />}
    <ellipse cx="-20" cy="28" rx="9" ry="5" fill={active ? CREAM : PAPER} stroke={INK} strokeWidth="2.2" />
    <ellipse cx="20" cy="28" rx="9" ry="5" fill={active ? CREAM : PAPER} stroke={INK} strokeWidth="2.2" />
    <CatHead x={0} y={-14} scale={.92} mood={mood} active={active} rotate={headTilt} />
  </g>;
}

function CatWalk({ active, x = 100, y = 140, scale = 1, mood = 'calm', speed = false }: {
  active: boolean; x?: number; y?: number; scale?: number; mood?: CatMood; speed?: boolean;
}) {
  return <g className="cat-actor" transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className="cat-tail">
      <path d="M-30 -4 C-50 -14 -52 -32 -36 -38" fill="none" stroke={active ? FUR : INK} strokeWidth={active ? 10 : 3} strokeLinecap="round" />
      {active && <path d="M-40 -16 q-6 -4 -8 -9M-46 -28 q-4 -4 -5 -8" stroke={STRIPE} strokeWidth="3" fill="none" />}
    </g>
    <ellipse cx="0" cy="0" rx={speed ? 40 : 36} ry="18" fill={active ? FUR : PAPER} stroke={INK} strokeWidth="3" />
    {active && <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M-22 -10 q8 6 0 12M0 -12 q8 6 0 12M22 -10 q-8 6 0 12" />
    </g>}
    <g stroke={active ? FUR : INK} strokeWidth={active ? 7 : 2.5} strokeLinecap="round">
      <path d={speed ? 'M-26 14 l-8 16M-10 14 l-4 18M12 14 l4 18M26 14 l8 16' : 'M-24 14 v14M-10 14 v16M12 14 v16M26 14 v14'} />
    </g>
    <CatHead x={speed ? 34 : 30} y={-16} scale={.82} mood={mood} active={active} />
  </g>;
}

function CatFlat({ active, x = 100, y = 155, scale = 1, mood = 'flat' }: {
  active: boolean; x?: number; y?: number; scale?: number; mood?: CatMood;
}) {
  return <g className="cat-actor" transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-46 12 Q-46 -2 0 -2 Q46 -2 46 12 Q46 28 0 28 Q-46 28 -46 12 Z" fill={active ? FUR : PAPER} stroke={INK} strokeWidth="3" />
    {active && <g stroke={STRIPE} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M-30 6 q8 5 0 10M-10 2 q8 5 0 10M12 4 q8 5 0 10M32 8 q-8 5 0 10" />
    </g>}
    {active && <ellipse cx="0" cy="20" rx="20" ry="7" fill={CREAM} opacity=".8" />}
    <CatHead x={0} y={0} scale={.88} mood={mood} active={active} />
  </g>;
}

function CatInBag({ active, x = 100, y = 148, scale = 1, mood = 'sneaky' }: {
  active: boolean; x?: number; y?: number; scale?: number; mood?: CatMood;
}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-42 0 L42 0 L48 50 L-48 50 Z" fill={active ? '#c8a273' : PAPER} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-42 0 L-50 -12 L-30 -16 L-20 0" fill={active ? '#d8b98f' : PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M42 0 L50 -12 L30 -16 L20 0" fill={active ? '#d8b98f' : PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <CatHead x={0} y={-14} scale={.78} mood={mood} active={active} />
  </g>;
}

/* ---------- effects ---------- */

function Floor() {
  return <path d="M0 172 H200" stroke="#d8cbb8" strokeWidth="2" />;
}

function Sparkle({ x, y, s = 1, delay = false }: { x: number; y: number; s?: number; delay?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className={`fx-sparkle ${delay ? 'fx-delay' : ''}`} d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z" fill={GOLD} stroke={INK} strokeWidth="1" />
  </g>;
}

function Heart({ x, y, s = 1, delay = false }: { x: number; y: number; s?: number; delay?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className={`fx-heart ${delay ? 'fx-delay' : ''}`} d="M0 6 C-10 -2 -8 -10 0 -6 C8 -10 10 -2 0 6 Z" fill={PINK} stroke={INK} strokeWidth="1.2" />
  </g>;
}

function Sweat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="fx-sweat" d="M0 -8 C5 0 7 4 0 8 C-7 4 -5 0 0 -8 Z" fill={BLUE} stroke={INK} strokeWidth="1.4" />
  </g>;
}

function Zzz({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} className="comic-text" fontWeight="900">
    <g className="fx-zzz">
      <text x="0" y="0" fontSize="15">Z</text>
      <text x="10" y="-12" fontSize="11">z</text>
      <text x="18" y="-22" fontSize="8">z</text>
    </g>
  </g>;
}

function Question({ x, y, s = 1, delay = false }: { x: number; y: number; s?: number; delay?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} className="comic-text">
    <text className={`fx-question ${delay ? 'fx-delay' : ''}`} x="0" y="0" fontSize="20" fontWeight="900">?</text>
  </g>;
}

function Exclamation({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} className="comic-text">
    <text className="fx-exclaim" x="0" y="0" fontSize="26" fontWeight="900">!</text>
  </g>;
}

function PawPrint({ x, y, s = 1, delay = false }: { x: number; y: number; s?: number; delay?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className={`fx-stamp ${delay ? 'fx-delay' : ''}`} fill={STRIPE}>
      <ellipse cx="0" cy="3" rx="5" ry="4" />
      <circle cx="-5" cy="-3" r="2" /><circle cx="0" cy="-5" r="2" /><circle cx="5" cy="-3" r="2" />
    </g>
  </g>;
}

function SpeedLines({ x, y, w = 36, n = 3, rotate = 0 }: { x: number; y: number; w?: number; n?: number; rotate?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <g className="fx-speed" stroke={INK} strokeWidth="2" strokeLinecap="round">
      {Array.from({ length: n }).map((_, i) => <path key={i} d={`M0 ${i * 8} h${w - i * 5}`} />)}
    </g>
  </g>;
}

function Steam({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="fx-steam" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
      <path d="M0 0 q-6 -8 0 -16 q6 -8 0 -16" />
      <path d="M10 4 q-6 -8 0 -16 q6 -8 0 -16" opacity=".6" />
    </g>
  </g>;
}

function Ghost({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="fx-ghost">
      <path d="M0 -18 C10 -18 14 -8 14 2 V16 L8 12 L3 18 L-3 12 L-9 18 L-14 12 V2 C-14 -8 -10 -18 0 -18 Z" fill="#fdfaf4" stroke={INK} strokeWidth="2" opacity=".92" />
      <circle cx="-5" cy="-2" r="2" fill={INK} /><circle cx="5" cy="-2" r="2" fill={INK} />
      <path d="M-4 6 q4 4 8 0" fill="none" stroke={INK} strokeWidth="1.5" />
    </g>
  </g>;
}

function Smoke({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="fx-smoke" fill={GRAY} opacity=".72">
      <circle cx="0" cy="0" r="13" /><circle cx="15" cy="-7" r="9" /><circle cx="-13" cy="-5" r="8" />
    </g>
  </g>;
}

function Cup({ active, x, y }: { active: boolean; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-9 -10 H9 V10 Q9 16 0 16 Q-9 16 -9 10 Z" fill={active ? '#f0e2c8' : PAPER} stroke={INK} strokeWidth="2" />
    <path d="M9 -4 q8 2 0 10" fill="none" stroke={INK} strokeWidth="2" />
    {active && <ellipse cx="0" cy="-10" rx="9" ry="3" fill="#8a5a3b" />}
  </g>;
}

function Bowl({ active, x, y }: { active: boolean; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-18 0 H18 L12 14 Q0 20 -12 14 Z" fill={active ? '#c9a06a' : PAPER} stroke={INK} strokeWidth="2" />
    <ellipse cx="0" cy="0" rx="18" ry="5" fill={active ? '#e8d3ae' : PAPER} stroke={INK} strokeWidth="2" />
  </g>;
}

function Notebook({ active, x, y }: { active: boolean; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-30" y="-16" width="60" height="32" rx="3" fill={active ? '#f4ead7' : PAPER} stroke={INK} strokeWidth="2" />
    <path d="M-22 -6 h44M-22 2 h44M-22 10 h30" stroke={INK} strokeWidth="1" opacity=".45" />
  </g>;
}

function ToiletPaper({ active, x, y }: { active: boolean; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-8" y="-18" width="16" height="30" rx="4" fill={active ? '#f4ead7' : PAPER} stroke={INK} strokeWidth="2" />
    <path d="M8 -10 q14 2 10 16 q-2 8 -14 6" fill="none" stroke={INK} strokeWidth="2" />
    <path d="M8 4 l6 6M10 -2 l8 4" stroke={INK} strokeWidth="1.5" />
  </g>;
}

/* ---------- 16 scenes ---------- */

function WakuWaku({ active }: { active: boolean }) {
  return <>
    <Floor />
    <path d="M52 120 H148 L156 172 H44 Z" fill={active ? '#c9a06a' : 'none'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M52 120 L36 104 L86 100 L100 120" fill={active ? '#d8b98f' : 'none'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M148 120 L164 104 L114 100 L100 120" fill={active ? '#d8b98f' : 'none'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {active && <text x="62" y="152" className="comic-text" fontSize="13">届</text>}
    <g className={active ? 'cat-bounce' : ''}><CatSit active={active} x={100} y={132} scale={.88} mood={active ? 'excited' : 'calm'} tail={active ? 'up' : 'curl'} /></g>
    {active && <>
      <Sparkle x={40} y={64} s={1.2} /><Sparkle x={160} y={58} s={.9} delay />
      <Sparkle x={166} y={112} s={.7} /><Heart x={52} y={98} s={.8} />
      <Heart x={148} y={86} s={.6} delay />
    </>}
  </>;
}

function Gussuri({ active }: { active: boolean }) {
  return <>
    <Floor />
    <path d="M18 150 Q100 128 182 150 L182 184 L18 184 Z" fill={active ? GRAY : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M18 150 q22 8 34 0 q20 10 48 0 q20 10 48 0 q20 8 34 0" fill="none" stroke={INK} strokeWidth="1.5" opacity=".5" />
    <CatLoaf active={active} x={100} y={150} scale={.9} mood={active ? 'sleepy' : 'yawn'} headTilt={active ? 8 : 0} />
    {active && <>
      <path d="M30 162 Q100 140 170 162 L170 184 L30 184 Z" fill={GRAY} opacity=".55" />
      <circle className="fx-bubble" cx="126" cy="132" r="7" fill="#fdfaf4" stroke={INK} strokeWidth="1.5" />
      <circle cx="130" cy="129" r="1.6" fill="#fff" />
      <Zzz x={132} y={92} />
    </>}
  </>;
}

function Ukkari({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="18" y="128" width="164" height="44" rx="10" fill={active ? '#c7a98c' : 'none'} stroke={INK} strokeWidth="3" />
    <rect x="18" y="92" width="34" height="80" rx="10" fill={active ? '#c7a98c' : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M52 128 H182" stroke={INK} strokeWidth="2" opacity=".5" />
    {!active
      ? <CatWalk active={false} x={105} y={104} scale={.82} mood="calm" />
      : <>
        <g className="cat-wobble">
          <g transform="translate(105 108) rotate(180)">
            <CatSit active x={0} y={0} scale={.78} mood="shock" tail="up" />
          </g>
        </g>
        <Exclamation x={100} y={38} />
        <Sweat x={146} y={70} s={1.2} />
        <SpeedLines x={30} y={70} w={36} n={3} rotate={-12} />
        <SpeedLines x={134} y={72} w={36} n={3} rotate={12} />
      </>}
  </>;
}

function Sukkiri({ active }: { active: boolean }) {
  return <>
    <Floor />
    <path d="M20 146 H86 L80 178 H26 Z" fill={active ? '#c9b18f' : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M20 146 H86" stroke={INK} strokeWidth="2" />
    <CatSit active={active} x={120} y={136} scale={.88} mood={active ? 'happy' : 'lick'} tail={active ? 'up' : 'curl'} />
    {active && <>
      <Sparkle x={58} y={76} s={1.1} /><Sparkle x={152} y={66} s={.9} delay />
      <Sparkle x={164} y={112} s={.7} /><Sparkle x={42} y={112} s={.6} delay />
      <path className="fx-fluff" d="M96 108 q-10 -8 0 -18 q6 8 12 0 q6 10 -2 18" fill="none" stroke={INK} strokeWidth="2" />
    </>}
  </>;
}

function Shimijimi({ active }: { active: boolean }) {
  return <>
    <rect x="26" y="24" width="148" height="112" rx="4" fill={active ? '#f6d7a8' : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M100 24 V136M26 80 H174" stroke={INK} strokeWidth="3" />
    {active && <>
      <circle cx="132" cy="60" r="20" fill="#e8a45c" opacity=".8" />
      <g className="fx-rain" stroke={BLUE} strokeWidth="2" strokeLinecap="round">
        <path d="M50 36 l-5 10M66 48 l-5 10M44 92 l-5 10M158 38 l-5 10M150 96 l-5 10M74 100 l-5 10" />
      </g>
    </>}
    <rect x="22" y="136" width="156" height="10" rx="3" fill={active ? '#d8b98f' : 'none'} stroke={INK} strokeWidth="2" />
    <CatSit active={active} x={92} y={150} scale={.82} mood={active ? 'sad' : 'calm'} tail="curl" />
    <Cup active={active} x={156} y={128} />
    {active && <>
      <Steam x={156} y={110} />
      <circle className="fx-ripple" cx="92" cy="140" r="34" fill="none" stroke="#e8a45c" strokeWidth="1.5" opacity=".5" />
      <circle className="fx-ripple fx-delay" cx="92" cy="140" r="48" fill="none" stroke="#e8a45c" strokeWidth="1.2" opacity=".35" />
    </>}
  </>;
}

function Kotsukotsu({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="14" y="148" width="172" height="36" rx="4" fill={active ? '#c9a06a' : 'none'} stroke={INK} strokeWidth="3" />
    <rect x="24" y="132" width="152" height="16" rx="3" fill={active ? '#d8b98f' : 'none'} stroke={INK} strokeWidth="2" />
    <Notebook active={active} x={124} y={150} />
    <CatLoaf active={active} x={66} y={148} scale={.8} mood="calm" />
    {active && <>
      <path d="M84 160 q24 -6 34 0" stroke={FUR} strokeWidth="7" strokeLinecap="round" />
      <PawPrint x={112} y={146} s={.7} /><PawPrint x={128} y={154} s={.7} delay />
      <PawPrint x={144} y={146} s={.7} delay /><Sparkle x={54} y={110} s={.7} /><Sparkle x={84} y={102} s={.5} delay />
    </>}
  </>;
}

function Jiwajiwa({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="54" y="18" width="92" height="158" rx="4" fill={active ? '#d8c3a5' : 'none'} stroke={INK} strokeWidth="3" />
    <rect x="66" y="30" width="68" height="146" rx="3" fill={active ? '#e5d3b8' : 'none'} stroke={INK} strokeWidth="2" />
    <circle cx="124" cy="104" r="4" fill={active ? GOLD : PAPER} stroke={INK} strokeWidth="1.5" />
    {!active
      ? <>
        <CatHead active={false} x={82} y={116} scale={.7} mood="sneaky" />
        <path d="M62 140 q10 -6 18 0" fill="none" stroke={INK} strokeWidth="2" />
      </>
      : <>
        <CatLoaf active x={100} y={156} scale={.86} mood="sneaky" headTilt={-4} />
        <SpeedLines x={24} y={100} w={28} n={3} /><SpeedLines x={148} y={100} w={28} n={3} />
        <path d="M28 70 q-8 8 0 16M172 70 q8 8 0 16" fill="none" stroke={INK} strokeWidth="2" opacity=".5" />
      </>}
  </>;
}

function Tekipaki({ active }: { active: boolean }) {
  return <>
    <Floor />
    {!active && <g>
      <ellipse cx="50" cy="164" rx="12" ry="7" fill="none" stroke={INK} strokeWidth="2" transform="rotate(-20 50 164)" />
      <path d="M140 168 q16 -10 30 0" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="160" cy="150" r="8" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M34 148 l14 14M48 148 l-14 14" stroke={INK} strokeWidth="2" />
    </g>}
    {active && <g>
      <rect x="40" y="162" width="18" height="10" rx="3" fill={PINK} stroke={INK} strokeWidth="1.5" />
      <circle cx="72" cy="166" r="7" fill={GOLD} stroke={INK} strokeWidth="1.5" />
      <path d="M94 166 h16" stroke={INK} strokeWidth="3" />
      <path d="M118 160 l14 6 -14 6" fill="none" stroke={INK} strokeWidth="2" />
    </g>}
    <CatSit active={active} x={100} y={136} scale={.86} mood={active ? 'excited' : 'calm'} tail={active ? 'up' : 'curl'} />
    {active && <>
      <SpeedLines x={22} y={78} w={34} n={3} rotate={-8} /><SpeedLines x={144} y={78} w={34} n={3} rotate={8} />
      <PawPrint x={68} y={118} s={.5} /><PawPrint x={132} y={118} s={.5} delay />
    </>}
  </>;
}

function Urouro({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="38" y="18" width="124" height="158" rx="4" fill={active ? '#d8c3a5' : 'none'} stroke={INK} strokeWidth="3" />
    <rect x="50" y="30" width="100" height="146" rx="3" fill={active ? '#e5d3b8' : 'none'} stroke={INK} strokeWidth="2" />
    <circle cx="140" cy="104" r="4" fill={active ? GOLD : PAPER} stroke={INK} strokeWidth="1.5" />
    {active
      ? <g className="cat-pace"><CatWalk active x={100} y={158} scale={.78} mood="curious" /></g>
      : <CatSit active={false} x={100} y={154} scale={.8} mood="curious" />}
    {active && <>
      <Question x={58} y={70} s={1.1} /><Question x={142} y={54} s={.8} delay />
      <PawPrint x={54} y={170} s={.45} /><PawPrint x={88} y={176} s={.4} delay /><PawPrint x={122} y={170} s={.45} delay />
    </>}
  </>;
}

function Sowasowa({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="18" y="132" width="164" height="48" rx="5" fill={active ? '#c9a06a' : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M18 148 H182M60 132 V180M100 132 V180M140 132 V180" stroke={INK} strokeWidth="1.5" opacity=".45" />
    <circle cx="162" cy="40" r="16" fill={active ? '#f4ead7' : 'none'} stroke={INK} strokeWidth="2.5" />
    <path d="M162 40 V30M162 40 L170 44" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    {active && <g className="fx-sound" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
      <path d="M178 96 q10 -10 0 -20M186 100 q14 -14 0 -28" />
    </g>}
    <g className={active ? 'cat-tremble' : ''}>
      <CatSit active={active} x={96} y={146} scale={.82} mood={active ? 'curious' : 'calm'} tail="curl" />
    </g>
    {active && <>
      <path d="M72 172 l-6 6M118 172 l6 6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M64 160 q-8 4 0 8M130 160 q8 4 0 8" fill="none" stroke={INK} strokeWidth="1.5" opacity=".6" />
    </>}
  </>;
}

function Ninnmari({ active }: { active: boolean }) {
  return <>
    <Floor />
    <rect x="16" y="126" width="168" height="12" rx="3" fill={active ? '#c9a06a' : 'none'} stroke={INK} strokeWidth="2.5" />
    <path d="M16 138 V176M184 138 V176" stroke={INK} strokeWidth="2.5" />
    <Cup active={active} x={62} y={110} />
    <CatSit active={active} x={128} y={140} scale={.84} mood={active ? 'smug' : 'calm'} tail={active ? 'up' : 'curl'} />
    {active && <>
      <g transform="translate(82 150) rotate(28)"><g className="fx-pen">
        <rect x="-2" y="-12" width="4" height="20" rx="1" fill={BLUE} stroke={INK} strokeWidth="1.2" />
        <path d="M-2 8 L0 12 L2 8 Z" fill={INK} />
      </g></g>
      <path d="M78 142 q-8 6 -4 14" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M86 66 q30 -18 60 0 q-8 18 -30 18 q-22 0 -30 -18" fill={PAPER} stroke={INK} strokeWidth="2" />
      <text x="92" y="62" className="comic-text" fontSize="12">ニヤリ</text>
    </>}
  </>;
}

function Kusukusu({ active }: { active: boolean }) {
  return <>
    <Floor />
    <g className={active ? 'cat-shake' : ''}>
      <CatInBag active={active} x={100} y={148} scale={.95} mood={active ? 'smug' : 'sneaky'} />
    </g>
    {active && <>
      <path className="fx-bubble" d="M132 78 q10 -8 20 0 q10 8 -2 14 q-12 4 -18 -14" fill={PAPER} stroke={INK} strokeWidth="2" />
      <text x="138" y="88" className="comic-text" fontSize="9">ププッ</text>
      <path d="M48 120 q-8 4 0 8M52 110 q-8 4 0 8" fill="none" stroke={INK} strokeWidth="1.5" opacity=".6" />
    </>}
  </>;
}

function Hetoheto({ active }: { active: boolean }) {
  return <>
    <Floor />
    {!active
      ? <>
        <CatWalk active={false} x={100} y={140} scale={.95} mood="excited" speed />
        <SpeedLines x={28} y={100} w={26} n={2} rotate={-10} /><SpeedLines x={148} y={100} w={26} n={2} rotate={10} />
      </>
      : <>
        <g className="cat-puddle"><CatFlat active x={100} y={156} scale={1.05} mood="flat" /></g>
        <Ghost x={142} y={96} />
        <SpeedLines x={28} y={100} w={26} n={2} rotate={-10} /><SpeedLines x={148} y={100} w={26} n={2} rotate={10} />
      </>}
    {active && <text x="70" y="186" className="comic-text" fontSize="9" opacity=".6">ぐったり…</text>}
  </>;
}

function Mazamaza({ active }: { active: boolean }) {
  return <>
    <Floor />
    <Bowl active={active} x={154} y={170} />
    <CatSit active={active} x={94} y={138} scale={.8} mood={active ? 'shock' : 'calm'} tail="curl" />
    {active && <>
      <rect className="fx-memory" x="46" y="24" width="108" height="72" rx="6" fill={PAPER} stroke={INK} strokeWidth="3" />
      <path d="M46 24 l10 10M154 24 l-10 10" stroke={INK} strokeWidth="2" />
      <rect x="58" y="36" width="84" height="48" rx="4" fill="#cfe3ea" stroke={INK} strokeWidth="1.5" />
      <path d="M70 62 h60 v12 q-30 8 -60 0 Z" fill={BLUE} stroke={INK} strokeWidth="1.5" />
      <CatHead active x={100} y={56} scale={.4} mood="shock" />
      <path d="M120 38 v10M115 43 h10" stroke={PINK} strokeWidth="3" strokeLinecap="round" />
      <text x="60" y="92" className="comic-text" fontSize="8" opacity=".6">あの日…</text>
      <path d="M100 100 v20" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
    </>}
  </>;
}

function Sunnari({ active }: { active: boolean }) {
  return <>
    <Floor />
    <path d="M128 142 H178 L184 180 H122 Z" fill={active ? '#c9a06a' : 'none'} stroke={INK} strokeWidth="3" />
    <path d="M128 142 L116 128 L152 126 L164 142" fill={active ? '#d8b98f' : 'none'} stroke={INK} strokeWidth="2.5" />
    {!active
      ? <CatSit active={false} x={80} y={150} scale={.8} mood="curious" />
      : <>
        <path className="fx-liquid" d="M70 150 C92 142 110 158 126 152 C140 148 146 158 152 168" fill="none" stroke={FUR} strokeWidth="14" strokeLinecap="round" opacity=".85" />
        <path className="fx-liquid" d="M70 150 C92 142 110 158 126 152 C140 148 146 158 152 168" fill="none" stroke={STRIPE} strokeWidth="3" strokeDasharray="10 12" strokeLinecap="round" />
        <CatHead active x={152} y={152} scale={.62} mood="happy" />
        <path d="M92 132 q18 -12 34 0" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 4" />
        <Sparkle x={118} y={110} s={.6} />
      </>}
  </>;
}

function Uyamuya({ active }: { active: boolean }) {
  return <>
    <Floor />
    <ToiletPaper active={active} x={64} y={162} />
    <CatSit active={active} x={128} y={142} scale={.84} mood={active ? 'lick' : 'calm'} tail={active ? 'up' : 'curl'} />
    {active && <>
      <Smoke x={92} y={110} /><Smoke x={150} y={100} />
      <text x="60" y="70" className="comic-text comic-fade" fontSize="11">知らない…</text>
      <path d="M140 110 q10 -8 20 0" fill="none" stroke={INK} strokeWidth="2" opacity=".6" />
    </>}
  </>;
}
