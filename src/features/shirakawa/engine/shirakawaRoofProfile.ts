/**
 * 合掌屋與神社本殿的屋頂／山牆剖面（純計算）。
 *
 * 3D 元件與守門測試共用同一份剖面：
 * 1. 人字屋頂（倒 V）：中央屋脊最高、左右兩片斜板向兩側斜下，
 *    左板繞 z 軸正向、右板負向旋轉，兩片的上緣在屋脊交會。
 * 2. 積雪層沿斜板法線外推固定距離，永遠貼在板面外側，不會陷進屋頂。
 * 3. 三角形山牆（妻壁）用內接於屋頂斜角的等邊三角形縮放，
 *    底寬等於屋簷寬、頂點貼齊屋脊，前後兩端完全封死。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { GASSHO_HOUSE } from '../../../data/shirakawa/worldProps';

/** 等邊三角形的頂點到底邊的比例（1.5 = 高度 ／ 0.866 = 半底寬）。 */
const TRIANGLE_HEIGHT_RATIO = 1.5;
const TRIANGLE_HALF_BASE = 0.8660254;

export interface ShirakawaRoofPanel {
  /** -1 為左板、+1 為右板。 */
  side: -1 | 1;
  /** 板中心點。 */
  x: number;
  y: number;
  /** 繞 z 軸旋轉：左板為正、右板為負。 */
  rotationZ: number;
  /** 沿斜面的板長。 */
  slopeLength: number;
  /** 板的兩端（屋脊端與屋簷端）。 */
  ridgeX: number;
  ridgeY: number;
  eaveX: number;
  eaveY: number;
  /** 積雪層中心（沿板法線外推）。 */
  snowX: number;
  snowY: number;
}

export interface ShirakawaGableProfile {
  baseWidth: number;
  height: number;
  bottomY: number;
  apexY: number;
  /** 三角形網格的中心高度（等邊三角形外接圓心）。 */
  centerY: number;
  scaleX: number;
  scaleY: number;
}

/** 三角形山牆剖面：底寬、高度與底邊高度決定縮放與中心。 */
export function triangleGable(baseWidth: number, height: number, bottomY: number): ShirakawaGableProfile {
  const scaleX = baseWidth / 2 / TRIANGLE_HALF_BASE;
  const scaleY = height / TRIANGLE_HEIGHT_RATIO;
  return {
    baseWidth,
    height,
    bottomY,
    apexY: bottomY + height,
    centerY: bottomY + height - scaleY,
    scaleX,
    scaleY,
  };
}

/** 高度 y 處的三角形半寬（越靠屋脊越窄）。 */
export function triangleHalfWidthAt(profile: ShirakawaGableProfile, y: number): number {
  const ratio = (profile.apexY - y) / profile.height;
  return (profile.baseWidth / 2) * Math.max(0, Math.min(1, ratio));
}

/**
 * 三角形山牆網格的單位尺寸：`CylinderGeometry(1, 1, 0.16, 3)` 繞 X 軸轉 -90°。
 *
 * 三邊柱體的截面落在 local x-z 平面（頂點在 +z、底邊在 -z），
 * 旋轉之後 local z 變成世界高度、local y（柱體軸向）變成世界厚度。
 * 縮放因此必須是 `[半底寬, 厚度, 高度]`；把高度縮放寫進 y 軸只會把山牆壓扁，
 * 屋簷到屋脊之間就會露出穿透夜空的三角形大空洞。
 */
export const GABLE_TRIANGLE_MESH = {
  /** 三邊柱體截面的半底寬（sin 120°）。 */
  halfBase: 0.8660254,
  /** 三邊柱體截面的高度（頂點到底邊）。 */
  height: 1.5,
  /** 頂點到截面質心的距離。 */
  apexOffset: 1,
  /** 底邊到截面質心的距離。 */
  baseOffset: 0.5,
  /** 預設厚度（公尺）。 */
  thickness: 0.16,
} as const;

/** 山牆網格的軸向縮放：`[半底寬, 厚度, 高度]`。 */
export function gableMeshScale(profile: ShirakawaGableProfile): [number, number, number] {
  return [profile.scaleX, 1, profile.scaleY];
}

/** 山牆網格在世界座標的三個角：底左、底右與屋脊頂點。 */
export function gableWorldTriangle(
  profile: ShirakawaGableProfile,
  centerY: number = profile.centerY,
  meshThickness: number = GABLE_TRIANGLE_MESH.thickness,
): {
  apex: { x: number; y: number };
  baseLeft: { x: number; y: number };
  baseRight: { x: number; y: number };
  thickness: number;
} {
  const scale = gableMeshScale(profile);
  return {
    apex: { x: 0, y: centerY + GABLE_TRIANGLE_MESH.apexOffset * scale[2] },
    baseLeft: { x: -GABLE_TRIANGLE_MESH.halfBase * scale[0], y: centerY - GABLE_TRIANGLE_MESH.baseOffset * scale[2] },
    baseRight: { x: GABLE_TRIANGLE_MESH.halfBase * scale[0], y: centerY - GABLE_TRIANGLE_MESH.baseOffset * scale[2] },
    thickness: meshThickness * scale[1],
  };
}

