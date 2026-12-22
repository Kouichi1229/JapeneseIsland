'use client';

import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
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
import { GameIcon } from '../../../components/ui/GameIcons';
import GrammarCard, { GrammarLandscapeCard } from '../../../components/island/GrammarCard';
import ComparisonTable from '../../../components/island/ComparisonTable';
import KanaChart from '../../../components/island/KanaChart';
import KanaWritingPractice from '../../../components/island/KanaWritingPractice';
import GlobalTrial from '../../../components/quiz/GlobalTrial';
import ShopModal from '../../../components/shop/ShopModal';
import VerbKarutaGame from '../../../components/games/VerbKarutaGame';
import ParticleGame from '../../../components/islands/particle-game/ParticleGame';
import VerbWarmupGuide from '../../../components/islands/verb-dojo/VerbWarmupGuide';
import { findIslandShop } from '../../../data/islandShops';
import verbKarutaData from '../../../data/verbKarutaData';
import { isHeadwearValue, isOutfitValue } from '../../../data/cosmetics';
import { useLandscapeViewport } from '../../../hooks/useLandscapeViewport';
import { deterministicShuffle } from '../../../utils/shuffle';
import { parseQuizQuestion, splitExplanation } from '../../../utils/quizQuestion';
import { playKarutaMiss, playStampSound, playUiClick } from '../../../utils/soundEffects';
import dynamic from 'next/dynamic';
import { useI18n } from '../../../i18n';
import { localizeIsland, localizeIslands } from '../../../i18n/localize';
import { vocabMeaning } from '../../../i18n/sourceMeanings';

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

// 沖繩旅行島自帶 three.js 街景與跟讀面板，施工中時只顯示站長檢查碼輸入。
const OkinawaIslandPage = dynamic(
  () => import('../../../components/islands/okinawa/OkinawaIslandPage'),
  { ssr: false, loading: () => <main className="island-page"><p>Loading Okinawa Travel Island…</p></main> },
);

// 動詞島的 3D 紙飛機靶場同樣使用 three.js，只有進入動詞島教學區才載入。
const VerbDojoTargetGame = dynamic(
  () => import('../../../components/islands/verb-dojo/VerbDojoTargetGame'),
  { ssr: false, loading: () => <section className="verb-dojo-section"><p>正在載入 3D 動詞靶場…</p></section> },
);

