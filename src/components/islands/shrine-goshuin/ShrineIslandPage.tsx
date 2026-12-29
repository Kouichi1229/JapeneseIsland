"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GameIcon } from "@/components/ui/GameIcons";
import VirtualJoystick, { type JoystickVector } from "@/components/ui/VirtualJoystick";
import type { Island } from "@/types";
import { useBgm } from "@/components/audio/BgmManager";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useProgress } from "@/hooks/useProgress";
import { useI18n } from "@/i18n";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { GOSHUIN_DISCLAIMER_ZH, GEOGRAPHY_MASTER_GOSHUIN_ID } from "@/features/culture/constants";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import { SHRINE_ROUTE_NODES, type ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import { getShamushoGateState } from "@/features/culture/shrineRitualGate";
import { OMAMORI_ITEMS } from "@/data/culture/omamori";
import { OMIKUJI_COST } from "@/data/culture/omikuji";
import { localDateKey } from "@/utils/dailyTreasure";
import { playDangoChime, playUiClick } from "@/utils/soundEffects";
import ShrineIslandScene, { type ShrineTeleportRequest } from "./ShrineIslandScene";
import ShrineApproach from "./ShrineApproach";
import ShrineRouteIcon from "./ShrineRouteIcons";
import ShrineSelector from "./ShrineSelector";
import ShrineRitualFlow, { type RitualPhase } from "./ShrineRitualFlow";
import ShrineSpecialEgg from "./ShrineSpecialEgg";
import ShamushoStampRitual from "./ShamushoStampRitual";
import GoshuinPreview from "./GoshuinPreview";
import OmamoriShopModal from "./OmamoriShopModal";
import OmikujiModal from "./OmikujiModal";
import EmaWishModal from "./EmaWishModal";

const DEFAULT_SHRINE_ID = "fushimi-inari";

const NODE_RITUAL_PHASE: Partial<Record<ShrineRouteNodeId, RitualPhase>> = {
  torii: "torii",
  temizuya: "temizu",
  haiden: "sanpai",
};

/**
 * 神社與御朱印島頁面（掛在既有 /island/shrine-goshuin 動態路由下）。
 *
 * 3D 參道為走入式場景：Q 版角色可用虛擬搖桿／方向鍵自由移動，也可點右側「參道動線」
 * 快捷跳轉。每個節點串接對應互動（參拜流程、專屬彩蛋、社務所蓋章），
 * 完成後寫入文化進度（visitedShrineIds／completedShrineEggIds／collectedGoshuin）。
 */
export default function ShrineIslandPage({ island }: { island: Island }) {
  const { t } = useI18n();
  const mobile = useMobileViewport();
  const culture = useCultureProgress();
  const userProgress = useProgress();
  const { setScene } = useBgm();

  const [selectedShrineId, setSelectedShrineId] = useState(DEFAULT_SHRINE_ID);
  const [routeNode, setRouteNode] = useState<ShrineRouteNodeId>("torii");
  const [nearNode, setNearNode] = useState<ShrineRouteNodeId | null>(null);
  const [ritualOpen, setRitualOpen] = useState(false);
  const [ritualPhase, setRitualPhase] = useState<RitualPhase>("torii");
  const [eggOpen, setEggOpen] = useState(false);
  const [stampOpen, setStampOpen] = useState(false);
  const [omikujiOpen, setOmikujiOpen] = useState(false);
  const [previewShrineId, setPreviewShrineId] = useState<string | null>(null);
  const [omamoriOpen, setOmamoriOpen] = useState(false);
  const [emaOpen, setEmaOpen] = useState(false);
  const [emaViewId, setEmaViewId] = useState<string | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [teleport, setTeleport] = useState<ShrineTeleportRequest | null>(null);

  const teleportKey = useRef(0);
  const virtualMoveRef = useRef<JoystickVector>({ x: 0, y: 0 });
  /**
   * 角色目前所在光圈已觸發過的節點；必須先離開光圈（nearNode 變 null 或換節點）
   * 才允許再次自動觸發，避免關閉彈窗後站在原地又立刻彈出一次參拜視窗。
   */
  const hasTriggeredCurrentStep = useRef<ShrineRouteNodeId | null>(null);
  const stepCooldownUntil = useRef(0);

  useEffect(() => {
    setScene("islands");
  }, [setScene]);

  // 支援 ?shrine=<id> 深連結，方便分享單座神社的參道場景。
  useEffect(() => {
    const shrineParam = new URLSearchParams(window.location.search).get("shrine");
    if (shrineParam && SHRINE_BY_ID[shrineParam]) {
      setSelectedShrineId(shrineParam);
      setRouteNode("torii");
    }
  }, []);

  const selectedShrine = SHRINE_BY_ID[selectedShrineId] ?? SHRINE_BY_ID[DEFAULT_SHRINE_ID];
  const shrines = useMemo(() => Object.values(SHRINE_BY_ID), []);
  const collectedIds = useMemo(
    () => new Set(culture.collectedGoshuin.map((record) => record.shrineId)),
    [culture.collectedGoshuin],
  );
  const collectedCount = shrines.filter((shrine) => collectedIds.has(shrine.id)).length;
  const geographyMasterCollected = culture.isGoshuinCollected(GEOGRAPHY_MASTER_GOSHUIN_ID);
  const selectedRecord = culture.collectedGoshuin.find((record) => record.shrineId === selectedShrine.id);
  const ritualDone = culture.visitedShrineIds.includes(selectedShrine.id);
  const eggCompleted = culture.completedShrineEggIds.includes(selectedShrine.id);
  const previewShrine = previewShrineId ? SHRINE_BY_ID[previewShrineId] : undefined;
  const previewRecord = previewShrineId
    ? culture.collectedGoshuin.find((record) => record.shrineId === previewShrineId)
    : undefined;

  const gateState = getShamushoGateState({
    collected: Boolean(selectedRecord),
    ritualCompleted: ritualDone,
    eggCompleted,
  });

  const completedNodeIds = useMemo<ShrineRouteNodeId[]>(() => {
    const nodes: ShrineRouteNodeId[] = [];
    if (ritualDone) nodes.push("torii", "temizuya", "haiden");
    if (eggCompleted) nodes.push("egg");
    if (selectedRecord) nodes.push("shamusho");
    return nodes;
  }, [eggCompleted, ritualDone, selectedRecord]);

  const closeAllModals = useCallback(() => {
    stepCooldownUntil.current = performance.now() + 900;
    setRitualOpen(false);
    setEggOpen(false);
    setStampOpen(false);
    setOmikujiOpen(false);
    setPreviewShrineId(null);
    setOmamoriOpen(false);
    setEmaOpen(false);
    setEmaViewId(null);
    setCatalogOpen(false);
  }, []);

  const openRitual = useCallback((phase: RitualPhase) => {
    setRitualPhase(phase);
    setEggOpen(false);
    setStampOpen(false);
    setPreviewShrineId(null);
    setCatalogOpen(false);
    setRitualOpen(true);
    playUiClick();
  }, []);

  const handleNodeSelect = useCallback((node: ShrineRouteNodeId) => {
    setRouteNode(node);
    setTeleport({ node, key: teleportKey.current += 1 });
    playUiClick();
    if (NODE_RITUAL_PHASE[node]) {
      openRitual(NODE_RITUAL_PHASE[node] as RitualPhase);
      return;
    }
    if (node === "egg") {
      setRitualOpen(false);
      setStampOpen(false);
      setEggOpen(true);
      return;
    }
    setRitualOpen(false);
    setEggOpen(false);
    setStampOpen(true);
  }, [openRitual]);

  /**
   * 由 3D 場景自動觸發：同一光圈只觸發一次，需離開光圈才會重置。
   *
   * 已經完成過一次參拜（或正在自由漫遊）的神社，走過手水舍與拜殿時不再自動彈窗，
   * 只更新目前動線，改由場景上的「點擊重溫」浮動按鈕讓玩家主動開啟。
   */
  const handleReachNode = useCallback((node: ShrineRouteNodeId) => {
    if (hasTriggeredCurrentStep.current === node && performance.now() < stepCooldownUntil.current) return;
    hasTriggeredCurrentStep.current = node;
    stepCooldownUntil.current = performance.now() + 900;
    if (ritualDone && (node === "temizuya" || node === "haiden")) {
      setRouteNode(node);
      return;
    }
    handleNodeSelect(node);
  }, [handleNodeSelect, ritualDone]);

  /** 離開光圈或走到另一個節點時重置冷卻，允許下一次靠近時重新觸發。 */
  const handleNearNodeChange = useCallback((node: ShrineRouteNodeId | null) => {
    setNearNode(node);
    if (node === null || node !== hasTriggeredCurrentStep.current) {
      hasTriggeredCurrentStep.current = null;
      stepCooldownUntil.current = 0;
    }
  }, []);

  const handleShrineSelect = useCallback((id: string) => {
    setSelectedShrineId(id);
    setRouteNode("torii");
    setTeleport(null);
    setNearNode(null);
    hasTriggeredCurrentStep.current = null;
    stepCooldownUntil.current = 0;
    virtualMoveRef.current = { x: 0, y: 0 };
    setCatalogOpen(false);
    closeAllModals();
    playUiClick();
  }, [closeAllModals]);

  const handleRitualFinished = useCallback(() => {
    culture.markShrineVisited(selectedShrine.id);
    setRouteNode("haiden");
    playDangoChime();
  }, [culture, selectedShrine.id]);

  const handleEggComplete = useCallback(() => {
    culture.markShrineEggCompleted(selectedShrine.id);
    setRouteNode("egg");
    playDangoChime();
  }, [culture, selectedShrine.id]);

  const handleStamp = useCallback(async () => {
    if (!ritualDone) return { ok: false, reason: "ritual-required" };
    if (!eggCompleted) return { ok: false, reason: "egg-required" };
    const result = await culture.collectGoshuin(selectedShrine.id);
    if (result.ok) setRouteNode("shamusho");
    return result;
  }, [culture, eggCompleted, ritualDone, selectedShrine.id]);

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

  const startRitualFor = useCallback((shrineId: string) => {
    setSelectedShrineId(shrineId);
    setRouteNode("torii");
    setPreviewShrineId(null);
    setCatalogOpen(false);
    openRitual("torii");
  }, [openRitual]);

  const handleCollect = useCallback(async (shrineId: string) => {
    if (!culture.visitedShrineIds.includes(shrineId)) {
      startRitualFor(shrineId);
      return { ok: false, reason: "ritual-required" };
    }
    if (!culture.completedShrineEggIds.includes(shrineId)) {
      setSelectedShrineId(shrineId);
      setPreviewShrineId(null);
      setEggOpen(true);
      return { ok: false, reason: "egg-required" };
    }
    return culture.collectGoshuin(shrineId);
  }, [culture, startRitualFor]);

  const omikujiCanFreeDraw = userProgress.progress.omikujiLastFreeDate !== localDateKey(new Date());
  const handleOmikujiDraw = useCallback((): boolean => {
    const todayKey = localDateKey(new Date());
    if (userProgress.progress.omikujiLastFreeDate !== todayKey) {
      userProgress.markOmikujiFreeDraw(todayKey);
      return true;
    }
    return userProgress.spendCoins(OMIKUJI_COST);
  }, [userProgress]);

  const modalOpen = ritualOpen || eggOpen || stampOpen || omikujiOpen || Boolean(previewShrineId)
    || omamoriOpen || emaOpen || catalogOpen;
  const nearNodeLabel = nearNode ? SHRINE_ROUTE_NODES.find((node) => node.id === nearNode)?.nameZh : null;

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
        <span className="inline-flex items-center gap-1"><GameIcon name="sparkle" size={13} />已完成境內彩蛋 <b>{culture.completedShrineEggIds.length}</b> / {shrines.length}</span>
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
      御朱印必須完成參拜與彩蛋後才能收藏。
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
