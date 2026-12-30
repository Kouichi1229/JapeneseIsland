'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { CharacterAppearance, Island, UserProgress } from '../../types';
import { islands } from '../../data/islands';
import { findIslandShop } from '../../data/islandShops';
import { allGrammarItems, JLPT_TONE, LANDSCAPE_LEVELS } from '../../features/study/catalog';
import type { IslandStudy } from '../../features/study/hooks/useIslandStudy';
import { playUiClick } from '../../utils/soundEffects';
import type { ActiveLocale, TranslationVars } from '../../i18n';
import { localizeGrammars, localizeIslands } from '../../i18n/localize';
import { GameIcon } from '../ui/GameIcons';
import { GrammarLandscapeCard } from './GrammarCard';
import KanaChart from './KanaChart';
import KanaWritingPractice from './KanaWritingPractice';
import LandscapeQuizCard from './LandscapeQuizCard';
import IslandShopModal from './IslandShopModal';
import VerbWarmupGuide from '../islands/verb-dojo/VerbWarmupGuide';
import ParticleGame from '../islands/particle-game/ParticleGame';
import { OpenJlptQuizPanel, VerbDojoTargetGame } from './lazyIslandPages';

export interface IslandLandscapeViewProps {
  island: Island;
  islandId: string;
  progress: UserProgress;
  study: IslandStudy;
  lastUnlocked: string | null;
  clearLastUnlocked: () => void;
  setAppearance: (appearance: CharacterAppearance) => void;
  purchaseCosmetic: (id: string, price: number) => boolean;
  purchaseSouvenir: (id: string, price: number) => boolean;
  addCoins: (amount: number) => void;
  t: (key: string, vars?: TranslationVars) => string;
  locale?: ActiveLocale;
}

/** 手機橫向單屏模式：字卡／測驗／小遊戲共用一個工具列與舞台。 */
export default function IslandLandscapeView({
  island,
  islandId,
  progress,
  study,
  lastUnlocked,
  clearLastUnlocked,
  setAppearance,
  purchaseCosmetic,
  purchaseSouvenir,
  addCoins,
  t,
  locale = 'zh-TW',
}: IslandLandscapeViewProps) {
  const {
    tab,
    setTab,
    level,
    setLevel,
    deckIndex,
    setDeckIndex,
    quizIndex,
    directoryOpen,
    setDirectoryOpen,
    visible,
    quizzes,
    masteredCount,
    practiceKana,
    setPracticeKana,
    answer,
    changeDeck,
    changeQuiz,
    openKarutaDojo,
    onSwipeStart,
    onSwipeEnd,
  } = study;
  const [shopOpen, setShopOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const shop = findIslandShop(islandId);
  const localizedAllGrammar = useMemo(() => localizeGrammars(allGrammarItems, locale), [locale]);
  const localizedIslands = useMemo(() => localizeIslands(islands, locale), [locale]);

    useEffect(() => {
      const container = tabsRef.current;
      const activeTab = container?.querySelector<HTMLElement>('.island-ls-tab.active');
      if (!container || !activeTab) return;
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeTab.getBoundingClientRect();
      container.scrollLeft += tabRect.left - containerRect.left - (containerRect.width - tabRect.width) / 2;
    }, [tab]);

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
        {islandId === 'keigo-island' && <Link href="/?tea=1&from=island" className="island-ls-tool-button"><GameIcon name="torii" size={13} /> {t('茶街へ')}</Link>}
        <div className="island-ls-tabs" role="tablist" aria-label={t('學習模式切換')} ref={tabsRef}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'learn'}
            className={`island-ls-tab ${tab === 'learn' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('learn'); setDirectoryOpen(false); }}
          ><GameIcon name="book" size={13} /> {t('句型字卡 ({current}/{total})', { current: visible.length ? deckIndex + 1 : 0, total: visible.length })}</button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quiz'}
            className={`island-ls-tab ${tab === 'quiz' ? 'active' : ''}`}
            onClick={() => { playUiClick(); setTab('quiz'); setDirectoryOpen(false); }}
          ><GameIcon name="pencil" size={13} /> {t('隨堂測驗 ({done}/{total})', { done: masteredCount, total: quizzes.length })}</button>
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
          ? <GrammarLandscapeCard key={currentGrammar.id} grammar={currentGrammar} allGrammar={localizedAllGrammar} islands={localizedIslands} index={deckIndex} total={visible.length} />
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

      <IslandShopModal
        open={shopOpen}
        islandId={islandId}
        progress={progress}
        onClose={() => setShopOpen(false)}
        setAppearance={setAppearance}
        purchaseCosmetic={purchaseCosmetic}
        purchaseSouvenir={purchaseSouvenir}
      />
    </main>;
}
