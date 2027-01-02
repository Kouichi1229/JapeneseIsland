/**
 * 和風屋頂的純幾何工具（好古園茶室、書寫山圓教寺、姬路城共用）。
 *
 * 這裡只回傳 `PartGroup[]`／`PartPose`，由 `DistrictInstancedBatch` 依
 * 「同幾何＋同材質」合併成 InstancedMesh，所以三座建築的屋瓦、山牆與橫樑
 * 都只佔少量 draw call。本檔禁止引入 three／React／瀏覽器 API。
 */
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

/** 三角形稜柱的共用幾何鍵：底面是半徑 1、高三段的正三角形，沿 Y 軸擠出 1。 */
export const GABLE_PRISM = geo.cylinder(1, 1, 1, 3);

/**
 * 實心三角形山牆的姿態。
 *
 * 以 `GABLE_PRISM` 為底，旋轉 -90° 讓三角形立在 XY 平面上（尖端朝上），
 * 再用 scale 把「正三角形」拉成任意寬高的等腰三角形；
 * 三角形的重心在稜柱中心，因此 `position.y` 就是山牆重心（底邊 + 高 / 3）。
 */
export function gableTrianglePose({
  width,
  height,
  thickness,
  position,
}: {
  width: number;
  height: number;
  thickness: number;
  position: PartVec3;
}): PartPose {
  return {
    position,
    rotation: [-Math.PI / 2, 0, 0],
    scale: [width / 1.732, thickness, height / 1.5] as PartVec3,
  };
}

/**
 * 山牆三角形在高度 `y` 處的淨寬（與 `gableTrianglePose` 的三角形完全一致）。
 *
 * 山牆上的橫樑與飾邊一律用這個函式取寬度：只要寬度小於淨寬，
 * 木樑與白灰泥就永遠躲在三角形輪廓內，不會從黑瓦斜板兩側穿出來。
 */
export function gableWidthAt(width: number, height: number, y: number): number {
  const baseWidth = width - 0.02;
  const gableHeight = height - 0.02;
  const ratio = Math.min(1, Math.max(0, y / gableHeight));
  return baseWidth * (1 - ratio);
}

/** 兩坡＋實心山牆的黑瓦屋頂（山牆在屋脊的兩端）。 */
export function closedGableRoofParts({
  width,
  depth,
  height,
  tileColor,
  gableColor,
  trimColor,
  ridgeColor = tileColor,
  eave = 0.16,
  eaveZ = 0.12,
  thickness = 0.05,
  gableThickness = 0.06,
}: {
  width: number;
  depth: number;
  height: number;
  tileColor: string;
  /** 實心山牆（木造三角板）顏色。 */
  gableColor: string;
  /** 山牆上的亮色灰泥飾邊（可省略）。 */
  trimColor?: string;
  ridgeColor?: string;
  eave?: number;
  eaveZ?: number;
  thickness?: number;
  gableThickness?: number;
}): PartGroup[] {
  const halfWidth = width / 2;
  const slope = Math.atan2(height, halfWidth);
  const slopeLength = Math.hypot(halfWidth, height) + eave;
  const roofDepth = depth + eaveZ * 2;
  // 屋瓦斜板：沿著斜率往外展，屋脊與屋簷兩端都有實際厚度，側面不會透空。
  const shiftX = (eave / 2) * Math.cos(slope);
  const shiftY = (eave / 2) * Math.sin(slope);
  const slabCenterY = height / 2 - shiftY;
  const tiles = part(geo.box(slopeLength, thickness, roofDepth), mat(tileColor, { roughness: 0.86, flatShading: true }), [
    { position: [-halfWidth / 2 - shiftX, slabCenterY, 0] as PartVec3, rotation: [0, 0, slope] as PartVec3 },
    { position: [halfWidth / 2 + shiftX, slabCenterY, 0] as PartVec3, rotation: [0, 0, -slope] as PartVec3 },
  ], { castShadow: true });
  const gables = part(GABLE_PRISM, mat(gableColor, { roughness: 0.92, flatShading: true }), [-1, 1].map((side) => gableTrianglePose({
    width: width - 0.02,
    height: height - 0.02,
    thickness: gableThickness,
    position: [0, (height - 0.02) / 3, side * (depth / 2 - gableThickness / 2)] as PartVec3,
  })), { castShadow: true });
  // 山牆橫樑與白灰泥飾邊的長度一律由三角形淨寬推導（留 8% 內縮），
  // 否則木樑／白條會比屋頂輪廓還寬，直接從黑瓦斜板兩側穿出來。
  const beamY = height * 0.18;
  const beams = part(geo.box(gableWidthAt(width, height, beamY) * 0.92, 0.05, 0.05), mat(gableColor, { roughness: 0.92 }), [-1, 1].map((side) => ({
    position: [0, beamY, side * (depth / 2 + 0.01)] as PartVec3,
  })));
  const trimY = height * 0.46;
  const trim = trimColor ? part(geo.box(gableWidthAt(width, height, trimY) * 0.92, 0.03, 0.03), mat(trimColor, { roughness: 0.9 }), [-1, 1].map((side) => ({
    position: [0, trimY, side * (depth / 2 + 0.02)] as PartVec3,
  }))) : null;
  return mergeParts(
    tiles,
    gables,
    beams,
    trim,
    part(geo.box(0.07, 0.06, roofDepth * 0.98), mat(ridgeColor, { roughness: 0.82 }), { position: [0, height + 0.02, 0] }),
  );
}

