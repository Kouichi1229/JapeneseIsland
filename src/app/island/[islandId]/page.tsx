'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { islands } from '../../../data/islands';
import { findIslandShop } from '../../../data/islandShops';
import verbKarutaData from '../../../data/verbKarutaData';
import { useProgress } from '../../../hooks/useProgress';
import { useLandscapeViewport } from '../../../hooks/useLandscapeViewport';
import { useBgm } from '../../../components/audio/BgmManager';
import { GameIcon } from '../../../components/ui/GameIcons';
import GrammarCard from '../../../components/island/GrammarCard';
import ComparisonTable from '../../../components/island/ComparisonTable';
import KanaChart from '../../../components/island/KanaChart';
import IslandShopModal from '../../../components/island/IslandShopModal';
import IslandLandscapeView from '../../../components/island/IslandLandscapeView';
import TeaStreetEntrance from '../../../components/island/TeaStreetEntrance';
import ShirakawaEntrance from '../../../components/island/ShirakawaEntrance';
import QuizFlashcard from '../../../components/quiz/QuizFlashcard';
import GlobalTrial from '../../../components/quiz/GlobalTrial';
import VerbKarutaGame from '../../../components/games/VerbKarutaGame';
import ParticleGame from '../../../components/islands/particle-game/ParticleGame';
import VerbWarmupGuide from '../../../components/islands/verb-dojo/VerbWarmupGuide';
import {
  CraftsIslandPage,
  GeographyIslandPage,
  OkinawaIslandPage,
  OpenJlptQuizPanel,
  ShrineIslandPage,
  TempleIslandPage,
  VerbDojoTargetGame,
} from '../../../components/island/lazyIslandPages';
import { allGrammarItems, LANDSCAPE_LEVELS } from '../../../features/study/catalog';
import { useIslandStudy } from '../../../features/study/hooks/useIslandStudy';
import { useI18n } from '../../../i18n';
import { localizeGrammars, localizeIsland, localizeIslands } from '../../../i18n/localize';
import { vocabMeaning } from '../../../i18n/sourceMeanings';
import { isOkinawaIslandId } from '../../../utils/okinawaIsland';
import { playUiClick } from '../../../utils/soundEffects';

/**
 * 島嶼學習頁：狀態機在 `features/study`，橫向單屏畫面在
 * `components/island/IslandLandscapeView`，本檔只負責島嶼解析與縱向版面組裝。
 */
export default function IslandPage() {
  const { islandId } = useParams<{ islandId: string }>();
  const { t, locale } = useI18n();
  const { setScene } = useBgm();
  const baseIsland = islands.find((x) => x.id === islandId);
  const island = baseIsland ? localizeIsland(baseIsland, locale) : undefined;
  const localizedIslands = useMemo(() => localizeIslands(islands, locale), [locale]);
  const localizedAllGrammar = useMemo(() => localizeGrammars(allGrammarItems, locale), [locale]);
  const landscape = useLandscapeViewport();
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
  const study = useIslandStudy({ islandId, progress, markQuiz, locale });
  const [shopOpen, setShopOpen] = useState(false);

  useEffect(() => {
    setScene(isOkinawaIslandId(islandId) ? 'okinawa' : 'islands');
    return () => setScene('islands');
  }, [islandId, setScene]);

  if (!island) return <main className="island-page"><Link href="/" className="back-link">← {t('回地圖')}</Link><h1>{t('找不到島嶼')}</h1></main>;

  // 文化島沿用既有動態路由，不建立平行的 /islands/* app tree（見 EXISTING_SYSTEM_AUDIT.md §2）。
  if (islandId === 'japan-geography') return <GeographyIslandPage island={island} />;
  if (islandId === 'shrine-goshuin') return <ShrineIslandPage island={island} />;
  if (islandId === 'temple-joya') return <TempleIslandPage island={island} />;
  if (islandId === 'traditional-crafts') return <CraftsIslandPage island={island} />;
  if (islandId === 'okinawa-island') return <OkinawaIslandPage island={island} />;

  const shop = findIslandShop(islandId);
  const isKarutaMode = islandId === 'verb-island' && study.tab === 'karuta';
  const {
    tab,
    setTab,
    level,
    setLevel,
    visible,
    quizzes,
    grammars,
    masteredCount,
    visibleVerbCount,
    answer,
    focusQuizCard,
    openKarutaDojo,
    showMoreVerbs,
  } = study;

  if (landscape && isKarutaMode) {
    return <main className="island-page karuta-mode island-landscape-karuta">
      <div className="island-ls-karuta-bar">
        <button type="button" onClick={() => { playUiClick(); study.setTab('learn'); }}>← {t('返回句型字卡')}</button>
        <strong>{island.name}</strong>
        <Link href="/" className="inline-flex items-center gap-1"><GameIcon name="map" size={13} />{t('返回群島')}</Link>
      </div>
      <VerbKarutaGame onEarnCoins={addCoins} />
    </main>;
  }

  if (landscape) {
    return <IslandLandscapeView
      island={island}
      islandId={islandId}
      progress={progress}
      study={study}
      lastUnlocked={lastUnlocked}
      clearLastUnlocked={clearLastUnlocked}
      setAppearance={setAppearance}
      purchaseCosmetic={purchaseCosmetic}
      purchaseSouvenir={purchaseSouvenir}
      addCoins={addCoins}
      t={t}
      locale={locale}
    />;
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

    {islandId === 'keigo-island' && <TeaStreetEntrance />}
    {islandId === 'condition-island' && <ShirakawaEntrance />}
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
        {LANDSCAPE_LEVELS.map(([v, label]) =>
          <button className={level === v ? 'level-filter active' : 'level-filter'} key={v} onClick={() => setLevel(v)}>{t(label)}</button>
        )}
      </div>

      <ComparisonTable grammars={visible} />

      <section className="knowledge-section">
        <h2>{t('句型知識卡')} <span className="count-pill">{visible.length}</span></h2>
        {visible.map((g) => <GrammarCard key={g.id} grammar={g} islands={localizedIslands} allGrammar={localizedAllGrammar} />)}
      </section>
    </>}

    {tab === 'openjlpt' && islandId === 'n1-challenge-island' && <OpenJlptQuizPanel />}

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
          <summary className="inline-flex items-center gap-1.5"><GameIcon name="book" size={15} />{t('動詞活用資料庫（{count} 組・由開源資料轉換）', { count: verbKarutaData.length })}</summary>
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
            <button type="button" className="verb-library-more" onClick={showMoreVerbs}>
              {t('顯示更多')}（{t('尚有')} {verbKarutaData.length - visibleVerbCount} {t('組')}）
            </button>
          )}
        </details>
      )}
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
