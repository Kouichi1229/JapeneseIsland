'use client';

import { useMemo, useState } from 'react';
import type { GrammarItem, InteractiveWidgetType } from '../../types';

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
  </section>;
}

function ParticleSpotlight({ pattern }: { pattern: string }) {
  const tokens = patternTokens(pattern);
  const [mode, setMode] = useState<'ha' | 'ga'>(tokens.includes('が') && !tokens.includes('は') ? 'ga' : 'ha');
  const isHa = mode === 'ha';

  return <>
    <div className="particle-toggle" role="group" aria-label="切換助詞視角">
      <button type="button" className={isHa ? 'is-active' : ''} onClick={() => setMode('ha')} aria-pressed={isHa}>
        <b>は</b><span>主題廣角光</span>
      </button>
      <button type="button" className={!isHa ? 'is-active' : ''} onClick={() => setMode('ga')} aria-pressed={!isHa}>
        <b>が</b><span>焦點聚光燈</span>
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
        <p className="particle-sentence">田中さん<span>{isHa ? 'は' : 'が'}</span>先生です。</p>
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
      >{GIVING_VIEWS[key].label}</button>)}
    </div>
    <div className={`giving-stage ${isOut ? 'is-out' : 'is-in'}`} role="img" aria-label={view.caption}>
      <div className="giving-node giving-me"><span>私</span><small>我</small></div>
      <div className="giving-track">
        <span className="giving-arrow" aria-hidden="true" />
        <span className="giving-gift" aria-hidden="true"><GiftIcon /></span>
      </div>
      <div className="giving-node giving-other"><span>相手</span><small>對方</small></div>
    </div>
    <p className="giving-caption">{view.caption}</p>
    <p className="interactive-explain">{view.explanation}</p>
  </>;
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
  const meta = ONOMA_MOODS[mood];

  const tap = () => {
    setTaps((value) => value + 1);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(50); } catch { /* 未取得手勢前部分瀏覽器會拒絕震動 */ }
    }
  };

  return <>
    <button
      type="button"
      className={`onoma-button onoma-${mood}`}
      onClick={tap}
      aria-label={`點擊感受「${grammar.pattern}」的語感`}
    >
      <span key={taps} className={`onoma-word ${taps > 0 ? 'is-tapped' : ''}`}>{grammar.pattern}</span>
      <span className="onoma-tap-hint">👆 點我感受語感</span>
    </button>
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
