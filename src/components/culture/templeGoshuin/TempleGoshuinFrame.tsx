"use client";

/**
 * 五款古剎御朱印共用的和紙底紙、直書毛筆字與朱紅方印原語。
 *
 * 尺寸、配色與版面座標 100% 取自 `specs/temple-goshuin-design.md`：
 * 160×220 的和紙、外框 #4A3525、朱紅內框、左上三字方印、中央四字直書、
 * 右側兩字直書與右下朱紅落款印。五個御朱印只替換中央紋樣與文字，
 * 不得改動這裡的座標或配色。
 */
import type { ReactNode } from "react";

export const TEMPLE_GOSHUIN_VIEWBOX = "0 0 160 220";
export const TEMPLE_GOSHUIN_WIDTH = 160;
export const TEMPLE_GOSHUIN_HEIGHT = 220;

/** 和紙底與毛筆字共用的明朝體字堆（自託管字型，不依賴 CDN）。 */
export const TEMPLE_GOSHUIN_SERIF =
  '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti TC","Noto Serif TC",serif';

export const TEMPLE_GOSHUIN_COLORS = {
  paper: "#FAF5EB",
  frame: "#4A3525",
  vermilion: "#B83228",
  ink: "#1F1916",
  gold: "#C88A3B",
} as const;

/** 和紙底紙：外框＋內框；特別紀念印改用朱紅外框與金色內框。 */
export function GoshuinPaper({ gold = false }: { gold?: boolean }) {
  return <>
    <rect
      width="160"
      height="220"
      rx="8"
      fill={TEMPLE_GOSHUIN_COLORS.paper}
      stroke={gold ? TEMPLE_GOSHUIN_COLORS.vermilion : TEMPLE_GOSHUIN_COLORS.frame}
      strokeWidth={gold ? 3.5 : 3}
    />
    <rect
      x="6"
      y="6"
      width="148"
      height="208"
      rx="4"
      fill="none"
      stroke={gold ? TEMPLE_GOSHUIN_COLORS.gold : TEMPLE_GOSHUIN_COLORS.vermilion}
      strokeWidth={gold ? 1.5 : 1}
      strokeOpacity={gold ? 1 : 0.4}
    />
  </>;
}

/** 直書毛筆字：一個字一個 y，等距由上往下排。 */
export function GoshuinVerticalText({
  chars,
  x,
  startY,
  gap,
  size,
  fill = TEMPLE_GOSHUIN_COLORS.ink,
}: {
  chars: readonly string[];
  x: number;
  startY: number;
  gap: number;
  size: number;
  fill?: string;
}) {
  return <>
    {chars.map((char, index) => <text
      key={`${char}-${index}`}
      x={x}
      y={startY + gap * index}
      textAnchor="middle"
      fill={fill}
      fontSize={size}
      fontWeight="bold"
      fontFamily={TEMPLE_GOSHUIN_SERIF}
    >{char}</text>)}
  </>;
}

/** 左上朱紅三字方印（山号印）。 */
export function GoshuinSquareSeal({ chars }: { chars: readonly string[] }) {
  return <>
    <rect x="18" y="20" width="28" height="44" rx="2" fill="none" stroke={TEMPLE_GOSHUIN_COLORS.vermilion} strokeWidth="2" />
    <GoshuinVerticalText
      chars={chars}
      x={32}
      startY={34}
      gap={12}
      size={10}
      fill={TEMPLE_GOSHUIN_COLORS.vermilion}
    />
  </>;
}

/** 右下朱紅落款印（兩行小字）。 */
export function GoshuinSignatureSeal({ lines }: { lines: readonly [string, string] }) {
  return <>
    <rect x="114" y="164" width="28" height="28" rx="3" fill={TEMPLE_GOSHUIN_COLORS.vermilion} fillOpacity="0.9" />
    {lines.map((line, index) => <text
      key={line}
      x="128"
      y={176 + index * 11}
      textAnchor="middle"
      fill={TEMPLE_GOSHUIN_COLORS.paper}
      fontSize="9"
      fontWeight="bold"
      fontFamily={TEMPLE_GOSHUIN_SERIF}
    >{line}</text>)}
  </>;
}

/** 每張御朱印的共用外殼：viewBox、aria 標題與和紙底紙。 */
export function TempleGoshuinFrame({
  title,
  className = "",
  gold = false,
  children,
}: {
  title: string;
  className?: string;
  gold?: boolean;
  children: ReactNode;
}) {
  return <svg
    className={`temple-goshuin-svg ${className}`}
    viewBox={TEMPLE_GOSHUIN_VIEWBOX}
    width={TEMPLE_GOSHUIN_WIDTH}
    height={TEMPLE_GOSHUIN_HEIGHT}
    role="img"
    aria-label={title}
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>{title}</title>
    <GoshuinPaper gold={gold} />
    {children}
  </svg>;
}
