'use client';

import Link from 'next/link';
import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { islands } from '../data/islands';
import { useProgress } from '../hooks/useProgress';
import {
  COSMETIC_ITEMS,
  ISLAND_TOTALS,
  isHeadwearValue,
  isPetValue,
} from '../data/cosmetics';
import type { CharacterHeadwear, CharacterPet, IslandSpot } from '../types';
import { deterministicShuffle } from '../utils/shuffle';
import WorldScene, { type WorldTheme } from '../components/world/WorldScene';

const labels: Record<WorldTheme, string> = { day: '晴朗白天', sunset: '橘紅黃昏', night: '星空夜晚' };
const next: Record<WorldTheme, WorldTheme> = { day: 'sunset', sunset: 'night', night: 'day' };

type DailyState = { lastOpenedDate: string; streak: number; claimedDate: string; exp: number; stamps: number };
type DailyQuestion = { prompt: string; options: string[]; answer: string; explanation: string };
const emptyDaily: DailyState = { lastOpenedDate: '', streak: 0, claimedDate: '', exp: 0, stamps: 0 };

const dailyQuestions: DailyQuestion[] = [
  { prompt: '公司決定依照新的安全規範重新檢查設備。請選出最自然的 N1 表現。\n新しい安全基準（　）設備を再点検する。', options: ['に即して', 'をよそに', 'ばかりに', 'とはいえ'], answer: 'に即して', explanation: '「〜に即して」表示依據某項方針、事實或規範採取行動。' },
  { prompt: '周圍的人都在擔心，他卻不顧大家的反對繼續前進。\n周囲の反対（　）、彼は計画を進めた。', options: ['をよそに', 'に応じて', 'からには', 'に限って'], answer: 'をよそに', explanation: '「〜をよそに」表示不顧他人的擔憂、忠告或期待。' },
  { prompt: '正因為準備不足，才造成了這次失誤。\n準備不足だった（　）、今回のミスにつながった。', options: ['ゆえに', 'ものの', 'ながらも', 'とあれば'], answer: 'ゆえに', explanation: '「〜ゆえに」是較正式的原因表現，意為「正因為……」。' },
  { prompt: '雖然結果還沒有公布，但從現場氣氛看來，似乎已經決定了。\n結果はまだ発表されていないが、現場の様子からすると、決定した（　）。', options: ['に違いない', 'にすぎない', 'に先立ち', 'を問わず'], answer: 'に違いない', explanation: '「〜に違いない」表示說話者根據線索做出強烈推斷。' },
];

