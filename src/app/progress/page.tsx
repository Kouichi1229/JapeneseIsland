'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { islands as baseIslands } from '../../data/islands';
import { ISLAND_TOTALS } from '../../data/cosmetics';
import { useProgress } from '../../hooks/useProgress';
import { useOnboardingRecommendation } from '../../features/onboarding/hooks/useOnboardingRecommendation';
import { useVisitedIslandIds } from '../../features/progress/hooks/useVisitedIslandIds';
import { countGrammarByIsland } from '../../features/grammar/selectors/grammarProgress';
import { writeOnboardingDone } from '../../utils/canalIsland';
import OnboardingModal from '../../components/layout/OnboardingModal';
import RoutePlanSection from '../../components/onboarding/RoutePlanSection';
import type { Island, IslandSeason } from '../../types';
import GoshuinSvg from '../../components/culture/GoshuinSvg';
import JapaneseDateLabel from '../../components/culture/JapaneseDateLabel';
import { getGoshuinDisplayItem } from '../../features/culture/selectors';
import { GOSHUIN_DISCLAIMER_ZH } from '../../features/culture/constants';
import { GameIcon, type GameIconName } from '../../components/ui/GameIcons';
import { useI18n } from '../../i18n';
import { localizeIslands } from '../../i18n/localize';

const SEASON_ICON: Record<IslandSeason, GameIconName> = {
  spring: 'flower',
  summer: 'leaf',
  autumn: 'maple',
  winter: 'snow',
};

const REGION_GROUPS = [
  { key: 'foundation', label: '基礎聚落', kana: 'きそ', note: '五十音、助詞、動詞與形容詞的起點四島。' },
  { key: 'semantic', label: '語意群島', kana: 'いみ', note: '因果、逆接、時間、敬語一路到 N1 試煉的語感航線。' },
  { key: 'secret', label: '特別秘境與舞台島', kana: 'ひみつ', note: '無橋可達，只能透過港口傳送陣前往的舞台。' },
  { key: 'culture', label: '文化探索群島', kana: 'ぶんか', note: '地理、神社與工藝三座文化島，從風景走進生活文化。' },
] as const;

const ADVENTURER_TITLES = [
  { min: 16, title: '太陽島制霸大師', note: '島章幾乎全數到齊，整片群島為你亮起。' },
  { min: 12, title: '御朱印收藏家', note: '護照已蓋滿大半，朱紅成了旅程的底色。' },
  { min: 8, title: '語感旅行家', note: '語感與風景同步累積，旅行節奏越來越順。' },
  { min: 4, title: '跳島練習生', note: '開始有自己的航線，下一座島就在前方。' },
  { min: 0, title: '群島見習生', note: '剛蓋下第一枚足跡，整片群島正等你啟程。' },
];

function seasonIcon(island: Island): GameIconName {
  return island.id === 'karaoke-island' ? 'mic' : SEASON_ICON[island.season];
}

function formatSavedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '尚未存檔';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ProgressPage() {
  const { t, locale } = useI18n();
  const islands = useMemo(() => localizeIslands(baseIslands, locale), [locale]);
  const { progress, exportProgress, exportSaveCode, importProgress } = useProgress();
  const { recommendation, save: saveRecommendation } = useOnboardingRecommendation();
  const visitedIslandIds = useVisitedIslandIds();
  const [routePlanOpen, setRoutePlanOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pasteCode, setPasteCode] = useState('');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [zoomGoshuinId, setZoomGoshuinId] = useState<string | null>(null);
  const [passportTab, setPassportTab] = useState<'goshuin' | 'stamps'>('goshuin');
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  const visitedSpots = useMemo(() => new Set(progress.visitedSpotIds ?? []), [progress.visitedSpotIds]);
  const visitedIslandSet = useMemo(() => new Set(visitedIslandIds), [visitedIslandIds]);
  const earnedBadges = useMemo(() => new Set(progress.earnedBadgeIslandIds), [progress.earnedBadgeIslandIds]);
  const grammarCounts = useMemo(() => countGrammarByIsland(progress.completedGrammarIds), [progress.completedGrammarIds]);

  const isRouteIslandVisited = useCallback((islandId: string) => {
    const island = islands.find((item) => item.id === islandId);
    if (!island) return false;
    if (visitedIslandSet.has(islandId)) return true;
    if (island.spots.some((spot) => visitedSpots.has(spot.id))) return true;
    const totals = ISLAND_TOTALS[islandId];
    if (!totals) return false;
    const grammarPrefix = `${islandId.replace(/-island$/, '')}-`;
    return progress.completedGrammarIds.some((id) => id.startsWith(grammarPrefix))
      || progress.completedQuizIds.some((id) => id.startsWith(totals.quizPrefix));
  }, [progress.completedGrammarIds, progress.completedQuizIds, visitedIslandSet, visitedSpots]);

  const goshuinEntries = useMemo(() => (progress.culturalGoshuin ?? []).flatMap((record) => {
    const display = getGoshuinDisplayItem(record.shrineId);
    return display ? [{ record, display }] : [];
  }).sort((a, b) => a.record.collectedAtISO.localeCompare(b.record.collectedAtISO)), [progress.culturalGoshuin]);
  const zoomEntry = zoomGoshuinId
    ? goshuinEntries.find((entry) => entry.record.shrineId === zoomGoshuinId)
    : undefined;

  const stats = useMemo(() => {
    const rows = islands.map((island) => {
      const totals = ISLAND_TOTALS[island.id];
      const grammarPrefix = `${island.id.replace(/-island$/, '')}-`;
      const grammarDone = totals
        ? Math.min(totals.grammar, progress.completedGrammarIds.filter((id) => id.startsWith(grammarPrefix)).length)
        : 0;
      const quizDone = totals
        ? Math.min(totals.quizzes, progress.completedQuizIds.filter((id) => id.startsWith(totals.quizPrefix)).length)
        : 0;
      const spotDone = island.spots.filter((spot) => visitedSpots.has(spot.id)).length;
      const percent = totals
        ? Math.min(100, Math.floor(((grammarDone / totals.grammar) + (quizDone / totals.quizzes)) * 50))
        : Math.round((spotDone / island.spots.length) * 100);
      const stamped = earnedBadges.has(island.id) || (!totals && spotDone === island.spots.length);
      return { island, totals, grammarDone, quizDone, spotDone, percent, stamped };
    });

    const grammarTotal = rows.reduce((sum, row) => sum + (row.totals?.grammar ?? 0), 0);
    const quizTotal = rows.reduce((sum, row) => sum + (row.totals?.quizzes ?? 0), 0);
    const grammarDone = rows.reduce((sum, row) => sum + row.grammarDone, 0);
    const quizDone = rows.reduce((sum, row) => sum + row.quizDone, 0);
    const stampedCount = rows.filter((row) => row.stamped).length;

    return { rows, grammarTotal, quizTotal, grammarDone, quizDone, stampedCount };
  }, [earnedBadges, progress.completedGrammarIds, progress.completedQuizIds, visitedSpots]);

  const correctCount = progress.completedQuizIds.length;
  const attemptedCount = correctCount + progress.incorrectQuizIds.length;
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const grammarPercent = stats.grammarTotal > 0 ? Math.round((stats.grammarDone / stats.grammarTotal) * 100) : 0;
  const quizPercent = stats.quizTotal > 0 ? Math.round((correctCount / stats.quizTotal) * 100) : 0;

  const title = ADVENTURER_TITLES.find((tier) => stats.stampedCount >= tier.min) ?? ADVENTURER_TITLES[ADVENTURER_TITLES.length - 1];
  const nextTitle = ADVENTURER_TITLES.find((tier) => tier.min > stats.stampedCount);
  const promotionText = nextTitle
    ? t('再 {count} 枚晉升「{title}」').replace('{count}', String(nextTitle.min - stats.stampedCount)).replace('{title}', t(nextTitle.title))
    : t('群島全數制霸！');
  const completionPercent = Math.round((stats.stampedCount / Math.max(1, islands.length)) * 100);

  const groups = REGION_GROUPS.map((group) => {
    const rows = stats.rows.filter((row) => row.island.region === group.key);
    return { ...group, rows, stamped: rows.filter((row) => row.stamped).length };
  });

  const saveCode = useMemo(() => exportSaveCode(), [exportSaveCode]);

  const copySaveCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(saveCode);
      setCopied(true);
      setNotice({ kind: 'ok', text: '已複製存檔代碼，貼到新裝置就能接續旅程。' });
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setNotice({ kind: 'err', text: '瀏覽器阻擋了剪貼簿，請長按上方代碼手動複製。' });
    }
  }, [saveCode]);

  const applySaveCode = useCallback(() => {
    const code = pasteCode.trim();
    if (!code) {
      setNotice({ kind: 'err', text: '請先貼上 JLI1- 開頭的存檔代碼。' });
      return;
    }
    try {
      importProgress(code);
      setPasteCode('');
      setNotice({ kind: 'ok', text: '存檔已套用，護照、金幣與島章都回來了。' });
    } catch {
      setNotice({ kind: 'err', text: '存檔代碼無法解析，請確認是否完整複製。' });
    }
  }, [importProgress, pasteCode]);

  const downloadJson = useCallback(() => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `jli-progress-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice({ kind: 'ok', text: '已匯出 JSON 備份檔，請收進雲端或相簿保存。' });
  }, [exportProgress]);

  const importJsonFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    try {
      importProgress(await file.text());
      setNotice({ kind: 'ok', text: `已匯入 ${file.name}，進度已完整還原。` });
    } catch {
      setNotice({ kind: 'err', text: 'JSON 格式無效，請確認檔案來自本網站的匯出。' });
    }
  }, [importProgress]);

  return (
    <main className="progress-shell">
      {/* 手機橫向掌機模式：一屏雙欄，不與下方長版護照同時顯示。 */}
      <section className="progress-handheld" aria-label={t('冒險者護照掌機模式')}>
        <header className="progress-handheld-top">
          <Link href="/" className="progress-handheld-back">← 返回群島地圖</Link>
          <div className="progress-handheld-heading">
            <p>{t('冒險者護照')}</p>
            <h1>{t('冒險者護照')}</h1>
          </div>
          <div className="progress-handheld-top-chips">
            <span><GameIcon name="medal" size={13} />{t(title.title)}</span>
            <span><GameIcon name="coin" size={13} />{progress.coins}</span>
          </div>
        </header>

        <div className="progress-handheld-body">
          <aside className="progress-handheld-left" aria-label={t('冒險者摘要')}>
            <div className="progress-handheld-badge">
              <span>冒險者等級</span>
              <strong>{t(title.title)}</strong>
              <small>{promotionText}</small>
            </div>
            <div className="progress-handheld-metrics">
              <div><span><GameIcon name="coin" size={13} />金幣</span><b>{progress.coins}</b></div>
              <div><span><GameIcon name="clock" size={13} />{t('最後存檔')}</span><b>{mounted ? formatSavedAt(progress.updatedAt) : '—'}</b></div>
            </div>
            <div className="progress-handheld-ring-wrap">
              <div
                className="progress-handheld-ring"
                style={{ '--pct': `${completionPercent * 3.6}deg` } as CSSProperties}
                role="img"
                aria-label={`全島制霸進度 ${completionPercent}%`}
              >
                <span><b>{stats.stampedCount}</b><small>／{islands.length}</small></span>
              </div>
              <p>{t('全島制霸')} {completionPercent}%</p>
            </div>
          </aside>

          <div className="progress-handheld-right">
            <div className="progress-handheld-tabs" role="tablist" aria-label={t('護照分頁')}>
              <button
                type="button"
                role="tab"
                aria-selected={passportTab === 'goshuin'}
                className={passportTab === 'goshuin' ? 'is-active' : ''}
                onClick={() => setPassportTab('goshuin')}
              >御朱印收集冊 <b>{goshuinEntries.length}</b></button>
              <button
                type="button"
                role="tab"
                aria-selected={passportTab === 'stamps'}
                className={passportTab === 'stamps' ? 'is-active' : ''}
                onClick={() => setPassportTab('stamps')}
              >島嶼印章牆 <b>{stats.stampedCount}/{islands.length}</b></button>
            </div>

            <div className="progress-handheld-panel" role="tabpanel">
              {passportTab === 'goshuin'
                ? (goshuinEntries.length === 0
                  ? <p className="progress-handheld-empty">{t('還沒有文化御朱印。前往神社與御朱印島完成參拜，或到日本地理觀光島連續答對 3 題。')}</p>
                  : <div className="progress-handheld-goshuin">
                    {goshuinEntries.map(({ record, display }) => (
                      <button
                        type="button"
                        key={record.shrineId}
                        className={`progress-handheld-goshuin-card ${display.source === 'geography-master' ? 'is-master' : ''}`}
                        onClick={() => setZoomGoshuinId(record.shrineId)}
                        aria-label={`放大檢視 ${display.title} 御朱印`}
                      >
                        <GoshuinSvg style={display.style} eraLabel={record.eraLabel} title={display.title} compact />
                        <span><strong>{display.title}</strong><small>{record.eraLabel}</small></span>
                      </button>
                    ))}
                  </div>)
                : <div className="progress-handheld-stamps">
                  {stats.rows.map((row) => (
                    <article
                      key={row.island.id}
                      className={`progress-handheld-stamp ${row.stamped ? 'is-earned' : ''}`}
                      style={{ '--island-accent': row.island.themeColor } as CSSProperties}
                    >
                      <span className="progress-handheld-stamp-icon" aria-hidden="true"><GameIcon name={seasonIcon(row.island)} size={13} /></span>
                      <div>
                        <strong>{row.island.name}</strong>
                        <small>{row.percent}% · {row.stamped ? '御朱印已收集' : '尚未蓋章'}</small>
                      </div>
                      <i aria-hidden="true" />
                    </article>
                  ))}
                </div>}
            </div>
          </div>
        </div>
      </section>

      <header className="progress-hero">
        <div className="progress-hero-copy-block">
          <p className="progress-eyebrow">ADVENTURER PASSPORT · 冒険者パスポート</p>
          <h1>{t('冒險者護照・戰績總覽')}</h1>
          <p className="progress-hero-copy">
            每一次開口、每一道測驗，都會在這本護照裡留下一枚朱紅島章。翻開頁面，看看自己走過哪幾座島，還差哪一片風景。
          </p>
          <div className="progress-hero-chips">
            <span className="progress-title-chip"><GameIcon name="medal" size={14} />{t(title.title)}</span>
            <span className="progress-chip"><GameIcon name="coin" size={14} />{progress.coins} 金幣</span>
            <span className="progress-chip"><GameIcon name="clock" size={14} />{t('最後存檔')} {mounted ? formatSavedAt(progress.updatedAt) : '—'}</span>
          </div>
        </div>
        <div className="progress-hero-stamp" aria-hidden="true">
          <span>御朱印</span>
          <b>{stats.stampedCount}</b>
          <small>／ {t('{count} 島', { count: islands.length })}</small>
        </div>
      </header>

      <RoutePlanSection
        recommendation={recommendation}
        grammarCounts={grammarCounts}
        isVisited={isRouteIslandVisited}
        onReplan={() => setRoutePlanOpen(true)}
      />

      <section className="progress-stats grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label={t('冒險者戰績總覽')}>
        <article className="passport-stat">
          <div className="passport-stat-top">
            <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="book" size={20} /></span>
            <span className="passport-stat-label">掌握句型數</span>
          </div>
          <p className="passport-stat-value"><b>{stats.grammarDone}</b><span>／ {stats.grammarTotal} {t('句型')}</span></p>
          <div className="passport-stat-track" role="presentation"><i style={{ width: `${grammarPercent}%` }} /></div>
          <p className="passport-stat-note">{t('句型圖鑑已點亮')} {grammarPercent}%{t('，全群島共')} {stats.grammarTotal} {t('個句型。')}</p>
        </article>

        <article className="passport-stat">
          <div className="passport-stat-top">
            <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="target" size={20} /></span>
            <span className="passport-stat-label">完成測驗題數</span>
          </div>
          <p className="passport-stat-value"><b>{correctCount}</b><span>{t('題答對')}</span></p>
          <div className="passport-stat-track" role="presentation"><i style={{ width: `${Math.min(100, quizPercent)}%` }} /></div>
          <p className="passport-stat-note">{t('正確率')} <b className="passport-stat-em">{accuracy}%</b> · {t('全群島共')} {stats.quizTotal} {t('題可挑戰。')}</p>
        </article>

        <article className="passport-stat">
          <div className="passport-stat-top">
            <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="pencil" size={20} /></span>
            <span className="passport-stat-label">待複習錯題</span>
          </div>
          <p className="passport-stat-value"><b>{progress.incorrectQuizIds.length}</b><span>{t('題待複習')}</span></p>
          <Link href="/review" className="passport-stat-link">前往筆記本複習 →</Link>
          <p className="passport-stat-note">{t('練錯的題目會自動收進錯題複習本，翻一頁就能重新練習。')}</p>
        </article>

        <article className="passport-stat">
          <div className="passport-stat-top">
            <span className="passport-stat-icon" aria-hidden="true"><GameIcon name="medal" size={20} /></span>
            <span className="passport-stat-label">收集島章進度</span>
          </div>
          <p className="passport-stat-value"><b>{stats.stampedCount}</b><span>／ {islands.length} {t('座')}</span></p>
          <div className="passport-stat-dots" role="presentation">
            {stats.rows.map((row) => (
              <i key={row.island.id} className={row.stamped ? 'is-on' : ''} />
            ))}
          </div>
          <p className="passport-stat-note">
            {t('目前稱號「{title}」').replace('{title}', t(title.title))}{nextTitle ? ` · ${promotionText}` : ''}
          </p>
        </article>
      </section>

      <section className="stamp-wall" aria-label={`${islands.length} ${t('島御朱印集章牆')}`}>
        <div className="stamp-wall-head">
          <div>
            <p className="progress-eyebrow">GOSHUIN STAMP RALLY · 御朱印ラリー</p>
            <h2>{islands.length} {t('島・御朱印集章牆')}</h2>
            <p className="progress-section-copy">
              完成一座島的全部測驗即可蓋上島章；秘境島則以景點打卡集滿。點開卡片就能回到島上繼續旅程。
            </p>
          </div>
          <div className="stamp-wall-total">
            <span aria-hidden="true"><GameIcon name="medal" size={18} /></span>
            <b>{stats.stampedCount}</b>
            <span>／ {islands.length} 枚</span>
          </div>
        </div>

        {groups.map((group) => (
          <div className="stamp-group" key={group.key}>
            <div className="stamp-group-head">
              <h3>
                {group.label}
                <small lang="ja">{group.kana}</small>
              </h3>
              <span className="stamp-group-count">{group.stamped} / {group.rows.length} 枚</span>
            </div>
            <p className="stamp-group-note">{group.note}</p>

            <div className="stamp-grid grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {group.rows.map((row) => (
                <article
                  key={row.island.id}
                  className={`stamp-card ${row.stamped ? 'is-earned' : ''}`}
                  style={{ '--island-accent': row.island.themeColor } as CSSProperties}
                >
                  {row.stamped && (
                    <span className="stamp-seal" role="img" aria-label={t('已獲得島章')}>
                      <b>島章</b>
                      <small>達成</small>
                    </span>
                  )}

                  <header className="stamp-card-head">
                    <span className="stamp-season" aria-hidden="true"><GameIcon name={seasonIcon(row.island)} size={16} /></span>
                    <div className="stamp-card-title">
                      <h4>{row.island.name}</h4>
                      <p>{row.island.prefecture}</p>
                    </div>
                  </header>

                  <p className="stamp-card-sub">{row.island.subtitle}</p>

                  <div className="stamp-card-tags">
                    <span className="stamp-chip"><GameIcon name="pin" size={12} />{row.island.landmarkName}</span>
                  </div>

                  <div className="stamp-card-progress">
                    <div className="stamp-progress-row">
                      <span>
                        {row.totals
                          ? `${t('句型')} ${row.grammarDone}/${row.totals.grammar} · ${t('測驗')} ${row.quizDone}/${row.totals.quizzes}`
                          : `${t('景點打卡')} ${row.spotDone}/${row.island.spots.length}`}
                      </span>
                      <b>{row.percent}%</b>
                    </div>
                    <div className="stamp-track" role="presentation"><i style={{ width: `${row.percent}%` }} /></div>
                  </div>

                  <footer className="stamp-card-foot">
                    <span className={`stamp-state ${row.stamped ? 'is-stamped' : ''}`}>
                      {row.stamped ? <><GameIcon name="medal" size={13} /> 御朱印已收集</> : '尚未蓋章'}
                    </span>
                    <Link href={`/island/${row.island.id}`} className="stamp-enter">
                      {row.island.hidden ? <><GameIcon name="map" size={13} /> 前往觀光 <GameIcon name="arrowRight" size={12} /></> : <><GameIcon name="book" size={13} /> 進入學習 <GameIcon name="arrowRight" size={12} /></>}
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="goshuin-wall" aria-label={t('文化御朱印收藏')}>
        <div className="stamp-wall-head">
          <div>
            <p className="progress-eyebrow">CULTURE GOSHUIN · 文化御朱印</p>
            <h2>{t('文化御朱印收藏')}</h2>
            <p className="progress-section-copy">
              神社島八座名社的御朱印與地理達人御朱印都收在這本護照；點擊卡片可放大檢視原創 SVG 與令和日期。
            </p>
          </div>
          <div className="stamp-wall-total">
            <span aria-hidden="true"><GameIcon name="pencil" size={18} /></span>
            <b>{goshuinEntries.length}</b>
            <span>枚</span>
          </div>
        </div>

        {goshuinEntries.length === 0
          ? <p className="goshuin-wall-empty">
              還沒有文化御朱印。前往 <Link href="/island/shrine-goshuin">神社與御朱印島</Link> 完成參拜，
              或到 <Link href="/island/japan-geography">日本地理觀光島</Link> 連續答對 3 題。
            </p>
          : <div className="goshuin-wall-grid">
            {goshuinEntries.map(({ record, display }) => (
              <button
                type="button"
                key={record.shrineId}
                className={`goshuin-wall-card ${display.source === 'geography-master' ? 'is-master' : ''}`}
                onClick={() => setZoomGoshuinId(record.shrineId)}
                aria-label={`放大檢視 ${display.title} 御朱印`}
              >
                <GoshuinSvg style={display.style} eraLabel={record.eraLabel} title={display.title} compact />
                <span className="goshuin-wall-meta">
                  <strong>{display.title}</strong>
                  <small>{record.eraLabel}</small>
                </span>
              </button>
            ))}
          </div>}

        <p className="goshuin-wall-disclaimer"><GameIcon name="warning" size={14} /> {GOSHUIN_DISCLAIMER_ZH}</p>
      </section>

      <section className="save-card" aria-label={t('冒險存檔與跨裝置備份')}>
        <div className="save-card-head">
          <div>
            <p className="progress-eyebrow">SAVE FILE · 冒険の記録</p>
            <h2>{t('冒險存檔與跨裝置備份')}</h2>
            <p className="progress-section-copy">
              換手機、清快取或想搬去另一台裝置時，用短代碼或 JSON 檔案把整段旅程帶著走；存檔包含句型、島章、金幣、名產與穿搭。
            </p>
          </div>
          <span className="save-updated"><GameIcon name="clock" size={13} /> {t('最後存檔')} {mounted ? formatSavedAt(progress.updatedAt) : '—'}</span>
        </div>

        <div className="save-grid">
          <div className="save-panel">
            <h3 className="inline-flex items-center gap-1.5"><GameIcon name="key" size={16} />{t('短代碼存檔')}</h3>
            <p className="save-hint">{t('複製')} <b>JLI1-</b> {t('開頭的代碼，貼到新裝置的欄位就能完整還原進度。')}</p>
            <textarea
              className="save-code-box"
              readOnly
              rows={3}
              value={saveCode}
              aria-label={t('目前的存檔代碼')}
              onFocus={(event) => event.currentTarget.select()}
            />
            <div className="save-actions">
              <button type="button" className="save-button primary" onClick={copySaveCode}>
                {copied ? <><GameIcon name="check" size={14} /> 已複製存檔代碼</> : <><GameIcon name="copy" size={14} /> 複製存檔代碼</>}
              </button>
            </div>
            <label className="save-paste">
              <span>貼上存檔代碼</span>
              <textarea
                className="save-code-box"
                rows={2}
                value={pasteCode}
                placeholder="JLI1-…"
                onChange={(event) => setPasteCode(event.target.value)}
              />
            </label>
            <div className="save-actions">
              <button type="button" className="save-button" onClick={applySaveCode}><GameIcon name="download" size={14} /> {t('套用存檔代碼')}</button>
            </div>
          </div>

          <div className="save-panel">
            <h3 className="inline-flex items-center gap-1.5"><GameIcon name="folder" size={16} />{t('JSON 檔案備份')}</h3>
            <p className="save-hint">{t('想留一份離線備份，就匯出 JSON；之後用匯入把進度搬回來。')}</p>
            <div className="save-actions">
              <button type="button" className="save-button" onClick={downloadJson}><GameIcon name="download" size={14} /> {t('匯出 JSON')}</button>
              <button type="button" className="save-button ghost" onClick={() => fileInput.current?.click()}><GameIcon name="upload" size={14} /> {t('匯入 JSON')}</button>
            </div>
            <input
              hidden
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              onChange={async (event) => {
                await importJsonFile(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <p className="save-warning"><GameIcon name="warning" size={14} /> {t('匯入會覆蓋這台裝置目前的進度，建議先匯出或複製存檔代碼再操作。')}</p>
          </div>
        </div>

        {notice && <p className={`save-notice ${notice.kind}`} role="status">{notice.text}</p>}
      </section>

      {zoomEntry && <div className="daily-modal-backdrop" role="presentation" onClick={() => setZoomGoshuinId(null)}>
        <section
          className="daily-modal goshuin-zoom-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="goshuin-zoom-title"
          onClick={(event) => event.stopPropagation()}
        >
          <button type="button" className="daily-modal-close" onClick={() => setZoomGoshuinId(null)} aria-label={t('關閉御朱印檢視')}>×</button>
          <p className="eyebrow">GOSHUIN · 御朱印</p>
          <h2 id="goshuin-zoom-title">{zoomEntry.display.title}</h2>
          <p className="goshuin-zoom-sub">{zoomEntry.display.subtitle}</p>
          <div className="goshuin-zoom-figure">
            <GoshuinSvg
              style={zoomEntry.display.style}
              eraLabel={zoomEntry.record.eraLabel}
              title={zoomEntry.display.title}
            />
          </div>
          <p className="goshuin-zoom-date">
            收藏日期：<JapaneseDateLabel date={zoomEntry.record.collectedAtISO} />（{zoomEntry.record.eraLabel}）
          </p>
          <p className="goshuin-zoom-disclaimer"><GameIcon name="warning" size={14} /> {GOSHUIN_DISCLAIMER_ZH}</p>
        </section>
      </div>}

      <OnboardingModal
        open={routePlanOpen}
        mode="plan"
        onClose={() => setRoutePlanOpen(false)}
        onComplete={(answers) => {
          saveRecommendation(answers);
          writeOnboardingDone();
          setRoutePlanOpen(false);
        }}
      />
    </main>
  );
}
