/**
 * 御朱印 SVG 場景模型（純函式，不匯入 React／DOM）。
 *
 * 依 PRD §6.3 的安全要求：
 * - 印章形狀只能從 GoshuinStampShape 白名單產生（switch 逐一列舉，未知值不渲染印章）。
 * - 顏色必須通過 hex 驗證；題字與印章文字只取自本地靜態資料。
 * - 筆觸只用少量 path／stroke-linecap／stroke-linejoin，不隨機生成節點。
 * - 全部幾何為本站原創示意，不是任何神社的官方印影。
 *
 * React 元件（GoshuinSvg）與驗證腳本共用同一份場景，避免兩套繪製邏輯走鐘。
 */

import { GOSHUIN_STAMP_SHAPES } from "../constants";
import type { GoshuinStampShape, GoshuinSvgStyle } from "../types";

export const GOSHUIN_VIEWBOX = "0 0 240 320";
export const GOSHUIN_WIDTH = 240;
export const GOSHUIN_HEIGHT = 320;

/** 自託管或系統字體 fallback，不依賴外部 CDN。 */
export const GOSHUIN_FONT_STACK = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti TC",serif';

/** 蓋在紅印上的文字色；驗證腳本用它區分「印面文字」與「版面文字」。 */
export const GOSHUIN_SEAL_TEXT_FILL = "#FFF6E8";

/**
 * 版面骨架：毛筆題字走左側直書、令和日期走右側直書、紅印縮小後落在右下留白，
 * 左下角再壓一枚小朱印。三方彼此留出明確間距，不再互相壓線。
 */
export const GOSHUIN_LAYOUT = {
  calligraphyX: 70,
  calligraphyTop: 54,
  dateX: 200,
  dateTop: 62,
  stamp: { cx: 146, cy: 236, size: 78 },
  cornerSeal: { x: 42, y: 286, size: 30 },
  footerY: 296,
} as const;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const round = (value: number) => Number(value.toFixed(2));

export function isValidGoshuinColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

export function isGoshuinStampShape(value: string): value is GoshuinStampShape {
  return (GOSHUIN_STAMP_SHAPES as readonly string[]).includes(value);
}

export function isValidGoshuinStyle(style: GoshuinSvgStyle): boolean {
  return isGoshuinStampShape(style.stampShape)
    && isValidGoshuinColor(style.primaryColor)
    && isValidGoshuinColor(style.secondaryColor)
    && style.calligraphyText.length > 0
    && style.calligraphyText.length <= 10
    && style.sealText.length > 0
    && style.sealText.length <= 4
    && style.motif.length > 0;
}

export type GoshuinPrimitive =
  | { kind: "rect"; x: number; y: number; width: number; height: number; rx?: number; fill: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "path"; d: string; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "text"; x: number; y: number; text: string; size: number; fill: string; anchor?: "start" | "middle" | "end"; weight?: number; spacing?: number; opacity?: number; font?: string };

export interface GoshuinScene {
  viewBox: string;
  width: number;
  height: number;
  background: string;
  title: string;
  primitives: GoshuinPrimitive[];
}

export interface GoshuinSceneOptions {
  /** 御朱印標題（神社名或「地理達人」），只用於 <title> 與 aria。 */
  title: string;
  /** 縮圖模式省略部分裝飾，幾何預算更低。 */
  compact?: boolean;
}

function verticalText(
  x: number,
  startY: number,
  text: string,
  size: number,
  gap: number,
  fill: string,
  opacity = 1,
): GoshuinPrimitive[] {
  return Array.from(text).slice(0, 10).map((char, index) => ({
    kind: "text" as const,
    x,
    y: round(startY + index * gap),
    text: char,
    size,
    fill,
    anchor: "middle" as const,
    weight: 600,
    opacity,
    font: GOSHUIN_FONT_STACK,
  }));
}

