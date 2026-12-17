/**
 * 都道府縣輪廓向量幾何工具（純函式，不含 React / Three / 瀏覽器 API）。
 *
 * `prefectureShapes.ts` 由 scripts/generate-prefecture-shapes.mjs 產生，路徑只使用
 * 絕對座標的 `M` / `L` / `Z`，因此可安全以輕量解析器處理；遇到其他指令會回傳空結果，
 * 由上層視為「無輪廓」而不是猜測幾何。
 */

export interface SvgPoint {
  x: number;
  y: number;
}

export interface SvgViewBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

/** 解析 `M x y L x y … Z` 形式的單一路徑字串，回傳一個或多個封閉環。 */
export function parsePathRings(path: string): SvgPoint[][] {
  if (!/^[\sMLZ0-9.\-]+$/.test(path)) return [];
  const tokens = path.match(/[MLZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const rings: SvgPoint[][] = [];
  let current: SvgPoint[] | null = null;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "M") {
      current = [];
      rings.push(current);
      continue;
    }
    if (token === "L") continue;
    if (token === "Z") {
      current = null;
      continue;
    }
    const x = Number(token);
    const y = Number(tokens[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) break;
    if (!current) {
      current = [];
      rings.push(current);
    }
    current.push({ x, y });
    i += 1;
  }

  return rings.filter((ring) => ring.length >= 3);
}

export function parseViewBox(viewBox: string): SvgViewBox | null {
  const parts = viewBox.trim().split(/\s+/).map(Number);
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) return null;
  const [minX, minY, width, height] = parts;
  if (width <= 0 || height <= 0) return null;
  return { minX, minY, width, height };
}

export function viewBoxCenter(viewBox: SvgViewBox): SvgPoint {
  return { x: viewBox.minX + viewBox.width / 2, y: viewBox.minY + viewBox.height / 2 };
}

function round(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/**
 * 回傳「旋轉後仍完整可見」的 viewBox。
 *
 * 旋轉後的軸對稱外接框為：
 *   width'  = |w·cosθ| + |h·sinθ|
 *   height' = |w·sinθ| + |h·cosθ|
 * 中心不變，另加 paddingRatio 邊距避免抗鋸齒裁切。角度為 0 時原樣回傳，
 * 讓一般模式（正擺）使用產生器計算的精確 viewBox。
 */
export function expandViewBoxForRotation(viewBox: string, angleDeg: number, paddingRatio = 0.02): string {
  const parsed = parseViewBox(viewBox);
  if (!parsed) return viewBox;
  const normalized = ((angleDeg % 360) + 360) % 360;
  if (normalized === 0) return viewBox;

  const radians = (normalized * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const width = parsed.width * cos + parsed.height * sin;
  const height = parsed.width * sin + parsed.height * cos;
  const padWidth = width * (1 + paddingRatio);
  const padHeight = height * (1 + paddingRatio);
  const center = viewBoxCenter(parsed);

  return [
    round(center.x - padWidth / 2),
    round(center.y - padHeight / 2),
    round(padWidth),
    round(padHeight),
  ].join(" ");
}

/** 以原 viewBox 中心旋轉的 SVG transform 字串。 */
export function rotationTransform(viewBox: string, angleDeg: number): string {
  const parsed = parseViewBox(viewBox);
  if (!parsed) return "";
  const center = viewBoxCenter(parsed);
  return `rotate(${round(angleDeg)} ${round(center.x)} ${round(center.y)})`;
}

/** 將點以指定中心旋轉（供驗證腳本確認旋轉後不裁切）。 */
export function rotatePoint(point: SvgPoint, center: SvgPoint, angleDeg: number): SvgPoint {
  const radians = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return { x: center.x + dx * cos - dy * sin, y: center.y + dx * sin + dy * cos };
}

/** 以三角形重心加權計算環的面積（僅取絕對值，用於挑主要島嶼）。 */
export function ringArea(ring: SvgPoint[]): number {
  let sum = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

/** 面積加權重心；退化環回退為頂點平均。 */
export function ringCentroid(ring: SvgPoint[]): SvgPoint {
  let crossSum = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const cross = a.x * b.y - b.x * a.y;
    crossSum += cross;
    x += (a.x + b.x) * cross;
    y += (a.y + b.y) * cross;
  }
  if (Math.abs(crossSum) < 1e-9) {
    const sum = ring.reduce((acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }), { x: 0, y: 0 });
    return { x: sum.x / ring.length, y: sum.y / ring.length };
  }
  return { x: x / (3 * crossSum), y: y / (3 * crossSum) };
}
