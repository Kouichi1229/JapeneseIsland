"use client";

import type { ShrineRouteIconId } from "@/data/culture/shrineRituals";
import type { TempleStepIconId } from "@/data/culture/templePilgrimage";

/**
 * 參道動線的統一可愛描邊塗色 SVG 圖示（不使用系統原生 Emoji）。
 *
 * 全部採 24×24 viewBox、圓角描邊（stroke-linejoin/linecap round）與同一組
 * 朱紅／木色／金色／水藍配色，縮到 16px 仍能辨識。
 * 神社動線與古寺五步共用同一個元件，只差在圖示名稱。
 */
export type ShrineRouteIconName = ShrineRouteIconId | TempleStepIconId;

const OUTLINE = "#3b2f28";
const VERMILION = "#c9452f";
const VERMILION_DARK = "#96311f";
const WOOD = "#c9955f";
const WOOD_DARK = "#8a6136";
const GOLD = "#e8b955";
const WATER = "#7fc6dc";
const PAPER = "#fdf7ea";
const SAKURA = "#ef9db6";

export default function ShrineRouteIcon({
  name,
  size = 18,
  className = "",
}: {
  name: ShrineRouteIconName;
  size?: number;
  className?: string;
}) {
  return <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={`shrine-route-icon ${className}`.trim()}
    fill="none"
    stroke={OUTLINE}
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {name === "torii" && <>
      <path d="M3.2 6.2c2.9.9 5.8 1.3 8.8 1.3s5.9-.4 8.8-1.3" fill={VERMILION_DARK} />
      <path d="M4.6 8.4h14.8" stroke={VERMILION} strokeWidth={2.1} />
      <path d="M6.4 9.6v9.2M17.6 9.6v9.2" stroke={VERMILION} strokeWidth={2} />
      <path d="M5.8 12.4h12.4" stroke={VERMILION} strokeWidth={1.8} />
      <path d="M12 9.8v2.4" stroke={GOLD} strokeWidth={1.8} />
      <path d="M6.4 18.8h-1M17.6 18.8h1" stroke={WOOD_DARK} />
    </>}

    {name === "ladle" && <>
      <path d="M4.4 19.6c3.1-1.1 6.3-3.6 8.7-6.4" stroke={WOOD_DARK} strokeWidth={2.1} />
      <path d="M13.1 13.2c1.5-1.9 3.6-3.4 5.3-4.2" stroke={WOOD} strokeWidth={2.1} />
      <path d="M15.6 5.3c2.6-.9 4.9.6 4.6 3.1-.3 2.3-2.9 3.9-5.1 2.9-1.7-.8-1.6-5.1.5-6z" fill={WOOD} />
      <path d="M4.2 20.2c1.2-.4 2.4-.9 3.4-1.6" stroke={WATER} strokeWidth={1.8} />
      <path d="M5.6 17.3c.8-.2 1.6-.5 2.3-.9" stroke={WATER} strokeWidth={1.4} />
    </>}

    {name === "saisen" && <>
      <path d="M4 10.4h16v8.8H4z" fill={WOOD} />
      <path d="M3.4 10.4 12 6.2l8.6 4.2z" fill={WOOD_DARK} />
      <path d="M7.2 13.4h9.6M7.2 15.4h9.6" stroke={WOOD_DARK} strokeWidth={1.3} />
      <circle cx="12" cy="5.4" r="2.2" fill={GOLD} />
      <path d="M12 4.3v2.2M10.9 5.4h2.2" stroke={OUTLINE} strokeWidth={1.1} />
    </>}

    {name === "sparkle" && <>
      <path d="M12 3.4 13.7 8.6 19 10.3 13.7 12 12 17.2 10.3 12 5 10.3 10.3 8.6z" fill={GOLD} />
      <path d="M18.4 15.2 19.2 17.5 21.5 18.3 19.2 19.1 18.4 21.4 17.6 19.1 15.3 18.3 17.6 17.5z" fill={SAKURA} />
      <path d="M5.4 16.2 6 17.8 7.6 18.4 6 19 5.4 20.6 4.8 19 3.2 18.4 4.8 17.8z" fill={VERMILION} />
    </>}

    {name === "goshuin" && <>
      <path d="M5.2 4.6h10.6c1.5 0 2.6 1.2 2.6 2.6v12.2H7.8c-1.5 0-2.6-1.2-2.6-2.6z" fill={PAPER} />
      <path d="M5.2 16.8c0-1.4 1.2-2.6 2.6-2.6h10.6" stroke={WOOD_DARK} />
      <path d="M7.4 6.6c2.2-.5 4.4-.5 6.6 0" stroke={OUTLINE} strokeWidth={1.1} />
      <circle cx="14.4" cy="11.6" r="2.4" fill={VERMILION} />
      <path d="M13.1 11.6h2.6M14.4 10.3v2.6" stroke={PAPER} strokeWidth={1.2} />
      <path d="M7.6 9.2h4.2M7.6 11.2h3.4M7.6 13.2h4.6" stroke={OUTLINE} strokeWidth={0.9} />
    </>}

    {/* 古寺五步：山門、常香爐、鐘樓、合掌、納經所。 */}
    {name === "sanmon" && <>
      <path d="M3.4 7.4c3.1 1 6.2 1.4 8.6 1.4s5.5-.4 8.6-1.4" stroke={VERMILION_DARK} strokeWidth={2.1} />
      <path d="M4.4 9.8h15.2" stroke={VERMILION} strokeWidth={2.2} />
      <path d="M6.6 9.8v9.4M17.4 9.8v9.4" stroke={VERMILION} strokeWidth={2} />
      <path d="M9.2 13.2h5.6v6h-5.6z" fill={WOOD} />
      <path d="M9.2 16.2h5.6" stroke={WOOD_DARK} strokeWidth={1.1} />
      <circle cx="12" cy="12.1" r="1.5" fill={GOLD} />
    </>}

    {name === "censer" && <>
      <path d="M6.2 13.4h11.6l-1.2 5.4H7.4z" fill={WOOD_DARK} />
      <path d="M5.4 13.4h13.2" stroke={GOLD} strokeWidth={2} />
      <path d="M4.4 9.2c1.4-1.6 3.2-2.4 5-2.4M19.6 9.2c-1.4-1.6-3.2-2.4-5-2.4" stroke={PAPER} strokeWidth={1.6} />
      <path d="M9.6 8.2c0-1.6 1.1-2.6 2.4-2.6s2.4 1 2.4 2.6" stroke={PAPER} strokeWidth={1.6} />
      <path d="M12 4.4v1.2" stroke={GOLD} strokeWidth={1.6} />
      <path d="M9 11.6h6" stroke={OUTLINE} strokeWidth={1.1} />
    </>}

    {name === "bell" && <>
      <path d="M12 5.4c3 0 4.6 2.4 4.6 5.6 0 3 .8 4.4 1.6 5.2H5.8c.8-.8 1.6-2.2 1.6-5.2 0-3.2 1.6-5.6 4.6-5.6z" fill={GOLD} />
      <path d="M5.8 16.2h12.4" stroke={VERMILION_DARK} strokeWidth={1.8} />
      <path d="M12 3.4v2" stroke={WOOD_DARK} strokeWidth={1.6} />
      <circle cx="12" cy="18.4" r="1.5" fill={WOOD} />
      <path d="M9.4 19.8h5.2" stroke={OUTLINE} strokeWidth={1.2} />
      <path d="M19.4 8.2 21 7M19.4 11.4H21.4" stroke={VERMILION} strokeWidth={1.5} />
    </>}

    {name === "gassho" && <>
      <path d="M12 4.6c-1.4 2.2-2.6 4.6-2.6 7 0 2.6 1.1 4.4 2.6 6.2 1.5-1.8 2.6-3.6 2.6-6.2 0-2.4-1.2-4.8-2.6-7z" fill={PAPER} />
      <path d="M12 4.6v13.2" stroke={WOOD_DARK} strokeWidth={1.1} />
      <path d="M5.6 8.4c1.6 1.6 2.6 3.4 3.2 5.2M18.4 8.4c-1.6 1.6-2.6 3.4-3.2 5.2" stroke={VERMILION} strokeWidth={1.8} />
      <path d="M8.8 19.2h6.4" stroke={OUTLINE} strokeWidth={1.2} />
    </>}

    {name === "seal" && <>
      <rect x="5.4" y="4.6" width="13.2" height="14.8" rx="1.8" fill={PAPER} />
      <path d="M8.4 8.2h7.2M8.4 11.2h5" stroke={OUTLINE} strokeWidth={1.1} />
      <circle cx="14.6" cy="15.4" r="2.8" fill={VERMILION} />
      <path d="M13.2 15.4h2.8M14.6 14v2.8" stroke={PAPER} strokeWidth={1.2} />
      <path d="M12 19.4v1.6" stroke={WOOD_DARK} strokeWidth={1.4} />
    </>}
  </svg>;
}

/** 已完成／上鎖的節點狀態圖示，與動線圖示共用同一套描邊風格。 */
export function ShrineRouteStateIcon({
  state,
  order,
  size = 18,
}: {
  state: "done" | "locked" | "todo";
  order: number;
  size?: number;
}) {
  if (state === "todo") return <span className="shrine-route-order">{order}</span>;
  return <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke={state === "done" ? "#f2fff5" : "#f6e8d6"}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {state === "done"
      ? <path d="M5.4 12.4 10 17l8.6-9.4" />
      : <>
        <rect x="5.6" y="10.4" width="12.8" height="8.8" rx="2" fill="#3b2f28" />
        <path d="M8.6 10.4V8.2a3.4 3.4 0 0 1 6.8 0v2.2" />
      </>}
  </svg>;
}
