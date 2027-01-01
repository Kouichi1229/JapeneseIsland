"use client";

import Link from "next/link";
import { GameIcon } from "@/components/ui/GameIcons";
import VirtualJoystick from "@/components/ui/VirtualJoystick";
import type { Island } from "@/types";
import { useI18n } from "@/i18n";
import { GOSHUIN_DISCLAIMER_ZH } from "@/features/culture/constants";
import { useShrineIslandController } from "./useShrineIslandController";
import { SHRINE_ROUTE_NODES } from "@/data/culture/shrineRituals";
import { OMAMORI_ITEMS } from "@/data/culture/omamori";
import { playUiClick } from "@/utils/soundEffects";
import { ShrineStatsRow } from "./ShrineStatsRow";
import ShrineIslandScene from "./ShrineIslandScene";
import ShrineApproach from "./ShrineApproach";
import ShrineRouteIcon from "./ShrineRouteIcons";
import ShrineCatalogPanel from "./ShrineCatalogPanel";
import ShrineRitualFlow from "./ShrineRitualFlow";
import ShrineSpecialEgg from "./ShrineSpecialEgg";
import ShamushoStampRitual from "./ShamushoStampRitual";
import GoshuinPreview from "./GoshuinPreview";
import OmamoriShopModal from "./OmamoriShopModal";
import OmikujiModal from "./OmikujiModal";
import EmaWishModal from "./EmaWishModal";

/**
 * 神社與御朱印島頁面（掛在既有 /island/shrine-goshuin 動態路由下）。
 *
 * 3D 參道為走入式場景：Q 版角色可用虛擬搖桿／方向鍵自由移動，也可點右側「參道動線」
 * 快捷跳轉。這裡只保留神社專屬體驗（鳥居、手水舍、拜殿、社務所、繪馬掛所與八座名社
 * 圖鑑）；古寺 3D 場景、108 除夜鐘與四大古剎圖鑑已獨立到「🏯 古剎・除夜鐘島」。
 * 狀態與動作在 `useShrineIslandController`，這裡只組裝畫面。
 */
