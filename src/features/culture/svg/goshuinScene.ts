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

import { GOSHUIN_ILLUSTRATIONS, GOSHUIN_STAMP_SHAPES } from "../constants";
import type { GoshuinIllustrationId, GoshuinStampShape, GoshuinSvgStyle } from "../types";

export const GOSHUIN_VIEWBOX = "0 0 240 320";
export const GOSHUIN_WIDTH = 240;
export const GOSHUIN_HEIGHT = 320;

/** 自託管或系統字體 fallback，不依賴外部 CDN。 */
export const GOSHUIN_FONT_STACK = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Songti TC",serif';

/** 蓋在紅印上的文字色；驗證腳本用它區分「印面文字」與「版面文字」。 */
export const GOSHUIN_SEAL_TEXT_FILL = "#FFF6E8";

/**
 * 版面骨架：
 * - 完整社名毛筆題字直書於正中央。
 * - 令和參拜日期直書於左側。
 * - 右上直書「奉拝」並壓一枚朱紅「奉拝印」。
 * - 正中央壓大型半透明朱紅神紋印。
 * - 右下壓方形「神社名朱印」。
 */
export const GOSHUIN_LAYOUT = {
  frame: { outer: 8, inner: 15 },
  calligraphyX: 120,
  calligraphyTop: 52,
  calligraphyGap: 32,
  calligraphySize: 30,
  dateX: 42,
  dateTop: 74,
  honorific: { x: 204, top: 38, gap: 17, size: 13 },
  honorificSeal: { cx: 204, cy: 86, size: 30 },
  /** 中央大型半透明神紋印（浮水印）。 */
  stamp: { cx: 120, cy: 196, size: 150 },
  /** 右下方形神社名朱印。 */
  cornerSeal: { x: 196, y: 274, size: 48 },
  footerY: 302,
} as const;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const round = (value: number) => Number(value.toFixed(2));

export function isValidGoshuinColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

export function isGoshuinStampShape(value: string): value is GoshuinStampShape {
  return (GOSHUIN_STAMP_SHAPES as readonly string[]).includes(value);
}

export function isGoshuinIllustration(value: string): value is GoshuinIllustrationId {
  return (GOSHUIN_ILLUSTRATIONS as readonly string[]).includes(value);
}

export function isValidGoshuinStyle(style: GoshuinSvgStyle): boolean {
  return isGoshuinStampShape(style.stampShape)
    && isValidGoshuinColor(style.primaryColor)
    && isValidGoshuinColor(style.secondaryColor)
    && style.calligraphyText.length > 0
    && style.calligraphyText.length <= 10
    && style.sealText.length > 0
    && style.sealText.length <= 4
    && style.motif.length > 0
    && (style.illustration === undefined || isGoshuinIllustration(style.illustration));
}

export type GoshuinPrimitive =
  | { kind: "rect"; x: number; y: number; width: number; height: number; rx?: number; fill: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "path"; d: string; fill?: string; stroke?: string; strokeWidth?: number; opacity?: number }
  | { kind: "text"; x: number; y: number; text: string; size: number; fill: string; anchor?: "start" | "middle" | "end"; weight?: number; spacing?: number; opacity?: number; font?: string; rotate?: number; stroke?: string; strokeWidth?: number };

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

interface VerticalTextOptions {
  /** 逐字微微旋轉，模擬手寫毛筆的筆勢。 */
  jitter?: number;
  weight?: number;
  /** 追加一層淡墨暈染，讓題字更有毛筆厚度。 */
  bleed?: boolean;
  bleedColor?: string;
}

