'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { islands } from '../../../data/islands';
import type { GrammarItem, QuizItem } from '../../../types';
import { useProgress } from '../../../hooks/useProgress';
import kana from '../../../data/grammars/kana-island';
import particle from '../../../data/grammars/particle-island';
import verb from '../../../data/grammars/verb-island';
import adjective from '../../../data/grammars/adjective-island';
import reason from '../../../data/grammars/reason-island';
import contrast from '../../../data/grammars/contrast-island';
import time from '../../../data/grammars/time-island';
import condition from '../../../data/grammars/condition-island';
import conjecture from '../../../data/grammars/conjecture-island';
import extent from '../../../data/grammars/extent-island';
import voice from '../../../data/grammars/voice-island';
import onoma from '../../../data/grammars/onomatopoeia-island';
import keigo from '../../../data/grammars/keigo-island';
import challenge from '../../../data/grammars/n1-challenge-island';
import qkana from '../../../data/quizzes/kana-island';
import qparticle from '../../../data/quizzes/particle-island';
import qverb from '../../../data/quizzes/verb-island';
import qadjective from '../../../data/quizzes/adjective-island';
import qreason from '../../../data/quizzes/reason-island';
import qcontrast from '../../../data/quizzes/contrast-island';
import qtime from '../../../data/quizzes/time-island';
import qcondition from '../../../data/quizzes/condition-island';
import qconjecture from '../../../data/quizzes/conjecture-island';
import qextent from '../../../data/quizzes/extent-island';
import qvoice from '../../../data/quizzes/voice-island';
import qonoma from '../../../data/quizzes/onomatopoeia-island';
import qkeigo from '../../../data/quizzes/keigo-island';
import qchallenge from '../../../data/quizzes/n1-challenge-island';
import QuizFlashcard from '../../../components/quiz/QuizFlashcard';
import GrammarCard from '../../../components/island/GrammarCard';
import ComparisonTable from '../../../components/island/ComparisonTable';
import KanaChart from '../../../components/island/KanaChart';
import GlobalTrial from '../../../components/quiz/GlobalTrial';
import ShopModal from '../../../components/shop/ShopModal';
import VerbKarutaGame from '../../../components/games/VerbKarutaGame';
import VerbWarmupGuide from '../../../components/islands/verb-dojo/VerbWarmupGuide';
import { findIslandShop } from '../../../data/islandShops';
import verbKarutaData from '../../../data/verbKarutaData';
import { isHeadwearValue, isOutfitValue } from '../../../data/cosmetics';
import dynamic from 'next/dynamic';

