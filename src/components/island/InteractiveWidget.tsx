'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { GrammarItem, InteractiveWidgetType } from '../../types';
import CatComicPanel from './CatComicPanel';
import { GameIcon } from '../ui/GameIcons';

type ResolvedType = Exclude<InteractiveWidgetType, 'none'>;

const PARTICLE_TOKENS = new Set(['は', 'が']);

function patternTokens(pattern: string): string[] {
  return pattern
    .replace(/[（(][^）)]*[）)]/g, ' ')
    .split(/[／/・、\s]+/u)
    .map((token) => token.replace(/[〜~～]/g, '').trim())
    .filter(Boolean);
}

export function resolveInteractiveType(grammar: GrammarItem): ResolvedType | null {
  if (grammar.interactiveType && grammar.interactiveType !== 'none') return grammar.interactiveType;
  const tokens = patternTokens(grammar.pattern);
  // 只對真正的 は／が 助詞卡觸發，避免「〜にあって（は）」等複合句型誤判。
  if (grammar.islandId === 'particle-island' && tokens.some((token) => PARTICLE_TOKENS.has(token))) {
    return 'particle-spotlight';
  }
  if (grammar.islandId === 'voice-island' && /使役|受身|られる|させる/.test(grammar.pattern)) {
    return 'causative-passive-theater';
  }
  if (grammar.islandId === 'voice-island' && /あげる|くれる|もらう/.test(grammar.pattern)) {
    return 'giving-arrows';
  }
  if (grammar.islandId === 'onomatopoeia-island') return 'onomatopoeia-tactile';
  return null;
}

const WIDGET_TITLES: Record<ResolvedType, string> = {
  'particle-spotlight': '助詞聚光燈',
  'giving-arrows': '授受視角方向器',
  'onomatopoeia-tactile': '擬聲擬態觸覺按鈕',
  'causative-passive-theater': '使役受身小劇場',
};

export default function InteractiveWidget({ grammar }: { grammar: GrammarItem }) {
  const type = useMemo(() => resolveInteractiveType(grammar), [grammar]);
  if (!type) return null;

  return <section className="interactive-widget" aria-label={`${WIDGET_TITLES[type]}互動元件`}>
    <header className="interactive-widget-head">
      <span className="interactive-widget-kicker">MICRO PHYSICS</span>
      <h4>{WIDGET_TITLES[type]}</h4>
    </header>
    {type === 'particle-spotlight' && <ParticleSpotlight pattern={grammar.pattern} />}
    {type === 'giving-arrows' && <GivingArrows pattern={grammar.pattern} />}
    {type === 'onomatopoeia-tactile' && <OnomatopoeiaTactile grammar={grammar} />}
    {type === 'causative-passive-theater' && <CausativePassiveTheater pattern={grammar.pattern} />}
  </section>;
}

function ParticleSpotlight({ pattern }: { pattern: string }) {
  const tokens = patternTokens(pattern);
  const [mode, setMode] = useState<'ha' | 'ga'>(tokens.includes('が') && !tokens.includes('は') ? 'ga' : 'ha');
  const isHa = mode === 'ha';

  return <>
    <div className="particle-toggle" role="group" aria-label="切換助詞視角">
      <button type="button" className={isHa ? 'is-active' : ''} onClick={() => setMode('ha')} aria-pressed={isHa}>
        <b lang="ja" className="font-jp">は</b><span>主題廣角光</span>
      </button>
      <button type="button" className={!isHa ? 'is-active' : ''} onClick={() => setMode('ga')} aria-pressed={!isHa}>
        <b lang="ja" className="font-jp">が</b><span>焦點聚光燈</span>
      </button>
    </div>
    <div className={`particle-stage ${isHa ? 'is-ha' : 'is-ga'}`}>
      <span className="particle-glow" aria-hidden="true" />
      <span className="particle-cone" aria-hidden="true" />
      <svg className="particle-figure" viewBox="0 0 64 84" aria-hidden="true" focusable="false">
        <circle cx="32" cy="17" r="11" fill="currentColor" />
        <path d="M12 80c1-17 9-28 20-28s19 11 20 28z" fill="currentColor" opacity=".85" />
        <circle cx="27.5" cy="16" r="1.7" fill="#0f172a" />
        <circle cx="36.5" cy="16" r="1.7" fill="#0f172a" />
      </svg>
      <div className="particle-stage-copy">
        <p className="particle-sentence font-jp" lang="ja">田中さん<span>{isHa ? 'は' : 'が'}</span>先生です。</p>
        <span className="particle-light-label">{isHa ? '廣角光・照亮整個話題' : '聚光燈・鎖定新資訊焦點'}</span>
      </div>
    </div>
    <p className="interactive-explain">
      {isHa
        ? '「は」像廣角光，把雙方已知的話題整片照亮：田中さん是我們正在聊的人，重點在後面的「先生です」。'
        : '「が」像聚光燈，把新資訊打亮：當老師的人是田中さん，焦點落在「が」前面的名詞，語氣帶有發現或對比感。'}
    </p>
  </>;
}

