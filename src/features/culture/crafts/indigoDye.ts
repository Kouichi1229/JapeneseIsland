/**
 * 藍染小遊戲的純邏輯與決定性花紋產生器。
 *
 * 花紋只由「折法 + 染色深淺 + 實際綁上的橡皮筋（位置／角度／緊度）」決定，
 * 相同輸入必定產生逐位元相同的 SVG 形狀陣列，方便驗證與重播。
 *
 * 防染白紋（resist）會依折法鏡射成對：
 * - 三角折：繞畫布中心旋轉 180° 對稱
 * - 蛇腹折：上下鏡射對稱
 */

export type IndigoFoldType = "triangle" | "accordion";
export type IndigoDyeLevel = "light" | "deep";

export interface IndigoFoldDefinition {
  id: IndigoFoldType;
  nameJa: string;
  nameZh: string;
  descriptionZh: string;
  bandCount: number;
}

export const INDIGO_FOLDS: IndigoFoldDefinition[] = [
  {
    id: "triangle",
    nameJa: "三角折り",
    nameZh: "三角折",
    descriptionZh: "沿對角線反覆對折成三角形，展開後是放射狀的對稱花紋。",
    bandCount: 3,
  },
  {
    id: "accordion",
    nameJa: "蛇腹折り",
    nameZh: "蛇腹折",
    descriptionZh: "像紙扇一樣來回折疊，展開後是上下鏡射的條紋花紋。",
    bandCount: 4,
  },
];

export const INDIGO_DYE_LIGHT_MS = 2000;
export const INDIGO_DYE_DEEP_MS = 4200;
/** 低於此毫秒數視為沒有浸染，必須重試。 */
export const INDIGO_MIN_DYE_MS = 800;
/** 浸染手感上限：拖入染缸後最多累積 5 秒，超過即為最深的濃紺。 */
export const INDIGO_MAX_DYE_MS = 5000;
export const INDIGO_CANVAS_SIZE = 200;
/** 玩家單次體驗最多可綁 3 條橡皮筋。 */
export const INDIGO_MAX_BANDS = 3;

export function getIndigoFold(foldType: IndigoFoldType): IndigoFoldDefinition {
  const fold = INDIGO_FOLDS.find((entry) => entry.id === foldType);
  if (!fold) throw new RangeError(`Unknown indigo fold: ${foldType}`);
  return fold;
}

export function classifyIndigoDye(durationMs: number): IndigoDyeLevel | null {
  if (!Number.isFinite(durationMs) || durationMs < INDIGO_MIN_DYE_MS) return null;
  return durationMs >= INDIGO_DYE_DEEP_MS ? "deep" : "light";
}

/** 染色深淺的標準時長：花紋種子用它，避免 2001ms 與 2002ms 產生不同圖案。 */
export function canonicalDyeMs(level: IndigoDyeLevel): number {
  return level === "deep" ? INDIGO_DYE_DEEP_MS : INDIGO_DYE_LIGHT_MS;
}

/** 0–1 的浸染進度，供布料顏色即時漸變。 */
export function indigoDyeProgress(durationMs: number): number {
  if (!Number.isFinite(durationMs)) return 0;
  return Math.min(1, Math.max(0, durationMs / INDIGO_MAX_DYE_MS));
}

export interface IndigoBand {
  /** 布塊上的相對位置（0–1）。 */
  x: number;
  y: number;
  /** 橡皮筋方向（度）。 */
  angle: number;
  /** 0–1，拉得越緊防染白紋越大。 */
  tension: number;
}

export type IndigoShapeRole = "motif" | "resist" | "core";

export interface IndigoPatternShape {
  kind: "path" | "circle";
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  fillRule?: "nonzero" | "evenodd";
  role?: IndigoShapeRole;
}

export interface IndigoPattern {
  foldType: IndigoFoldType;
  dyeLevel: IndigoDyeLevel;
  bandCount: number;
  bands: IndigoBand[];
  seed: number;
  viewBox: string;
  symmetry: "radial-180" | "mirror-horizontal";
  shapes: IndigoPatternShape[];
}

const PALETTE: Record<IndigoDyeLevel, { base: string; light: string; deep: string; band: string }> = {
  light: { base: "#9cc3dd", light: "#cfe4f2", deep: "#7aa9c9", band: "#f4f9fd" },
  deep: { base: "#2f5d8a", light: "#5b87b3", deep: "#1d3f63", band: "#dfeaf5" },
};

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function polar(cx: number, cy: number, radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [round(cx + Math.cos(radians) * radius), round(cy + Math.sin(radians) * radius)];
}

/** 把橡皮筋座標夾在畫布安全區內，確保防染白紋不會被裁切。 */
const BAND_POSITION_MIN = 0.24;
const BAND_POSITION_MAX = 0.76;

