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
import FillInQuiz from '../../../components/quiz/FillInQuiz';
import GrammarCard from '../../../components/island/GrammarCard';
import KanaChart from '../../../components/island/KanaChart';
import GlobalTrial from '../../../components/quiz/GlobalTrial';
import ShopModal from '../../../components/shop/ShopModal';
import VerbKarutaGame from '../../../components/games/VerbKarutaGame';
import { findIslandShop } from '../../../data/islandShops';
import verbKarutaData from '../../../data/verbKarutaData';
import { isHeadwearValue, isOutfitValue } from '../../../data/cosmetics';
import { deterministicShuffle } from '../../../utils/shuffle';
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

function parseQuestionParts(raw: string) {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  let titleTag = '';
  let zhHint = '';
  let contextHint = '';
  let instruction = '';
  const jaLines: string[] = [];
  let expectJaNext = false;

  for (const line of lines) {
    if (line.startsWith('【') && line.endsWith('】')) {
      titleTag = line;
    } else if (line.startsWith('中文句意：') || line.startsWith('中文提示：')) {
      zhHint = line.replace(/^中文(句意|提示)：/, '');
    } else if (line.startsWith('情境：') || line.startsWith('日文語境：')) {
      contextHint = line.replace(/^(情境|日文語境)：/, '');
    } else if (line === '日文克漏句：') {
      expectJaNext = true;
    } else if (line.startsWith('請選出') || line.startsWith('請填入') || line.startsWith('請注意') || line.startsWith('請輸入')) {
      instruction = line;
    } else if (expectJaNext) {
      jaLines.push(line);
      expectJaNext = false;
    } else {
      jaLines.push(line);
    }
  }

  return {
    titleTag,
    zhHint,
    contextHint,
    jaSentence: jaLines.join('\n'),
    instruction,
  };
}

export default function IslandPage() {
  const { islandId } = useParams<{ islandId: string }>();
  const island = islands.find((x) => x.id === islandId);
  const [tab, setTab] = useState<'learn' | 'quiz' | 'karuta'>('learn');
  const [level, setLevel] = useState('all');
  const [pickedOption, setPickedOption] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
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

  const answer = (q: QuizItem, ok: boolean, chosen?: string) => {
    if (chosen) setPickedOption((prev) => ({ ...prev, [q.id]: chosen }));
    setFeedback((prev) => ({
      ...prev,
      [q.id]: {
        ok,
        text: ok ? q.explanation : `正解：${q.correctAnswers.join('／')}\n${q.explanation}`,
      },
    }));
    markQuiz(q.id, ok, islandId);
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
      {islandId === 'kana-island' && <KanaChart />}
      <div className="level-filters">
        {[['all', '全部程度'], ['base', '基礎 N5–N4'], ['mid', '進階 N3–N2'], ['N1', '衝刺 N1']].map(([v, t]) =>
          <button className={level === v ? 'level-filter active' : 'level-filter'} key={v} onClick={() => setLevel(v)}>{t}</button>
        )}
      </div>

      <section className="comparison-section">
        <h2>同島語氣光譜比較</h2>
        <p className="section-hint">由基礎到進階並列比較，掌握句型之間的差異。</p>
        <div className="comparison-scroll">
          <table className="comparison-table">
            <thead><tr><th>句型</th><th>級別</th><th>語氣標籤</th><th>差異重點</th></tr></thead>
            <tbody>{visible.map((g) => <tr key={g.id}>
              <td><a href={`#${g.id}`}>{g.pattern}</a></td>
              <td><span className={`jlpt-badge jlpt-${g.jlptLevel.toLowerCase()}`}>{g.jlptLevel}</span></td>
              <td>{g.nuanceTags.map((t) => <span className="nuance-chip" key={t}>{t}</span>)}</td>
              <td>{g.comparisonNote}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="knowledge-section">
        <h2>句型知識卡 <span className="count-pill">{visible.length}</span></h2>
        {visible.map((g) => <GrammarCard key={g.id} grammar={g} islands={islands} allGrammar={allGrammarItems} />)}
      </section>
    </>}

    {tab === 'quiz' && <>
      {islandId === 'n1-challenge-island' && <GlobalTrial />}
      <section className="quiz-section">
        <div className="quiz-header-row">
          <h2>實戰隨堂測驗 <span className="count-pill">{masteredCount} / {quizzes.length} 已掌握</span></h2>
          <p className="section-hint">每答對 3 題自動解鎖稀有裝扮配件；制霸整座島可獲得富士山皇冠！</p>
        </div>

        {quizzes.map((q, i) => {
          const parts = parseQuestionParts(q.question);
          const fb = feedback[q.id];
          const done = progress.completedQuizIds.includes(q.id);
          return <article className={`quiz-card ${done ? 'quiz-done' : ''}`} key={q.id}>
            <div className="quiz-card-top">
              <span className="quiz-number">QUESTION {i + 1} · {q.jlptLevel}</span>
              {done && <span className="quiz-mastered-pill">✓ 已掌握</span>}
            </div>

            <div className="quiz-meta-pills">
              {parts.contextHint && <span className="quiz-pill context">🎭 {parts.contextHint}</span>}
              {parts.zhHint && <span className="quiz-pill zh">💬 {parts.zhHint}</span>}
            </div>

            {parts.jaSentence && <div className="quiz-ja-sentence">{parts.jaSentence}</div>}
            {parts.instruction && <p className="quiz-instruction">{parts.instruction}</p>}

            {q.type === 'fill-in' ? (
              <FillInQuiz quiz={q} onAnswer={(ok) => answer(q, ok)} />
            ) : (
              <>
                <div className="quiz-options">
                  {deterministicShuffle(q.options ?? [], q.id).map((o, j) => {
                    const isPicked = pickedOption[q.id] === o;
                    const isRight = q.correctAnswers.includes(o);
                    const cls = fb
                      ? isRight
                        ? 'quiz-option is-correct'
                        : isPicked
                          ? 'quiz-option is-wrong'
                          : 'quiz-option'
                      : 'quiz-option';
                    return <button key={o} className={cls} onClick={() => answer(q, isRight, o)}>
                      <span className="opt-letter">{String.fromCharCode(65 + j)}</span>
                      <span className="opt-text">{o}</span>
                    </button>;
                  })}
                </div>
                {fb && <div className={`quiz-feedback ${fb.ok ? 'correct' : 'incorrect'}`}>
                  <strong>{fb.ok ? '⭕ 答對了！' : '❌ 再確認一下！'}</strong>
                  <p>{fb.text}</p>
                </div>}
              </>
            )}
          </article>;
        })}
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
                  <strong>{verb.dictionary}</strong>
                  <span>{verb.reading}</span>
                  <em>{verb.groupLabel}</em>
                </header>
                <p className="verb-library-meaning">{verb.meaningZh}｜{verb.scenarioZh}</p>
                <dl>
                  <div><dt>ます</dt><dd>{verb.forms.polite}</dd></div>
                  <div><dt>て</dt><dd>{verb.forms.te}</dd></div>
                  <div><dt>た</dt><dd>{verb.forms.ta}</dd></div>
                  <div><dt>ない</dt><dd>{verb.forms.nai}</dd></div>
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