// OpenJLPT 題庫含 526 個文法點，只有切到「文法題庫」分頁才載入，避免拖慢島嶼首屏。
const OpenJlptQuizPanel = dynamic(
  () => import('../../../components/island/OpenJlptQuizPanel'),
  { ssr: false, loading: () => <p className="island-ls-empty">正在載入 OpenJLPT 文法題庫…</p> },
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

const JLPT_TONE: Record<string, string> = { 'pre-jlpt': 'pre', N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };
const LANDSCAPE_LEVELS: [string, string][] = [['all', '全部程度'], ['base', '基礎 N5–N4'], ['mid', '進階 N3–N2'], ['N1', '衝刺 N1']];

interface LandscapeQuizCardProps {
  quiz: QuizItem;
  index: number;
  total: number;
  mastered: boolean;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
}

/** 手機橫向單屏測驗卡：左欄題目、右欄四選項，作答後在原位顯示解析。 */
function LandscapeQuizCard({ quiz, index, total, mastered, onAnswer, onNext }: LandscapeQuizCardProps) {
  const [phase, setPhase] = useState<'front' | 'correct' | 'wrong'>('front');
  const [selected, setSelected] = useState('');
  const [input, setInput] = useState('');
  const parts = useMemo(() => parseQuizQuestion(quiz.question), [quiz.question]);
  const explanation = useMemo(() => splitExplanation(quiz.explanation), [quiz.explanation]);
  const choices = useMemo(() => deterministicShuffle(quiz.options ?? [], quiz.id), [quiz.id, quiz.options]);
  const isFillIn = quiz.type === 'fill-in';

  useEffect(() => {
    setPhase('front');
    setSelected('');
    setInput('');
  }, [quiz.id]);

  const finish = (ok: boolean, chosen: string) => {
    if (phase !== 'front') return;
    setSelected(chosen);
    setPhase(ok ? 'correct' : 'wrong');
    if (ok) playStampSound();
    else playKarutaMiss();
    onAnswer(ok);
  };

  const submitFillIn = () => {
    if (!input.trim()) return;
    const ok = quiz.correctAnswers.some((answer) => answer.trim() === input.trim());
    finish(ok, input.trim());
  };

  return <article className={`landscape-quiz-card is-${phase}`}>
    <section className="lqc-panel lqc-question">
      <header className="lqc-head">
        <span className="lqc-index">測驗 {index + 1} / {total}</span>
        <span className={`jlpt-badge jlpt-${JLPT_TONE[quiz.jlptLevel]}`}>{quiz.jlptLevel}</span>
        {mastered && <span className="lqc-mastered inline-flex items-center gap-1"><GameIcon name="check" size={12} />已掌握</span>}
      </header>
      {parts.titleTag && <p lang="ja" className="font-jp lqc-title-tag">{parts.titleTag.replace(/[【】]/g, '')}</p>}
      {parts.contextHint && <p className="lqc-context"><GameIcon name="face" size={12} /> {parts.contextHint}</p>}
      {parts.jaSentence && <p lang="ja" className="font-jp lqc-sentence">{parts.jaSentence}</p>}
      {parts.zhHint && <p className="lqc-zh"><GameIcon name="face" size={12} /> {parts.zhHint}</p>}
      {parts.instruction && <p className="lqc-instruction">{parts.instruction}</p>}
    </section>

    <section className="lqc-panel lqc-choices">
      {isFillIn
        ? <form className="lqc-fill" onSubmit={(event) => { event.preventDefault(); submitFillIn(); }}>
          <label htmlFor={`lqc-input-${quiz.id}`}>請輸入答案</label>
          <input
            id={`lqc-input-${quiz.id}`}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={phase !== 'front'}
            autoComplete="off"
            lang="ja"
            className="font-jp"
          />
          <button type="submit" disabled={phase !== 'front' || !input.trim()}>送出答案</button>
        </form>
        : <div className="lqc-options">
          {choices.map((choice, optionIndex) => {
            const isAnswer = quiz.correctAnswers.includes(choice);
            const state = phase === 'front'
              ? ''
              : isAnswer
                ? 'is-correct'
                : choice === selected
                  ? 'is-wrong'
                  : 'is-muted';
            return <button
              key={`${choice}-${optionIndex}`}
              type="button"
              className={`lqc-option ${state}`}
              disabled={phase !== 'front'}
              onClick={() => finish(isAnswer, choice)}
            >
              <span className="lqc-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
              <span lang="ja" className="font-jp">{choice}</span>
            </button>;
          })}
        </div>}

      {phase !== 'front' && <div className={`lqc-feedback ${phase === 'correct' ? 'is-correct' : 'is-wrong'}`} role="status">
        <strong className="inline-flex items-center gap-1">{phase === 'correct' ? <><GameIcon name="check" size={13} /> 正解！</> : '再記一次，下次就會了。'}</strong>
        {isFillIn && phase === 'wrong' && <p>正確答案：<b lang="ja" className="font-jp">{quiz.correctAnswers.join('／')}</b></p>}
        <p>{explanation.lead || explanation.raw}</p>
        {(explanation.keyPoint || explanation.comparison) && <p>{explanation.keyPoint || explanation.comparison}</p>}
        <button type="button" onClick={onNext}>下一題 <GameIcon name="arrowRight" size={13} /></button>
      </div>}
    </section>
  </article>;
}

export default function IslandPage() {
  const { islandId } = useParams<{ islandId: string }>();
  const { t, locale } = useI18n();
  const baseIsland = islands.find((x) => x.id === islandId);
  const island = baseIsland ? localizeIsland(baseIsland, locale) : undefined;
  const localizedIslands = useMemo(() => localizeIslands(islands, locale), [locale]);
  const [tab, setTab] = useState<'learn' | 'quiz' | 'secret' | 'openjlpt' | 'karuta' | 'paper-plane' | 'particle-game' | 'kana-chart' | 'kana-practice'>('learn');
  const [practiceKana, setPracticeKana] = useState('あ');
  const [level, setLevel] = useState('all');
  const landscape = useLandscapeViewport();
  const [deckIndex, setDeckIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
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
    setDeckIndex((value) => Math.min(value, Math.max(0, visible.length - 1)));
  }, [visible.length]);

  useEffect(() => {
    setQuizIndex((value) => Math.min(value, Math.max(0, quizzes.length - 1)));
  }, [quizzes.length]);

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
    const targetIndex = grammars.findIndex((grammar) => grammar.id === id);
    if (targetIndex >= 0) setDeckIndex(targetIndex);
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

  if (!island) return <main className="island-page"><Link href="/">← {t('回地圖')}</Link><h1>{t('找不到島嶼')}</h1></main>;

  // 文化島沿用既有動態路由，不建立平行的 /islands/* app tree（見 EXISTING_SYSTEM_AUDIT.md §2）。
  if (islandId === 'japan-geography') return <GeographyIslandPage island={island} />;
  if (islandId === 'shrine-goshuin') return <ShrineIslandPage island={island} />;
  if (islandId === 'traditional-crafts') return <CraftsIslandPage island={island} />;
  if (islandId === 'okinawa-island') return <OkinawaIslandPage island={island} />;

  const isKarutaMode = islandId === 'verb-island' && tab === 'karuta';

  const changeDeck = (delta: number) => {
    if (!visible.length) return;
    playUiClick();
    setDeckIndex((value) => (value + delta + visible.length) % visible.length);
  };
  const changeQuiz = (delta: number) => {
    if (!quizzes.length) return;
    playUiClick();
    setQuizIndex((value) => (value + delta + quizzes.length) % quizzes.length);
  };
  const onSwipeStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    swipeStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onSwipeEnd = (event: TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
    if (tab === 'quiz') changeQuiz(dx < 0 ? 1 : -1);
    else changeDeck(dx < 0 ? 1 : -1);
  };

  if (landscape && isKarutaMode) {
    return <main className="island-page karuta-mode island-landscape-karuta">
      <div className="island-ls-karuta-bar">
        <button type="button" onClick={() => { playUiClick(); setTab('learn'); }}>← {t('返回句型字卡')}</button>
        <strong>{island.name}</strong>
        <Link href="/" className="inline-flex items-center gap-1"><GameIcon name="map" size={13} />{t('返回群島')}</Link>
      </div>
      <VerbKarutaGame onEarnCoins={addCoins} />
    </main>;
  }

  if (landscape) {
    const currentGrammar = visible[deckIndex];
    const currentQuiz = quizzes[quizIndex];
    return <main className="island-page island-landscape-mode">
      {lastUnlocked && <div className="unlock-toast" role="status">
        <span className="inline-flex items-center gap-1.5"><GameIcon name="sparkle" size={15} />{t('獲得新裝扮配件：')}<strong>{lastUnlocked}</strong>{t('！（已自動儲存）')}</span>
        <div>
          <Link href="/" className="unlock-toast-btn" onClick={clearLastUnlocked}>{t('回地圖換裝')}</Link>
          <button className="unlock-toast-close" onClick={clearLastUnlocked} aria-label="關閉通知">×</button>
        </div>
      </div>}

      <header className="island-ls-toolbar">
        <Link href="/" className="island-ls-back">← {t('返回島嶼')}</Link>
        <div className="island-ls-title">
          <strong>{island.name}</strong>
          <small>{island.landmarkName}</small>
        </div>
        {shop && <button type="button" className="island-ls-tool-button" onClick={() => setShopOpen(true)}><GameIcon name="shop" size={13} /> {t('名產店')}</button>}
        <div className="island-ls-tabs" role="tablist" aria-label={t('學習模式切換')}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'learn'}
            className={`island-ls-tab ${tab === 'learn' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('learn'); setDirectoryOpen(false); }}
          ><GameIcon name="book" size={13} /> 句型字卡 ({visible.length ? deckIndex + 1 : 0}/{visible.length})</button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quiz'}
            className={`island-ls-tab ${tab === 'quiz' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('quiz'); setDirectoryOpen(false); }}
          ><GameIcon name="pencil" size={13} /> 隨堂測驗 ({masteredCount}/{quizzes.length})</button>
          {islandId === 'verb-island' && <button type="button" role="tab" aria-selected={tab === 'secret'} className={`island-ls-tab ${tab === 'secret' ? 'active' : ''}`} onClick={() => { playUiClick(); setTab('secret'); setDirectoryOpen(false); }}><GameIcon name="sparkle" size={13} /> {t('變形秘笈')}</button>}
          {islandId === 'n1-challenge-island' && <button
            type="button"
            role="tab"
            aria-selected={tab === 'openjlpt'}
            className={`island-ls-tab ${tab === 'openjlpt' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('openjlpt'); setDirectoryOpen(false); }}
           ><GameIcon name="target" size={13} /> 文法題庫</button>}
          {islandId === 'particle-island' && <button
            type="button"
            role="tab"
            aria-selected={tab === 'particle-game'}
            className={`island-ls-tab ${tab === 'particle-game' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('particle-game'); setDirectoryOpen(false); }}
          ><GameIcon name="sparkle" size={13} /> 助詞小遊戲</button>}
          {islandId === 'kana-island' && <>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'kana-chart'}
              className={`island-ls-tab ${tab === 'kana-chart' ? 'active' : ''}`}
              onClick={() => { playUiClick(); setTab('kana-chart'); setDirectoryOpen(false); }}
            ><GameIcon name="book" size={13} /> 五十音總表</button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'kana-practice'}
              className={`island-ls-tab ${tab === 'kana-practice' ? 'active' : ''}`}
              onClick={() => { playUiClick(); setTab('kana-practice'); setDirectoryOpen(false); }}
            ><GameIcon name="pencil" size={13} /> 字帖練習</button>
          </>}
          {islandId === 'verb-island' && <button type="button" role="tab" aria-selected={tab === 'paper-plane'} className={`island-ls-tab ${tab === 'paper-plane' ? 'active' : ''}`} onClick={() => { playUiClick(); setTab('paper-plane'); setDirectoryOpen(false); }}><GameIcon name="sparkle" size={13} /> 紙飛機靶場</button>}
          {islandId === 'verb-island' && <button
            type="button"
            role="tab"
            aria-selected={tab === 'karuta'}
            className="island-ls-tab"
            onClick={() => { playUiClick(); setTab('karuta'); }}
          ><GameIcon name="ticket" size={13} /> 歌牌道場</button>}
        </div>
        <button
          type="button"
          className={`island-ls-tool-button island-ls-directory-toggle ${directoryOpen ? 'active' : ''}`}
          aria-expanded={directoryOpen}
          onClick={() => { playUiClick(); setDirectoryOpen((open) => !open); }}
        ><GameIcon name="bookmark" size={13} /> 文法目錄</button>
      </header>

      <section className="island-ls-stage" onTouchStart={onSwipeStart} onTouchEnd={onSwipeEnd}>
        {tab === 'learn' && (currentGrammar
          ? <GrammarLandscapeCard key={currentGrammar.id} grammar={currentGrammar} allGrammar={allGrammarItems} islands={islands} index={deckIndex} total={visible.length} />
          : <p className="island-ls-empty">目前程度沒有句型，請從「文法目錄」切換程度。</p>)}
        {tab === 'quiz' && (currentQuiz
          ? <LandscapeQuizCard
            key={currentQuiz.id}
            quiz={currentQuiz}
            index={quizIndex}
            total={quizzes.length}
            mastered={progress.completedQuizIds.includes(currentQuiz.id)}
            onAnswer={(ok) => answer(currentQuiz, ok)}
            onNext={() => changeQuiz(1)}
          />
          : <p className="island-ls-empty">這座島目前沒有隨堂測驗。</p>)}
        {tab === 'openjlpt' && islandId === 'n1-challenge-island' && <OpenJlptQuizPanel landscape />}
        {tab === 'secret' && islandId === 'verb-island' && <div className="paper-plane-stack secret-scroll"><VerbWarmupGuide /></div>}
        {tab === 'paper-plane' && islandId === 'verb-island' && <div className="paper-plane-stack"><p className="verb-library-hint">{t('推薦先玩紙飛機靶場練變形，再去歌牌道場搶牌。')}</p><VerbDojoTargetGame onEarnCoins={addCoins} onGoKaruta={openKarutaDojo} /></div>}
        {tab === 'particle-game' && islandId === 'particle-island' && <div className="pg-ls">
          <ParticleGame onEarnCoins={addCoins} />
        </div>}
        {tab === 'kana-chart' && <div className="kana-ls h-[calc(100dvh-56px)] overflow-hidden">
          <KanaChart landscape onRequestPractice={(kana) => { setPracticeKana(kana); setTab('kana-practice'); }} />
        </div>}
        {tab === 'kana-practice' && <div className="kana-ls h-[calc(100dvh-56px)] overflow-hidden">
          <KanaWritingPractice landscape kana={practiceKana} onSelectKana={setPracticeKana} />
        </div>}
      </section>

      {(tab === 'learn' || tab === 'quiz') && <footer className="island-ls-nav">
        <button type="button" onClick={() => (tab === 'quiz' ? changeQuiz(-1) : changeDeck(-1))} disabled={tab === 'quiz' ? quizzes.length < 2 : visible.length < 2}><GameIcon name="arrowLeft" size={13} /> 上一張</button>
        <span>{tab === 'quiz' ? `${quizzes.length ? quizIndex + 1 : 0} / ${quizzes.length}` : `${visible.length ? deckIndex + 1 : 0} / ${visible.length}`}</span>
        <button type="button" onClick={() => (tab === 'quiz' ? changeQuiz(1) : changeDeck(1))} disabled={tab === 'quiz' ? quizzes.length < 2 : visible.length < 2}>下一張 <GameIcon name="arrowRight" size={13} /></button>
      </footer>}

      {directoryOpen && <div className="island-ls-directory" role="dialog" aria-modal="true" aria-labelledby="island-ls-directory-title">
        <div className="island-ls-directory-card">
          <header>
            <h2 id="island-ls-directory-title" className="inline-flex items-center gap-2"><GameIcon name="bookmark" size={17} />文法目錄</h2>
            <button type="button" onClick={() => setDirectoryOpen(false)} aria-label="關閉文法目錄">×</button>
          </header>
          <div className="island-ls-levels" role="group" aria-label="程度篩選">
            {LANDSCAPE_LEVELS.map(([value, label]) => <button
              key={value}
              type="button"
              className={`island-ls-level ${level === value ? 'active' : ''}`}
              onClick={() => { setLevel(value); setDeckIndex(0); }}
            >{label}</button>)}
          </div>
          <div className="island-ls-dir-list">
            {visible.map((item, itemIndex) => <button
              key={item.id}
              type="button"
              className={`island-ls-dir-item ${tab === 'learn' && itemIndex === deckIndex ? 'active' : ''}`}
              onClick={() => { setTab('learn'); setDeckIndex(itemIndex); setDirectoryOpen(false); }}
            >
              <span lang="ja" className="font-jp island-ls-dir-pattern">{item.pattern}</span>
              <span className={`jlpt-badge jlpt-${JLPT_TONE[item.jlptLevel]}`}>{item.jlptLevel}</span>
              {progress.completedGrammarIds.includes(item.id) && <span className="island-ls-dir-done" aria-label="已習得"><GameIcon name="check" size={12} /></span>}
            </button>)}
            {!visible.length && <p className="island-ls-empty">此程度沒有句型。</p>}
          </div>
        </div>
      </div>}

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

  return <main className={`island-page ${isKarutaMode ? 'karuta-mode' : ''}`}>
    {lastUnlocked && <div className="unlock-toast" role="status">
      <span className="inline-flex items-center gap-1.5"><GameIcon name="sparkle" size={15} />{t('獲得新裝扮配件：')}<strong>{lastUnlocked}</strong>{t('！（已自動儲存）')}</span>
      <div>
        <Link href="/" className="unlock-toast-btn" onClick={clearLastUnlocked}>{t('回地圖換裝')}</Link>
        <button className="unlock-toast-close" onClick={clearLastUnlocked} aria-label="關閉通知">×</button>
      </div>
    </div>}

    <Link href="/" className="back-link">← {t('返回群島地圖')}</Link>

    <header className="island-heading">
      <p className="eyebrow">{island.region.toUpperCase()} ARCHIPELAGO · {island.landmarkName}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      {shop && <button type="button" className="preview-shop-button" onClick={() => setShopOpen(true)}><GameIcon name="shop" size={14} /> {t('逛當地名產店')} · {t(shop.shopName)}</button>}
    </header>

    <nav className="island-tabs" aria-label={t('島嶼模式切換')}>
      <button type="button" className={`island-tab ${tab === 'learn' ? 'active' : ''}`} onClick={() => setTab('learn')}>
        <GameIcon name="book" size={15} /> {t('文法圖鑑與比較（教學區）')}
        <span className="tab-badge">{grammars.length} {t('條')}</span>
      </button>
      <button type="button" className={`island-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
        <GameIcon name="target" size={15} /> {t('實戰隨堂測驗（挑戰區）')}
        <span className="tab-badge">{masteredCount}/{quizzes.length}</span>
      </button>
      {islandId === 'n1-challenge-island' && <button type="button" className={`island-tab ${tab === 'openjlpt' ? 'active' : ''}`} onClick={() => setTab('openjlpt')}>
        <GameIcon name="book" size={15} /> {t('OpenJLPT 文法題庫（依級別抽題）')}
        <span className="tab-badge">526 {t('點')}</span>
      </button>}
      {islandId === 'verb-island' && <button type="button" className={`island-tab ${tab === 'paper-plane' ? 'active' : ''}`} onClick={() => setTab('paper-plane')}><GameIcon name="sparkle" size={15} /> {t('紙飛機靶場')}</button>}
      {islandId === 'verb-island' && <button type="button" className={`island-tab ${tab === 'karuta' ? 'active' : ''}`} onClick={() => setTab('karuta')}>
        <GameIcon name="ticket" size={15} /> {t('歌牌道場（動詞變形搶牌）')}
        <span className="tab-badge">10 {t('題')}</span>
      </button>}
      {islandId === 'particle-island' && <button type="button" className={`island-tab ${tab === 'particle-game' ? 'active' : ''}`} onClick={() => setTab('particle-game')}>
        <GameIcon name="sparkle" size={15} /> {t('助詞小遊戲（舞台劇場）')}
        <span className="tab-badge">8 {t('題')}</span>
      </button>}
    </nav>

    {tab === 'secret' && islandId === 'verb-island' && <div className="paper-plane-stack"><VerbWarmupGuide /></div>}
    {tab === 'learn' && <>
      {islandId === 'verb-island' && <>
        <VerbWarmupGuide />
        <VerbDojoTargetGame onEarnCoins={addCoins} onGoKaruta={openKarutaDojo} />
      </>}
      {islandId === 'kana-island' && <KanaChart />}
      <div className="level-filters">
        {[['all', '全部程度'], ['base', '基礎 N5–N4'], ['mid', '進階 N3–N2'], ['N1', '衝刺 N1']].map(([v, label]) =>
          <button className={level === v ? 'level-filter active' : 'level-filter'} key={v} onClick={() => setLevel(v)}>{t(label)}</button>
        )}
      </div>

      <ComparisonTable grammars={visible} />

      <section className="knowledge-section">
        <h2>{t('句型知識卡')} <span className="count-pill">{visible.length}</span></h2>
        {visible.map((g) => <GrammarCard key={g.id} grammar={g} islands={localizedIslands} allGrammar={allGrammarItems} />)}
      </section>
    </>}

    {tab === 'openjlpt' && islandId === 'n1-challenge-island' && <OpenJlptQuizPanel />}
    {tab === 'paper-plane' && islandId === 'verb-island' && <div className="paper-plane-stack"><p className="verb-library-hint">{t('推薦先玩紙飛機靶場練變形，再去歌牌道場搶牌。')}</p><VerbDojoTargetGame onEarnCoins={addCoins} onGoKaruta={openKarutaDojo} /></div>}

    {tab === 'quiz' && <>
      {islandId === 'n1-challenge-island' && <GlobalTrial />}
      <section className="quiz-section" id="quiz-section">
        <div className="quiz-header-row">
          <div>
            <h2>{t('實戰隨堂測驗')} <span className="count-pill">{masteredCount} / {quizzes.length} {t('已掌握')}</span></h2>
            <p className="section-hint">{t('和風字卡挑戰：答對會蓋上朱紅印章，答錯會翻到背面複習。每答對 3 題自動解鎖稀有裝扮配件；制霸整座島可獲得富士山皇冠！')}</p>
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
          nextLabel={i + 1 >= quizzes.length ? t('回到本島測驗開頭') : t('下一張字卡')}
          backNextLabel={i + 1 >= quizzes.length ? t('回到本島測驗開頭') : t('記住了，下一張')}
        />)}
      </section>
    </>}

    {tab === 'karuta' && islandId === 'verb-island' && <VerbKarutaGame onEarnCoins={addCoins} />}

    {tab === 'particle-game' && islandId === 'particle-island' && <ParticleGame onEarnCoins={addCoins} />}

      {islandId === 'verb-island' && tab !== 'karuta' && (
        <details className="verb-library panel">
          <summary className="inline-flex items-center gap-1.5"><GameIcon name="book" size={15} />{t('動詞活用資料庫')}（{verbKarutaData.length} {t('組・由開源資料轉換')}）</summary>
          <p className="verb-library-hint">{t('資料來源：jkindrix/japanese-language-data（CC BY-SA 4.0）。每張卡含辭書形、動詞類別、ます形／て形／た形／ない形與情境記憶句，可作為歌牌道場的練習底稿。')}</p>
          <div className="verb-library-grid">
            {verbKarutaData.slice(0, visibleVerbCount).map((verb) => (
              <article key={verb.id} className="verb-library-card">
                <header>
                  <strong lang="ja" className="font-jp">{verb.dictionary}</strong>
                  <span lang="ja" className="font-jp">{verb.reading}</span>
                  <em>{verb.groupLabel}</em>
                </header>
                <p className="verb-library-meaning">{vocabMeaning(locale, verb.dictionary, verb.meaningZh)}{locale === 'zh-TW' ? `｜${verb.scenarioZh}` : ''}</p>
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
              {t('顯示更多')}（{t('尚有')} {verbKarutaData.length - visibleVerbCount} {t('組')}）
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