type GivingVerb = 'ageru' | 'kureru' | 'morau';

const GIVING_VIEWS: Record<GivingVerb, {
  label: string;
  direction: 'out' | 'in';
  caption: string;
  explanation: string;
}> = {
  ageru: {
    label: 'あげる',
    direction: 'out',
    caption: '我方 → 對方（往外給）',
    explanation: '「あげる」站在給與者（我）的視角，把東西往外送給對方；箭頭由「私」流向「相手」，語氣是主動給予。',
  },
  kureru: {
    label: 'くれる',
    direction: 'in',
    caption: '對方 → 我方（往內送）',
    explanation: '「くれる」站在接收者（我）的視角，描述對方把東西送來給我；箭頭由「相手」流回「私」，語氣帶感謝。',
  },
  morau: {
    label: 'もらう',
    direction: 'in',
    caption: '對方 → 我方（我收到）',
    explanation: '「もらう」同樣以我為視角，但主語是「我」：我從對方那裡收到東西，重點在感謝的來源與恩惠。',
  },
};

const GIVING_ORDER: GivingVerb[] = ['ageru', 'kureru', 'morau'];

function GivingArrows({ pattern }: { pattern: string }) {
  const initialVerb = GIVING_ORDER.find((key) => pattern.includes(GIVING_VIEWS[key].label)) ?? 'ageru';
  const [verb, setVerb] = useState<GivingVerb>(initialVerb);
  const view = GIVING_VIEWS[verb];
  const isOut = view.direction === 'out';

  return <>
    <div className="giving-toggle" role="group" aria-label="切換授受動詞">
      {GIVING_ORDER.map((key) => <button
        key={key}
        type="button"
        className={verb === key ? 'is-active' : ''}
        onClick={() => setVerb(key)}
        aria-pressed={verb === key}
      ><span lang="ja" className="font-jp">{GIVING_VIEWS[key].label}</span></button>)}
    </div>
    <div className={`giving-stage ${isOut ? 'is-out' : 'is-in'}`} role="img" aria-label={view.caption}>
      <div className="giving-node giving-me"><span lang="ja" className="font-jp">私</span><small>我</small></div>
      <div className="giving-track">
        <span className="giving-arrow" aria-hidden="true" />
        <span className="giving-gift" aria-hidden="true"><GiftIcon /></span>
      </div>
      <div className="giving-node giving-other"><span lang="ja" className="font-jp">相手</span><small>對方</small></div>
    </div>
    <p className="giving-caption">{view.caption}</p>
    <p className="interactive-explain">{view.explanation}</p>
  </>;
}

type TheaterScene = 'active' | 'causative' | 'passive' | 'causative-passive';
type FaceMood = 'happy' | 'worried' | 'shocked' | 'crying' | 'stern' | 'smug';
type FaceRole = 'mama' | 'child' | 'teacher' | 'student';