/** 四坡（寄棟）屋瓦：寬廣的飛簷 ＋ 方形四坡瓦面 ＋ 屋脊，沒有中空山牆。 */
export function hipRoofParts({
  width,
  height,
  tileColor,
  eave = 0.3,
  thickness = 0.05,
  ridgeColor = tileColor,
}: {
  width: number;
  height: number;
  tileColor: string;
  eave?: number;
  thickness?: number;
  ridgeColor?: string;
}): PartGroup[] {
  const eaveWidth = width + eave * 2;
  return mergeParts(
    part(geo.box(eaveWidth, thickness, eaveWidth), mat(tileColor, { roughness: 0.86, flatShading: true }), {
      position: [0, thickness / 2, 0],
    }, { castShadow: true }),
    // 四角錐：旋轉 45° 後底面是與量體同向的正方形，邊緣正好落在飛簷內側。
    part(geo.cone(1, 1, 4), mat(tileColor, { roughness: 0.84, flatShading: true }), {
      position: [0, height / 2 + thickness, 0],
      rotation: [0, Math.PI / 4, 0],
      scale: [eaveWidth * 0.7071, height, eaveWidth * 0.7071] as PartVec3,
    }, { castShadow: true }),
    part(geo.box(eaveWidth * 0.2, 0.05, 0.06), mat(ridgeColor, { roughness: 0.8 }), {
      position: [0, height + thickness + 0.01, 0],
    }),
  );
}

/** 重簷：下層寬飛簷 ＋ 上層較窄的屋瓦，用於圓教寺摩尼殿的歇山頂。 */
export function doubleEaveRoofParts({
  width,
  depth,
  height,
  tileColor,
  gableColor,
  trimColor,
  ridgeColor = tileColor,
  eave = 0.2,
}: {
  width: number;
  depth: number;
  height: number;
  tileColor: string;
  gableColor: string;
  trimColor?: string;
  ridgeColor?: string;
  eave?: number;
}): PartGroup[] {
  const lowerHeight = height * 0.54;
  return mergeParts(
    closedGableRoofParts({
      width: width + eave * 2,
      depth: depth + eave * 2,
      height: lowerHeight,
      tileColor,
      gableColor,
      trimColor,
      ridgeColor,
      eave: eave * 0.5,
    }),
    transformParts(closedGableRoofParts({
      width: width * 0.84,
      depth: depth * 0.84,
      height: height - lowerHeight,
      tileColor,
      gableColor,
      trimColor,
      ridgeColor,
      eave: eave * 0.4,
    }), { position: [0, lowerHeight, 0] }),
  );
}
