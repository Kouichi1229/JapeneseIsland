/**
 * 抹茶 2D 茶碗上的純資料幾何：泡沫氣泡的固定分布。
 *
 * 以固定種子產生，同一份資料在每次掛載都相同，2D SVG 因此不會跳動。
 */

export interface FoamBubble {
  x: number;
  y: number;
  r: number;
  order: number;
}

export function buildFoamBubbles(): FoamBubble[] {
  let seed = 20240517;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 58 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 68;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 2.2 + random() * 4.6,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

export const FOAM_BUBBLES = buildFoamBubbles();

export function buildFineFoamBubbles(): FoamBubble[] {
  let seed = 778899;
  const random = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 86 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 72;
    return {
      x: 100 + Math.cos(angle) * radius,
      y: 100 + Math.sin(angle) * radius,
      r: 1.1 + random() * 2.3,
      order: random(),
    };
  }).sort((a, b) => a.order - b.order);
}

export const FINE_FOAM_BUBBLES = buildFineFoamBubbles();
