/**
 * 立山黑部島心「立山室堂山莊／高原車站」的尺寸推導（純計算，禁 three／React）。
 *
 * 山莊的屋瓦剖面、屋瓦殘雪、看板支柱與山莊比例全部從 `TATEYAMA_TRAILHEAD`
 * 這一組資料推導；3D 幾何與守門測試共用同一份結果，任何一邊都不得另外寫死角度
 * 或高度，否則殘雪又會斜插出屋頂、支柱又會穿過牌面。
 */
import { TATEYAMA_TRAILHEAD as SITE } from '../../../data/world/tateyamaLayout';
import { nestedPose, type PartPose, type PartVec3 } from './districtParts';

/** 文字貼圖層相對和紙面的最小外推量（≥0.02 才不會 Z-Fighting 閃爍）。 */
const SIGN_FACE_GAP = 0.02;
/** 石砌基座底部沉進雪面的深度：只吃 3cm，防止抬升後整棟山莊浮空。 */
export const TATEYAMA_HUT_BASE_SINK = 0.03;
const SIGN_PAPER_THICKNESS = 0.012;

/** 屋瓦比牆體外擴的尺寸：左右各 0.1、前後各 0.05，往外再吃 `eave`／`eaveZ`。 */
const ROOF_WIDTH_EXTRA = 0.2;
const ROOF_DEPTH_EXTRA = 0.1;
/** 屋簷下緣包覆牆頂的深度。 */
const ROOF_OVERLAP = 0.15;

/** `closedGableRoofParts` 的完整參數：零件與測試都讀這一份。 */
export function tateyamaRoofInput() {
  const hut = SITE.hut;
  return {
    width: hut.width + ROOF_WIDTH_EXTRA,
    depth: hut.depth + ROOF_DEPTH_EXTRA,
    height: hut.roofHeight,
    tileColor: SITE.roofColor,
    gableColor: SITE.gableColor,
    trimColor: SITE.trimColor,
    eave: hut.eave,
    eaveZ: hut.eaveZ,
    thickness: hut.tileThickness,
  } as const;
}

/**
 * 屋頂剖面：牆頂、屋簷下緣、屋脊高度與斜瓦面的中心線。
 * 屋瓦殘雪一律用這條斜面推導（旋轉角＝`-side * slope`，與斜瓦板完全平行）。
 */
export function tateyamaRoofProfile() {
  const hut = SITE.hut;
  const roof = tateyamaRoofInput();
  const halfWidth = roof.width / 2;
  const height = roof.height;
  const slope = Math.atan2(height, halfWidth);
  /** 含屋簷外展的斜瓦面長度（＝`closedGableRoofParts` 的 `slopeLength`）。 */
  const slopeLength = Math.hypot(halfWidth, height) + roof.eave;
  const roofDepth = roof.depth + roof.eaveZ * 2;
  const shiftX = (roof.eave / 2) * Math.cos(slope);
  /** 斜瓦板中心相對屋簷下緣的高度（＝`closedGableRoofParts` 的 `slabCenterY`）。 */
  const slabCenterY = height / 2 - (roof.eave / 2) * Math.sin(slope);
  const wallBaseY = SITE.groundY + hut.baseHeight - TATEYAMA_HUT_BASE_SINK;
  const wallTopY = wallBaseY + hut.wallHeight;
  const roofBaseY = wallTopY - ROOF_OVERLAP;
  return {
    groundY: SITE.groundY,
    halfWidth,
    height,
    slope,
    slopeLength,
    roofDepth,
    /** 斜瓦板中心（離塔身中心軸的水平距離）。 */
    slabCenterX: halfWidth / 2 + shiftX,
    slabCenterY,
    wallBaseY,
    wallTopY,
    roofBaseY,
    ridgeY: roofBaseY + height,
    eaveTipX: halfWidth + roof.eave * Math.cos(slope),
  };
}

export type RoofSnowPlacement = {
  /** -1＝左坡（−X）、+1＝右坡（＋X）。 */
  side: -1 | 1;
  /** 殘雪板中心（屋頂本地座標）。 */
  localX: number;
  localY: number;
  /** 繞 Z 軸的傾角：與該側斜瓦板完全相同（`-side * slope`）。 */
  rotationZ: number;
  length: number;
  depth: number;
  thickness: number;
};

/**
 * 左右兩片屋瓦殘雪：平鋪貼合斜瓦面、沿法向量微微抬起半個板厚，
 * 兩端與前後都內縮於屋簷，不會變成斜插出屋頂的白棍。
 */