function clampBand(band: IndigoBand): IndigoBand {
  const clamp = (value: number, min: number, max: number, fallback: number) => (
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
  );
  const angle = Number.isFinite(band.angle) ? (((band.angle % 360) + 540) % 360) - 180 : 0;
  return {
    x: round(clamp(band.x, BAND_POSITION_MIN, BAND_POSITION_MAX, 0.5)),
    y: round(clamp(band.y, BAND_POSITION_MIN, BAND_POSITION_MAX, 0.5)),
    angle: round(angle),
    tension: round(clamp(band.tension, 0.15, 1, 0.6)),
  };
}

export function clampIndigoBands(bands: IndigoBand[], maxBands: number = INDIGO_MAX_BANDS): IndigoBand[] {
  const limit = Math.max(1, Math.trunc(maxBands));
  return bands.filter((band) => band && Number.isFinite(band.x) && Number.isFinite(band.y))
    .slice(0, limit)
    .map(clampBand);
}

/** 依折法產生對稱排列的預設橡皮筋（供決定性花紋與驗證使用）。 */
export function defaultIndigoBands(foldType: IndigoFoldType, count?: number): IndigoBand[] {
  const fold = getIndigoFold(foldType);
  const total = Math.max(1, Math.trunc(count ?? fold.bandCount));
  const spread = foldType === "triangle" ? 0.34 : 0.5;
  const offsets = total <= 1
    ? [0]
    : Array.from({ length: total }, (_, index) => round(-spread / 2 + (spread / (total - 1)) * index));
  return offsets.map((offset, index) => (foldType === "triangle"
    ? { x: 0.5 + offset, y: 0.5 + offset, angle: 32, tension: 0.6 }
    : { x: 0.5, y: 0.5 + offset, angle: -14 + index * 4, tension: 0.6 }));
}

function bandKey(bands: IndigoBand[]): string {
  return bands
    .map((band) => `${band.x}:${band.y}:${band.angle}:${band.tension}`)
    .join("|");
}

function bandShapes(bands: IndigoBand[]): IndigoPatternShape[] {
  // 每條橡皮筋的白色結心（circle 數量 = 綁染圈數）。
  return bands.map((band) => ({
    kind: "circle" as const,
    cx: round(band.x * INDIGO_CANVAS_SIZE),
    cy: round(band.y * INDIGO_CANVAS_SIZE),
    r: round(4 + band.tension * 5),
    fill: "#ffffff",
    opacity: 0.95,
    role: "core" as const,
  }));
}

function mirrorPoint(foldType: IndigoFoldType, x: number, y: number): [number, number] {
  return foldType === "triangle"
    ? [round(INDIGO_CANVAS_SIZE - x), round(INDIGO_CANVAS_SIZE - y)]
    : [x, round(INDIGO_CANVAS_SIZE - y)];
}

function starPoints(cx: number, cy: number, outer: number, inner: number, spikes: number, angleDeg: number, wobble: number): number[] {
  const points: number[] = [];
  const total = spikes * 2;
  for (let index = 0; index < total; index += 1) {
    const radius = (index % 2 === 0 ? outer : inner) * (1 + wobble * Math.sin(index * 2.1));
    const angle = ((angleDeg + (index * 180) / spikes) * Math.PI) / 180;
    points.push(round(cx + Math.cos(angle) * radius), round(cy + Math.sin(angle) * radius));
  }
  return points;
}

function polygonPath(points: number[]): string {
  let d = "";
  for (let index = 0; index < points.length; index += 2) {
    d += `${index === 0 ? "M" : "L"} ${points[index]} ${points[index + 1]} `;
  }
  return `${d.trim()} Z`;
}

function resistShapes(foldType: IndigoFoldType, bands: IndigoBand[], color: string): IndigoPatternShape[] {
  const shapes: IndigoPatternShape[] = [];
  bands.forEach((band, index) => {
    const cx = band.x * INDIGO_CANVAS_SIZE;
    const cy = band.y * INDIGO_CANVAS_SIZE;
    const outer = 13 + band.tension * 15;
    const inner = outer * 0.52;
    const wobble = 0.05 + (index % 3) * 0.014;
    const points = starPoints(cx, cy, outer, inner, 8, band.angle, wobble);
    const mirrored: number[] = [];
    for (let cursor = 0; cursor < points.length; cursor += 2) {
      const [mx, my] = mirrorPoint(foldType, points[cursor], points[cursor + 1]);
      mirrored.push(mx, my);
    }
    shapes.push({ kind: "path", d: polygonPath(points), fill: color, opacity: 0.94, role: "resist" });
    shapes.push({ kind: "path", d: polygonPath(mirrored), fill: color, opacity: 0.94, role: "resist" });
  });
  return shapes;
}