const THEATER_SCENES: Record<TheaterScene, {
  label: string;
  sentence: string;
  translation: string;
  explanation: string;
}> = {
  active: {
    label: '主動形（自願）',
    sentence: 'ピーマンを食べる',
    translation: '我自己吃青椒。',
    explanation: '「食べる」是主動形：動作由自己發動，吃不吃由我決定，語氣中性、沒有外力壓迫。',
  },
  causative: {
    label: '使役形（媽媽逼迫）',
    sentence: 'ママが子供にピーマンを食べさせる',
    translation: '媽媽讓小孩吃青椒。',
    explanation: '「食べさせる」是使役形：媽媽是發出指令的人，小孩被要求行動；金色指令波代表上對下的使役力量。',
  },
  passive: {
    label: '受身形（被老師罵）',
    sentence: '先生に叱られる',
    translation: '被老師責罵。',
    explanation: '「叱られる」是受身形：老師發出動作，學生承受結果；紅色閃電代表突然落到自己身上的外力。',
  },
  'causative-passive': {
    label: '使役受身（被迫受害）',
    sentence: 'ピーマンを食べさせられる',
    translation: '被迫吃青椒。',
    explanation: '「食べさせられる」是使役受身：先被命令，再被迫承受，兩段力量疊加，帶有「我根本不想」的受害語感。',
  },
};

const THEATER_ORDER: TheaterScene[] = ['active', 'causative', 'passive', 'causative-passive'];

const FACE_ROLES: Record<FaceRole, { skin: string; hair: string; accent: string }> = {
  mama: { skin: '#F7D9B8', hair: '#5B3A29', accent: '#F59E0B' },
  child: { skin: '#FBE3C8', hair: '#3F2A1D', accent: '#34D399' },
  teacher: { skin: '#F3D3AE', hair: '#4B5563', accent: '#EF4444' },
  student: { skin: '#FBE3C8', hair: '#2F3B52', accent: '#60A5FA' },
};

function resolveTheaterScene(pattern: string): TheaterScene {
  if (/使役受身/.test(pattern)) return 'causative-passive';
  if (/使役|させる/.test(pattern)) return 'causative';
  if (/受身|られる/.test(pattern)) return 'passive';
  return 'active';
}

function CausativePassiveTheater({ pattern }: { pattern: string }) {
  const [scene, setScene] = useState<TheaterScene>(() => resolveTheaterScene(pattern));
  const [playKey, setPlayKey] = useState(0);
  const view = THEATER_SCENES[scene];

  const play = (next: TheaterScene) => {
    setScene(next);
    setPlayKey((key) => key + 1);
  };

  return <>
    <div className="theater-toggle" role="group" aria-label="切換使役受身情境">
      {THEATER_ORDER.map((key) => <button
        key={key}
        type="button"
        className={scene === key ? 'is-active' : ''}
        onClick={() => play(key)}
        aria-pressed={scene === key}
      >{THEATER_SCENES[key].label}</button>)}
    </div>
    <div className={`theater-stage theater-${scene}`} key={`${scene}-${playKey}`} role="img" aria-label={`${view.label}：${view.sentence}`}>
      <span className="theater-bg" aria-hidden="true" />
      {scene === 'active'
        ? <div className="theater-solo">
          <TheaterFace mood="happy" role="child" />
          <PepperIcon />
          <span className="theater-solo-label"><span lang="ja" className="font-jp">子供</span>・自己決定</span>
        </div>
        : <>
          <div className="theater-actor">
            <TheaterFace mood={scene === 'passive' ? 'stern' : 'smug'} role={scene === 'passive' ? 'teacher' : 'mama'} />
            <span className="theater-actor-label" lang="ja">{scene === 'passive' ? '先生' : 'ママ'}</span>
          </div>
          <div className="theater-action" aria-hidden="true">
            {(scene === 'causative' || scene === 'causative-passive') && <span className="theater-wave" />}
            {scene === 'passive' && <BoltIcon />}
          </div>
          <div className="theater-actor theater-receiver">
            {scene === 'causative-passive' && <span className="theater-danmaku" lang="ja">食べたくない…</span>}
            <div className="theater-face-stack">
              <TheaterFace mood={scene === 'passive' ? 'shocked' : 'worried'} role={scene === 'passive' ? 'student' : 'child'} />
              {scene === 'causative-passive' && <span className="theater-cry"><TheaterFace mood="crying" role="child" /></span>}
            </div>
            <span className="theater-actor-label" lang="ja">{scene === 'passive' ? '学生' : '子供'}</span>
            {scene === 'causative' && <span className="theater-sweat" aria-hidden="true" />}
          </div>
        </>}
    </div>
    <p className="theater-sentence font-jp" lang="ja">{view.sentence}</p>
    <p className="theater-translation">{view.translation}</p>
    <p className="interactive-explain">{view.explanation}</p>
  </>;
}