function stampGeometry(style: GoshuinSvgStyle, cx: number, cy: number, size: number): GoshuinPrimitive[] {
  const half = size / 2;
  const primary = style.primaryColor;
  const secondary = style.secondaryColor;
  const shape = style.stampShape;

  switch (shape) {
    case "circle":
      return [
        { kind: "circle", cx, cy, r: half, fill: primary },
        { kind: "circle", cx, cy, r: half - 7, fill: "none", stroke: secondary, strokeWidth: 2, opacity: 0.85 },
      ];
    case "square":
      return [
        { kind: "rect", x: round(cx - half), y: round(cy - half), width: size, height: size, rx: 12, fill: primary },
        { kind: "rect", x: round(cx - half + 7), y: round(cy - half + 7), width: size - 14, height: size - 14, rx: 8, fill: "none", stroke: secondary, strokeWidth: 2, opacity: 0.85 },
      ];
    case "fox": {
      const d = [
        `M ${round(cx - 40)} ${round(cy + 34)}`,
        `L ${round(cx - 46)} ${round(cy - 34)}`,
        `L ${round(cx - 20)} ${round(cy - 10)}`,
        `L ${round(cx + 20)} ${round(cy - 10)}`,
        `L ${round(cx + 46)} ${round(cy - 34)}`,
        `L ${round(cx + 40)} ${round(cy + 34)}`,
        "Z",
      ].join(" ");
      return [
        { kind: "path", d, fill: primary },
        { kind: "circle", cx: round(cx - 18), cy: round(cy + 4), r: 5, fill: secondary },
        { kind: "circle", cx: round(cx + 18), cy: round(cy + 4), r: 5, fill: secondary },
        { kind: "path", d: `M ${round(cx - 10)} ${round(cy + 24)} L ${round(cx)} ${round(cy + 14)} L ${round(cx + 10)} ${round(cy + 24)}`, fill: "none", stroke: secondary, strokeWidth: 3 },
      ];
    }
    case "torii": {
      const d = [
        `M ${round(cx - 48)} ${round(cy - 34)} L ${round(cx + 48)} ${round(cy - 34)} L ${round(cx + 43)} ${round(cy - 25)} L ${round(cx - 43)} ${round(cy - 25)} Z`,
        `M ${round(cx - 34)} ${round(cy - 22)} L ${round(cx + 34)} ${round(cy - 22)} L ${round(cx + 31)} ${round(cy - 13)} L ${round(cx - 31)} ${round(cy - 13)} Z`,
        `M ${round(cx - 29)} ${round(cy - 13)} L ${round(cx - 20)} ${round(cy - 13)} L ${round(cx - 16)} ${round(cy + 38)} L ${round(cx - 25)} ${round(cy + 38)} Z`,
        `M ${round(cx + 20)} ${round(cy - 13)} L ${round(cx + 29)} ${round(cy - 13)} L ${round(cx + 25)} ${round(cy + 38)} L ${round(cx + 16)} ${round(cy + 38)} Z`,
      ].join(" ");
      return [
        { kind: "path", d, fill: primary },
        { kind: "path", d: `M ${round(cx - 36)} ${round(cy + 6)} L ${round(cx + 36)} ${round(cy + 6)}`, fill: "none", stroke: secondary, strokeWidth: 4 },
      ];
    }
    case "sakura": {
      const petals: string[] = [];
      for (let index = 0; index < 5; index += 1) {
        const angle = (-90 + index * 72) * (Math.PI / 180);
        const left = angle - 0.42;
        const right = angle + 0.42;
        const tipX = cx + Math.cos(angle) * half;
        const tipY = cy + Math.sin(angle) * half;
        const leftX = cx + Math.cos(left) * half * 0.52;
        const leftY = cy + Math.sin(left) * half * 0.52;
        const rightX = cx + Math.cos(right) * half * 0.52;
        const rightY = cy + Math.sin(right) * half * 0.52;
        petals.push(`M ${round(cx)} ${round(cy)} Q ${round(leftX)} ${round(leftY)} ${round(tipX)} ${round(tipY)} Q ${round(rightX)} ${round(rightY)} ${round(cx)} ${round(cy)} Z`);
      }
      return [
        { kind: "path", d: petals.join(" "), fill: primary },
        { kind: "circle", cx, cy, r: round(half * 0.2), fill: secondary },
      ];
    }
    case "wave": {
      const waves = [8, 22, 36].map((offset) => (
        `M ${round(cx - 38)} ${round(cy + offset)} Q ${round(cx - 19)} ${round(cy + offset - 18)} ${round(cx)} ${round(cy + offset)} T ${round(cx + 38)} ${round(cy + offset)}`
      ));
      return [
        { kind: "circle", cx, cy, r: half, fill: primary },
        { kind: "path", d: waves.join(" "), fill: "none", stroke: secondary, strokeWidth: 5 },
      ];
    }
    case "crest": {
      const points = Array.from({ length: 6 }, (_, index) => {
        const angle = (-90 + index * 60) * (Math.PI / 180);
        return `${round(cx + Math.cos(angle) * half * 0.62)} ${round(cy + Math.sin(angle) * half * 0.62)}`;
      });
      return [
        { kind: "circle", cx, cy, r: half, fill: primary },
        { kind: "path", d: `M ${points.join(" L ")} Z`, fill: "none", stroke: secondary, strokeWidth: 3 },
        { kind: "circle", cx, cy, r: round(half * 0.18), fill: secondary },
      ];
    }
    case "shimenawa": {
      const rope: string[] = [];
      for (let index = 0; index <= 8; index += 1) {
        const x = cx - 38 + index * 9.5;
        rope.push(`${index === 0 ? "M" : "L"} ${round(x)} ${round(cy - 20 + (index % 2 === 0 ? -7 : 7))}`);
      }
      const tassels = [-18, 0, 18].map((offset) => (
        `M ${round(cx + offset)} ${round(cy + 2)} L ${round(cx + offset)} ${round(cy + 34)}`
      ));
      return [
        { kind: "circle", cx, cy, r: half, fill: primary },
        { kind: "path", d: rope.join(" "), fill: "none", stroke: secondary, strokeWidth: 6 },
        { kind: "path", d: tassels.join(" "), fill: "none", stroke: secondary, strokeWidth: 3 },
      ];
    }
    default:
      return [];
  }
}

