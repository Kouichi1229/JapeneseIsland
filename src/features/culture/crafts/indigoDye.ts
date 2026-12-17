/**
 * 藍染小遊戲的純邏輯與決定性花紋產生器。
 *
 * 花紋只由「折法 + 染色深淺 + 橡皮筋數」決定（染色時間先量化成淺藍／深藍），
 * 相同輸入必定產生逐位元相同的 SVG 形狀陣列，方便驗證與重播。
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

export const INDIGO_DYE_LIGHT_MS = 3000;
export const INDIGO_DYE_DEEP_MS = 6000;
/** 低於此秒數視為沒有浸染，必須重試。 */
export const INDIGO_MIN_DYE_MS = 1200;
export const INDIGO_CANVAS_SIZE = 200;

export function getIndigoFold(foldType: IndigoFoldType): IndigoFoldDefinition {
  const fold = INDIGO_FOLDS.find((entry) => entry.id === foldType);
  if (!fold) throw new RangeError(`Unknown indigo fold: ${foldType}`);
  return fold;
}

export function classifyIndigoDye(durationMs: number): IndigoDyeLevel | null {
  if (!Number.isFinite(durationMs) || durationMs < INDIGO_MIN_DYE_MS) return null;
  return durationMs >= INDIGO_DYE_DEEP_MS ? "deep" : "light";
}

/** 染色深淺的標準時長：花紋種子用它，避免 3001ms 與 3002ms 產生不同圖案。 */
export function canonicalDyeMs(level: IndigoDyeLevel): number {
  return level === "deep" ? INDIGO_DYE_DEEP_MS : INDIGO_DYE_LIGHT_MS;
}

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
}

export interface IndigoPattern {
  foldType: IndigoFoldType;
  dyeLevel: IndigoDyeLevel;
  bandCount: number;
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

function bandShapes(bandCount: number, color: string): IndigoPatternShape[] {
  return Array.from({ length: bandCount }, (_, index) => ({
    kind: "circle" as const,
    cx: INDIGO_CANVAS_SIZE / 2,
    cy: INDIGO_CANVAS_SIZE / 2,
    r: round(22 + index * 17),
    fill: "none",
    stroke: color,
    strokeWidth: 1.6,
    opacity: 0.75,
  }));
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
    const outer = round((56 + ((seed >>> (slot + 8)) & 7) * 1.5) * wobble);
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
      });
    }
  }
  return shapes;
}

/**
 * 產生決定性對稱花紋。染色時間先量化成淺藍（3 秒）／深藍（6 秒）再取種子。
 */
export function buildIndigoPattern(
  foldType: IndigoFoldType,
  durationMs: number,
  bandCount: number = getIndigoFold(foldType).bandCount,
): IndigoPattern {
  const fold = getIndigoFold(foldType);
  const dyeLevel: IndigoDyeLevel = classifyIndigoDye(durationMs) ?? "light";
  const bands = Math.min(fold.bandCount, Math.max(1, Math.trunc(bandCount)));
  const palette = PALETTE[dyeLevel];
  const seed = hashSeed(`${foldType}:${dyeLevel}:${bands}`);
  const motif = foldType === "triangle" ? triangleShapes(seed, palette) : accordionShapes(seed, palette);
  return {
    foldType,
    dyeLevel,
    bandCount: bands,
    seed,
    viewBox: `0 0 ${INDIGO_CANVAS_SIZE} ${INDIGO_CANVAS_SIZE}`,
    symmetry: foldType === "triangle" ? "radial-180" : "mirror-horizontal",
    shapes: [...motif, ...bandShapes(bands, palette.band)],
  };
}
