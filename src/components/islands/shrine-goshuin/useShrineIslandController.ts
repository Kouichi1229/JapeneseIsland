"use client";

/**
 * 神社與御朱印島頁面的狀態與動作（把 560 行的頁面元件拆成「控制器＋畫面」）。
 *
 * 3D 參道、參拜流程、專屬彩蛋、社務所蓋章、御守與繪馬的狀態全部集中在這裡；
 * 頁面只負責組裝 JSX，任何規則變更都不必再翻畫面檔。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { JoystickVector } from "@/components/ui/VirtualJoystick";
import { useBgm } from "@/components/audio/BgmManager";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useProgress } from "@/hooks/useProgress";
import { useI18n } from "@/i18n";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { GEOGRAPHY_MASTER_GOSHUIN_ID } from "@/features/culture/constants";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import { SHRINE_ROUTE_NODES, type ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import { getShamushoGateState } from "@/features/culture/shrineRitualGate";
import { shrineGoshuinCount } from "@/features/culture/shrine/shamushoGoshuin";
import { OMIKUJI_COST } from "@/data/culture/omikuji";
import { localDateKey } from "@/utils/dailyTreasure";
import { playDangoChime, playUiClick } from "@/utils/soundEffects";
import type { ShrineTeleportRequest } from "./ShrineIslandScene";
import type { RitualPhase } from "./ShrineRitualFlow";

const DEFAULT_SHRINE_ID = "fushimi-inari";

/** 參道節點 → 參拜流程階段。 */
const NODE_RITUAL_PHASE: Partial<Record<ShrineRouteNodeId, RitualPhase>> = {
  torii: "torii",
  temizuya: "temizu",
  haiden: "sanpai",
};

export function useShrineIslandController() {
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
  // 圖鑑 `X / 8` 與護照補寫共用同一個算法（`shrineGoshuinCount`），兩邊不會再算出不同數字。
  const collectedCount = shrineGoshuinCount(shrines.map((shrine) => shrine.id), collectedIds);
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

  /**
   * 打開社務所頒發御朱印彈窗的唯一入口。
   *
   * 所有入口（參道節點、參拜完成頁、彩蛋完成頁、圖鑑）都走這裡：
   * 先把動線標到「社務所」，再開彈窗；彈窗一開啟就會自動入冊（雙重防呆），
   * 因此不論玩家最後按「收入御朱印收藏冊」、「關閉」或「✕」，收藏與第 5 步都不會漏。
   */
  const openShamusho = useCallback(() => {
    setRitualOpen(false);
    setEggOpen(false);
    setPreviewShrineId(null);
    setOmamoriOpen(false);
    setEmaOpen(false);
    setEmaViewId(null);
    setCatalogOpen(false);
    setRouteNode("shamusho");
    setStampOpen(true);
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
    openShamusho();
  }, [openRitual, openShamusho]);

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

  return {
    t, mobile, culture, userProgress,
    selectedShrine, selectedShrineId, shrines, collectedIds, collectedCount,
    geographyMasterCollected, selectedRecord, previewShrine, previewRecord,
    ritualDone, eggCompleted, gateState, completedNodeIds,
    routeNode, nearNode, nearNodeLabel, modalOpen, omikujiCanFreeDraw,
    ritualOpen, ritualPhase, eggOpen, stampOpen, omikujiOpen, previewShrineId,
    omamoriOpen, emaOpen, emaViewId, catalogOpen, teleport, virtualMoveRef,
    setRitualOpen, setEggOpen, setStampOpen, setOmikujiOpen, setPreviewShrineId,
    setOmamoriOpen, setEmaOpen, setEmaViewId, setCatalogOpen,
    closeAllModals, openRitual, openShamusho, handleNodeSelect, handleReachNode, handleNearNodeChange,
    handleShrineSelect, handleRitualFinished, handleEggComplete, handleStamp,
    openPreview, openOmamori, openEmaRack, openEmaWish, startRitualFor, handleCollect,
    handleOmikujiDraw,
  };
}

export type ShrineIslandController = ReturnType<typeof useShrineIslandController>;
