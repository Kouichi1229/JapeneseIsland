'use client';

import Link from 'next/link';
import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { islands } from '../data/islands';
import { useProgress } from '../hooks/useProgress';
import type { CharacterAppearance, CharacterHeadwear, CharacterPet } from '../types';
import WorldScene, { type WorldTheme } from '../components/world/WorldScene';

const labels: Record<WorldTheme, string> = { day: '晴朗白天', sunset: '橘紅黃昏', night: '星空夜晚' };
const next: Record<WorldTheme, WorldTheme> = { day: 'sunset', sunset: 'night', night: 'day' };
const totals: Record<string, { grammar: number; quizzes: number }> = {
  'adjective-island': { grammar: 8, quizzes: 22 }, 'condition-island': { grammar: 15, quizzes: 26 }, 'conjecture-island': { grammar: 14, quizzes: 26 },
  'contrast-island': { grammar: 12, quizzes: 25 }, 'extent-island': { grammar: 13, quizzes: 26 }, 'kana-island': { grammar: 8, quizzes: 22 },
  'keigo-island': { grammar: 11, quizzes: 25 }, 'n1-challenge-island': { grammar: 11, quizzes: 24 }, 'onomatopoeia-island': { grammar: 16, quizzes: 27 },
  'particle-island': { grammar: 12, quizzes: 23 }, 'reason-island': { grammar: 12, quizzes: 26 }, 'time-island': { grammar: 14, quizzes: 26 },
  'verb-island': { grammar: 8, quizzes: 22 }, 'voice-island': { grammar: 12, quizzes: 25 },
};

type DailyState = { lastOpenedDate: string; streak: number; claimedDate: string; exp: number; stamps: number };
type DailyQuestion = { prompt: string; options: string[]; answer: string; explanation: string };
const emptyDaily: DailyState = { lastOpenedDate: '', streak: 0, claimedDate: '', exp: 0, stamps: 0 };
const defaultAppearance: CharacterAppearance = { headwear: 'straw-hat', shirtColor: '#3c79a0', pet: 'rabbit' };
const headwearOptions: { value: CharacterHeadwear; label: string }[] = [
  { value: 'straw-hat', label: '草帽' }, { value: 'headband', label: '和風頭帶' }, { value: 'fox-mask', label: '狐狸面具' },
  { value: 'sakura-pin', label: '櫻花髮飾' }, { value: 'samurai-topknot', label: '武士髮髻' },
];
const shirtOptions = [
  { color: '#334b78', label: '靛藍和服' }, { color: '#b9433c', label: '朱紅巫女服' }, { color: '#668b58', label: '抹茶綠' },
  { color: '#e79db5', label: '櫻花粉' }, { color: '#df824d', label: '夕陽橘' }, { color: '#25283b', label: '夜空黑' },
];
const petOptions: { value: CharacterPet; label: string }[] = [
  { value: 'none', label: '無' }, { value: 'shiba', label: '柴犬' }, { value: 'rabbit', label: '白兔' }, { value: 'seagull', label: '小海鷗' },
];
const dailyQuestions: DailyQuestion[] = [
  { prompt: '公司決定依照新的安全規範重新檢查設備。請選出最自然的 N1 表現。\n新しい安全基準（　）設備を再点検する。', options: ['に即して', 'をよそに', 'ばかりに', 'とはいえ'], answer: 'に即して', explanation: '「〜に即して」表示依據某項方針、事實或規範採取行動。' },
  { prompt: '周圍的人都在擔心，他卻不顧大家的反對繼續前進。\n周囲の反対（　）、彼は計画を進めた。', options: ['をよそに', 'に応じて', 'からには', 'に限って'], answer: 'をよそに', explanation: '「〜をよそに」表示不顧他人的擔憂、忠告或期待。' },
  { prompt: '正因為準備不足，才造成了這次失誤。\n準備不足だった（　）、今回のミスにつながった。', options: ['ゆえに', 'ものの', 'ながらも', 'とあれば'], answer: 'ゆえに', explanation: '「〜ゆえに」是較正式的原因表現，意為「正因為……」。' },
  { prompt: '雖然結果還沒有公布，但從現場氣氛看來，似乎已經決定了。\n結果はまだ発表されていないが、現場の様子からすると、決定した（　）。', options: ['に違いない', 'にすぎない', 'に先立ち', 'を問わず'], answer: 'に違いない', explanation: '「〜に違いない」表示說話者根據線索做出強烈推斷。' },
];

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function previousDate(date = new Date()) {
  const previous = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12);
  return localDate(previous);
}
function dailyIndex(date: string) {
  return date.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % dailyQuestions.length;
}

