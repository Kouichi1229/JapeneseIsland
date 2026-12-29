"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { GameIcon } from "@/components/ui/GameIcons";
import type { Island } from "@/types";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useProgress } from "@/hooks/useProgress";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { GEOGRAPHY_MASTER_GOSHUIN_ID, MAP_DISCLAIMER_ZH } from "@/features/culture/constants";
import { PREFECTURES, PREFECTURE_BY_ID, getRegion } from "@/features/culture/selectors";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";
import GeographyIslandScene from "./GeographyIslandScene";
import RegionSelector from "./RegionSelector";
import PrefectureInfoPanel from "./PrefectureInfoPanel";
import DataSourceCredits from "./DataSourceCredits";
import GeographyQuiz from "@/components/minigames/geography/GeographyQuiz";
import SilhouetteQuiz from "@/components/minigames/geography/SilhouetteQuiz";
import PrefectureMapQuiz from "@/components/minigames/geography/PrefectureMapQuiz";
import { useI18n } from "@/i18n";
import { useLocalizedDataText } from "@/i18n/useLocalizedDataText";

/**
 * 日本地理觀光島頁面（掛在既有 /island/japan-geography 動態路由下）。
 *
 * 3D 場景與 2D 資訊卡分離：Canvas 只佔自己的容器，資訊卡、地區選單與 Modal 都是
 * 一般 DOM，因此手機不會被 WebGL 圖層攔截點擊。
 */
