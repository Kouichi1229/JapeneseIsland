/**
 * 和菓子 2D 畫布上的純幾何：揉捏角度與三角棒壓出的花瓣／凹槽輪廓。
 *
 * 純函式，只依輸入產生角度或 SVG path，不碰 React 或瀏覽器 API。
 * 2D 備援與 3D 壓紋共用同一組角度公式，確保兩種呈現一致。
 */

import { clamp, type CraftPoint as Point } from "../craftMath";

/** 以菓子中心（100,100）為原點，把畫布座標換成角度（度）。 */
export function angleOf(point: Point): number {
  return (Math.atan2(point.y - 100, point.x - 100) * 180) / Math.PI;
}

/** 取兩角之間的最短差值，避免繞過 ±180° 時揉捏量暴衝。 */
export function shortestAngleDelta(current: number, previous: number): number {
  let delta = current - previous;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return delta;
}

/** 極座標 → 畫布座標。 */
export function polarPoint(radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return { x: 100 + Math.cos(radians) * radius, y: 100 + Math.sin(radians) * radius };
}

/** 三角棒壓出的細凹槽（花瓣中央的分隔線）。 */
export function groovePath(angleDeg: number, length: number): string {
  const radians = (angleDeg * Math.PI) / 180;
  const inner = 5;
  const outer = 5 + clamp(length, 0, 1) * 49;
  const sweep = 0.16;
  const midRadius = (inner + outer) / 2;
  const x1 = 100 + Math.cos(radians) * inner;
  const y1 = 100 + Math.sin(radians) * inner;
  const cx = 100 + Math.cos(radians + sweep) * midRadius;
  const cy = 100 + Math.sin(radians + sweep) * midRadius;
  const x2 = 100 + Math.cos(radians) * outer;
  const y2 = 100 + Math.sin(radians) * outer;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/** 三角棒壓出的立體花瓣輪廓：由中心向外張開的飽滿水滴形。 */
export function petalPath(angleDeg: number, length: number): string {
  const ratio = clamp(length, 0, 1);
  const inner = 8;
  const outer = 12 + ratio * 44;
  const halfSpread = 13 + ratio * 9;
  const shoulder = (inner + outer) * 0.56;
  const baseLeft = polarPoint(inner, angleDeg - 5);
  const baseRight = polarPoint(inner, angleDeg + 5);
  const shoulderLeft = polarPoint(shoulder, angleDeg - halfSpread);
  const shoulderRight = polarPoint(shoulder, angleDeg + halfSpread);
  const tip = polarPoint(outer, angleDeg);
  return `M ${baseLeft.x.toFixed(2)} ${baseLeft.y.toFixed(2)}`
    + ` Q ${shoulderLeft.x.toFixed(2)} ${shoulderLeft.y.toFixed(2)} ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`
    + ` Q ${shoulderRight.x.toFixed(2)} ${shoulderRight.y.toFixed(2)} ${baseRight.x.toFixed(2)} ${baseRight.y.toFixed(2)} Z`;
}
