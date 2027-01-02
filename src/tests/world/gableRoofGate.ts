/**
 * 山牆屋頂的幾何守門工具（測試用純計算，不是測試檔）。
 *
 * 只做一件事：把 `closedGableRoofParts` 產出的「山牆橫樑／白灰泥飾邊」細長方塊，
 * 與同一座屋頂的實心三角形山牆比對，確認木條完全躲在三角形輪廓內，
 * 不會從黑瓦斜板兩側穿出來（3D_MODELING_GUIDELINES 第 3 條：樑柱超界刺穿表面）。
 */
import assert from 'node:assert/strict';
import { poseMatrix, type PartGroup, type PartPose } from '../../features/world/engine/districtParts';

/** 實心三角形稜柱的幾何鍵（與 `wafuRoofParts.GABLE_PRISM` 相同）。 */
const GABLE_PRISM_KEY = 'cylinder|1|1|1|3';

/** 山牆三角形在屋頂局部座標下的尺寸（世界座標只剩平移與繞 Y 旋轉）。 */
export interface GableTriangle {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
}

/** 從實例矩陣反推山牆三角形（`gableTrianglePose` 的逆運算）。 */
export function gableTriangleOf(pose: PartPose): GableTriangle {
  const matrix = pose.matrix ?? poseMatrix(pose);
  // 局部 X 軸（寬度）與局部 Z 軸（高度）都可能被繞 Y 轉過，取該軸的世界長度即可。
  const widthScale = Math.hypot(matrix[0], matrix[2]);
  const heightScale = Math.abs(matrix[9]);
  const height = heightScale * 1.5;
  return {
    x: matrix[12],
    y: matrix[13] - height / 3,
    z: matrix[14],
    width: widthScale * 1.732,
    height,
  };
}

/** 指定顏色的所有山牆三角形。 */
export function gableTriangles(parts: PartGroup[], gableColor: string): GableTriangle[] {
  return parts
    .filter((group) => group.geometry === GABLE_PRISM_KEY
      && group.material.color.toLowerCase() === gableColor.toLowerCase())
    .flatMap((group) => group.poses.map(gableTriangleOf));
}

/** 三角形在高度 `y` 處的半寬（超出三角形範圍一律 0）。 */
export function triangleHalfWidthAt(triangle: GableTriangle, y: number): number {
  const ratio = (y - triangle.y) / triangle.height;
  if (ratio < 0 || ratio > 1) return 0;
  return (triangle.width / 2) * (1 - ratio);
}

export interface RoofBar {
  width: number;
  y: number;
  x: number;
  z: number;
}

/** 細長的水平木條（橫樑 0.05²、白灰泥飾邊 0.03²）：兩個短邊都 ≦ 0.06m。 */
export function roofBars(parts: PartGroup[], barColors: readonly string[]): RoofBar[] {
  const wanted = new Set(barColors.map((color) => color.toLowerCase()));
  const bars: RoofBar[] = [];
  for (const group of parts) {
    if (!group.geometry.startsWith('box|') || !wanted.has(group.material.color.toLowerCase())) continue;
    const [, width, height, depth] = group.geometry.split('|').map(Number);
    if (height > 0.06 || depth > 0.06 || width <= 0.1) continue;
    for (const pose of group.poses) {
      const matrix = pose.matrix ?? poseMatrix(pose);
      const scale = pose.scale === undefined ? [1, 1, 1] : typeof pose.scale === 'number' ? [pose.scale, pose.scale, pose.scale] : pose.scale;
      bars.push({
        width: width * Math.abs(scale[0]),
        y: matrix[13],
        x: matrix[12],
        z: matrix[14],
      });
    }
  }
  return bars;
}

/**
 * 守門：屋頂上每一根橫樑與飾邊都必須落在同一座屋頂的山牆三角形輪廓內。
 *
 * 山牆三角板與橫樑都掛在同一個屋頂群組底下（只有平移與繞 Y 旋轉），
 * 因此用「XZ 平面上最近的三角形」配對；只有落在該三角形高度範圍內的木條
 * 才算屋頂構件（茶室的地覆、長押等屋身橫樑由另一條測試守門）。
 */
export function assertRoofBarsInsideGables(
  parts: PartGroup[],
  { gableColor, barColors, label, minChecked = 4 }: { gableColor: string; barColors: readonly string[]; label: string; minChecked?: number },
): void {
  const triangles = gableTriangles(parts, gableColor);
  assert.ok(triangles.length >= 2, `${label}：找不到實心山牆三角形`);
  let checked = 0;
  for (const bar of roofBars(parts, barColors)) {
    const nearest = triangles
      .map((triangle) => ({ triangle, distance: Math.hypot(triangle.x - bar.x, triangle.z - bar.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (!nearest || nearest.distance >= 0.12) continue;
    const triangle = nearest.triangle;
    if (bar.y < triangle.y - 0.02 || bar.y > triangle.y + triangle.height + 0.02) continue;
    checked += 1;
    const halfWidth = triangleHalfWidthAt(triangle, bar.y);
    assert.ok(
      bar.width / 2 <= halfWidth + 1e-9,
      `${label}：木條寬度 ${bar.width.toFixed(2)}m 超過山牆在 y=${bar.y.toFixed(2)} 的淨寬 ${(halfWidth * 2).toFixed(2)}m（會從黑瓦表面穿出來）`,
    );
  }
  assert.ok(checked >= minChecked, `${label}：只檢查到 ${checked} 根屋頂木條，守門範圍不足`);
}
