"use client";

/**
 * 五款古剎御朱印共用的和紙底紙、毛筆書法字與朱紅印泥原語。
 *
 * 版面是「四區鎖定」的單一來源：底紙與雙線外框、中央朱紅寶印底紋（`cx 80 / cy 115`、
 * `opacity 0.28`）、四角印記（左上朱紅山號長方印 `x 16 / y 18`、右上地點直書 `x 136`、
 * 中央四字毛筆大字 `x 80`、右下朱紅白字落款印）。五款御朱印只替換底紋與文字，
 * 不得在各自的檔案裡改動這裡的座標，否則文字又會壓到背景線條。
 */
import { useId, type ReactNode } from "react";

export const TEMPLE_GOSHUIN_VIEWBOX = "0 0 160 220";
export const TEMPLE_GOSHUIN_WIDTH = 160;
export const TEMPLE_GOSHUIN_HEIGHT = 220;

/** 和紙與毛筆字共用的日文和風明朝・毛筆字堆（自託管字型，不依賴 CDN）。 */
export const TEMPLE_GOSHUIN_SERIF =
  "'Yu Mincho', 'Hiragino Mincho ProN', 'BIZ UDMincho', 'Noto Serif JP', serif";

export const TEMPLE_GOSHUIN_COLORS = {
  paper: "#FAF5EB",
  frame: "#4A3525",
  vermilion: "#B83228",
  ink: "#1F1916",
  gold: "#C88A3B",
} as const;

/** 中央四字毛筆大字的統一字級與墨色描邊（26px／字重 900／0.9 墨色描邊）。 */
export const TEMPLE_GOSHUIN_BRUSH = {
  size: 26,
  weight: 900,
  strokeWidth: 0.9,
  startY: 68,
  gap: 32,
} as const;

/** 中央寶印底紋的圓心與透明度（五款統一，保證濃墨大字不壓線）。 */
export const TEMPLE_GOSHUIN_WATERMARK = { cx: 80, cy: 115, opacity: 0.28 } as const;