function TheaterFace({ mood, role }: { mood: FaceMood; role: FaceRole }) {
  const palette = FACE_ROLES[role];
  return <svg viewBox="0 0 64 64" className={`theater-face theater-face-${mood}`} aria-hidden="true" focusable="false">
    <circle cx="32" cy="36" r="19" fill={palette.skin} />
    <path d="M13 34c0-12 8.5-20 19-20s19 8 19 20c-4-7-10-10-19-10s-15 3-19 10z" fill={palette.hair} />
    {role === 'mama' && <circle cx="49" cy="16" r="6" fill={palette.hair} />}
    {role === 'teacher' && <>
      <rect x="18" y="30" width="12" height="9" rx="3" fill="none" stroke="#1F2937" strokeWidth="1.6" />
      <rect x="34" y="30" width="12" height="9" rx="3" fill="none" stroke="#1F2937" strokeWidth="1.6" />
      <path d="M30 34h4" stroke="#1F2937" strokeWidth="1.4" />
    </>}
    {role === 'student' && <path d="M14 28c5-5 11-6 18-6s13 1 18 6" fill="none" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />}
    {mood === 'happy' && <>
      <path d="M22 34q3-4 6 0M36 34q3-4 6 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      <path d="M25 42q7 6 14 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
    </>}
    {mood === 'worried' && <>
      <path d="M21 33l6 2M43 33l-6 2" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      <circle cx="25" cy="37" r="1.8" fill="#1F2937" />
      <circle cx="39" cy="37" r="1.8" fill="#1F2937" />
      <path d="M28 45q4-2 8 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
    </>}
    {mood === 'shocked' && <>
      <circle cx="25" cy="35" r="3.4" fill="#fff" stroke="#1F2937" strokeWidth="1.4" />
      <circle cx="39" cy="35" r="3.4" fill="#fff" stroke="#1F2937" strokeWidth="1.4" />
      <circle cx="25" cy="35" r="1.4" fill="#1F2937" />
      <circle cx="39" cy="35" r="1.4" fill="#1F2937" />
      <ellipse cx="32" cy="45" rx="4" ry="5" fill="#1F2937" />
    </>}
    {mood === 'crying' && <>
      <path d="M21 34l7 3M43 34l-7 3" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      <path d="M26 46q6-5 12 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 36c-2 5-1 8 1 8s3-3 1-8" fill="#7DD3FC" />
      <path d="M42 36c-2 5-1 8 1 8s3-3 1-8" fill="#7DD3FC" />
    </>}
    {mood === 'stern' && <>
      <path d="M21 32l7 2M43 32l-7 2" fill="none" stroke="#1F2937" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="25" cy="37" r="1.6" fill="#1F2937" />
      <circle cx="39" cy="37" r="1.6" fill="#1F2937" />
      <path d="M27 45h10" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
    </>}
    {mood === 'smug' && <>
      <path d="M21 32q3-3 6 0M37 34q3-3 6 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      <path d="M27 44q5 4 10-1" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
    </>}
  </svg>;
}

function BoltIcon() {
  return <svg viewBox="0 0 32 48" className="theater-bolt" aria-hidden="true" focusable="false">
    <path d="M20 2 6 26h9l-3 20 16-27h-9z" fill="currentColor" />
  </svg>;
}

function PepperIcon() {
  return <svg viewBox="0 0 32 32" className="theater-pepper" aria-hidden="true" focusable="false">
    <path d="M16 9c7 0 11 5 11 11 0 6-5 10-11 10S5 26 5 20C5 14 9 9 16 9z" fill="#4ADE80" />
    <path d="M16 9c0-3 2-5 5-5-1 3-2 4-5 5z" fill="#22C55E" />
    <path d="M16 9c-1-2-2-3-4-4 0 3 1 4 4 4z" fill="#16A34A" />
  </svg>;
}