function verticalText(
  x: number,
  startY: number,
  text: string,
  size: number,
  gap: number,
  fill: string,
  opacity = 1,
  options: VerticalTextOptions = {},
): GoshuinPrimitive[] {
  const chars = Array.from(text).slice(0, 10);
  const primitives: GoshuinPrimitive[] = [];
  chars.forEach((char, index) => {
    const y = round(startY + index * gap);
    const rotate = options.jitter
      ? round((index % 2 === 0 ? 1 : -1) * options.jitter * (1 + (index % 3) * 0.25))
      : undefined;
    if (options.bleed) {
      primitives.push({
        kind: "text",
        x: round(x + 0.7),
        y: round(y + 0.7),
        text: char,
        size: round(size + 2.2),
        fill: options.bleedColor ?? fill,
        anchor: "middle",
        weight: options.weight ?? 800,
        opacity: round(opacity * 0.16),
        font: GOSHUIN_FONT_STACK,
        rotate,
      });
    }
    primitives.push({
      kind: "text",
      x,
      y,
      text: char,
      size,
      fill,
      anchor: "middle",
      weight: options.weight ?? 600,
      opacity,
      font: GOSHUIN_FONT_STACK,
      rotate,
    });
  });
  return primitives;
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
      const scale = size / 78;
      const d = [
        `M ${round(cx - 40 * scale)} ${round(cy + 34 * scale)}`,
        `L ${round(cx - 46 * scale)} ${round(cy - 34 * scale)}`,
        `L ${round(cx - 20 * scale)} ${round(cy - 10 * scale)}`,
        `L ${round(cx + 20 * scale)} ${round(cy - 10 * scale)}`,
        `L ${round(cx + 46 * scale)} ${round(cy - 34 * scale)}`,
        `L ${round(cx + 40 * scale)} ${round(cy + 34 * scale)}`,
        "Z",
      ].join(" ");
      return [
        { kind: "path", d, fill: primary },
        { kind: "circle", cx: round(cx - 18 * scale), cy: round(cy + 4 * scale), r: round(5 * scale), fill: secondary },
        { kind: "circle", cx: round(cx + 18 * scale), cy: round(cy + 4 * scale), r: round(5 * scale), fill: secondary },
        { kind: "path", d: `M ${round(cx - 10 * scale)} ${round(cy + 24 * scale)} L ${round(cx)} ${round(cy + 14 * scale)} L ${round(cx + 10 * scale)} ${round(cy + 24 * scale)}`, fill: "none", stroke: secondary, strokeWidth: round(3 * scale) },
      ];
    }
    case "torii": {
      const scale = size / 78;
      const d = [
        `M ${round(cx - 48 * scale)} ${round(cy - 34 * scale)} L ${round(cx + 48 * scale)} ${round(cy - 34 * scale)} L ${round(cx + 43 * scale)} ${round(cy - 25 * scale)} L ${round(cx - 43 * scale)} ${round(cy - 25 * scale)} Z`,
        `M ${round(cx - 34 * scale)} ${round(cy - 22 * scale)} L ${round(cx + 34 * scale)} ${round(cy - 22 * scale)} L ${round(cx + 31 * scale)} ${round(cy - 13 * scale)} L ${round(cx - 31 * scale)} ${round(cy - 13 * scale)} Z`,
        `M ${round(cx - 29 * scale)} ${round(cy - 13 * scale)} L ${round(cx - 20 * scale)} ${round(cy - 13 * scale)} L ${round(cx - 16 * scale)} ${round(cy + 38 * scale)} L ${round(cx - 25 * scale)} ${round(cy + 38 * scale)} Z`,
        `M ${round(cx + 20 * scale)} ${round(cy - 13 * scale)} L ${round(cx + 29 * scale)} ${round(cy - 13 * scale)} L ${round(cx + 25 * scale)} ${round(cy + 38 * scale)} L ${round(cx + 16 * scale)} ${round(cy + 38 * scale)} Z`,
      ].join(" ");
      return [
        { kind: "path", d, fill: primary },
        { kind: "path", d: `M ${round(cx - 36 * scale)} ${round(cy + 6 * scale)} L ${round(cx + 36 * scale)} ${round(cy + 6 * scale)}`, fill: "none", stroke: secondary, strokeWidth: round(4 * scale) },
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

/** 右上「奉拝」直書。 */
function honorificPrimitives(): GoshuinPrimitive[] {
  const { x, top, gap, size } = GOSHUIN_LAYOUT.honorific;
  return verticalText(x, top, "奉拝", size, gap, "#2A2320", 0.92, { weight: 700, jitter: 1.6 });
}

/** 右上「奉拝印」朱紅小方印。 */
function honorificSealPrimitives(style: GoshuinSvgStyle): GoshuinPrimitive[] {
  const { cx, cy, size } = GOSHUIN_LAYOUT.honorificSeal;
  const half = size / 2;
  return [
    { kind: "rect", x: round(cx - half), y: round(cy - half), width: size, height: size, rx: 3, fill: style.primaryColor, opacity: 0.94 },
    { kind: "rect", x: round(cx - half + 2.5), y: round(cy - half + 2.5), width: size - 5, height: size - 5, rx: 2, fill: "none", stroke: GOSHUIN_SEAL_TEXT_FILL, strokeWidth: 0.9, opacity: 0.75 },
    ...verticalText(cx, round(cy - 5), "奉拝", 9, 10, GOSHUIN_SEAL_TEXT_FILL, 0.96, { weight: 700 }),
  ];
}

/** 中央大型半透明朱紅神紋印；刻意壓低透明度，讓毛筆題字仍清晰可讀。 */
function crestWatermarkPrimitives(style: GoshuinSvgStyle): GoshuinPrimitive[] {
  const { cx, cy, size } = GOSHUIN_LAYOUT.stamp;
  return [
    { kind: "circle", cx, cy, r: round(size * 0.56), fill: style.primaryColor, opacity: 0.06 },
    ...stampGeometry(style, cx, cy, size).map((primitive) => {
      if (primitive.kind === "text") return primitive;
      return { ...primitive, opacity: primitive.stroke ? 0.2 : 0.14 };
    }),
    { kind: "circle", cx, cy, r: round(size * 0.5), fill: "none", stroke: style.secondaryColor, strokeWidth: 1.2, opacity: 0.24 },
  ];
}

// ---------------------------------------------------------------- washi texture

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** 暖白和紙纖維：細短纖維與微小紙屑，全部低透明度，不干擾閱讀。 */
function washiFiberPrimitives(compact: boolean): GoshuinPrimitive[] {
  const random = createRandom(20261220);
  const primitives: GoshuinPrimitive[] = [];
  const fibers = compact ? 14 : 34;
  for (let index = 0; index < fibers; index += 1) {
    const x = round(18 + random() * 204);
    const y = round(18 + random() * 284);
    const length = round(5 + random() * 22);
    const bend = round((random() - 0.5) * 2.4);
    primitives.push({
      kind: "path",
      d: `M ${x} ${y} q ${round(length / 2)} ${bend} ${length} 0`,
      fill: "none",
      stroke: random() > 0.5 ? "#C9B48C" : "#E4D3B0",
      strokeWidth: 0.55,
      opacity: round(0.1 + random() * 0.12),
    });
  }
  const specks = compact ? 8 : 18;
  for (let index = 0; index < specks; index += 1) {
    primitives.push({
      kind: "circle",
      cx: round(18 + random() * 204),
      cy: round(18 + random() * 284),
      r: round(0.4 + random() * 0.7),
      fill: "#9C8158",
      opacity: round(0.08 + random() * 0.1),
    });
  }
  return primitives;
}

// ---------------------------------------------------------------- shrine illustrations

function ellipse(cx: number, cy: number, rx: number, ry: number, fill: string, opacity: number): GoshuinPrimitive {
  return {
    kind: "path",
    d: `M ${round(cx - rx)} ${round(cy)} a ${round(rx)} ${round(ry)} 0 1 0 ${round(rx * 2)} 0 a ${round(rx)} ${round(ry)} 0 1 0 ${round(-rx * 2)} 0 Z`,
    fill,
    opacity,
  };
}

function watercolorWash(cx: number, cy: number, r: number, color: string, opacity: number): GoshuinPrimitive[] {
  return [
    ellipse(cx, cy, r, r * 0.82, color, opacity),
    ellipse(cx + r * 0.3, cy + r * 0.18, r * 0.62, r * 0.5, color, round(opacity * 0.7)),
  ];
}

function sakuraBlossom(cx: number, cy: number, r: number, color: string, opacity: number): GoshuinPrimitive[] {
  const petals: string[] = [];
  for (let index = 0; index < 5; index += 1) {
    const angle = (-90 + index * 72) * (Math.PI / 180);
    const tipX = cx + Math.cos(angle) * r;
    const tipY = cy + Math.sin(angle) * r;
    const leftX = cx + Math.cos(angle - 0.55) * r * 0.5;
    const leftY = cy + Math.sin(angle - 0.55) * r * 0.5;
    const rightX = cx + Math.cos(angle + 0.55) * r * 0.5;
    const rightY = cy + Math.sin(angle + 0.55) * r * 0.5;
    petals.push(`M ${round(cx)} ${round(cy)} Q ${round(leftX)} ${round(leftY)} ${round(tipX)} ${round(tipY)} Q ${round(rightX)} ${round(rightY)} ${round(cx)} ${round(cy)} Z`);
  }
  return [
    { kind: "path", d: petals.join(" "), fill: color, opacity },
    { kind: "circle", cx, cy, r: round(r * 0.2), fill: "#C9922E", opacity: round(opacity * 0.9) },
  ];
}

function leaf(cx: number, cy: number, length: number, angle: number, color: string, opacity: number): GoshuinPrimitive {
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  const nx = Math.cos(angle + Math.PI / 2) * length * 0.32;
  const ny = Math.sin(angle + Math.PI / 2) * length * 0.32;
  return {
    kind: "path",
    d: `M ${round(cx - dx / 2)} ${round(cy - dy / 2)} Q ${round(cx + nx)} ${round(cy + ny)} ${round(cx + dx / 2)} ${round(cy + dy / 2)} Q ${round(cx - nx)} ${round(cy - ny)} ${round(cx - dx / 2)} ${round(cy - dy / 2)} Z`,
    fill: color,
    opacity,
  };
}

function toriiArch(cx: number, cy: number, width: number, color: string, opacity: number): GoshuinPrimitive[] {
  const half = width / 2;
  const height = width * 0.72;
  return [
    { kind: "path", d: `M ${round(cx - half)} ${round(cy - height * 0.34)} L ${round(cx + half)} ${round(cy - height * 0.34)} L ${round(cx + half * 0.9)} ${round(cy - height * 0.22)} L ${round(cx - half * 0.9)} ${round(cy - height * 0.22)} Z`, fill: color, opacity },
    { kind: "path", d: `M ${round(cx - half * 0.8)} ${round(cy - height * 0.16)} L ${round(cx + half * 0.8)} ${round(cy - height * 0.16)} L ${round(cx + half * 0.72)} ${round(cy - height * 0.06)} L ${round(cx - half * 0.72)} ${round(cy - height * 0.06)} Z`, fill: color, opacity: round(opacity * 0.9) },
    { kind: "rect", x: round(cx - half * 0.66), y: round(cy - height * 0.06), width: round(half * 0.16), height: round(height * 0.42), fill: color, opacity: round(opacity * 0.9) },
    { kind: "rect", x: round(cx + half * 0.5), y: round(cy - height * 0.06), width: round(half * 0.16), height: round(height * 0.42), fill: color, opacity: round(opacity * 0.9) },
  ];
}

function illustrationPrimitives(style: GoshuinSvgStyle, compact: boolean): GoshuinPrimitive[] {
  const illustration = style.illustration
    ?? (style.stampShape === "fox" ? "senbon-inari"
      : style.stampShape === "sakura" ? "sakura-branch"
        : style.stampShape === "torii" ? "kaminarimon"
          : style.stampShape === "shimenawa" ? "shimenawa-rabbit"
            : style.stampShape === "circle" ? "rising-sun-cedar"
              : style.stampShape === "wave" ? "sea-torii"
                : "futaba-aoi");
  const primary = style.primaryColor;
  const secondary = style.secondaryColor;
  const detail = compact ? 0 : 1;
  const primitives: GoshuinPrimitive[] = [];

  switch (illustration) {
    case "senbon-inari": {
      primitives.push(...watercolorWash(52, 64, 30, secondary, 0.1));
      primitives.push(...watercolorWash(184, 250, 28, primary, 0.08));
      for (let index = 0; index < 3 + detail * 2; index += 1) {
        primitives.push(...toriiArch(44 + index * 13, 62 + index * 15, 22 - index * 1.6, primary, 0.3 - index * 0.035));
      }
      for (let index = 0; index < 4; index += 1) {
        const x = 172 + index * 9;
        primitives.push({ kind: "path", d: `M ${x} 286 Q ${x - 5} 250 ${x + 2} 224`, fill: "none", stroke: secondary, strokeWidth: 1.2, opacity: 0.42 });
        for (let grain = 0; grain < 4; grain += 1) {
          primitives.push(ellipse(x + (grain % 2 === 0 ? -3 : 3), 232 + grain * 7, 3.2, 5, secondary, 0.4));
        }
      }
      break;
    }
    case "futaba-aoi": {
      primitives.push(...watercolorWash(48, 78, 32, secondary, 0.1));
      primitives.push(...watercolorWash(190, 248, 30, primary, 0.07));
      for (let strand = 0; strand < 3; strand += 1) {
        const x = 34 + strand * 12;
        primitives.push({ kind: "path", d: `M ${x} 28 Q ${x - 6} 70 ${x + 2} 112`, fill: "none", stroke: secondary, strokeWidth: 1, opacity: 0.4 });
        for (let petal = 0; petal < 5; petal += 1) {
          primitives.push(ellipse(x - 3 + (petal % 2) * 6, 46 + petal * 11, 5, 7, secondary, 0.3));
        }
      }
      primitives.push(leaf(186, 268, 34, -1.9, secondary, 0.42));
      primitives.push(leaf(204, 282, 34, -1.2, secondary, 0.38));
      primitives.push(leaf(170, 286, 28, -2.4, secondary, 0.32));
      break;
    }
    case "kaminarimon": {
      primitives.push(...watercolorWash(56, 62, 30, secondary, 0.1));
      primitives.push(...watercolorWash(186, 252, 26, primary, 0.07));
      primitives.push({ kind: "rect", x: 34, y: 34, width: 30, height: 38, rx: 13, fill: primary, opacity: 0.34 });
      primitives.push({ kind: "rect", x: 36, y: 30, width: 26, height: 5, rx: 2, fill: "#2A2320", opacity: 0.28 });
      for (let line = 0; line < 4; line += 1) {
        primitives.push({ kind: "path", d: `M 38 ${42 + line * 7} L 60 ${42 + line * 7}`, fill: "none", stroke: secondary, strokeWidth: 0.9, opacity: 0.35 });
      }
      for (let tier = 0; tier < 5; tier += 1) {
        const y = 250 + tier * 9;
        const half = 26 - tier * 3.4;
        primitives.push({ kind: "path", d: `M ${round(190 - half)} ${y} L ${round(190 + half)} ${y} L ${round(190 + half - 5)} ${y + 6} L ${round(190 - half + 5)} ${y + 6} Z`, fill: primary, opacity: 0.26 });
      }
      primitives.push({ kind: "rect", x: 188, y: 244, width: 4, height: 18, fill: primary, opacity: 0.24 });
      break;
    }
    case "sakura-branch": {
      primitives.push(...watercolorWash(52, 70, 34, secondary, 0.12));
      primitives.push(...watercolorWash(186, 244, 30, primary, 0.08));
      primitives.push({ kind: "path", d: "M 24 44 Q 70 62 96 108 M 62 62 Q 86 74 92 100 M 44 54 Q 56 34 74 30", fill: "none", stroke: "#7A5A45", strokeWidth: 1.6, opacity: 0.45 });
      const blossoms: Array<[number, number, number]> = [[34, 48, 9], [58, 62, 7], [82, 86, 8], [94, 108, 6], [70, 36, 6], [46, 74, 5]];
      for (const [x, y, r] of blossoms) primitives.push(...sakuraBlossom(x, y, r, secondary, 0.5));
      for (let index = 0; index < 4 + detail * 2; index += 1) {
        primitives.push(ellipse(150 + index * 16, 120 + index * 26, 3.4, 2.2, primary, 0.24));
      }
      break;
    }
    case "dove-hydrangea": {
      primitives.push(...watercolorWash(48, 68, 32, secondary, 0.1));
      primitives.push(...watercolorWash(188, 252, 28, primary, 0.07));
      for (const [x, y, flip] of [[42, 52, 1], [78, 44, -1]] as const) {
        primitives.push(ellipse(x, y, 12, 7, "#F7F3E8", 0.8));
        primitives.push({ kind: "path", d: `M ${x + flip * 9} ${y - 3} q ${flip * 6} -5 ${flip * 9} 1 l ${flip * -4} 3 Z`, fill: "#F7F3E8", opacity: 0.8 });
        primitives.push({ kind: "circle", cx: x + flip * 13, cy: y - 1, r: 1.1, fill: "#2A2320", opacity: 0.5 });
      }
      const hydrangea: Array<[number, number]> = [[176, 256], [196, 262], [186, 276], [206, 282], [170, 282]];
      for (const [x, y] of hydrangea) {
        primitives.push(ellipse(x, y, 8, 7, secondary, 0.3));
        for (let petal = 0; petal < 4; petal += 1) {
          const angle = petal * Math.PI / 2;
          primitives.push({ kind: "circle", cx: round(x + Math.cos(angle) * 3.4), cy: round(y + Math.sin(angle) * 3.4), r: 2.2, fill: secondary, opacity: 0.4 });
        }
      }
      break;
    }
    case "shimenawa-rabbit": {
      primitives.push(...watercolorWash(50, 66, 32, secondary, 0.1));
      primitives.push(...watercolorWash(188, 250, 26, primary, 0.07));
      primitives.push({ kind: "path", d: "M 26 56 Q 80 42 138 58", fill: "none", stroke: "#B79B63", strokeWidth: 7, opacity: 0.42 });
      for (let index = 0; index < 5; index += 1) {
        const x = 34 + index * 22;
        primitives.push({ kind: "path", d: `M ${x} 60 L ${x - 2} 84 L ${x + 4} 88 L ${x + 1} 104`, fill: "none", stroke: "#F7F3E8", strokeWidth: 2.4, opacity: 0.65 });
      }
      primitives.push(ellipse(190, 268, 16, 12, "#FBF7EE", 0.85));
      primitives.push({ kind: "circle", cx: 204, cy: 258, r: 8, fill: "#FBF7EE", opacity: 0.85 });
      primitives.push(ellipse(200, 244, 3, 9, "#FBF7EE", 0.8));
      primitives.push(ellipse(208, 244, 3, 9, "#FBF7EE", 0.8));
      primitives.push({ kind: "circle", cx: 207, cy: 257, r: 1.2, fill: "#7A3B2E", opacity: 0.7 });
      break;
    }
    case "rising-sun-cedar": {
      primitives.push(ellipse(56, 58, 34, 34, primary, 0.14));
      primitives.push(ellipse(56, 58, 24, 24, secondary, 0.16));
      for (let index = 0; index < 3; index += 1) {
        const x = 174 + index * 20;
        const baseY = 288 - index * 6;
        primitives.push({ kind: "rect", x: x - 1.6, y: baseY - 52, width: 3.2, height: 52, fill: "#6B5A43", opacity: 0.4 });
        for (let tier = 0; tier < 3; tier += 1) {
          primitives.push({ kind: "path", d: `M ${x - 16 + tier * 3} ${baseY - 28 - tier * 14} L ${x + 16 - tier * 3} ${baseY - 28 - tier * 14} L ${x} ${baseY - 48 - tier * 14} Z`, fill: "#547A58", opacity: 0.34 });
        }
      }
      primitives.push({ kind: "path", d: "M 34 236 L 70 236 L 70 268 L 60 260 L 52 268 L 44 260 L 34 268 Z", fill: "#FBF7EE", opacity: 0.55 });
      break;
    }
    case "sea-torii": {
      primitives.push(...watercolorWash(52, 62, 30, secondary, 0.1));
      primitives.push(ellipse(120, 292, 100, 16, "#547D91", 0.16));
      primitives.push(...toriiArch(186, 248, 58, primary, 0.38));
      primitives.push({ kind: "rect", x: 156, y: 274, width: 60, height: 4, fill: "#547D91", opacity: 0.3 });
      for (let index = 0; index < 3; index += 1) {
        primitives.push({
          kind: "path",
          d: `M 28 ${262 + index * 12} Q 62 ${250 + index * 12} 96 ${262 + index * 12} T 164 ${262 + index * 12}`,
          fill: "none",
          stroke: "#547D91",
          strokeWidth: 1.4,
          opacity: 0.34,
        });
      }
      break;
    }
    default: {
      primitives.push(...watercolorWash(58, 70, 30, secondary, 0.1));
      primitives.push({ kind: "path", d: "M 168 244 q 12 -16 26 -8 q 14 8 8 22 q -6 14 -22 12 q -16 -2 -12 -26 Z", fill: secondary, opacity: 0.22 });
      primitives.push({ kind: "circle", cx: 58, cy: 62, r: 24, fill: "none", stroke: secondary, strokeWidth: 1.1, opacity: 0.3 });
      primitives.push({ kind: "path", d: "M 58 34 L 62 58 L 58 90 L 54 58 Z M 30 62 L 54 58 L 86 62 L 54 66 Z", fill: primary, opacity: 0.22 });
      break;
    }
  }
  return primitives;
}

/** 金紅雙線框與四角裝飾。 */
function framePrimitives(style: GoshuinSvgStyle, compact: boolean): GoshuinPrimitive[] {
  const { outer, inner } = GOSHUIN_LAYOUT.frame;
  const size = GOSHUIN_WIDTH;
  const height = GOSHUIN_HEIGHT;
  const primitives: GoshuinPrimitive[] = [
    { kind: "rect", x: outer, y: outer, width: size - outer * 2, height: height - outer * 2, rx: 4, fill: "none", stroke: style.primaryColor, strokeWidth: 2.4, opacity: 0.78 },
    { kind: "rect", x: inner, y: inner, width: size - inner * 2, height: height - inner * 2, rx: 2, fill: "none", stroke: style.secondaryColor, strokeWidth: 1.1, opacity: 0.85 },
  ];
  if (compact) return primitives;
  const corners: Array<[number, number, number, number]> = [
    [outer + 6, outer + 6, 1, 1],
    [size - outer - 6, outer + 6, -1, 1],
    [outer + 6, height - outer - 6, 1, -1],
    [size - outer - 6, height - outer - 6, -1, -1],
  ];
  for (const [x, y, sx, sy] of corners) {
    primitives.push({
      kind: "path",
      d: `M ${x} ${round(y + sy * 10)} L ${x} ${y} L ${round(x + sx * 10)} ${y}`,
      fill: "none",
      stroke: style.secondaryColor,
      strokeWidth: 1.8,
      opacity: 0.9,
    });
    primitives.push({ kind: "circle", cx: round(x + sx * 3.4), cy: round(y + sy * 3.4), r: 1.5, fill: style.primaryColor, opacity: 0.6 });
  }
  return primitives;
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
  const paper = "#FBF4E4";
  const ink = "#241D1A";
  const compact = Boolean(options.compact);
  const primitives: GoshuinPrimitive[] = [
    { kind: "rect", x: 0, y: 0, width: GOSHUIN_WIDTH, height: GOSHUIN_HEIGHT, fill: paper },
    // 和紙的暖色邊暈
    { kind: "rect", x: 0, y: 0, width: GOSHUIN_WIDTH, height: GOSHUIN_HEIGHT, fill: "none", stroke: "#E7D7B8", strokeWidth: 10, opacity: 0.35 },
  ];

  primitives.push(...washiFiberPrimitives(compact));
  primitives.push(...illustrationPrimitives(style, compact));
  primitives.push(...framePrimitives(style, compact));

  // 中央大型半透明神紋印（背景浮水印），先畫再壓題字。
  primitives.push(...crestWatermarkPrimitives(style));

  const calligraphy = Array.from(style.calligraphyText).slice(0, 8).join("");
  const calligraphySize = calligraphy.length > 5 ? 27 : GOSHUIN_LAYOUT.calligraphySize;
  const calligraphyGap = calligraphy.length > 5 ? 30 : GOSHUIN_LAYOUT.calligraphyGap;
  primitives.push(...verticalText(
    GOSHUIN_LAYOUT.calligraphyX,
    GOSHUIN_LAYOUT.calligraphyTop,
    calligraphy,
    calligraphySize,
    calligraphyGap,
    ink,
    1,
    { jitter: 2.2, weight: 800, bleed: !compact, bleedColor: style.primaryColor },
  ));

  if (!compact) {
    const calligraphyBottom = GOSHUIN_LAYOUT.calligraphyTop + Math.max(0, calligraphy.length - 1) * calligraphyGap;
    const brushY = round(calligraphyBottom + calligraphySize * 0.82);
    primitives.push({
      kind: "path",
      d: `M ${GOSHUIN_LAYOUT.calligraphyX - 16} ${brushY} Q ${GOSHUIN_LAYOUT.calligraphyX} ${round(brushY + 7)} ${GOSHUIN_LAYOUT.calligraphyX + 16} ${round(brushY - 2)}`,
      fill: "none",
      stroke: style.primaryColor,
      strokeWidth: 2.6,
      opacity: 0.72,
    });
  }

  primitives.push(...honorificPrimitives());
  primitives.push(...honorificSealPrimitives(style));
  primitives.push(...cornerSealPrimitives(style));

  primitives.push(...verticalText(GOSHUIN_LAYOUT.dateX, GOSHUIN_LAYOUT.dateTop, eraLabel, 11.5, 13.5, ink, 0.86, { weight: 600 }));

  if (!compact) {
    primitives.push({
      kind: "text",
      x: 120,
      y: GOSHUIN_LAYOUT.footerY,
      text: "ゲームオリジナル",
      size: 7.5,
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
          ["transform", primitive.rotate === undefined ? undefined : `rotate(${primitive.rotate} ${primitive.x} ${primitive.y})`],
          ["stroke", primitive.stroke], ["stroke-width", primitive.strokeWidth],
        ])}>${escapeXml(primitive.text)}</text>`;
      default:
        return "";
    }
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${scene.viewBox}" width="${scene.width}" height="${scene.height}" role="img" aria-label="${escapeXml(scene.title)}"><title>${escapeXml(scene.title)}</title>${body}</svg>`;
}
