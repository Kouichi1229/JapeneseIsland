'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import GoshuinSvg from '../../components/culture/GoshuinSvg';
import JapaneseDateLabel from '../../components/culture/JapaneseDateLabel';
import { getGoshuinDisplayItem } from '../../features/culture/selectors';
import { GOSHUIN_DISCLAIMER_ZH } from '../../features/culture/constants';
import { GameIcon } from '../../components/ui/GameIcons';
import { useI18n } from '../../i18n';
import ProgressHandheldPassport from '../../components/progress/ProgressHandheldPassport';
import ProgressHero from '../../components/progress/ProgressHero';
import ProgressStatsGrid from '../../components/progress/ProgressStatsGrid';
import ProgressStampWall from '../../components/progress/ProgressStampWall';
import ProgressGoshuinWall from '../../components/progress/ProgressGoshuinWall';
import OkinawaInnBookmarkSection from '../../components/culture/OkinawaInnBookmarkSection';
import KanazawaCertificateSection from '../../components/progress/KanazawaCertificateSection';
import ShirakawaCertificateSection from '../../components/progress/ShirakawaCertificateSection';
import { hasKanazawaCertificate } from '../../features/keigo/engine/kanazawaCertificate';
import { hasShirakawaCertificate, hasShirakawaGoldSeal } from '../../features/shirakawa/engine/shirakawaCertificate';
import { formatSavedAt } from '../../features/progress/selectors/progressFormatting';
import type { PassportTab } from '../../components/progress/progressView';
import { localizeIslands } from '../../i18n/localize';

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
  const [passportTab, setPassportTab] = useState<PassportTab>('goshuin');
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
  const certificateOwned = hasKanazawaCertificate(progress);
  const shirakawaCertificateOwned = hasShirakawaCertificate(progress);
  const shirakawaGoldSealOwned = hasShirakawaGoldSeal(progress);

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
      <ProgressHandheldPassport
        islandsCount={islands.length}
        title={title.title}
        promotionText={promotionText}
        coins={progress.coins}
        updatedAt={progress.updatedAt}
        mounted={mounted}
        completionPercent={completionPercent}
        stampedCount={stats.stampedCount}
        goshuinEntries={goshuinEntries}
        rows={stats.rows}
        passportTab={passportTab}
        onTabChange={setPassportTab}
        onZoomGoshuin={setZoomGoshuinId}
        certificateOwned={certificateOwned}
        shirakawaCertificateOwned={shirakawaCertificateOwned}
        shirakawaGoldSealOwned={shirakawaGoldSealOwned}
      />

      <ProgressHero
        title={title.title}
        coins={progress.coins}
        stampedCount={stats.stampedCount}
        islandsCount={islands.length}
        updatedAt={progress.updatedAt}
        mounted={mounted}
      />

      <RoutePlanSection
        recommendation={recommendation}
        grammarCounts={grammarCounts}
        isVisited={isRouteIslandVisited}
        onReplan={() => setRoutePlanOpen(true)}
      />

      <ProgressStatsGrid
        rows={stats.rows}
        islandsCount={islands.length}
        grammarDone={stats.grammarDone}
        grammarTotal={stats.grammarTotal}
        quizTotal={stats.quizTotal}
        stampedCount={stats.stampedCount}
        correctCount={correctCount}
        inaccurateCount={progress.incorrectQuizIds.length}
        accuracy={accuracy}
        grammarPercent={grammarPercent}
        quizPercent={quizPercent}
        title={title.title}
        nextTitle={nextTitle}
        promotionText={promotionText}
      />

      <ProgressStampWall
        islandsCount={islands.length}
        stampedCount={stats.stampedCount}
        groups={groups}
      />

      <ProgressGoshuinWall entries={goshuinEntries} onZoomGoshuin={setZoomGoshuinId} />

      <OkinawaInnBookmarkSection />

      <KanazawaCertificateSection owned={certificateOwned} />

      <ShirakawaCertificateSection owned={shirakawaCertificateOwned} goldSealOwned={shirakawaGoldSealOwned} />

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
