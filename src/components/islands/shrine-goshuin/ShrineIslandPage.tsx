"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { GameIcon } from "@/components/ui/GameIcons";
import type { Island } from "@/types";
import { useBgm } from "@/components/audio/BgmManager";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useProgress } from "@/hooks/useProgress";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { GOSHUIN_DISCLAIMER_ZH, GEOGRAPHY_MASTER_GOSHUIN_ID } from "@/features/culture/constants";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import { SHRINE_STATIONS, type ShrineStationId } from "@/data/culture/shrineRituals";
import { OMAMORI_ITEMS } from "@/data/culture/omamori";
import { playDangoChime, playUiClick } from "@/utils/soundEffects";
import ShrineIslandScene from "./ShrineIslandScene";
import ShrineApproach from "./ShrineApproach";
import ShrineSelector from "./ShrineSelector";
import ShrineRitualFlow from "./ShrineRitualFlow";
import GoshuinPreview from "./GoshuinPreview";
import OmamoriShopModal from "./OmamoriShopModal";
import EmaWishModal from "./EmaWishModal";

const DEFAULT_SHRINE_ID = "fushimi-inari";

/**
 * 神社與御朱印島頁面（掛在既有 /island/shrine-goshuin 動態路由下）。
 *
 * 3D 參道場景只佔自己的容器，圖鑑、參拜流程與御朱印預覽都是 DOM Modal；
 * 任一 Modal 開啟時停用 render loop。BGM 沿用既有 BgmManager 的 islands 曲目。
 * 御朱印採「先參拜、後蓋章」：visitedShrineIds 沒有這座神社時，社務所不會頒發御朱印。
 */