/**
 * 山牆鏤空稽核：在人字屋頂斜板的高度 y 處，山牆半寬必須不小於屋頂開口半寬，
 * 否則山牆兩側會露出穿透夜空的三角形縫隙。回傳值 0 代表完全密合。
 */
export function gableGapAt(
  profile: ShirakawaGableProfile,
  panels: readonly ShirakawaRoofPanel[],
  y: number,
): number {
  const panel = panels[0];
  if (!panel || y < profile.bottomY || y > profile.apexY) return 0;
  const span = panel.ridgeY - panel.eaveY;
  const roofHalfWidth = span <= 0 ? 0 : (Math.abs(panel.eaveX) * (panel.ridgeY - y)) / span;
  const gableHalfWidth = triangleHalfWidthAt(profile, y);
  return Math.max(0, roofHalfWidth - gableHalfWidth);
}

/** 山牆是否 100% 封住屋簷到屋脊的三角形開口（含厚度與斜邊密合）。 */
export function gableSealsRoof(
  profile: ShirakawaGableProfile,
  panels: readonly ShirakawaRoofPanel[],
  centerY: number = profile.centerY,
  meshThickness: number = GABLE_TRIANGLE_MESH.thickness,
): boolean {
  const triangle = gableWorldTriangle(profile, centerY, meshThickness);
  const apexMatch = Math.abs(triangle.apex.y - profile.apexY) <= 1e-6;
  const baseMatch = Math.abs(triangle.baseLeft.y - profile.bottomY) <= 1e-6;
  const widthMatch = Math.abs(triangle.baseRight.x - profile.baseWidth / 2) <= 1e-6;
  let sealed = true;
  for (let step = 0; step <= 20; step += 1) {
    const y = profile.bottomY + (profile.height * step) / 20;
    if (gableGapAt(profile, panels, y) > 1e-6) sealed = false;
  }
  return apexMatch && baseMatch && widthMatch && sealed && triangle.thickness >= 0.08;
}

/** 人字屋頂的兩片斜板：屋脊（x = 0）最高，向左右兩側斜下。 */
export function gableRoofPanels(
  halfWidth: number,
  rise: number,
  eaveY: number,
  snowOffset: number,
): ShirakawaRoofPanel[] {
  const angle = Math.atan2(rise, halfWidth);
  const slopeLength = Math.hypot(halfWidth, rise);
  const midY = eaveY + rise / 2;
  const ridgeY = eaveY + rise;
  return ([-1, 1] as const).map((side) => ({
    side,
    x: (side * halfWidth) / 2,
    y: midY,
    rotationZ: -side * angle,
    slopeLength,
    ridgeX: 0,
    ridgeY,
    eaveX: side * halfWidth,
    eaveY,
    snowX: (side * halfWidth) / 2 + side * Math.sin(angle) * snowOffset,
    snowY: midY + Math.cos(angle) * snowOffset,
  }));
}

/** 合掌造的屋頂剖面：屋寬 6m、屋脊 7m、屋簷 1.804m、60 度斜角。 */
export const GASSHO_ROOF = {
  halfWidth: GASSHO_HOUSE.width / 2,
  rise: GASSHO_HOUSE.ridgeHeight - GASSHO_HOUSE.eaveHeight,
  eaveY: GASSHO_HOUSE.eaveHeight,
  ridgeY: GASSHO_HOUSE.ridgeHeight,
  depth: GASSHO_HOUSE.depth,
  panels: gableRoofPanels(
    GASSHO_HOUSE.width / 2,
    GASSHO_HOUSE.ridgeHeight - GASSHO_HOUSE.eaveHeight,
    GASSHO_HOUSE.eaveHeight,
    0.14,
  ),
  gable: triangleGable(
    GASSHO_HOUSE.width,
    GASSHO_HOUSE.ridgeHeight - GASSHO_HOUSE.eaveHeight,
    GASSHO_HOUSE.eaveHeight,
  ),
} as const;

/** 合掌屋閣樓立面：兩條橫樑與兩扇暖黃木格窗的高度比例。 */
export const GASSHO_GABLE_FRONT = {
  beamRatios: [0.24, 0.56],
  windowRatio: 0.34,
  windowOffsets: [-0.85, 0.85],
  beamThickness: 0.13,
  windowWidth: 0.78,
  windowHeight: 0.52,
  /** 木板山牆顏色（深焦茶）。 */
  wood: '#3B2820',
  /** 閣樓暖窗顏色。 */
  windowGlow: '#FFB84D',
} as const;

/** 神社本殿的屋頂剖面：屋簷外挑半寬 2.7m、屋脊比牆頂高 1.25m。 */
export const SHRINE_ROOF = {
  halfWidth: 2.7,
  rise: 1.25,
  eaveY: 3,
  ridgeY: 4.25,
  depth: 4.7,
  panels: gableRoofPanels(2.7, 1.25, 3, 0.15),
  gable: triangleGable(2.7 * 2, 1.25, 3),
} as const;

/** 屋脊木與積雪厚層：貼在屋脊最高處不穿插。 */
export const ROOF_RIDGE_BEAM = {
  width: 0.46,
  thickness: 0.18,
  snowWidth: 0.52,
  snowThickness: 0.14,
  lift: 0.02,
} as const;
