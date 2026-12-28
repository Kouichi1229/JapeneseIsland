/**
 * 沖繩旅行島地表漸層與空地花草散佈（純計算）。
 *
 * 草地、沙灘與石板路之間以多圈插值色帶過渡，不再是一圈硬邊；
 * 空地花草以固定種子散佈，每次進島位置一致。本檔禁止引入 three／React。
 */

export interface GroundBlendBand {
  /** 內外半徑比例（0～1，相對於外圈半徑）。 */
  inner: number;
  outer: number;
  color: string;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function parseHex(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  const full = normalized.length === 3
    ? normalized.split('').map((char) => char + char).join('')
    : normalized.padEnd(6, '0');
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function toHex(value: number): string {
  return Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, '0');
}

/** 兩色線性插值（`t = 0` 取 a、`t = 1` 取 b），供地表漸層色帶使用。 */
export function mixHex(a: string, b: string, t: number): string {
  const ratio = clamp01(t);
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return `#${toHex(ar + (br - ar) * ratio)}${toHex(ag + (bg - ag) * ratio)}${toHex(ab + (bb - ab) * ratio)}`;
}

/**
 * 由內圈顏色漸變到外圈顏色，切成 `steps` 圈同心環帶。
 * `innerRatio` 是漸層起點（例如 0.8 代表從外圈半徑的 80% 開始混色）。
 */
export function groundBlendBands(
  innerColor: string,
  outerColor: string,
  steps = 6,
  innerRatio = 0.8,
): GroundBlendBand[] {
  const count = Math.max(1, Math.round(steps));
  const start = clamp01(innerRatio);
  const span = 1 - start;
  return Array.from({ length: count }, (_, index) => {
    const from = start + (span * index) / count;
    const to = start + (span * (index + 1)) / count;
    return {
      inner: from,
      outer: to,
      color: mixHex(innerColor, outerColor, (index + 0.5) / count),
    };
  });
}

export interface MeadowAvoidCircle {
  x: number;
  z: number;
  radius: number;
}

export interface MeadowPoint {
  x: number;
  z: number;
  kind: 'grass' | 'flower';
  scale: number;
}

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/**
 * 空地花草散佈：在環狀區域內以固定種子取點，並避開廣場、露台與沙洲等指定圓。
 * 回傳座標供 3D 場景直接擺放草叢與小花。
 */
export function meadowScatterPositions(
  seed: number,
  count: number,
  minRadius: number,
  maxRadius: number,
  avoid: readonly MeadowAvoidCircle[] = [],
): MeadowPoint[] {
  const random = seededRandom(seed);
  const points: MeadowPoint[] = [];
  const wanted = Math.max(0, Math.round(count));
  let attempts = 0;
  while (points.length < wanted && attempts < wanted * 24) {
    attempts += 1;
    const angle = random() * Math.PI * 2;
    const radius = minRadius + Math.sqrt(random()) * (maxRadius - minRadius);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const blocked = avoid.some((circle) => (
      Math.hypot(x - circle.x, z - circle.z) <= circle.radius
    ));
    if (blocked) continue;
    points.push({
      x,
      z,
      kind: random() < 0.32 ? 'flower' : 'grass',
      scale: 0.72 + random() * 0.56,
    });
  }
  return points;
}