export default function ShrineIslandPage({ island }: { island: Island }) {
  const { t, locale } = useI18n();
  const {
    mobile, culture, userProgress, openRitual, selectedShrine, selectedShrineId, shrines, collectedIds,
    collectedCount, geographyMasterCollected, selectedRecord, previewShrine,
    previewRecord, ritualDone, eggCompleted, gateState, completedNodeIds, routeNode,
    nearNode, nearNodeLabel, modalOpen, omikujiCanFreeDraw, ritualOpen, ritualPhase,
    eggOpen, stampOpen, omikujiOpen, previewShrineId, omamoriOpen, emaOpen, emaViewId,
    catalogOpen, teleport, virtualMoveRef, setRitualOpen, setEggOpen, setStampOpen,
    setOmikujiOpen, setPreviewShrineId, setOmamoriOpen, setEmaOpen, setEmaViewId, setCatalogOpen,
    handleNodeSelect, handleReachNode, handleNearNodeChange, handleShrineSelect,
    handleRitualFinished, handleEggComplete, handleStamp, openPreview, openOmamori,
    openEmaRack, openEmaWish, startRitualFor, handleCollect, handleOmikujiDraw,
  } = useShrineIslandController();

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
      <ShrineStatsRow
        collectedCount={collectedCount}
        shrineCount={shrines.length}
        visitedCount={culture.visitedShrineIds.length}
        completedEggCount={culture.completedShrineEggIds.length}
        omamoriCount={userProgress.progress.purchasedOmamoriIds.length}
        omamoriTotal={OMAMORI_ITEMS.length}
        emaWishCount={userProgress.progress.emaWishes.length}
        geographyMasterCollected={geographyMasterCollected}
      />
      <div className="shrine-quick-actions">
        <button type="button" className="preview-shop-button" onClick={openOmamori}><GameIcon name="medal" size={13} /> 社務所・御守授與處</button>
        <button type="button" className="preview-shop-button" onClick={openEmaRack}><GameIcon name="sprout" size={13} /> 繪馬掛所許願</button>
      </div>
    </header>

    <div className="shrine-stage">
      <ShrineIslandScene
        mobile={mobile}
        active={!modalOpen}
        shrine={selectedShrine}
        appearance={userProgress.progress.appearance}
        currentNode={routeNode}
        completedNodeIds={completedNodeIds}
        teleport={teleport}
        onReachNode={handleReachNode}
        onNearNodeChange={handleNearNodeChange}
        virtualMoveRef={virtualMoveRef}
        emaWishes={userProgress.progress.emaWishes}
        onOpenEmaRack={openEmaRack}
        onOpenEmaWish={openEmaWish}
      />

      {nearNode && ritualDone && (nearNode === "temizuya" || nearNode === "haiden") && (
        <button
          type="button"
          className="shrine-revisit-pill"
          onClick={() => handleNodeSelect(nearNode)}
        >
          <GameIcon name={nearNode === "temizuya" ? "drop" : "torii"} size={13} />
          {nearNode === "temizuya" ? "手水舍" : "拜殿"}（點擊重溫）
        </button>
      )}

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
              <GameIcon name="torii" size={14} /> {t('切換神社（{done}/{total}）', { done: collectedCount, total: shrines.length })}
            </button>
            <span className="shrine-hud-pill">{selectedShrine.nameZh}</span>
            {nearNodeLabel && <span className="shrine-hud-pill is-near">靠近：{nearNodeLabel}</span>}
          </div>
          <div className="shrine-hud-stations" role="group" aria-label="參道進度">
            {SHRINE_ROUTE_NODES.map((node) => {
              const done = node.id === "shamusho" ? Boolean(selectedRecord) : completedNodeIds.includes(node.id);
              const current = node.id === routeNode;
              const locked = node.id === "shamusho" && gateState !== "ready" && gateState !== "collected";
              return <button
                key={node.id}
                type="button"
                className={`shrine-hud-station ${done ? "is-done" : ""} ${current ? "is-current" : ""} ${locked ? "is-locked" : ""}`}
                aria-current={current ? "step" : undefined}
                aria-disabled={locked ? true : undefined}
                onClick={() => handleNodeSelect(node.id)}
              >
                <span aria-hidden="true">{done ? <GameIcon name="check" size={12} /> : locked ? <GameIcon name="lock" size={12} /> : <ShrineRouteIcon name={node.icon} size={14} />}</span>
                <small lang="ja" className="font-jp">{node.nameJa}</small>
              </button>;
            })}
          </div>
        </div>
      </div>

      {mobile && !modalOpen && <VirtualJoystick
        className="shrine-joystick"
        label="走入參道：拖曳虛擬搖桿移動角色"
        onChange={(vector) => { virtualMoveRef.current = vector; }}
      />}

      <div className="shrine-side">
        <ShrineApproach
          shrine={selectedShrine}
          currentNode={routeNode}
          completedNodeIds={completedNodeIds}
          ritualCompleted={ritualDone}
          eggCompleted={eggCompleted}
          collected={Boolean(selectedRecord)}
          onSelect={handleNodeSelect}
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
          <p className="shrine-selected-landmarks">
            <GameIcon name="sparkle" size={12} /> 造景：{selectedShrine.scene.landmarks.length} 組・{selectedShrine.scene.specialEgg.nameZh}
          </p>
          {selectedRecord
            ? <p className="shrine-selected-collected inline-flex items-center gap-1"><GameIcon name="check" size={12} />已收藏（{selectedRecord.eraLabel}）</p>
            : ritualDone && eggCompleted
              ? <p className="shrine-selected-collected is-ready inline-flex items-center gap-1"><GameIcon name="pencil" size={12} />參拜與彩蛋完成，社務所可蓋章頒發</p>
              : ritualDone
                ? <p className="shrine-selected-collected is-ready inline-flex items-center gap-1"><GameIcon name="sparkle" size={12} />參拜完成，還差境內彩蛋</p>
                : <p className="shrine-selected-collected is-empty">尚未參拜，社務所不會頒發御朱印</p>}
          <div className="shrine-selected-actions">
            <button type="button" className="shrine-ghost-button" onClick={() => handleNodeSelect("torii")}>
              <GameIcon name="torii" size={13} /> 前往鳥居參拜
            </button>
            <button type="button" className="shrine-ghost-button" onClick={() => handleNodeSelect("egg")}>
              <GameIcon name="sparkle" size={13} /> 境內彩蛋
            </button>
            <button type="button" className="shrine-ghost-button" onClick={() => handleNodeSelect("shamusho")}>
              <GameIcon name="pencil" size={13} /> 社務所蓋章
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
      參拜流程：鳥居前一禮 → 手水舍 → 拜殿（賽錢 → 搖鈴 → 二拜 → 拍手 → 許願 → 一拜）→ 境內專屬彩蛋 → 社務所蓋章頒發御朱印。
      出雲大社為「二拜四拍手一拜」，其餘七社為「二拜二拍手一拜」；走入模式可用虛擬搖桿或方向鍵，右側動線可快捷跳轉。
    </p>

    <ShrineCatalogPanel
      shrines={shrines}
      selectedShrineId={selectedShrineId}
      collectedShrineIds={collectedIds}
      onSelectShrine={handleShrineSelect}
      onPreviewShrine={openPreview}
      catalogOpen={catalogOpen}
      onCloseCatalog={() => setCatalogOpen(false)}
    />

    {ritualOpen && <ShrineRitualFlow
      key={`${selectedShrine.id}-${ritualPhase}`}
      shrine={selectedShrine}
      appearance={userProgress.progress.appearance}
      initialPhase={ritualPhase}
      eggCompleted={eggCompleted}
      onClose={() => setRitualOpen(false)}
      onFinished={handleRitualFinished}
      onEggComplete={handleEggComplete}
      onOpenOmikuji={() => setOmikujiOpen(true)}
      onOpenEma={openEmaRack}
      onOpenGoshuin={() => {
        setRitualOpen(false);
        setStampOpen(true);
      }}
    />}

    {eggOpen && <ShrineSpecialEgg
      key={`egg-${selectedShrine.id}`}
      shrine={selectedShrine}
      appearance={userProgress.progress.appearance}
      completed={eggCompleted}
      onComplete={handleEggComplete}
      onClose={() => setEggOpen(false)}
      onOpenOmikuji={() => setOmikujiOpen(true)}
      onOpenEma={openEmaRack}
      onOpenShamusho={() => {
        setEggOpen(false);
        setStampOpen(true);
      }}
    />}

    {stampOpen && <ShamushoStampRitual
      key={`stamp-${selectedShrine.id}`}
      shrine={selectedShrine}
      gateState={gateState}
      collectedRecord={selectedRecord}
      onClose={() => setStampOpen(false)}
      onStamp={handleStamp}
      onStartRitual={() => {
        setStampOpen(false);
        openRitual("sanpai");
      }}
      onOpenEgg={() => {
        setStampOpen(false);
        setEggOpen(true);
      }}
    />}

    {omikujiOpen && <OmikujiModal
      coins={userProgress.progress.coins}
      canFreeDraw={omikujiCanFreeDraw}
      ties={userProgress.progress.omikujiTies}
      onClose={() => setOmikujiOpen(false)}
      onDraw={handleOmikujiDraw}
      onTie={userProgress.addOmikujiTie}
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
      ritualCompleted={ritualDone}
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
