"use client";

import { useEffect, type RefObject } from "react";

/**
 * 手機上開啟內嵌小遊戲時，把畫布平滑鎖定到視窗中央，
 * 避免玩家停在頁面下方、只看到半個遊戲畫面。
 */
export function useMobileAutoCenter<T extends HTMLElement>(ref: RefObject<T | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [enabled, ref]);
}
