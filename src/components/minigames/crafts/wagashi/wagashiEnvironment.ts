/**
 * 和菓子小遊戲的環境能力偵測與指標座標換算。
 *
 * 與畫面無關：WebGL 是否可用、是否為手機版、以及把指標事件換成畫布座標。
 */

import { useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { clamp, type CraftPoint as Point } from "../craftMath";
import { WAGASHI_VIEW } from "./wagashiGameData";

export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const loseContext = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

export function stagePoint(event: ReactPointerEvent<HTMLDivElement>): Point {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: clamp(((event.clientX - rect.left) / Math.max(1, rect.width)) * WAGASHI_VIEW.w, 0, WAGASHI_VIEW.w),
    y: clamp(((event.clientY - rect.top) / Math.max(1, rect.height)) * WAGASHI_VIEW.h, 0, WAGASHI_VIEW.h),
  };
}
