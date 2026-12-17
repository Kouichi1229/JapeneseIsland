"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CraftBurstTone = "ink" | "matcha" | "gold";

export interface CraftBurst {
  id: number;
  text: string;
  /** 相對於工藝舞台的百分比座標。 */
  x: number;
  y: number;
  tone: CraftBurstTone;
}

export interface CraftBurstOptions {
  x?: number;
  y?: number;
  tone?: CraftBurstTone;
  hapticMs?: number;
  vibrate?: boolean;
}

/** 手機微震動；不支援的瀏覽器（含桌機）安全略過。 */
export function triggerHaptic(ms = 30) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(ms);
  } catch {
    // 部分瀏覽器在未取得使用者手勢前會丟錯，忽略即可。
  }
}

export function useCraftFeedback() {
  const [bursts, setBursts] = useState<CraftBurst[]>([]);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);

  const burst = useCallback((text: string, options: CraftBurstOptions = {}) => {
    if (options.vibrate !== false) triggerHaptic(options.hapticMs ?? 30);
    const id = counter.current + 1;
    counter.current = id;
    setBursts((current) => [
      ...current.slice(-4),
      {
        id,
        text,
        x: options.x ?? 50,
        y: options.y ?? 42,
        tone: options.tone ?? "ink",
      },
    ]);
    const timer = window.setTimeout(() => {
      setBursts((current) => current.filter((entry) => entry.id !== id));
    }, 1100);
    timers.current.push(timer);
  }, []);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  return { bursts, burst };
}

export function CraftBurstLayer({ bursts }: { bursts: CraftBurst[] }) {
  if (bursts.length === 0) return null;
  return <div className="craft-burst-layer" aria-hidden="true">
    {bursts.map((entry) => <span
      key={entry.id}
      className={`craft-burst craft-burst-${entry.tone}`}
      style={{ left: `${entry.x}%`, top: `${entry.y}%` }}
    >{entry.text}</span>)}
  </div>;
}
