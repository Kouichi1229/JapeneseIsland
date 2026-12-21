/**
 * 藍染布料在 2D 畫布上的幾何：摺法輪廓與依橡皮筋位置勒出的凹痕。
 *
 * 純函式，只依輸入（摺法＋綁帶）產生 SVG path，不碰 React 或瀏覽器 API。
 * 同一份輸入必定產生相同路徑，2D 備援與 3D 布料因此能呈現一致的勒痕。
 */

import type { IndigoBand, IndigoFoldType } from "@/features/culture/crafts/indigoDye";
import type { CraftPoint as Point } from "../craftMath";
import { CLOTH_VIEW } from "./indigoGameData";

export function clothOutline(fold: IndigoFoldType): string {
  return fold === "triangle"
    ? "M 42 168 L 120 32 L 198 168 Z"
    : "M 46 44 L 194 36 L 198 158 L 50 166 Z";
}

function clothBasePoints(fold: IndigoFoldType): Point[] {
  return fold === "triangle"
    ? [{ x: 42, y: 168 }, { x: 120, y: 32 }, { x: 198, y: 168 }]
    : [{ x: 46, y: 44 }, { x: 194, y: 36 }, { x: 198, y: 158 }, { x: 50, y: 166 }];
}

function smoothClosedPath(points: Point[]): string {
  if (points.length < 3) return "";
  const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = mid(points[points.length - 1], points[0]);
  let d = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const nextMid = mid(current, points[(index + 1) % points.length]);
    d += ` Q ${current.x.toFixed(2)} ${current.y.toFixed(2)} ${nextMid.x.toFixed(2)} ${nextMid.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

/**
 * 依玩家實際綁上的橡皮筋位置，把布塊輪廓往內拉出凹陷。
 * 橡皮筋越靠近布邊、拉得越緊，凹陷越明顯；同一份輸入必定產生相同路徑。
 */
export function buildPinchedClothPath(fold: IndigoFoldType, bands: IndigoBand[]): string {
  const base = clothBasePoints(fold);
  const centers = bands.map((band) => {
    const radians = (band.angle * Math.PI) / 180;
    return {
      x: band.x * CLOTH_VIEW.w,
      y: band.y * CLOTH_VIEW.h,
      tension: band.tension,
      cos: Math.cos(radians),
      sin: Math.sin(radians),
    };
  });
  const samples: Point[] = [];
  const perEdge = 12;
  for (let edge = 0; edge < base.length; edge += 1) {
    const from = base[edge];
    const to = base[(edge + 1) % base.length];
    for (let step = 0; step < perEdge; step += 1) {
      const ratio = step / perEdge;
      const point = { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
      let nearest: (typeof centers)[number] | null = null;
      let nearestDistance = 54;
      for (const center of centers) {
        const dx = center.x - point.x;
        const dy = center.y - point.y;
        // 沿綁線方向的影響範圍較長，垂直方向較窄：斜綁時凹陷會順著綁線延伸。
        const along = dx * center.cos + dy * center.sin;
        const across = -dx * center.sin + dy * center.cos;
        const distance = Math.hypot(across, along * 0.52);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = center;
        }
      }
      if (nearest) {
        const falloff = 1 - nearestDistance / 54;
        const pull = falloff * falloff * (9 + nearest.tension * 13);
        const length = Math.max(0.001, Math.hypot(nearest.x - point.x, nearest.y - point.y));
        samples.push({
          x: point.x + ((nearest.x - point.x) / length) * pull,
          y: point.y + ((nearest.y - point.y) / length) * pull,
        });
      } else {
        samples.push(point);
      }
    }
  }
  return smoothClosedPath(samples);
}
