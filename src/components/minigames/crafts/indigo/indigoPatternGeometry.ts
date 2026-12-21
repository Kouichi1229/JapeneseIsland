/**
 * 展開後花紋的幾何換算：把綁帶的位置、角度、緊度轉成防染條紋與交叉星芒。
 *
 * 純函式，2D SVG 與 3D 布料貼圖共用同一份計算，確保兩種呈現一致。
 */

import type { IndigoPattern } from "@/features/culture/crafts/indigoDye";

export const PATTERN_SIZE = 200;

export interface BandMark {
  cx: number;
  cy: number;
  angle: number;
  length: number;
  width: number;
  tension: number;
}

/** 把每條橡皮筋的角度／位置／緊度換算成展開後的防染條紋幾何。 */
export function bandMarks(pattern: IndigoPattern): BandMark[] {
  return pattern.bands.map((band) => ({
    cx: band.x * PATTERN_SIZE,
    cy: band.y * PATTERN_SIZE,
    angle: band.angle,
    length: 26 + band.tension * 42,
    width: 4.5 + band.tension * 7.5,
    tension: band.tension,
  }));
}

/** 兩條綁線交會處的雙重防染星芒：交叉綁法會多出這塊亮白。 */
export function bandCrossings(marks: BandMark[]): { x: number; y: number; r: number }[] {
  const crossings: { x: number; y: number; r: number }[] = [];
  for (let first = 0; first < marks.length; first += 1) {
    for (let second = first + 1; second < marks.length; second += 1) {
      const a = marks[first];
      const b = marks[second];
      const aRadians = (a.angle * Math.PI) / 180;
      const bRadians = (b.angle * Math.PI) / 180;
      const ax = Math.cos(aRadians);
      const ay = Math.sin(aRadians);
      const bx = Math.cos(bRadians);
      const by = Math.sin(bRadians);
      const determinant = ax * by - ay * bx;
      if (Math.abs(determinant) < 0.12) continue;
      const dx = b.cx - a.cx;
      const dy = b.cy - a.cy;
      const along = (dx * by - dy * bx) / determinant;
      const across = (dx * ay - dy * ax) / determinant;
      if (Math.abs(along) > a.length * 0.5 || Math.abs(across) > b.length * 0.5) continue;
      crossings.push({
        x: a.cx + ax * along,
        y: a.cy + ay * along,
        r: 3.5 + Math.min(a.tension, b.tension) * 5,
      });
    }
  }
  return crossings;
}
