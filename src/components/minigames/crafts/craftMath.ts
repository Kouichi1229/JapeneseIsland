export interface CraftPoint {
  x: number;
  y: number;
}

export interface CraftView {
  w: number;
  h: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 把指標事件換算成 SVG viewBox 座標（支援掛在 <g> 或 <svg> 上的事件）。 */
export function svgPoint(
  event: { clientX: number; clientY: number; currentTarget: Element },
  view: CraftView,
): CraftPoint {
  const target = event.currentTarget as unknown as { ownerSVGElement?: SVGSVGElement | null };
  const svg = target.ownerSVGElement ?? (event.currentTarget as unknown as SVGSVGElement);
  const rect = svg.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * view.w,
    y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * view.h,
  };
}

/** SVG 座標 → 舞台百分比，用於定位日語擬聲詞。 */
export function toPercent(point: CraftPoint, view: CraftView): CraftPoint {
  return { x: (point.x / view.w) * 100, y: (point.y / view.h) * 100 };
}

export function mixHex(from: string, to: string, t: number): string {
  const parse = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const start = parse(from);
  const end = parse(to);
  const ratio = clamp(t, 0, 1);
  const mixed = start.map((value, index) => Math.round(value + (end[index] - value) * ratio));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}