const seasonIcon = { spring: '🌸', summer: '🌿', autumn: '🍁', winter: '❄️' } as const;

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
  const [portalOpen, setPortalOpen] = useState(false);
  const [stampOpen, setStampOpen] = useState(false);
  const [spotToast, setSpotToast] = useState('');
  const [followTraveler, setFollowTraveler] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const [mobile, setMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [virtualDirection, setVirtualDirection] = useState<string | null>(null);
  const [saveInput, setSaveInput] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  const {
    progress,
    lastUnlocked,
    clearLastUnlocked,
    claimDailyBottleReward,
    setAppearance,
    visitSpot,
    exportSaveCode,
    importProgress,
  } = useProgress();
  const visitedSpotIds = progress.visitedSpotIds ?? [];

  const appearance = progress.appearance;
  const unlockedSet = useMemo(() => new Set(progress.unlockedCosmetics), [progress.unlockedCosmetics]);
  const current = islands.find((island) => island.id === selected);
  const question = dailyQuestions[dailyIndex(today || localDate())];

  useEffect(() => {
    try {
      const savedSiteTheme = localStorage.getItem('jli-site-theme');
      if (savedSiteTheme === 'night-sea') setTheme('night');
      else if (savedSiteTheme === 'milk-tea') setTheme('day');
    } catch { /* ignore */ }
    const onThemeChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setTheme(detail === 'night-sea' ? 'night' : 'day');
    };
    window.addEventListener('jli-theme-change', onThemeChange);
    return () => window.removeEventListener('jli-theme-change', onThemeChange);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const updateMobile = () => setMobile(media.matches);
    updateMobile();
    media.addEventListener('change', updateMobile);
    return () => media.removeEventListener('change', updateMobile);
  }, []);

  useEffect(() => {
    if (dailyOpen || customizerOpen || portalOpen || stampOpen) setVirtualDirection(null);
  }, [dailyOpen, customizerOpen, portalOpen, stampOpen]);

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
    } catch {
      setDaily({ ...emptyDaily, lastOpenedDate: date, streak: 1 });
    }
  }, []);

  const completionByIsland = useMemo(() => Object.fromEntries(islands.map((island) => {
    const total = ISLAND_TOTALS[island.id];
    const grammarPrefix = island.id.replace(/-island$/, '');
    const grammarDone = progress.completedGrammarIds.filter((id) => id.startsWith(`${grammarPrefix}-`)).length;
    const quizDone = total ? progress.completedQuizIds.filter((id) => id.startsWith(total.quizPrefix)).length : 0;
    const value = total ? Math.floor(((Math.min(grammarDone, total.grammar) / total.grammar) + (Math.min(quizDone, total.quizzes) / total.quizzes)) * 50) : 0;
    const percent = value >= 100 ? 100 : (value === 0 && visited.includes(island.id) ? 1 : value);
    return [island.id, Math.min(100, percent)];
  })), [progress.completedGrammarIds, progress.completedQuizIds, visited]);

  const select = useCallback((id: string) => {
    setSelected(id);
    setFocus(islands.find((island) => island.id === id)?.position ?? null);
    setCruise(false);
    setVisited((previous) => {
      const nextVisited = [...new Set([...previous, id])];
      try { localStorage.setItem('jli-visited-islands', JSON.stringify(nextVisited)); } catch { /* ignore */ }
      return nextVisited;
    });
  }, []);

  const handleVisitSpot = useCallback((spot: IslandSpot) => {
    const newly = visitSpot(spot.id);
    if (newly) {
      setSpotToast(`📸 打卡成功！${spot.name} · 獲得 +10 金幣！`);
    }
    setNpcMessage(`📍 ${spot.name}：${spot.description}`);
  }, [visitSpot]);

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
      let unlockedNow: string | null = null;
      if (daily.claimedDate !== today) {
        const updated = { ...daily, claimedDate: today, exp: daily.exp + 50, stamps: daily.stamps + 1 };
        setDaily(updated);
        localStorage.setItem('jli-daily-mystery', JSON.stringify(updated));
        unlockedNow = claimDailyBottleReward();
      }
      setDailyFeedback(`答對了！${question.explanation} 獲得 50 EXP、50 金幣與今日紀念章${unlockedNow ? `，並解鎖新配件「${unlockedNow}」！` : '。'}`);
    } else {
      setDailyFeedback(`再想一想喔。提示：${question.explanation}`);
    }
  };

  const level = Math.min(10, 1 + Math.floor(daily.exp / 100));
  const title = level === 10 ? 'N1 制霸者' : level >= 7 ? '語感冒險家' : level >= 4 ? '句型探索者' : '觀光客';
  const litIslands = Object.values(completionByIsland).filter((value) => value >= 100).length;
  const bottleAvailable = daily.claimedDate !== today;

  const headwearItems = COSMETIC_ITEMS.filter((item) => item.category === 'headwear');
  const shirtItems = COSMETIC_ITEMS.filter((item) => item.category === 'shirt');
  const petItems = COSMETIC_ITEMS.filter((item) => item.category === 'pet');

  const randomOutfit = () => {
    const unlockedHeads = headwearItems.filter((item) => unlockedSet.has(item.id));
    const unlockedShirts = shirtItems.filter((item) => unlockedSet.has(item.id));
    const unlockedPets = petItems.filter((item) => unlockedSet.has(item.id));
    const pickHead = unlockedHeads[Math.floor(Math.random() * unlockedHeads.length)]?.value ?? 'straw-hat';
    const pickShirt = unlockedShirts[Math.floor(Math.random() * unlockedShirts.length)]?.value ?? '#334b78';
    const pickPet = unlockedPets[Math.floor(Math.random() * unlockedPets.length)]?.value ?? 'rabbit';
    setAppearance({
      headwear: isHeadwearValue(pickHead) ? pickHead : 'straw-hat',
      shirtColor: pickShirt,
      pet: isPetValue(pickPet) ? pickPet : 'rabbit',
    });
  };

  const copySaveCode = async () => {
    try {
      const code = exportSaveCode();
      await navigator.clipboard.writeText(code);
      setSaveNotice('✅ 已複製存檔代碼到剪貼簿！');
    } catch {
      setSaveInput(exportSaveCode());
      setSaveNotice('📋 已將存檔代碼顯示在下方欄位，請手動全選複製。');
    }
  };

  const applySaveCode = () => {
    if (!saveInput.trim()) return;
    try {
      importProgress(saveInput);
      setSaveNotice('🎉 存檔代碼匯入成功！進度與裝扮已還原。');
      setSaveInput('');
    } catch {
      setSaveNotice('❌ 存檔代碼格式無效，請確認完整貼上。');
    }
  };

  return <main className="home-shell">
    {lastUnlocked && <div className="unlock-toast" role="status">
      <span>🎉 獲得新裝扮配件：<strong>{lastUnlocked}</strong>！</span>
      <div>
        <button className="unlock-toast-btn" onClick={() => { clearLastUnlocked(); setCustomizerOpen(true); }}>立即換裝</button>
        <button className="unlock-toast-close" onClick={clearLastUnlocked} aria-label="關閉通知">×</button>
      </div>
    </div>}

    <header className={`world-header ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      <div className="passport-hud">
        <div className="passport-avatar">🧭</div>
        <div className="passport-main"><strong>冒險者護照 <span>Lv.{level} · {title}</span></strong>
          <div className="passport-stats"><span>🔥 連續 {daily.streak} 天</span><span>🪙 {progress.coins} 金幣</span><span>🏝️ 制霸 {litIslands} / 14</span></div>
          <div className="passport-actions">
            <button className="passport-daily-button" onClick={() => { select('particle-island'); openDaily(); }}>🧴 今日漂流瓶{!bottleAvailable && ' · 已領取'}</button>
            <button className="customizer-open-button" onClick={() => setCustomizerOpen(true)}>👕 裝扮小人 ({progress.unlockedCosmetics.length}/{COSMETIC_ITEMS.length})</button>
            <button className="portal-hud-button" onClick={() => setPortalOpen(true)}>⚡ 群島傳送門</button>
            <button className="customizer-open-button" onClick={() => setStampOpen(true)}>📖 觀光手冊 ({visitedSpotIds.length}/42)</button>
          </div>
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
        {flat ? <div className="flat-island-grid">{islands.map((island) => <button className="panel flat-island-card" key={island.id} onClick={() => select(island.id)}>{island.name}<small>{island.landmarkName} · {seasonIcon[island.season]}</small><p>{island.subtitle}</p></button>)}</div> : <Canvas shadows dpr={mobile ? [1, 1] : [1, 1.35]} gl={{ alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' }} camera={{ position: mobile ? [0, 72, 200] : [0, 62, 180], fov: mobile ? 50 : 48 }}>
          <WorldScene pick={select} focus={focus} selectedIslandId={selected} theme={theme} autoCruise={cruise} onManualControl={() => { setFocus(null); setFollowTraveler(false); }} onCruiseChange={setCruise} completionByIsland={completionByIsland} dailyBottleVisible={bottleAvailable} onOpenBottle={openDaily} onOpenPortal={() => setPortalOpen(true)} visitedSpotIds={visitedSpotIds} onVisitSpot={handleVisitSpot} onNpcMessage={setNpcMessage} appearance={appearance} modalOpen={dailyOpen || customizerOpen || portalOpen || stampOpen} followTraveler={followTraveler} mobile={mobile} virtualDirection={virtualDirection} />
        </Canvas>}
        {mobile && !flat && !dailyOpen && !customizerOpen && !portalOpen && !stampOpen && <div className="mobile-dpad" aria-label="冒險者方向控制">
          <button aria-label="向上" onPointerDown={() => setVirtualDirection('w')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>↑</button>
          <button aria-label="向左" onPointerDown={() => setVirtualDirection('a')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>←</button>
          <button aria-label="向下" onPointerDown={() => setVirtualDirection('s')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>↓</button>
          <button aria-label="向右" onPointerDown={() => setVirtualDirection('d')} onPointerUp={() => setVirtualDirection(null)} onPointerCancel={() => setVirtualDirection(null)} onPointerLeave={() => setVirtualDirection(null)}>→</button>
        </div>}
      </section>
      {current && <aside className="panel island-preview"><button className="preview-close" aria-label="關閉島嶼預覽" onClick={() => setSelected('')}>×</button><p className="eyebrow">{current.prefecture} · {current.landmarkName}</p><h2>{current.name}</h2><p>{current.description}</p><div className="preview-spots">{current.spots.map((s) => <span key={s.id} className={`preview-spot-chip ${visitedSpotIds.includes(s.id) ? 'done' : ''}`}>{visitedSpotIds.includes(s.id) ? '✅' : '📍'} {s.name}</span>)}</div><p>{current.region === 'foundation' ? '基礎根基群島' : '語意與痛點群島'} · {completionByIsland[current.id] ?? 0}% 已點亮</p><Link href={`/island/${current.id}`}><button className="panel">登島學習 →</button></Link></aside>}
    </div>
    <h2>基礎根基群島</h2><div className="island-link-list">{islands.filter((island) => island.region === 'foundation').map((island) => <Link key={island.id} className="tag" href={`/island/${island.id}`}>{island.name}</Link>)}</div>
    <h2>語意與痛點群島</h2><div className="island-link-list">{islands.filter((island) => island.region === 'semantic').map((island) => <Link key={island.id} className="tag" href={`/island/${island.id}`}>{island.name}</Link>)}</div>

    {spotToast && <div className="unlock-toast" style={{ bottom: lastUnlocked ? 82 : 20 }} role="status">
      <span>{spotToast}</span>
      <div>
        <button className="unlock-toast-btn" onClick={() => { setSpotToast(''); setStampOpen(true); }}>查看手冊</button>
        <button className="unlock-toast-close" onClick={() => setSpotToast('')} aria-label="關閉通知">×</button>
      </div>
    </div>}

    {stampOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setStampOpen(false)}>
      <section className="portal-modal panel" role="dialog" aria-modal="true" aria-labelledby="stamp-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setStampOpen(false)} aria-label="關閉">×</button>
        <p className="eyebrow">JAPAN SIGHTSEEING PASSPORT · {visitedSpotIds.length} / 42 景點</p>
        <h2 id="stamp-title">📖 日本縣市觀光集章手冊</h2>
        <p className="section-hint">在 3D 群島漫遊走近發光景點光圈（或直接點擊景點），即可打卡獲得 +10 金幣與紀念印章！</p>
        <div className="stamp-pref-list">
          {islands.map((island) => (
            <div key={island.id} className="stamp-pref-card">
              <div className="stamp-pref-head">
                <strong>{seasonIcon[island.season]} {island.prefecture} — {island.name}</strong>
                <button type="button" className="tag" onClick={() => { setStampOpen(false); select(island.id); }}>⚡ 前往</button>
              </div>
              <div className="stamp-spots-grid">
                {island.spots.map((spot) => {
                  const done = visitedSpotIds.includes(spot.id);
                  return <div key={spot.id} className={`stamp-spot-item ${done ? 'visited' : ''}`}>
                    <span>{done ? '✅' : '⬜'} <strong>{spot.name}</strong></span>
                    <small>{spot.description}</small>
                  </div>;
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>}

    {portalOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setPortalOpen(false)}>
      <section className="portal-modal panel" role="dialog" aria-modal="true" aria-labelledby="portal-title" onClick={(event) => event.stopPropagation()}>
        <button className="daily-modal-close" onClick={() => setPortalOpen(false)} aria-label="關閉">×</button>
        <p className="eyebrow">FAST TRAVEL PORTAL</p>
        <h2 id="portal-title">⚡ 群島快速傳送門</h2>
        <p className="section-hint">選擇任一座島嶼，立即伴隨藍光傳送特效瞬移至該島嶼廣場並切換相機視角。</p>
        <div className="portal-grid">
          {islands.map((island) => {
            const pct = completionByIsland[island.id] ?? 0;
            const active = selected === island.id;
            return <button key={island.id} className={`portal-island-btn ${active ? 'active' : ''}`} onClick={() => { setPortalOpen(false); select(island.id); }}>
              <div className="portal-island-top">
                <span className="portal-season">{seasonIcon[island.season]}</span>
                <strong>{island.name}</strong>
                <span className="portal-pct">{pct}%</span>
              </div>
              <small>{island.landmarkName}</small>
              <div className="portal-bar"><i style={{ width: `${pct}%` }} /></div>
            </button>;
          })}
        </div>
      </section>
    </div>}

    {dailyOpen && <div className="daily-modal-backdrop" role="presentation" onClick={() => setDailyOpen(false)}><section className="daily-modal panel" role="dialog" aria-modal="true" aria-labelledby="daily-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={() => setDailyOpen(false)} aria-label="關閉">×</button><p className="eyebrow">{today} · 每日限定</p><h2 id="daily-title">🧴 今日漂流瓶：N1/N2 一題挑戰</h2><p className="daily-prompt">{question.prompt}</p>
      <div className="daily-options">{deterministicShuffle(question.options, today || localDate()).map((option) => <button key={option} className={`daily-option ${dailyAnswer === option ? (option === question.answer ? 'correct' : 'wrong') : ''}`} disabled={daily.claimedDate === today} onClick={() => answerDaily(option)}>{option}</button>)}</div>
      {dailyFeedback && <p className={`daily-feedback ${dailyAnswer === question.answer ? 'success' : ''}`}>{dailyFeedback}</p>}
      <p className="daily-reward-note">答對可收集紀念章、獲得 50 EXP ＋ 50 金幣，並自動解鎖一件稀有裝扮配件！已收集 {daily.stamps} 枚。</p>
    </section></div>}

    {customizerOpen && <div className="daily-modal-backdrop customizer-backdrop" role="presentation" onClick={() => setCustomizerOpen(false)}><section className="customizer-modal panel" role="dialog" aria-modal="true" aria-labelledby="customizer-title" onClick={(event) => event.stopPropagation()}>
      <button className="daily-modal-close" onClick={() => setCustomizerOpen(false)} aria-label="關閉">×</button><p className="eyebrow">ADVENTURER STUDIO · 免登入自動存檔</p><h2 id="customizer-title">👕 裝扮小人與收藏櫃</h2>
      <div className="customizer-preview"><span>🧑🏻‍🌾</span><b>預覽已即時套用於 3D 地圖 · 🪙 {progress.coins} 金幣</b>{appearance.pet !== 'none' && <i>{appearance.pet === 'shiba' ? '🐕' : appearance.pet === 'rabbit' ? '🐇' : appearance.pet === 'kitsune' ? '🦊' : '🕊️'}</i>}</div>

      <fieldset><legend>頭飾／髮型（答對 3 題或制霸島嶼解鎖）</legend>
        <div className="cosmetic-grid">{headwearItems.map((item) => {
          const unlocked = unlockedSet.has(item.id);
          const selectedItem = appearance.headwear === item.value;
          return <button key={item.id} disabled={!unlocked} title={item.unlockHint} className={`cosmetic-chip ${selectedItem ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`} onClick={() => isHeadwearValue(item.value) && setAppearance({ ...appearance, headwear: item.value })}>
            <span>{unlocked ? item.icon : '🔒'} {item.label}</span>
            {!unlocked && <small>{item.unlockHint}</small>}
          </button>;
        })}</div>
      </fieldset>

      <fieldset><legend>上衣配色</legend><div className="shirt-swatches">{shirtItems.map((item) => {
        const unlocked = unlockedSet.has(item.id);
        return <button key={item.id} disabled={!unlocked} title={item.unlockHint} className={`shirt-swatch ${appearance.shirtColor === item.value ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`} onClick={() => setAppearance({ ...appearance, shirtColor: item.value })}><i style={{ background: item.value }} />{unlocked ? item.label : `🔒 ${item.label}`}</button>;
      })}</div></fieldset>

      <fieldset><legend>隨身小跟班</legend>
        <div className="cosmetic-grid">{petItems.map((item) => {
          const unlocked = unlockedSet.has(item.id);
          const selectedItem = appearance.pet === item.value;
          return <button key={item.id} disabled={!unlocked} title={item.unlockHint} className={`cosmetic-chip ${selectedItem ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`} onClick={() => isPetValue(item.value) && setAppearance({ ...appearance, pet: item.value })}>
            <span>{unlocked ? item.icon : '🔒'} {item.label}</span>
            {!unlocked && <small>{item.unlockHint}</small>}
          </button>;
        })}</div>
      </fieldset>

      <div className="savecode-box">
        <div className="savecode-actions">
          <button type="button" className="tag" onClick={copySaveCode}>📋 複製存檔代碼</button>
          <input value={saveInput} onChange={(e) => setSaveInput(e.target.value)} placeholder="貼上 JLI1-... 存檔代碼還原進度" aria-label="存檔代碼" />
          <button type="button" className="tag" onClick={applySaveCode}>📥 匯入</button>
        </div>
        {saveNotice && <p className="savecode-notice">{saveNotice}</p>}
      </div>

      <div className="customizer-footer"><button className="random-outfit-button" onClick={randomOutfit}>🎲 隨機搭配（已解鎖）</button><button className="customizer-done-button" onClick={() => setCustomizerOpen(false)}>完成</button></div>
    </section></div>}
  </main>;
}