function triangleShapes(seed: number, palette: (typeof PALETTE)["light"]): IndigoPatternShape[] {
  const random = mulberry32(seed);
  const wedges = 8 + Math.floor(random() * 3) * 2; // 8 / 10 / 12，必為偶數
  const half = wedges / 2;
  const inner = round(16 + random() * 8);
  const shapes: IndigoPatternShape[] = [];
  for (let index = 0; index < wedges; index += 1) {
    // 半圈內的參數會複製到對側，保證旋轉 180° 後形狀與配色都對稱。
    const slot = index % half;
    const wobble = 0.72 + ((seed >>> slot) & 3) * 0.08;
    const outer = round((72 + ((seed >>> (slot + 8)) & 7) * 2) * wobble);
    const start = (index * 360) / wedges;
    const end = ((index + 1) * 360) / wedges;
    const mid = (start + end) / 2;
    const [sx, sy] = polar(100, 100, inner, start);
    const [ex, ey] = polar(100, 100, inner, end);
    const [cx, cy] = polar(100, 100, outer, mid);
    shapes.push({
      kind: "path",
      d: `M 100 100 L ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey} Z`,
      fill: slot % 2 === 0 ? palette.base : palette.light,
      opacity: 0.92,
      role: "motif",
    });
  }
  return shapes;
}

function accordionShapes(seed: number, palette: (typeof PALETTE)["light"]): IndigoPatternShape[] {
  const random = mulberry32(seed);
  const pairs = 2 + Math.floor(random() * 2); // 2–3 對，上下對稱
  const thickness = round(7 + random() * 4);
  const shapes: IndigoPatternShape[] = [];
  for (let index = 0; index < pairs; index += 1) {
    const offset = round(18 + index * 17);
    const wave = round(3 + ((seed >>> index) & 3));
    const colors = index % 2 === 0
      ? [palette.base, palette.deep]
      : [palette.light, palette.base];
    for (const [sign, fill] of [[-1, colors[0]], [1, colors[1]]] as const) {
      const centerY = round(100 + sign * offset);
      const y0 = round(centerY - thickness / 2);
      const y1 = round(centerY + thickness / 2);
      // 鏡射側的波形方向相反，上下對折後線條完全吻合。
      const control = round((y0 + y1) / 2 - sign * wave);
      shapes.push({
        kind: "path",
        d: `M 26 ${y0} Q 100 ${control} 174 ${y0} L 174 ${y1} Q 100 ${round(control + sign * wave * 2)} 26 ${y1} Z`,
        fill,
        opacity: 0.9,
        role: "motif",
      });
    }
  }
  return shapes;
}

function composeIndigoPattern(
  foldType: IndigoFoldType,
  durationMs: number,
  bands: IndigoBand[],
  maxBands: number,
): IndigoPattern {
  const dyeLevel: IndigoDyeLevel = classifyIndigoDye(durationMs) ?? "light";
  const safeBands = clampIndigoBands(bands, maxBands);
  const palette = PALETTE[dyeLevel];
  const seed = hashSeed(`${foldType}:${dyeLevel}:${bandKey(safeBands)}`);
  const motif = foldType === "triangle" ? triangleShapes(seed, palette) : accordionShapes(seed, palette);
  return {
    foldType,
    dyeLevel,
    bandCount: safeBands.length,
    bands: safeBands,
    seed,
    viewBox: `0 0 ${INDIGO_CANVAS_SIZE} ${INDIGO_CANVAS_SIZE}`,
    symmetry: foldType === "triangle" ? "radial-180" : "mirror-horizontal",
    shapes: [
      ...motif,
      ...resistShapes(foldType, safeBands, palette.band),
      ...bandShapes(safeBands),
    ],
  };
}

/**
 * 產生決定性對稱花紋。未指定橡皮筋時，依折法均勻排列出對稱的預設位置。
 */
export function buildIndigoPattern(
  foldType: IndigoFoldType,
  durationMs: number,
  bandCount: number = getIndigoFold(foldType).bandCount,
): IndigoPattern {
  const fold = getIndigoFold(foldType);
  return composeIndigoPattern(foldType, durationMs, defaultIndigoBands(foldType, bandCount), fold.bandCount);
}

/** 依玩家實際綁上的橡皮筋（1–3 條）產生展開後的防染花紋。 */
export function buildIndigoPatternFromBands(
  foldType: IndigoFoldType,
  durationMs: number,
  bands: IndigoBand[],
): IndigoPattern {
  return composeIndigoPattern(foldType, durationMs, bands, INDIGO_MAX_BANDS);
}