function sealTextPrimitives(style: GoshuinSvgStyle, cx: number, cy: number, stampSize: number): GoshuinPrimitive[] {
  const text = Array.from(style.sealText).slice(0, 4).join("");
  const size = Math.round(stampSize * (text.length >= 3 ? 0.19 : 0.24));
  return [{
    kind: "text",
    x: cx,
    y: round(cy + size * 0.34),
    text,
    size,
    fill: GOSHUIN_SEAL_TEXT_FILL,
    anchor: "middle",
    weight: 700,
    spacing: text.length > 2 ? 1 : 3,
    font: GOSHUIN_FONT_STACK,
  }];
}

/** 左下角小朱印：兩字以內的社名略稱，外框與印面文字都留在印章內。 */
function cornerSealPrimitives(style: GoshuinSvgStyle): GoshuinPrimitive[] {
  const { x, y, size } = GOSHUIN_LAYOUT.cornerSeal;
  const chars = Array.from(style.sealText).slice(0, 2).join("");
  const gap = round(size * 0.42);
  const startY = round(y - ((chars.length - 1) * gap) / 2 + size * 0.12);
  return [
    { kind: "rect", x: x - size / 2, y: y - size / 2, width: size, height: size, rx: 5, fill: style.primaryColor, opacity: 0.92 },
    { kind: "rect", x: x - size / 2 + 3, y: y - size / 2 + 3, width: size - 6, height: size - 6, rx: 3, fill: "none", stroke: GOSHUIN_SEAL_TEXT_FILL, strokeWidth: 1, opacity: 0.7 },
    ...verticalText(x, startY, chars, size * 0.4, gap, GOSHUIN_SEAL_TEXT_FILL, 0.95),
  ];
}