export function tateyamaRoofSnowPlacements(): RoofSnowPlacement[] {
  const profile = tateyamaRoofProfile();
  const snow = SITE.snow;
  const normalOffset = (SITE.hut.tileThickness + snow.thickness) / 2;
  const sin = Math.sin(profile.slope);
  const cos = Math.cos(profile.slope);
  return ([-1, 1] as const).map((side) => ({
    side,
    localX: side * profile.slabCenterX - side * sin * normalOffset,
    localY: profile.slabCenterY + cos * normalOffset,
    rotationZ: -side * profile.slope,
    length: profile.slopeLength * snow.lengthInset,
    depth: profile.roofDepth - snow.depthInset * 2,
    thickness: snow.thickness,
  }));
}

/** 山莊（含屋頂）的本地 → 島內座標換算。 */
export function tateyamaHutPose(localX: number, y: number, localZ: number, extra: Omit<PartPose, 'position'> = {}): PartPose {
  const hut = SITE.hut;
  return {
    position: [
      hut.x + Math.cos(hut.yaw) * localX - Math.sin(hut.yaw) * localZ,
      SITE.groundY + y,
      hut.z + Math.sin(hut.yaw) * localX + Math.cos(hut.yaw) * localZ,
    ] as PartVec3,
    rotation: [0, hut.yaw, 0] as PartVec3,
    ...extra,
  };
}

/** 屋瓦殘雪的島內座標姿態（已套用山莊的位置與朝向）。 */
export function tateyamaRoofSnowPoses(): PartPose[] {
  const profile = tateyamaRoofProfile();
  return tateyamaRoofSnowPlacements().map((slab) => nestedPose(
    { position: [SITE.hut.x, profile.roofBaseY, SITE.hut.z], rotation: [0, SITE.hut.yaw, 0] },
    {
      position: [slab.localX, slab.localY, 0],
      rotation: [0, 0, slab.rotationZ],
      scale: [slab.length, slab.thickness, slab.depth],
    },
  ));
}

/** 正面看板的島內座標框架：兩根木柱同寬，柱頂嚴格鎖在牌框下緣。 */
export function tateyamaHutSignFrame() {
  const hut = SITE.hut;
  const sign = SITE.sign;
  const pose = tateyamaHutPose(sign.localX, 0, sign.localZ);
  const [x, , z] = pose.position as PartVec3;
  return {
    x,
    z,
    /** 立柱腳踩的雪地表面高度（山莊廣場的基準）。 */
    baseY: SITE.groundY,
    yaw: hut.yaw,
    boardWidth: sign.boardWidth,
    boardHeight: sign.boardHeight,
    boardThickness: sign.boardThickness,
    boardBottomY: sign.boardBottomY,
    boardCenterY: sign.boardBottomY + sign.boardHeight / 2,
    postSpan: sign.postSpan,
    postSize: sign.postSize,
    /** 立柱高度＝牌框下緣（柱頂不穿出牌面）。 */
    postHeight: sign.boardBottomY,
    /** 牌面文字貼圖的中心（相對雪地表面；距和紙面 ≥0.02，不與牌框共面閃爍）。 */
    faceY: SITE.groundY + sign.boardBottomY + sign.boardHeight / 2,
    /** 和紙牌面中心：往牌框內咬 2mm，不與牌框共面。 */
    paperZ: sign.boardThickness / 2 + SIGN_PAPER_THICKNESS / 2 - 0.002,
    /** 文字貼圖平面：距和紙面 ≥0.02。 */
    faceZ: sign.boardThickness / 2 + SIGN_PAPER_THICKNESS / 2 - 0.002 + SIGN_PAPER_THICKNESS / 2 + SIGN_FACE_GAP,
  };
}

/** 山莊正面看板的文字牌面姿態（牌框外 ≥0.02，不與牌框共面閃爍）。 */
export function tateyamaHutBoardPose(): PartPose {
  const sign = tateyamaHutSignFrame();
  return {
    position: [
      sign.x + Math.sin(sign.yaw) * sign.faceZ,
      sign.faceY,
      sign.z + Math.cos(sign.yaw) * sign.faceZ,
    ] as PartVec3,
    rotation: [0, sign.yaw, 0] as PartVec3,
  };
}

/** 山莊比例稽核：總高／面寬與屋頂／牆身比都必須落在正常建築區間。 */
export function tateyamaHutMetrics() {
  const hut = SITE.hut;
  const profile = tateyamaRoofProfile();
  const totalHeight = profile.ridgeY - SITE.groundY;
  return {
    totalHeight,
    width: hut.width,
    aspect: totalHeight / hut.width,
    wallRatio: hut.wallHeight / hut.width,
    roofRatio: hut.roofHeight / hut.wallHeight,
    /** 屋簷下緣必須低於牆頂 0.15，山莊不會從側面透空。 */
    roofOverlap: profile.wallTopY - profile.roofBaseY,
  };
}