/** 四角印記的鎖定座標。 */
export const TEMPLE_GOSHUIN_LAYOUT = {
  nameSeal: { x: 16, y: 18, width: 28, height: 44 },
  location: { x: 136, startY: 28 },
  title: { x: 80 },
  signature: { x: 112, y: 160, size: 32 },
} as const;

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** 宣紙質感：細微紙纖維雜訊，只在底紙上淡淡疊一層。 */
function PaperGrain({ id }: { id: string }) {
  return <>
    <filter id={`${id}-paper`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="11" result="grain" />
      <feColorMatrix in="grain" type="saturate" values="0" result="fiber" />
      <feComponentTransfer in="fiber" result="soft">
        <feFuncA type="linear" slope="0.16" intercept="0" />
      </feComponentTransfer>
      <feComposite in="soft" in2="SourceGraphic" operator="in" />
    </filter>
  </>;
}

/** 和紙底紙：暖米色宣紙＋朱紅外框與暗金內框的雙線和風外框。 */
export function GoshuinPaper({ gold = false }: { gold?: boolean }) {
  const paperId = sanitizeId(useId());
  return <>
    <defs>
      <PaperGrain id={paperId} />
    </defs>
    <rect
      width="160"
      height="220"
      rx="8"
      fill={TEMPLE_GOSHUIN_COLORS.paper}
      stroke={gold ? TEMPLE_GOSHUIN_COLORS.vermilion : TEMPLE_GOSHUIN_COLORS.frame}
      strokeWidth={gold ? 3.5 : 3}
    />
    <rect
      width="160"
      height="220"
      rx="8"
      fill={TEMPLE_GOSHUIN_COLORS.ink}
      filter={`url(#${paperId}-paper)`}
      opacity="0.5"
      pointerEvents="none"
    />
    <rect
      x="6"
      y="6"
      width="148"
      height="208"
      rx="4"
      fill="none"
      stroke={gold ? TEMPLE_GOSHUIN_COLORS.gold : TEMPLE_GOSHUIN_COLORS.vermilion}
      strokeWidth={gold ? 1.6 : 1}
      strokeOpacity={gold ? 1 : 0.42}
    />
    <rect
      x="10"
      y="10"
      width="140"
      height="200"
      rx="3"
      fill="none"
      stroke={TEMPLE_GOSHUIN_COLORS.gold}
      strokeWidth="0.7"
      strokeOpacity={gold ? 0.5 : 0.32}
    />
  </>;
}

/**
 * 直書毛筆字：一個字一個 `tspan`，由 `startY` 起等距往下排。
 *
 * `brush` 打開時套上墨色極細描邊與 `feTurbulence` 墨韻濾鏡，
 * 讓大字看起來像毛筆飽滿的墨汁落在和紙上（不是單薄的黑字）。
 */
export function GoshuinVerticalText({
  chars,
  x,
  startY,
  gap,
  size,
  fill = TEMPLE_GOSHUIN_COLORS.ink,
  brush = false,
  fontWeight = 900,
}: {
  chars: readonly string[];
  x: number;
  startY: number;
  gap: number;
  size: number;
  fill?: string;
  brush?: boolean;
  fontWeight?: number;
}) {
  const brushId = sanitizeId(useId());
  return <>
    {brush && <defs>
      <filter id={`${brushId}-brush`} x="-25%" y="-25%" width="150%" height="150%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="ink" />
        <feDisplacementMap in="SourceGraphic" in2="ink" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>}
    <text
      x={x}
      y={startY}
      textAnchor="middle"
      fill={fill}
      fontSize={size}
      fontWeight={fontWeight}
      fontFamily={TEMPLE_GOSHUIN_SERIF}
      stroke={brush ? TEMPLE_GOSHUIN_COLORS.ink : undefined}
      strokeWidth={brush ? TEMPLE_GOSHUIN_BRUSH.strokeWidth : undefined}
      paintOrder="stroke fill"
      filter={brush ? `url(#${brushId}-brush)` : undefined}
      style={{ letterSpacing: brush ? "0.02em" : undefined }}
    >
      {chars.map((char, index) => <tspan key={`${char}-${index}`} x={x} y={startY + gap * index}>{char}</tspan>)}
    </text>
  </>;
}

/** 左上朱紅山號長方印（朱紅印泥蓋在和紙上的效果）。 */
export function GoshuinSquareSeal({ chars }: { chars: readonly string[] }) {
  const { x, y, width, height } = TEMPLE_GOSHUIN_LAYOUT.nameSeal;
  return <>
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx="2.5"
      fill={TEMPLE_GOSHUIN_COLORS.vermilion}
      fillOpacity="0.12"
      stroke={TEMPLE_GOSHUIN_COLORS.vermilion}
      strokeWidth="1.8"
      strokeOpacity="0.95"
    />
    <GoshuinVerticalText
      chars={chars}
      x={x + width / 2}
      startY={y + 14}
      gap={12.5}
      size={11}
      fill={TEMPLE_GOSHUIN_COLORS.vermilion}
      fontWeight={900}
    />
  </>;
}

/** 右上地點直書（浅草／京都／奈良／鎌倉／心願成就），固定在 `x = 136`。 */
export function GoshuinLocationText({ chars }: { chars: readonly string[] }) {
  const { x, startY } = TEMPLE_GOSHUIN_LAYOUT.location;
  const gap = chars.length > 2 ? 18 : 20;
  return <GoshuinVerticalText
    chars={chars}
    x={x}
    startY={startY}
    gap={gap}
    size={14}
    fill={TEMPLE_GOSHUIN_COLORS.ink}
    fontWeight={900}
  />;
}

/** 中央四字毛筆大字：字級、字重、墨色描邊與行距全部走 `TEMPLE_GOSHUIN_BRUSH`。 */
export function GoshuinCenterTitle({ chars }: { chars: readonly string[] }) {
  return <GoshuinVerticalText
    chars={chars}
    x={TEMPLE_GOSHUIN_LAYOUT.title.x}
    startY={TEMPLE_GOSHUIN_BRUSH.startY}
    gap={TEMPLE_GOSHUIN_BRUSH.gap}
    size={TEMPLE_GOSHUIN_BRUSH.size}
    fontWeight={TEMPLE_GOSHUIN_BRUSH.weight}
    fill={TEMPLE_GOSHUIN_COLORS.ink}
    brush
  />;
}

/** 右下朱紅白字篆書落款方印（納経之印／百八達成）。 */
export function GoshuinSignatureSeal({ lines }: { lines: readonly [string, string] }) {
  const { x, y, size } = TEMPLE_GOSHUIN_LAYOUT.signature;
  const centerX = x + size / 2;
  return <>
    <rect
      x={x}
      y={y}
      width={size}
      height={size}
      rx="3"
      fill={TEMPLE_GOSHUIN_COLORS.vermilion}
      fillOpacity="0.92"
      stroke={TEMPLE_GOSHUIN_COLORS.vermilion}
      strokeWidth="1"
    />
    <rect
      x={x + 2.4}
      y={y + 2.4}
      width={size - 4.8}
      height={size - 4.8}
      rx="2"
      fill="none"
      stroke={TEMPLE_GOSHUIN_COLORS.paper}
      strokeWidth="0.7"
      strokeOpacity="0.55"
    />
    {lines.map((line, index) => <text
      key={line}
      x={centerX}
      y={y + 13 + index * 12}
      textAnchor="middle"
      fill={TEMPLE_GOSHUIN_COLORS.paper}
      fontSize="9.5"
      fontWeight={900}
      fontFamily={TEMPLE_GOSHUIN_SERIF}
      style={{ letterSpacing: "0.04em" }}
    >{line}</text>)}
  </>;
}

/**
 * 中央半透明朱紅寶印底紋的容器：統一套上 `opacity 0.28` 並把設計稿的 110 中心
 * 平移到 `cy 115`（設計稿的波紋／蓮華／梵鐘座標一律保持逐字一致）。
 */
export function GoshuinWatermark({ children }: { children: ReactNode }) {
  return <g
    opacity={TEMPLE_GOSHUIN_WATERMARK.opacity}
    transform={`translate(0 ${TEMPLE_GOSHUIN_WATERMARK.cy - 110})`}
  >{children}</g>;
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