// 地理島自帶 3D 場景（three.js）；以動態載入避免其他 16 座島嶼一起下載 three bundle。
const GeographyIslandPage = dynamic(
  () => import('../../../components/islands/japan-geography/GeographyIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入日本地理觀光島…</p></main> },
);

// 神社與御朱印島同樣自帶 three.js 參道場景，沿用同一套動態載入策略。
const ShrineIslandPage = dynamic(
  () => import('../../../components/islands/shrine-goshuin/ShrineIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入神社與御朱印島…</p></main> },
);

// 和風職人體驗島（傳統工藝）也自帶 three.js 工坊場景，同樣以 ssr:false 動態載入。
const CraftsIslandPage = dynamic(
  () => import('../../../components/islands/traditional-crafts/CraftsIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>正在載入和風職人體驗島…</p></main> },
);

// 動詞島的 3D 紙飛機靶場同樣使用 three.js，只有進入動詞島教學區才載入。
const VerbDojoTargetGame = dynamic(
  () => import('../../../components/islands/verb-dojo/VerbDojoTargetGame'),
  { ssr: false, loading: () => <section className="verb-dojo-section"><p>正在載入 3D 動詞靶場…</p></section> },
);

const grammarByIsland: Record<string, GrammarItem[]> = {
  'kana-island': kana.grammars, 'particle-island': particle.grammars, 'verb-island': verb.grammars, 'adjective-island': adjective.grammars,
  'reason-island': reason.grammars, 'contrast-island': contrast.grammars, 'time-island': time.grammars, 'condition-island': condition.grammars,
  'conjecture-island': conjecture.grammars, 'extent-island': extent.grammars, 'voice-island': voice.grammars, 'onomatopoeia-island': onoma.grammars,
  'keigo-island': keigo.grammars, 'n1-challenge-island': challenge.grammars,
};

const quizzesByIsland: Record<string, QuizItem[]> = {
  'kana-island': qkana.quizzes, 'particle-island': qparticle.quizzes, 'verb-island': qverb.quizzes, 'adjective-island': qadjective.quizzes,
  'reason-island': qreason.quizzes, 'contrast-island': qcontrast.quizzes, 'time-island': qtime.quizzes, 'condition-island': qcondition.quizzes,
  'conjecture-island': qconjecture.quizzes, 'extent-island': qextent.quizzes, 'voice-island': qvoice.quizzes, 'onomatopoeia-island': qonoma.quizzes,
  'keigo-island': qkeigo.quizzes, 'n1-challenge-island': qchallenge.quizzes,
};

const allGrammarItems = Object.values(grammarByIsland).flat();

export default function IslandPage() {
  const { islandId } = useParams<{ islandId: string }>();
  const island = islands.find((x) => x.id === islandId);
  const [tab, setTab] = useState<'learn' | 'quiz' | 'karuta'>('learn');
  const [level, setLevel] = useState('all');
  const {
    progress,
    lastUnlocked,
    clearLastUnlocked,
    markQuiz,
    setAppearance,
    purchaseCosmetic,
    purchaseSouvenir,
    addCoins,
  } = useProgress();
  const [shopOpen, setShopOpen] = useState(false);
  const [visibleVerbCount, setVisibleVerbCount] = useState(24);
  const shop = findIslandShop(islandId);
  const unlockedSet = new Set(progress.unlockedCosmetics);

  const grammars = (grammarByIsland[islandId] || []).filter((x) => x.islandId === islandId);
  const quizzes = (quizzesByIsland[islandId] || []).filter((x) => x.islandId === islandId);
  const visible = grammars.filter((g) => level === 'all' || (level === 'base' ? ['pre-jlpt', 'N5', 'N4'].includes(g.jlptLevel) : level === 'mid' ? ['N3', 'N2'].includes(g.jlptLevel) : g.jlptLevel === 'N1'));
  const masteredCount = quizzes.filter((q) => progress.completedQuizIds.includes(q.id)).length;

  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('jli-visited-islands') || '[]') as string[];
      if (!ids.includes(islandId)) localStorage.setItem('jli-visited-islands', JSON.stringify([...ids, islandId]));
    } catch { /* ignore */ }
  }, [islandId]);

  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    setLevel('all');
    setTab('learn');
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('grammar-highlight');
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [islandId]);

  const answer = (q: QuizItem, ok: boolean) => {
    markQuiz(q.id, ok, islandId);
  };

  const focusQuizCard = (targetIndex: number) => {
    const target = quizzes[targetIndex] ? document.getElementById(`quiz-card-${quizzes[targetIndex].id}`) : null;
    const fallback = document.getElementById('quiz-section');
    const element = target ?? fallback;
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    element.classList.add('flashcard-focus');
    window.setTimeout(() => element.classList.remove('flashcard-focus'), 1500);
  };

  const openKarutaDojo = () => {
    setTab('karuta');
    window.setTimeout(() => {
      document.getElementById('karuta-dojo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  if (!island) return <main className="island-page"><Link href="/">← 回地圖</Link><h1>找不到島嶼</h1></main>;

  // 文化島沿用既有動態路由，不建立平行的 /islands/* app tree（見 EXISTING_SYSTEM_AUDIT.md §2）。
  if (islandId === 'japan-geography') return <GeographyIslandPage island={island} />;
  if (islandId === 'shrine-goshuin') return <ShrineIslandPage island={island} />;
  if (islandId === 'traditional-crafts') return <CraftsIslandPage island={island} />;

  const isKarutaMode = islandId === 'verb-island' && tab === 'karuta';

  return <main className={`island-page ${isKarutaMode ? 'karuta-mode' : ''}`}>
    {lastUnlocked && <div className="unlock-toast" role="status">
      <span>🎉 獲得新裝扮配件：<strong>{lastUnlocked}</strong>！（已自動儲存）</span>
      <div>
        <Link href="/" className="unlock-toast-btn" onClick={clearLastUnlocked}>回地圖換裝</Link>
        <button className="unlock-toast-close" onClick={clearLastUnlocked} aria-label="關閉通知">×</button>
      </div>
    </div>}

    <Link href="/" className="back-link">← 返回群島地圖</Link>

    <header className="island-heading">
      <p className="eyebrow">{island.region.toUpperCase()} ARCHIPELAGO · {island.landmarkName}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      {shop && <button type="button" className="preview-shop-button" onClick={() => setShopOpen(true)}>🏪 逛當地名產店 · {shop.shopName}</button>}
    </header>

    <nav className="island-tabs" aria-label="島嶼模式切換">
      <button type="button" className={`island-tab ${tab === 'learn' ? 'active' : ''}`} onClick={() => setTab('learn')}>
        📖 文法圖鑑與比較（教學區）
        <span className="tab-badge">{grammars.length} 條</span>
      </button>
      <button type="button" className={`island-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
        🎯 實戰隨堂測驗（挑戰區）
        <span className="tab-badge">{masteredCount}/{quizzes.length}</span>
      </button>
      {islandId === 'verb-island' && <button type="button" className={`island-tab ${tab === 'karuta' ? 'active' : ''}`} onClick={() => setTab('karuta')}>
        🎴 歌牌道場（動詞變形搶牌）
        <span className="tab-badge">10 題</span>
      </button>}
    </nav>

    {tab === 'learn' && <>
      {islandId === 'verb-island' && <>
        <VerbWarmupGuide />
        <VerbDojoTargetGame onEarnCoins={addCoins} onGoKaruta={openKarutaDojo} />
      </>}
      {islandId === 'kana-island' && <KanaChart />}
      <div className="level-filters">
        {[['all', '全部程度'], ['base', '基礎 N5–N4'], ['mid', '進階 N3–N2'], ['N1', '衝刺 N1']].map(([v, t]) =>
          <button className={level === v ? 'level-filter active' : 'level-filter'} key={v} onClick={() => setLevel(v)}>{t}</button>
        )}
      </div>

      <ComparisonTable grammars={visible} />

      <section className="knowledge-section">
        <h2>句型知識卡 <span className="count-pill">{visible.length}</span></h2>
        {visible.map((g) => <GrammarCard key={g.id} grammar={g} islands={islands} allGrammar={allGrammarItems} />)}
      </section>
    </>}

    {tab === 'quiz' && <>
      {islandId === 'n1-challenge-island' && <GlobalTrial />}
      <section className="quiz-section" id="quiz-section">
        <div className="quiz-header-row">
          <div>
            <h2>實戰隨堂測驗 <span className="count-pill">{masteredCount} / {quizzes.length} 已掌握</span></h2>
            <p className="section-hint">和風字卡挑戰：答對會蓋上朱紅印章，答錯會翻到背面複習。每答對 3 題自動解鎖稀有裝扮配件；制霸整座島可獲得富士山皇冠！</p>
          </div>
          <div className="flashcard-deck-meter" aria-hidden="true">
            <span style={{ width: `${quizzes.length ? (masteredCount / quizzes.length) * 100 : 0}%` }} />
          </div>
        </div>

        {quizzes.map((q, i) => <QuizFlashcard
          key={q.id}
          quiz={q}
          index={i}
          total={quizzes.length}
          mastered={progress.completedQuizIds.includes(q.id)}
          onAnswer={(ok) => answer(q, ok)}
          onNext={() => focusQuizCard(i + 1)}
          nextLabel={i + 1 >= quizzes.length ? '回到本島測驗開頭' : '下一張字卡'}
          backNextLabel={i + 1 >= quizzes.length ? '回到本島測驗開頭' : '記住了，下一張'}
        />)}
      </section>
    </>}

    {tab === 'karuta' && islandId === 'verb-island' && <VerbKarutaGame onEarnCoins={addCoins} />}

      {islandId === 'verb-island' && tab !== 'karuta' && (
        <details className="verb-library panel">
          <summary>📚 動詞活用資料庫（{verbKarutaData.length} 組・由開源資料轉換）</summary>
          <p className="verb-library-hint">資料來源：jkindrix/japanese-language-data（MIT License）。每張卡含辭書形、動詞類別、ます形／て形／た形／ない形與情境記憶句，可作為歌牌道場的練習底稿。</p>
          <div className="verb-library-grid">
            {verbKarutaData.slice(0, visibleVerbCount).map((verb) => (
              <article key={verb.id} className="verb-library-card">
                <header>
                  <strong lang="ja" className="font-jp">{verb.dictionary}</strong>
                  <span lang="ja" className="font-jp">{verb.reading}</span>
                  <em>{verb.groupLabel}</em>
                </header>
                <p className="verb-library-meaning">{verb.meaningZh}｜{verb.scenarioZh}</p>
                <dl>
                  <div><dt>ます</dt><dd lang="ja" className="font-jp">{verb.forms.polite}</dd></div>
                  <div><dt>て</dt><dd lang="ja" className="font-jp">{verb.forms.te}</dd></div>
                  <div><dt>た</dt><dd lang="ja" className="font-jp">{verb.forms.ta}</dd></div>
                  <div><dt>ない</dt><dd lang="ja" className="font-jp">{verb.forms.nai}</dd></div>
                </dl>
                <p className="verb-library-mnemonic">{verb.mnemonic}</p>
              </article>
            ))}
          </div>
          {visibleVerbCount < verbKarutaData.length && (
            <button type="button" className="verb-library-more" onClick={() => setVisibleVerbCount((count) => count + 24)}>
              顯示更多（尚有 {verbKarutaData.length - visibleVerbCount} 組）
            </button>
          )}
        </details>
      )}
    <ShopModal
      shop={shopOpen ? shop ?? null : null}
      coins={progress.coins}
      unlockedSet={unlockedSet}
      purchasedSouvenirIds={progress.purchasedSouvenirIds ?? []}
      onClose={() => setShopOpen(false)}
      onBuyCosmetic={purchaseCosmetic}
      onBuySouvenir={purchaseSouvenir}
      onEquip={(kind, value) => {
        if (kind === 'headwear' && isHeadwearValue(value)) setAppearance({ ...progress.appearance, headwear: value });
        if (kind === 'outfit' && isOutfitValue(value)) setAppearance({ ...progress.appearance, outfit: value });
      }}
    />
  </main>;
}