export default function Home() {
  const [selected, setSelected] = useState('');
  const [flat, setFlat] = useState(false);
  const [focus, setFocus] = useState<[number, number, number] | null>(null);
  const [theme, setTheme] = useState<WorldTheme>('day');
  const [cruise, setCruise] = useState(false);
  const [daily, setDaily] = useState(emptyDaily);
  const [today, setToday] = useState('');
  const [dailyOpen, setDailyOpen] = useState(false);
  const [dailyAnswer, setDailyAnswer] = useState('');
  const [dailyFeedback, setDailyFeedback] = useState('');
  const [npcMessage, setNpcMessage] = useState('');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [followTraveler, setFollowTraveler] = useState(false);
  const [appearance, setAppearance] = useState<CharacterAppearance>(defaultAppearance);
  const [visited, setVisited] = useState<string[]>([]);
  const [mobile, setMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [virtualDirection, setVirtualDirection] = useState<string | null>(null);
  const { progress } = useProgress();
  const current = islands.find((island) => island.id === selected);
  const question = dailyQuestions[dailyIndex(today || localDate())];

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const updateMobile = () => setMobile(media.matches);
    updateMobile();
    media.addEventListener('change', updateMobile);
    return () => media.removeEventListener('change', updateMobile);
  }, []);

  useEffect(() => { if (dailyOpen || customizerOpen) setVirtualDirection(null); }, [dailyOpen, customizerOpen]);

  useEffect(() => {
    const date = localDate();
    setToday(date);
    try {
      const storedDaily = localStorage.getItem('jli-daily-mystery');
      const previous = storedDaily ? { ...emptyDaily, ...JSON.parse(storedDaily) } as DailyState : emptyDaily;
      const streak = previous.lastOpenedDate === date ? previous.streak : previous.lastOpenedDate === previousDate() ? previous.streak + 1 : 1;
      const nextDaily = { ...previous, lastOpenedDate: date, streak };
      setDaily(nextDaily);
      localStorage.setItem('jli-daily-mystery', JSON.stringify(nextDaily));
      const ids = JSON.parse(localStorage.getItem('jli-visited-islands') || '[]') as string[];
      setVisited(ids);
      const look = localStorage.getItem('jli-character');
      if (look) setAppearance({ ...defaultAppearance, ...JSON.parse(look) });
    } catch { setDaily({ ...emptyDaily, lastOpenedDate: date, streak: 1 }); }
  }, []);

  const completionByIsland = useMemo(() => Object.fromEntries(islands.map((island) => {
    const total = totals[island.id];
    const grammarPrefix = island.id.replace(/-island$/, '');
    const grammarDone = progress.completedGrammarIds.filter((id) => id.startsWith(`${grammarPrefix}-`)).length;
    const quizDone = progress.completedQuizIds.filter((id) => id.startsWith(`${grammarPrefix}-`)).length;
    const value = total ? Math.floor(((grammarDone / total.grammar) + (quizDone / total.quizzes)) * 50) : 0;
    const percent = value === 100 ? 100 : (value === 0 && visited.includes(island.id) ? 1 : value);
    return [island.id, Math.min(100, percent)];
  })), [progress.completedGrammarIds, progress.completedQuizIds, visited]);

  const select = useCallback((id: string) => {
    setSelected(id);
    setFocus(islands.find((island) => island.id === id)?.position ?? null);
    setCruise(false);
    setVisited((previous) => {
      const nextVisited = [...new Set([...previous, id])];
      localStorage.setItem('jli-visited-islands', JSON.stringify(nextVisited));
      return nextVisited;
    });
  }, []);

  const openDaily = useCallback(() => {
    if (daily.claimedDate === today) {
      setDailyFeedback('今天的漂流瓶已經開過了，明天再來看看吧！');
    } else {
      setDailyFeedback('');
      setDailyAnswer('');
    }
    setDailyOpen(true);
  }, [daily.claimedDate, today]);

  const answerDaily = (answer: string) => {
    setDailyAnswer(answer);
    if (answer === question.answer) {
      if (daily.claimedDate !== today) {
        const updated = { ...daily, claimedDate: today, exp: daily.exp + 50, stamps: daily.stamps + 1 };
        setDaily(updated);
        localStorage.setItem('jli-daily-mystery', JSON.stringify(updated));
      }
      setDailyFeedback(`答對了！${question.explanation} 獲得 50 EXP 與今日紀念章。`);
    } else setDailyFeedback(`再想一想喔。提示：${question.explanation}`);
  };

  const level = Math.min(10, 1 + Math.floor(daily.exp / 100));
  const title = level === 10 ? 'N1 制霸者' : level >= 7 ? '語感冒險家' : level >= 4 ? '句型探索者' : '觀光客';
  const litIslands = Object.values(completionByIsland).filter((value) => value >= 100).length;
  const bottleAvailable = daily.claimedDate !== today;
  const saveAppearance = (nextAppearance: CharacterAppearance) => {
    setAppearance(nextAppearance);
    localStorage.setItem('jli-character', JSON.stringify(nextAppearance));
  };
  const randomOutfit = () => saveAppearance({
    headwear: headwearOptions[Math.floor(Math.random() * headwearOptions.length)].value,
    shirtColor: shirtOptions[Math.floor(Math.random() * shirtOptions.length)].color,
    pet: petOptions[Math.floor(Math.random() * petOptions.length)].value,
  });

  return <main className="home-shell">
    <header className={`world-header ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      <div className="passport-hud">
        <div className="passport-avatar">🧭</div>
        <div className="passport-main"><strong>冒險者護照 <span>Lv.{level} · {title}</span></strong>
          <div className="passport-stats"><span>🔥 連續 {daily.streak} 天</span><span>✨ {daily.exp} EXP</span><span>🏝️ 點亮 {litIslands} / 14</span></div>
          <div className="passport-actions"><button className="passport-daily-button" onClick={() => { select('particle-island'); openDaily(); }}>🧴 今日漂流瓶{!bottleAvailable && ' · 已領取'}</button><button className="customizer-open-button" onClick={() => setCustomizerOpen(true)}>👕 裝扮小人</button></div>
          {npcMessage && <div className="passport-npc-tip">🗣️ {npcMessage}</div>}
        </div>
      </div>
      <button className="mobile-menu-toggle" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? '收起選單' : '☰ 導覽與工具'}</button>
      <div className="world-actions">
        <button className={`world-action ${followTraveler ? 'active' : ''}`} onClick={() => { if (followTraveler) setFocus([0, 0, 0]); setFollowTraveler(!followTraveler); }}>🎥 {followTraveler ? '跟隨小人中' : '上帝總覽中'}</button>
        <button className="world-action" onClick={() => setTheme(next[theme])}>🌅 日夜切換 · {labels[theme]}</button>
        <button className={`world-action ${cruise ? 'active' : ''}`} onClick={() => { setCruise(!cruise); if (!cruise) setFocus(null); }}>🎬 自動巡航導覽：{cruise ? '開啟中' : '關閉'}</button>
        <button className="world-action" onClick={() => setFlat(!flat)}>{flat ? '返回 3D 地圖' : '切換 2D 群島總覽'}</button>
      </div>
    </header>

    <div className="world-layout">
      <section className={`panel world-map theme-${theme}`}>
        {flat ? <div className="flat-island-grid">{islands.map((island) => <button className="panel flat-island-card" key={island.id} onClick={() => select(island.id)}>{island.name}<small>{island.landmarkName} · {island.season === 'spring' ? '🌸' : island.season === 'summer' ? '🌿' : island.season === 'autumn' ? '🍁' : '❄️'}</small><p>{island.subtitle}</p></button>)}</div> : <Canvas shadows dpr={mobile ? [1, 1] : [1, 1.35]} gl={{ alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' }} camera={{ position: mobile ? [0, 38, 114] : [0, 30, 96], fov: mobile ? 50 : 48 }}>
          <WorldScene pick={select} focus={focus} selectedIslandId={selected} theme={theme} autoCruise={cruise} onManualControl={() => { setFocus(null); setFollowTraveler(false); }} onCruiseChange={setCruise} completionByIsland={completionByIsland} dailyBottleVisible={bottleAvailable} onOpenBottle={openDaily} onNpcMessage={setNpcMessage} appearance={appearance} modalOpen={dailyOpen || customizerOpen} followTraveler={followTraveler} mobile={mobile} virtualDirection={virtualDirection} />
        </Canvas>}
        {mobile && !flat && !dailyOpen && !customizerOpen && <div className="mobile-dpad" aria-label="冒險者方向控制">
          <button aria-label="向上" onPointerDown={() => setVirtualDirection('w')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>↑</button>
          <button aria-label="向左" onPointerDown={() => setVirtualDirection('a')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>←</button>
          <button aria-label="向下" onPointerDown={() => setVirtualDirection('s')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>↓</button>
          <button aria-label="向右" onPointerDown={() => setVirtualDirection('d')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>→</button>
        </div>}
      </section>
      {current && <aside className="panel island-preview"><button className="preview-close" aria-label="關閉島嶼預覽" onClick={() => setSelected('')}>×</button><p className="eyebrow">{current.landmarkName}</p><h2>{current.name}</h2><p>{current.description}</p><p>{current.region === 'foundation' ? '基礎根基群島' : '語意與痛點群島'} · {completionByIsland[current.id] ?? 0}% 已點亮</p><Link href={`/island/${current.id}`}><button className="panel">登島學習 →</button></Link></aside>}
    </div>
    <h2>基礎根基群島</h2><div className="island-link-list">{islands.filter((island) => island.region === 'foundation').map((island) => <Link key={island.id} className="tag" href={`/island/${island.id}`}>{island.name}</Link>)}</div>
    <h2>語意與痛點群島</h2><div className="island-link-list">{islands.filter((island) => island.region === 'semantic').map((island) => <Link key={island.id} className="tag" href={`/island/${island.id}`}>{island.name}</Link>)}</div>

    {dailyOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setDailyOpen(false)}><section className="daily-modal panel" role="dialog" aria-modal="true" aria-labelledby="daily-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={() => setDailyOpen(false)} aria-label="關閉">×</button><p className="eyebrow">{today} · 每日限定</p><h2 id="daily-title">🧴 今日漂流瓶：N1/N2 一題挑戰</h2><p className="daily-prompt">{question.prompt}</p>
      <div className="daily-options">{question.options.map((option) => <button key={option} className={`daily-option ${dailyAnswer === option ? (option === question.answer ? 'correct' : 'wrong') : ''}`} disabled={daily.claimedDate === today} onClick={() => answerDaily(option)}>{option}</button>)}</div>
      {dailyFeedback && <p className={`daily-feedback ${dailyAnswer === question.answer ? 'success' : ''}`}>{dailyFeedback}</p>}
      <p className="daily-reward-note">答對可收集紀念章並獲得 50 EXP。已收集 {daily.stamps} 枚。</p>
    </section></div>}
    {customizerOpen && <div className="daily-modal-backdrop customizer-backdrop" role="presentation" onClick={() => setCustomizerOpen(false)}><section className="customizer-modal panel" role="dialog" aria-modal="true" aria-labelledby="customizer-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={() => setCustomizerOpen(false)} aria-label="關閉">×</button><p className="eyebrow">ADVENTURER STUDIO</p><h2 id="customizer-title">👕 裝扮小人</h2>
      <div className="customizer-preview"><span>🧑🏻‍🌾</span><b>預覽已即時套用於 3D 地圖</b>{appearance.pet !== 'none' && <i>{appearance.pet === 'shiba' ? '🐕' : appearance.pet === 'rabbit' ? '🐇' : '🪽'}</i>}</div>
      <label>頭飾／髮型<select value={appearance.headwear} onChange={(event) => saveAppearance({ ...appearance, headwear: event.target.value as CharacterHeadwear })}>{headwearOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <fieldset><legend>上衣配色</legend><div className="shirt-swatches">{shirtOptions.map((option) => <button key={option.color} className={`shirt-swatch ${appearance.shirtColor === option.color ? 'selected' : ''}`} onClick={() => saveAppearance({ ...appearance, shirtColor: option.color })}><i style={{ background: option.color }} />{option.label}</button>)}</div></fieldset>
      <label>隨身小跟班<select value={appearance.pet} onChange={(event) => saveAppearance({ ...appearance, pet: event.target.value as CharacterPet })}>{petOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <div className="customizer-footer"><button className="random-outfit-button" onClick={randomOutfit}>🎲 隨機搭配</button><button className="customizer-done-button" onClick={() => setCustomizerOpen(false)}>完成</button></div>
    </section></div>}
  </main>;
}