/** 產生決定性御朱印場景；相同 style + 日期永遠得到相同結果。 */
export function buildGoshuinScene(
  style: GoshuinSvgStyle,
  eraLabel: string,
  options: GoshuinSceneOptions,
): GoshuinScene {
  if (!isValidGoshuinStyle(style)) {
    throw new RangeError("Invalid goshuin style");
  }
  const paper = "#FCF7EC";
  const ink = "#2A2320";
  const primitives: GoshuinPrimitive[] = [
    { kind: "rect", x: 0, y: 0, width: GOSHUIN_WIDTH, height: GOSHUIN_HEIGHT, fill: paper },
    { kind: "rect", x: 10, y: 10, width: 220, height: 300, rx: 4, fill: "none", stroke: style.primaryColor, strokeWidth: 2, opacity: 0.55 },
    { kind: "rect", x: 18, y: 18, width: 204, height: 284, rx: 2, fill: "none", stroke: style.secondaryColor, strokeWidth: 1, opacity: 0.5 },
  ];

  const calligraphy = Array.from(style.calligraphyText).slice(0, 8).join("");
  const calligraphySize = calligraphy.length > 5 ? 26 : 32;
  const calligraphyGap = calligraphy.length > 5 ? 28 : 34;
  const calligraphyBottom = GOSHUIN_LAYOUT.calligraphyTop + Math.max(0, calligraphy.length - 1) * calligraphyGap;
  primitives.push(...verticalText(
    GOSHUIN_LAYOUT.calligraphyX,
    GOSHUIN_LAYOUT.calligraphyTop,
    calligraphy,
    calligraphySize,
    calligraphyGap,
    ink,
  ));

  if (!options.compact) {
    // 題字下方的小收筆，留在左側直書欄內，不橫越紅印。
    const brushY = round(calligraphyBottom + calligraphySize * 0.72);
    primitives.push({
      kind: "path",
      d: `M ${GOSHUIN_LAYOUT.calligraphyX - 15} ${brushY} Q ${GOSHUIN_LAYOUT.calligraphyX} ${round(brushY + 6)} ${GOSHUIN_LAYOUT.calligraphyX + 15} ${round(brushY - 2)}`,
      fill: "none",
      stroke: style.secondaryColor,
      strokeWidth: 3,
      opacity: 0.75,
    });
  }

  const { stamp } = GOSHUIN_LAYOUT;
  // 紅印外圈的淡色光暈當作背景浮水印，不與任何文字重疊。
  primitives.push({
    kind: "circle",
    cx: stamp.cx,
    cy: stamp.cy,
    r: round(stamp.size * 0.58),
    fill: style.primaryColor,
    opacity: 0.07,
  });
  primitives.push(...stampGeometry(style, stamp.cx, stamp.cy, stamp.size).map((primitive) => (
    primitive.kind !== "text" && primitive.fill === style.primaryColor
      ? { ...primitive, opacity: 0.94 }
      : primitive
  )));
  primitives.push(...sealTextPrimitives(style, stamp.cx, stamp.cy, stamp.size));
  primitives.push(...cornerSealPrimitives(style));

  primitives.push(...verticalText(GOSHUIN_LAYOUT.dateX, GOSHUIN_LAYOUT.dateTop, eraLabel, 11, 13.5, ink, 0.86));

  if (!options.compact) {
    primitives.push({
      kind: "text",
      x: 120,
      y: GOSHUIN_LAYOUT.footerY,
      text: "ゲームオリジナル",
      size: 8.5,
      fill: style.secondaryColor,
      anchor: "middle",
      spacing: 1.4,
      opacity: 0.9,
      font: GOSHUIN_FONT_STACK,
    });
  }

  return {
    viewBox: GOSHUIN_VIEWBOX,
    width: GOSHUIN_WIDTH,
    height: GOSHUIN_HEIGHT,
    background: paper,
    title: options.title,
    primitives,
  };
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&apos;";
    }
  });
}

function attrs(pairs: Array<[string, string | number | undefined]>): string {
  return pairs
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => `${key}="${typeof value === "number" ? round(value) : escapeXml(String(value))}"`)
    .join(" ");
}

/**
 * 把場景序列化成獨立 SVG 字串；僅供驗證腳本與離線檢查使用，
 * 畫面渲染走 React 元素，不使用 dangerouslySetInnerHTML。
 */
export function serializeGoshuinScene(scene: GoshuinScene): string {
  const body = scene.primitives.map((primitive) => {
    switch (primitive.kind) {
      case "rect":
        return `<rect ${attrs([
          ["x", primitive.x], ["y", primitive.y], ["width", primitive.width], ["height", primitive.height],
          ["rx", primitive.rx], ["fill", primitive.fill], ["stroke", primitive.stroke],
          ["stroke-width", primitive.strokeWidth], ["opacity", primitive.opacity],
        ])} />`;
      case "circle":
        return `<circle ${attrs([
          ["cx", primitive.cx], ["cy", primitive.cy], ["r", primitive.r], ["fill", primitive.fill],
          ["stroke", primitive.stroke], ["stroke-width", primitive.strokeWidth], ["opacity", primitive.opacity],
        ])} />`;
      case "path":
        return `<path ${attrs([
          ["d", primitive.d], ["fill", primitive.fill ?? "none"], ["stroke", primitive.stroke],
          ["stroke-width", primitive.strokeWidth], ["stroke-linecap", "round"], ["stroke-linejoin", "round"],
          ["opacity", primitive.opacity],
        ])} />`;
      case "text":
        return `<text ${attrs([
          ["x", primitive.x], ["y", primitive.y], ["font-size", primitive.size], ["fill", primitive.fill],
          ["text-anchor", primitive.anchor], ["font-weight", primitive.weight], ["letter-spacing", primitive.spacing],
          ["opacity", primitive.opacity], ["font-family", primitive.font ?? GOSHUIN_FONT_STACK],
        ])}>${escapeXml(primitive.text)}</text>`;
      default:
        return "";
    }
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${scene.viewBox}" width="${scene.width}" height="${scene.height}" role="img" aria-label="${escapeXml(scene.title)}"><title>${escapeXml(scene.title)}</title>${body}</svg>`;
}