export default function GeographyIslandPage({ island }: { island: Island }) {
  const { t } = useI18n();
  const L = useLocalizedDataText();
  const mobile = useMobileViewport();
  const culture = useCultureProgress();
  const { addCoins } = useProgress();
  const [focusRegion, setFocusRegion] = useState<JapanRegionId | null>(null);
  const [selectedId, setSelectedId] = useState<PrefectureId | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [silhouetteOpen, setSilhouetteOpen] = useState(false);
  const [mapQuizOpen, setMapQuizOpen] = useState(false);
  // 手機版資訊卡改為固定底部抽屜（Bottom Sheet），開啟時直接覆蓋在畫面上，
  // 不需要再捲動頁面；此處保留 ref 供未來桌機焦點管理使用。
  const infoPanelRef = useRef<HTMLDivElement>(null);

  const { markPrefectureExplored } = culture;
  useEffect(() => {
    if (selectedId) markPrefectureExplored(selectedId);
  }, [selectedId, markPrefectureExplored]);

  const selected = selectedId ? PREFECTURE_BY_ID[selectedId] ?? null : null;
  const exploredSet = new Set(culture.exploredPrefectureIds);
  const masterUnlocked = culture.geographyMasterGoshuinUnlocked
    || culture.isGoshuinCollected(GEOGRAPHY_MASTER_GOSHUIN_ID);
  const selectedRegion = selected ? getRegion(selected.regionId) : undefined;

  const handleSelect = (id: PrefectureId | null) => {
    setSelectedId(id);
  };

  const handleChipSelect = (id: PrefectureId) => {
    setSelectedId(id);
    const region = PREFECTURE_BY_ID[id]?.regionId;
    if (region) setFocusRegion(region);
  };

  return <main className="island-page geo-island-page">
    <header className="geo-ls-toolbar">
      <Link href="/" className="geo-ls-back">← 返回群島地圖</Link>
      <strong className="geo-ls-title">{island.name}</strong>
      <div className="geo-ls-modes" role="group" aria-label="地理挑戰模式切換">
        <button type="button" onClick={() => setMapQuizOpen(true)}><GameIcon name="map" size={13} /> 地圖測驗</button>
        <button type="button" onClick={() => setQuizOpen(true)}><GameIcon name="compass" size={13} /> 問答</button>
        <button type="button" onClick={() => setSilhouetteOpen(true)}><GameIcon name="face" size={13} /> 剪影</button>
      </div>
    </header>

    <Link href="/" className="back-link">← 返回群島地圖</Link>

    <header className="island-heading geo-island-heading">
      <p className="eyebrow">CULTURE ARCHIPELAGO · {island.landmarkName}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      <p className="geo-disclaimer-badge"><GameIcon name="warning" size={13} /> {t(MAP_DISCLAIMER_ZH)}</p>
      <div className="geo-island-stats">
        <span className="inline-flex items-center gap-1"><GameIcon name="compass" size={13} />{t("已探索 {done} / {total} 縣市", { done: culture.exploredPrefectureIds.length, total: PREFECTURES.length })}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={13} />{t("問答最佳連續 {count} 題", { count: culture.geographyQuizBestStreak })}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="map" size={13} />{t("剪影最佳連續 {count} 題", { count: culture.silhouetteQuizBestStreak })}</span>
        {masterUnlocked
          ? <span className="geo-master-badge inline-flex items-center gap-1"><GameIcon name="medal" size={13} />地理達人御朱印已收藏</span>
          : <span className="geo-master-hint">連續答對 3 題可解鎖地理達人御朱印</span>}
      </div>
      <DataSourceCredits />
    </header>

    <div className="geo-challenge-launchers">
      <button type="button" className="geo-launch-button is-primary" onClick={() => setMapQuizOpen(true)}>
        <GameIcon name="map" size={14} /> 日本地圖點擊測驗
        <small>NEW・主推挑戰｜看日文線索直接點擊分色地圖，連續答對 3 題解鎖地理達人御朱印</small>
      </button>
      <button type="button" className="geo-launch-button" onClick={() => setQuizOpen(true)}>
        <GameIcon name="compass" size={14} /> 旅遊願望與方位問答
        <small>連續答對 3 題解鎖地理達人御朱印</small>
      </button>
      <button type="button" className="geo-launch-button" onClick={() => setSilhouetteOpen(true)}>
        <GameIcon name="map" size={14} /> 輪廓剪影猜謎
        <small>一般模式／職人困難模式（隨機旋轉）</small>
      </button>
    </div>

    <RegionSelector
      focusRegion={focusRegion}
      onFocus={setFocusRegion}
      selectedId={selectedId}
      onSelect={handleChipSelect}
      exploredIds={culture.exploredPrefectureIds}
    />

    <div className="geo-stage">
      <div className="geo-scene-column">
        <GeographyIslandScene
          focusRegion={focusRegion}
          selectedId={selectedId}
          onSelect={handleSelect}
          mobile={mobile}
          active={!quizOpen && !silhouetteOpen && !mapQuizOpen}
        />
        <p className="geo-map-attribution">
          學習用示意地圖｜地圖輪廓資料：Natural Earth・Public Domain｜文化與題庫參考：kijtra/prefectures.json、ひなテックGames 都道府県クイズ及日本政府公開統計資料
        </p>
      </div>
      <div ref={infoPanelRef}>
        <PrefectureInfoPanel
          prefecture={selected}
          explored={selected ? exploredSet.has(selected.id) : false}
          onClose={() => setSelectedId(null)}
        />
      </div>
    </div>

    {selected && selectedRegion && <p className="geo-selection-hint">
      目前選取：<span lang="ja" className="font-jp">{selectedRegion.nameJa}・{selected.nameJa}</span>。可拖曳旋轉、滾輪或雙指縮放；點擊空白海面可取消選取。
    </p>}

    {mapQuizOpen && <PrefectureMapQuiz
      onClose={() => setMapQuizOpen(false)}
      onRecordAnswer={culture.recordGeographyAnswer}
      onMarkPrefectureExplored={culture.markPrefectureExplored}
      onCollectMasterGoshuin={culture.collectGeographyMasterGoshuin}
      bestStreak={culture.geographyQuizBestStreak}
      masterGoshuinCollected={culture.isGoshuinCollected(GEOGRAPHY_MASTER_GOSHUIN_ID)}
    />}

    {quizOpen && <GeographyQuiz
      onClose={() => setQuizOpen(false)}
      onRecordAnswer={culture.recordGeographyAnswer}
      onCollectMasterGoshuin={culture.collectGeographyMasterGoshuin}
      onEarnCoins={addCoins}
      bestStreak={culture.geographyQuizBestStreak}
      masterUnlocked={masterUnlocked}
    />}

    {silhouetteOpen && <SilhouetteQuiz
      onClose={() => setSilhouetteOpen(false)}
      onRecordAnswer={culture.recordSilhouetteAnswer}
      bestStreak={culture.silhouetteQuizBestStreak}
    />}
  </main>;
}