export default function ShrineIslandPage({ island }: { island: Island }) {
  const mobile = useMobileViewport();
  const culture = useCultureProgress();
  const userProgress = useProgress();
  const { setScene } = useBgm();

  const [selectedShrineId, setSelectedShrineId] = useState(DEFAULT_SHRINE_ID);
  const [station, setStation] = useState<ShrineStationId>("torii");
  const [ritualOpen, setRitualOpen] = useState(false);
  const [previewShrineId, setPreviewShrineId] = useState<string | null>(null);
  const [omamoriOpen, setOmamoriOpen] = useState(false);
  const [emaOpen, setEmaOpen] = useState(false);
  const [emaViewId, setEmaViewId] = useState<string | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);

  useEffect(() => {
    setScene("islands");
  }, [setScene]);

  const selectedShrine = SHRINE_BY_ID[selectedShrineId] ?? SHRINE_BY_ID[DEFAULT_SHRINE_ID];
  const shrines = useMemo(() => Object.values(SHRINE_BY_ID), []);
  const collectedIds = useMemo(
    () => new Set(culture.collectedGoshuin.map((record) => record.shrineId)),
    [culture.collectedGoshuin],
  );
  const collectedCount = shrines.filter((shrine) => collectedIds.has(shrine.id)).length;
  const geographyMasterCollected = culture.isGoshuinCollected(GEOGRAPHY_MASTER_GOSHUIN_ID);
  const selectedRecord = culture.collectedGoshuin.find((record) => record.shrineId === selectedShrine.id);
  const selectedRitualDone = culture.visitedShrineIds.includes(selectedShrine.id);
  const previewShrine = previewShrineId ? SHRINE_BY_ID[previewShrineId] : undefined;
  const previewRecord = previewShrineId
    ? culture.collectedGoshuin.find((record) => record.shrineId === previewShrineId)
    : undefined;

  const startRitualFor = useCallback((shrineId: string) => {
    setSelectedShrineId(shrineId);
    setStation("torii");
    setPreviewShrineId(null);
    setCatalogOpen(false);
    setRitualOpen(true);
    playUiClick();
  }, []);

  const handleSelectStation = useCallback((next: ShrineStationId) => {
    playUiClick();
    setStation(next);
    if (next === "shamusho") {
      // 神社島的社務所直接開啟御守授與處，御朱印從 Modal 內的按鈕進入。
      setPreviewShrineId(null);
      setOmamoriOpen(true);
    }
  }, []);

  const handleShrineSelect = useCallback((id: string) => {
    setSelectedShrineId(id);
    setStation("torii");
    setCatalogOpen(false);
    playUiClick();
  }, []);

  const handleRitualFinished = useCallback(() => {
    culture.markShrineVisited(selectedShrine.id);
    playDangoChime();
  }, [culture, selectedShrine.id]);

  // 社務所只在該社御朱印入手後才打勾，避免「參拜完成」被誤讀成「已收藏」。
  const completedStations = useMemo<ShrineStationId[]>(() => {
    const stations: ShrineStationId[] = selectedRitualDone ? ["torii", "temizuya", "haiden"] : [];
    if (selectedRecord) stations.push("shamusho");
    return stations;
  }, [selectedRitualDone, selectedRecord]);

  const openPreview = useCallback((id: string) => {
    setPreviewShrineId(id);
    playUiClick();
  }, []);

  const openOmamori = useCallback(() => {
    setOmamoriOpen(true);
    setPreviewShrineId(null);
    playUiClick();
  }, []);

  const openEmaRack = useCallback(() => {
    setEmaViewId(null);
    setEmaOpen(true);
    playUiClick();
  }, []);

  const openEmaWish = useCallback((wishId: string) => {
    setEmaViewId(wishId);
    setEmaOpen(true);
    playUiClick();
  }, []);

  const handleCollect = useCallback(async (shrineId: string) => {
    if (!culture.visitedShrineIds.includes(shrineId)) {
      startRitualFor(shrineId);
      return { ok: false, reason: "ritual-required" };
    }
    return culture.collectGoshuin(shrineId);
  }, [culture, startRitualFor]);

  const modalOpen = ritualOpen || Boolean(previewShrineId) || omamoriOpen || emaOpen || catalogOpen;

  return <main className="island-page shrine-island-page">
    <Link href="/" className="back-link">← 返回群島地圖</Link>

    <header className="island-heading shrine-island-heading">
      <p className="eyebrow">CULTURE ARCHIPELAGO · {island.landmarkName}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      <div className="shrine-island-badges">
        <span className="shrine-disclaimer-badge inline-flex items-center gap-1"><GameIcon name="torii" size={13} />一般神社常見流程・例外神社另標示</span>
        <span className="shrine-disclaimer-badge is-original inline-flex items-center gap-1"><GameIcon name="pencil" size={13} />{GOSHUIN_DISCLAIMER_ZH}</span>
      </div>
      <div className="shrine-island-stats">
        <span className="inline-flex items-center gap-1"><GameIcon name="pencil" size={13} />已收藏御朱印 <b>{collectedCount}</b> / {shrines.length}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="hiker" size={13} />已參拜神社 <b>{culture.visitedShrineIds.length}</b></span>
        <span className="inline-flex items-center gap-1"><GameIcon name="medal" size={13} />已請領御守 <b>{userProgress.progress.purchasedOmamoriIds.length}</b> / {OMAMORI_ITEMS.length}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="sprout" size={13} />已掛繪馬 <b>{userProgress.progress.emaWishes.length}</b></span>
        {geographyMasterCollected
          ? <span className="shrine-master-badge inline-flex items-center gap-1"><GameIcon name="medal" size={13} />地理達人御朱印已收藏</span>
          : <span className="shrine-master-hint">地理達人御朱印請到地理島挑戰</span>}
      </div>
      <div className="shrine-quick-actions">
        <button type="button" className="preview-shop-button" onClick={openOmamori}><GameIcon name="medal" size={13} /> 社務所・御守授與處</button>
        <button type="button" className="preview-shop-button" onClick={openEmaRack}><GameIcon name="sprout" size={13} /> 繪馬掛所許願</button>
      </div>
    </header>

    <div className="shrine-stage">
      <ShrineIslandScene
        mobile={mobile}
        active={!modalOpen}
        selectedStation={station}
        onSelectStation={handleSelectStation}
        emaWishes={userProgress.progress.emaWishes}
        onOpenEmaRack={openEmaRack}
        onOpenEmaWish={openEmaWish}
      />

      <div className="shrine-mobile-hud" aria-label="神社島快速操作">
        <div className="shrine-hud-stack">
          <div className="shrine-hud-row">
            <button
              type="button"
              className="shrine-hud-pill is-accent"
              onClick={() => {
                playUiClick();
                setCatalogOpen(true);
              }}
            >
              <GameIcon name="torii" size={14} /> 切換神社（{collectedCount}/{shrines.length}）
            </button>
            <span className="shrine-hud-pill">{selectedShrine.nameZh}</span>
          </div>
          <div className="shrine-hud-stations" role="group" aria-label="參道進度">
            {SHRINE_STATIONS.map((entry) => {
              const done = completedStations.includes(entry.id);
              const current = entry.id === station;
              const locked = entry.id === "shamusho" && !selectedRitualDone;
              return <button
                key={entry.id}
                type="button"
                className={`shrine-hud-station ${done ? "is-done" : ""} ${current ? "is-current" : ""} ${locked ? "is-locked" : ""}`}
                aria-current={current ? "step" : undefined}
                aria-disabled={locked ? true : undefined}
                onClick={() => handleSelectStation(entry.id)}
              >
                <span aria-hidden="true">{done ? <GameIcon name="check" size={12} /> : locked ? <GameIcon name="lock" size={12} /> : entry.order}</span>
                <small lang="ja" className="font-jp">{entry.nameJa}</small>
              </button>;
            })}
          </div>
        </div>
        <div className="shrine-hud-row is-bottom">
          <button
            type="button"
            className="shrine-hud-primary"
            onClick={() => startRitualFor(selectedShrine.id)}
          >
            <GameIcon name="torii" size={13} /> {selectedRitualDone ? "再次參拜祈願" : "開始參拜祈願"}
          </button>
        </div>
      </div>

      <div className="shrine-side">
        <ShrineApproach
          currentStation={station}
          completedStations={completedStations}
          ritualCompleted={selectedRitualDone}
          onSelect={handleSelectStation}
        />

        <section className="shrine-selected-panel" aria-label="目前選擇的神社">
          <p className="eyebrow">NOW SELECTED</p>
          <h2 lang="ja" className="font-jp">{selectedShrine.nameJa}</h2>
          <p className="shrine-selected-reading"><span lang="ja" className="font-jp">{selectedShrine.reading}</span>・{selectedShrine.locationZh}</p>
          <div className="shrine-card-tags">
            {selectedShrine.blessings.map((blessing) => <span key={blessing}>{blessing}</span>)}
          </div>
          <p className="shrine-selected-trivia">{selectedShrine.triviaZh}</p>
          <p className="shrine-selected-etiquette"><GameIcon name="torii" size={12} /> {selectedShrine.etiquetteNoteZh}</p>
          {selectedRecord
            ? <p className="shrine-selected-collected inline-flex items-center gap-1"><GameIcon name="check" size={12} />已收藏（{selectedRecord.eraLabel}）</p>
            : selectedRitualDone
              ? <p className="shrine-selected-collected is-ready inline-flex items-center gap-1"><GameIcon name="pencil" size={12} />參拜完成，社務所已蓋章，可收藏御朱印</p>
              : <p className="shrine-selected-collected is-empty">尚未參拜，社務所不會頒發御朱印</p>}
          <div className="shrine-selected-actions">
            <button type="button" className="shrine-primary-button" onClick={() => startRitualFor(selectedShrine.id)}>
              {selectedRitualDone ? <><GameIcon name="torii" size={13} /> 再次參拜祈願</> : <><GameIcon name="torii" size={13} /> 開始參拜祈願</>}
            </button>
            <button type="button" className="shrine-ghost-button" onClick={() => openPreview(selectedShrine.id)}>
              <GameIcon name="eye" size={13} /> 查看御朱印
            </button>
            <button type="button" className="shrine-ghost-button" onClick={openOmamori}>
              <GameIcon name="medal" size={13} /> 御守授與處
            </button>
            <button type="button" className="shrine-ghost-button" onClick={openEmaRack}>
              <GameIcon name="sprout" size={13} /> 繪馬掛所
            </button>
          </div>
        </section>
      </div>
    </div>

    <p className="shrine-flow-hint">
      參拜流程：鳥居前一禮 → 手水舍（3D 竹勺：淋左手 → 淋右手 → 漱口 → 立起勺柄）→ 拜殿（投賽錢 → 搖鈴 → 二拜 → 二拍手 → 許願 → 一拜）→ 社務所蓋章頒發御朱印。
      社務所同時是御守授與處；拜殿旁的繪馬掛所可以寫下願望，掛上後會出現在 3D 繪馬架。
      出雲大社等神社的拍手次數不同，流程中會另外提示；御朱印必須完成參拜禮儀後才能收藏。
    </p>

    <ShrineSelector
      shrines={shrines}
      selectedId={selectedShrineId}
      collectedIds={collectedIds}
      onSelect={handleShrineSelect}
      onPreview={openPreview}
    />

    {catalogOpen && <div className="daily-modal-backdrop shrine-catalog-backdrop" role="presentation" onClick={() => setCatalogOpen(false)}>
      <section
        className="daily-modal shrine-catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-label="八座名社圖鑑"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="daily-modal-close" onClick={() => setCatalogOpen(false)} aria-label="關閉圖鑑">×</button>
        <ShrineSelector
          shrines={shrines}
          selectedId={selectedShrineId}
          collectedIds={collectedIds}
          onSelect={handleShrineSelect}
          onPreview={(id) => {
            setCatalogOpen(false);
            openPreview(id);
          }}
        />
      </section>
    </div>}

    {ritualOpen && <ShrineRitualFlow
      shrine={selectedShrine}
      onClose={() => setRitualOpen(false)}
      onFinished={handleRitualFinished}
      onOpenGoshuin={() => {
        setRitualOpen(false);
        openPreview(selectedShrine.id);
      }}
    />}

    {previewShrine && <GoshuinPreview
      shrine={previewShrine}
      collectedRecord={previewRecord}
      visitedShrineIds={culture.visitedShrineIds}
      onClose={() => setPreviewShrineId(null)}
      onStartRitual={() => startRitualFor(previewShrine.id)}
      onCollect={() => handleCollect(previewShrine.id)}
    />}

    {omamoriOpen && <OmamoriShopModal
      coins={userProgress.progress.coins}
      ownedIds={userProgress.progress.purchasedOmamoriIds}
      ritualCompleted={selectedRitualDone}
      onClose={() => setOmamoriOpen(false)}
      onPurchase={userProgress.purchaseOmamori}
      onOpenGoshuin={() => {
        setOmamoriOpen(false);
        openPreview(selectedShrine.id);
      }}
    />}

    {emaOpen && <EmaWishModal
      wishes={userProgress.progress.emaWishes}
      initialWishId={emaViewId}
      onClose={() => {
        setEmaOpen(false);
        setEmaViewId(null);
      }}
      onSubmit={userProgress.addEmaWish}
    />}
  </main>;
}
