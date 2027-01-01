"use client";

/**
 * 四大古剎「專屬文化體驗」的 UI 狀態封裝。
 *
 * 每座古剎各記一份互動進度（換回同一座古剎時不會被清掉），
 * 招牌互動完成的那一刻通知頁面把該寺的五步參拜一次補滿，
 * 玩家接著按「一鍵領取御朱印」就能在納經所領印。
 * 規則全部在 `../engine/templeSignatureRitual`。
 */
import { useCallback, useMemo, useState } from "react";
import type { TempleGoshuinId } from "@/data/culture/templeGoshuin";
import { templeSignatureKind, type TempleSpringId } from "@/data/culture/templeSignature";
import {
  applyTempleSignatureAction,
  createTempleSignatureState,
  templeSignatureComplete,
  type TempleSignatureAction,
  type TempleSignatureState,
} from "../engine/templeSignatureRitual";

export interface TempleSignatureApi {
  kind: ReturnType<typeof templeSignatureKind>;
  state: TempleSignatureState;
  complete: boolean;
  /** 專屬體驗面板是否展開。 */
  open: boolean;
  openSignature: () => void;
  closeSignature: () => void;
  pickSpring: (spring: TempleSpringId) => void;
  crawlPillar: () => void;
  prayBuddha: () => void;
}

export function useTempleSignature({
  templeId,
  onComplete,
}: {
  /** 目前參拜的古剎（每座各記一份進度）。 */
  templeId: TempleGoshuinId;
  /** 招牌互動完成時通知頁面補滿五步參拜。 */
  onComplete: () => void;
}): TempleSignatureApi {
  const kind = templeSignatureKind(templeId);
  const [states, setStates] = useState<Record<string, TempleSignatureState>>({});
  const [open, setOpen] = useState(false);
  // 未互動過的古剎共用同一個空狀態實例，避免每次 render 都產生新物件
  // （新物件會讓下游的 useMemo／useCallback 全部失效，形成重繪迴圈）。
  const blank = useMemo(() => createTempleSignatureState(kind), [kind]);
  const state = states[templeId] ?? blank;

  const perform = useCallback((action: TempleSignatureAction) => {
    const current = states[templeId] ?? blank;
    const next = applyTempleSignatureAction(current, action);
    if (next === current) return;
    setStates((previous) => ({ ...previous, [templeId]: next }));
    if (templeSignatureComplete(next) && !templeSignatureComplete(current)) onComplete();
  }, [blank, onComplete, states, templeId]);

  const openSignature = useCallback(() => setOpen(true), []);
  const closeSignature = useCallback(() => setOpen(false), []);
  const pickSpring = useCallback((spring: TempleSpringId) => perform({ type: "spring", spring }), [perform]);
  const crawlPillar = useCallback(() => perform({ type: "pillar" }), [perform]);
  const prayBuddha = useCallback(() => perform({ type: "pray" }), [perform]);

  return useMemo(() => ({
    kind,
    state,
    complete: templeSignatureComplete(state),
    open,
    openSignature,
    closeSignature,
    pickSpring,
    crawlPillar,
    prayBuddha,
  }), [kind, state, open, openSignature, closeSignature, pickSpring, crawlPillar, prayBuddha]);
}