type OnomaMood = 'soft' | 'pulse' | 'move' | 'droop' | 'bounce';

const ONOMA_MOODS: Record<OnomaMood, { label: string; hint: string }> = {
  soft: { label: '綿軟 Q 彈', hint: '軟綿綿、輕飄飄的語感，按一下像果凍般壓扁回彈。' },
  pulse: { label: '心跳搏動', hint: '緊張、期待或坐立難安，按一下跟著規律搏動。' },
  move: { label: '來回晃動', hint: '反覆動作或節奏推進，按一下看它左右搖擺。' },
  droop: { label: '疲憊下沉', hint: '體力耗盡或深層放鬆，按一下感受下沉的重量。' },
  bounce: { label: '輕快彈跳', hint: '俐落、俏皮的語感，按一下輕快彈起。' },
};

function resolveOnomaMood(word: string): OnomaMood {
  if (/ふわ|ふんわり|にんまり|すっきり|すんなり|しみじみ|うやむや/.test(word)) return 'soft';
  if (/わくわく|そわそわ|どきどき|はらはら|いらいら|むかむか|うずうず|くすくす/.test(word)) return 'pulse';
  if (/うろうろ|ぐるぐる|ぶらぶら|こつこつ|てきぱき|じわじわ|まざまざ/.test(word)) return 'move';
  if (/へとへと|ぐっすり|ぐったり|くたくた/.test(word)) return 'droop';
  return 'bounce';
}

function OnomatopoeiaTactile({ grammar }: { grammar: GrammarItem }) {
  const mood = useMemo(() => resolveOnomaMood(grammar.pattern), [grammar.pattern]);
  const [taps, setTaps] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [active, setActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const meta = ONOMA_MOODS[mood];

  const activate = () => {
    setActive(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  };

  const scheduleIdle = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setActive(false), 1400);
  };

  const release = () => {
    setPressed(false);
    scheduleIdle();
  };

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const tap = () => {
    setTaps((value) => value + 1);
    activate();
    scheduleIdle();
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(50); } catch { /* 未取得手勢前部分瀏覽器會拒絕震動 */ }
    }
  };

  return <>
    <div className="onoma-playground">
      <CatComicPanel word={grammar.pattern} active={pressed || active} />
      <button
        type="button"
        className={`onoma-button onoma-${mood}`}
        onClick={tap}
        onPointerDown={() => { setPressed(true); activate(); }}
        onPointerUp={release}
        onPointerLeave={() => { if (pressed) release(); }}
        onPointerCancel={release}
        aria-label={`點擊感受「${grammar.pattern}」的語感`}
      >
        <span key={taps} className={`onoma-word font-jp ${taps > 0 ? 'is-tapped' : ''}`} lang="ja">{grammar.pattern}</span>
        <span className="onoma-tap-hint inline-flex items-center gap-1"><GameIcon name="target" size={12} />點我感受語感</span>
      </button>
    </div>
    <div className="onoma-meta">
      <span className="onoma-mood">{meta.label}</span>
      <span className="onoma-count">{taps > 0 ? `已感受 ${taps} 次` : '點擊觸發彈性動畫'}</span>
    </div>
    <p className="interactive-explain">{meta.hint} {grammar.explanationZh}</p>
  </>;
}

function GiftIcon() {
  return <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" focusable="false">
    <rect x="5" y="13" width="22" height="14" rx="2.5" fill="currentColor" />
    <rect x="3" y="9" width="26" height="6" rx="2" fill="currentColor" />
    <rect x="14.5" y="9" width="3" height="18" fill="#0f172a" opacity=".4" />
    <path d="M16 9c-3.6 0-6-1.4-6-3.2C10 4.3 11.2 3.4 12.6 3.4c2.2 0 3.4 2.2 3.4 5.6zm0 0c3.6 0 6-1.4 6-3.2 0-1.5-1.2-2.4-2.6-2.4-2.2 0-3.4 2.2-3.4 5.6z" fill="currentColor" />
  </svg>;
}
