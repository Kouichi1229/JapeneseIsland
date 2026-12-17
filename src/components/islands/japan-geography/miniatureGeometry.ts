/**
 * 地理島微縮日本列島的 3D 佈局（純資料轉換，不含 Three / React）。
 *
 * 直接使用 prefectureShapes.ts 的實際輪廓，而不是 prefectures.ts 的粗略網格座標：
 * 網格座標每 0.5 度一格，東京都／千葉縣、京都府／滋賀縣會完全重疊，無法支撐 47 個
 * 可點擊 marker。輪廓向量本身已用同一投影（x = lon·cos35°、y = 46 − lat），因此
 * 取各縣主要島嶼的面積重心即可得到唯一且地理正確的 marker 位置。
 *
 * 座標換算：世界 X 向東、世界 Z 向南，與 SVG 的 x / y 同向；地圖以整體外框置中。
 */

import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import { PREFECTURE_BY_ID } from "@/data/culture/prefectures";
import { parsePathRings, ringArea, ringCentroid, type SvgPoint } from "@/features/culture/svg/prefectureGeometry";
import type { JapanRegionId, PrefectureId } from "@/features/culture/types";

/** 微縮地圖世界寬度（單位為場景單位，不是公里）。 */
export const MINIATURE_MAP_WIDTH = 24;

export interface MiniaturePoint {
  x: number;
  z: number;
}

export interface MiniaturePrefecture {
  id: PrefectureId;
  regionId: JapanRegionId;
  /** 世界座標的多重環（主要島嶼 + 保留的離島），供 ShapeGeometry 使用。 */
  rings: MiniaturePoint[][];
  /** 主要島嶼的面積重心，作為 marker 位置。 */
  marker: MiniaturePoint;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface MiniatureMapLayout {
  prefectures: MiniaturePrefecture[];
  width: number;
  depth: number;
  /** SVG 座標 → 世界座標的比例。 */
  scale: number;
}

function toWorld(point: SvgPoint, center: SvgPoint, scale: number): MiniaturePoint {
  return { x: (point.x - center.x) * scale, z: (point.y - center.y) * scale };
}

function buildLayout(): MiniatureMapLayout {
  const parsed = PREFECTURE_SHAPES.map((shape) => {
    const rings = shape.svgPaths.flatMap((path) => parsePathRings(path));
    const regionId = PREFECTURE_BY_ID[shape.prefectureId]?.regionId;
    return { shape, rings, regionId };
  }).filter((entry) => entry.rings.length > 0 && entry.regionId);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const entry of parsed) {
    for (const ring of entry.rings) {
      for (const point of ring) {
        minX = Math.min(minX, point.x);
        maxX = Math.max(maxX, point.x);
        minY = Math.min(minY, point.y);
        maxY = Math.max(maxY, point.y);
      }
    }
  }

  const center: SvgPoint = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
  const scale = MINIATURE_MAP_WIDTH / (maxX - minX);

  const prefectures: MiniaturePrefecture[] = parsed.map((entry) => {
    const worldRings = entry.rings.map((ring) => ring.map((point) => toWorld(point, center, scale)));
    let mainRing = entry.rings[0];
    let mainArea = -1;
    for (const ring of entry.rings) {
      const area = ringArea(ring);
      if (area > mainArea) {
        mainArea = area;
        mainRing = ring;
      }
    }
    const centroid = toWorld(ringCentroid(mainRing), center, scale);
    const points = worldRings.flat();

    return {
      id: entry.shape.prefectureId,
      regionId: entry.regionId as JapanRegionId,
      rings: worldRings,
      marker: centroid,
      bounds: {
        minX: Math.min(...points.map((point) => point.x)),
        maxX: Math.max(...points.map((point) => point.x)),
        minZ: Math.min(...points.map((point) => point.z)),
        maxZ: Math.max(...points.map((point) => point.z)),
      },
    };
  });

  return {
    prefectures,
    width: MINIATURE_MAP_WIDTH,
    depth: (maxY - minY) * scale,
    scale,
  };
}

let cached: MiniatureMapLayout | null = null;

export function getMiniatureMapLayout(): MiniatureMapLayout {
  if (!cached) cached = buildLayout();
  return cached;
}
