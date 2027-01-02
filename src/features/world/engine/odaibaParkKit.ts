/**
 * 御台場海濱公園沙盒的造景積木（純 TS，禁 three／React）。
 *
 * 只放「四座分區都會用到的標準件」：護欄、實心山牆屋頂、雙柱木牌、石階。
 * 每個積木都回傳 `PartGroup[]`，由 `DistrictInstancedBatch` 合批繪製；
 * 尺寸與 `odaibaParkTerrain` 的行走高度共用同一份資料，不會各寫一套。
 */
import { geo, mat, part, singlePart, type PartGroup, type PartMaterial, type PartPose, type PartVec3 } from './districtParts';

export const one = (
  geometry: string,
  color: string,
  position: PartVec3,
  options: Omit<PartMaterial, 'color'> = {},
  extra: Omit<PartPose, 'position'> = {},
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
) => singlePart(geometry, mat(color, options), position, extra, shadows);

export const many = (
  geometry: string,
  color: string,
  positions: readonly PartVec3[],
  options: Omit<PartMaterial, 'color'> = {},
  extra: Omit<PartPose, 'position'> = {},
  shadows: { castShadow?: boolean; receiveShadow?: boolean } = {},
) => part(geometry, mat(color, options), positions.map((position) => ({ ...extra, position })), shadows);

/** 三角形稜柱：山牆屋頂的實心本體（兩端是實心三角妻壁，屋頂不會透空）。 */
const GABLE_PRISM = geo.cylinder(1, 1, 1, 3);

/** 屋頂稜柱的幾何比例：底寬 2·sin60°·r、總高 1.5·r（以 r = 1 換算）。 */
const GABLE_BASE_RATIO = 2 * Math.sin(Math.PI / 3);
const GABLE_HEIGHT_RATIO = 1.5;

/**
 * 實心山牆屋頂（切妻造）：三角形稜柱本體 ＋ 屋脊棟木 ＋ 屋簷封簷板。
 * `baseY` 是牆頂高度，屋頂下緣刻意再往下咬 0.06，零縫隙。
 */
export function gableRoof({
  x,
  z,
  width,
  depth,
  baseY,
  height,
  yaw = 0,
  roofColor,
  eaveColor,
  ridgeColor,
}: {
  x: number;
  z: number;
  width: number;
  depth: number;
  baseY: number;
  height: number;
  yaw?: number;
  roofColor: string;
  eaveColor: string;
  ridgeColor: string;
}): PartGroup[] {
  const roofWidth = width + 0.34;
  const roofDepth = depth + 0.3;
  const bottom = baseY - 0.06;
  return [
    // 稜柱中心：底邊在 bottom，頂點再高 height。
    one(GABLE_PRISM, roofColor, [x, bottom + height / 3, z], { roughness: 0.9, flatShading: true }, {
      rotation: [-Math.PI / 2, 0, 0],
      scale: [roofWidth / GABLE_BASE_RATIO, roofDepth, height / GABLE_HEIGHT_RATIO],
    }, { castShadow: true }),
    // 封簷板：把屋簷下緣與牆頂之間的接縫蓋住。
    one(geo.box(roofWidth, 0.1, roofDepth), eaveColor, [x, bottom + 0.02, z], { roughness: 0.92 }, { rotation: [0, yaw, 0] }),
    // 棟木：沿屋脊壓一條深色木樑。
    one(geo.box(0.14, 0.1, roofDepth - 0.06), ridgeColor, [x, bottom + height - 0.02, z], { roughness: 0.9 }, { rotation: [0, yaw, 0] }, { castShadow: true }),
  ];
}

/**
 * 木護欄：等距立柱 ＋ 上下兩道橫桿。`y` 是走面高度，`height` 是扶手高度；
 * 兩側護欄的碰撞由 `odaibaParkTerrain` 的 `railCircles` 提供。
 */
export function railRun({
  from,
  to,
  y,
  height = 0.55,
  color,
  postColor,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  y: number;
  height?: number;
  color: string;
  postColor: string;
}): PartGroup[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 0.05) return [];
  const count = Math.max(2, Math.round(length / 0.6) + 1);
  const yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const center: PartVec3 = [(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2];
  const posts: PartVec3[] = Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return [from[0] + (to[0] - from[0]) * t, y + height / 2, from[1] + (to[1] - from[1]) * t] as PartVec3;
  });
  return [
    many(geo.box(0.07, height, 0.07), postColor, posts, { roughness: 0.92 }, { rotation: [0, yaw, 0] }),
    one(geo.box(0.09, 0.07, length), color, [center[0], y + height, center[2]], { roughness: 0.88 }, { rotation: [0, yaw, 0] }, { castShadow: true }),
    one(geo.box(0.05, 0.05, length), color, [center[0], y + height * 0.55, center[2]], { roughness: 0.9 }, { rotation: [0, yaw, 0] }),
  ];
}

/** 牌面文字層相對木板／牆面底板的最小外推量（≥0.02 才不會 Z-Fighting 閃爍）。 */
export const SIGN_FACE_GAP = 0.02;
/** 和紙牌面的厚度（貼圖文字再疊在這一層外面）。 */
export const SIGN_PAPER_THICKNESS = 0.012;

/**
 * 牌面三層的相對位移（都量到「牌框中心」）：
 * 1. `paperCenter`：和紙牌面中心，往牌框內咬 2mm，不會與木板共面。
 * 2. `paperFace`：和紙牌面外表面。
 * 3. `textFace`：文字貼圖平面，距和紙面、木板面都 ≥0.02。
 */
export function signFaceOffsets(boardThickness: number) {
  const paperCenter = boardThickness / 2 + SIGN_PAPER_THICKNESS / 2 - 0.002;
  const paperFace = paperCenter + SIGN_PAPER_THICKNESS / 2;
  return { paperCenter, paperFace, textFace: paperFace + SIGN_FACE_GAP };
}

/** 一片牌面文字貼圖的姿態（正／反面共用同一個形狀）。 */
export type SignFacePose = {
  position: PartVec3;
  rotation: PartVec3;
  width: number;
  height: number;
};

/** 正反兩面都有文字的牌面姿態（`back` 是背面，法線轉 180°）。 */
export type DoubleSidedFacePose = SignFacePose & { back: SignFacePose };

/** 雙柱木牌的尺寸（資料檔的 `*_SIGN` 全部符合這個形狀）。 */
export type DoublePostSignGeom = {
  x: number;
  z: number;
  yaw: number;
  postHeight: number;
  postSize: number;
  boardWidth: number;
  boardHeight: number;
  boardThickness: number;
}

/**
 * 雙柱木牌正反兩面的文字貼圖姿態。
 *
 * 正反兩面各相對於木板底板往外推 `signFaceOffsets().textFace`（≥0.02），
 * 背面以牌框中心鏡射、法線轉 180°，因此玩家從步道哪一側看過去都讀得到字，
 * 絕對不會看到一片空白的咖啡色背板。
 */
export function doublePostSignFaces(
  sign: DoublePostSignGeom,
  baseY: number,
  ratios: { width?: number; height?: number } = {},
): DoubleSidedFacePose {
  const face = signFaceOffsets(sign.boardThickness);
  const centerY = baseY + sign.postHeight + sign.boardHeight / 2;
  const normalX = Math.sin(sign.yaw);
  const normalZ = Math.cos(sign.yaw);
  const shared = {
    width: sign.boardWidth * (ratios.width ?? 0.84),
    height: sign.boardHeight * (ratios.height ?? 0.76),
  };
  return {
    ...shared,
    position: [
      sign.x + normalX * face.textFace,
      centerY,
      sign.z + normalZ * face.textFace,
    ] as PartVec3,
    rotation: [0, sign.yaw, 0] as PartVec3,
    back: {
      ...shared,
      position: [
        sign.x - normalX * face.textFace,
        centerY,
        sign.z - normalZ * face.textFace,
      ] as PartVec3,
      rotation: [0, sign.yaw + Math.PI, 0] as PartVec3,
    },
  };
}

/**
 * 雙柱木牌：木柱頂端嚴格止於牌框下緣（`postTop <= boardBottom + 0.02`），
 * 牌面文字由 `OdaibaParkBoard` 的 CanvasTexture 疊在正面，不會被柱子擋住。
 */
export function doublePostSign({
  x,
  z,
  yaw,
  baseY,
  postSpan,
  postHeight,
  postSize,
  boardWidth,
  boardHeight,
  boardThickness,
  postColor,
  boardColor,
  paperColor,
  doubleSided = true,
}: {
  x: number;
  z: number;
  yaw: number;
  baseY: number;
  postSpan: number;
  postHeight: number;
  postSize: number;
  boardWidth: number;
  boardHeight: number;
  boardThickness: number;
  postColor: string;
  boardColor: string;
  paperColor: string;
  /**
   * 正反兩面都貼和紙牌面。預設就是 `true`：全場每一座雙柱木牌的背面都不准留下
   * 空白的咖啡色背板，玩家從步道另一側走近同樣讀得到日英雙語文字。
   */
  doubleSided?: boolean;
}): { parts: PartGroup[]; boardCenterY: number; faceZ: number } {
  const boardBottomY = baseY + postHeight;
  const boardCenterY = boardBottomY + boardHeight / 2;
  const face = signFaceOffsets(boardThickness);
  const faceZ = face.textFace;
  const posts: PartVec3[] = [-1, 1].map((side) => [
    x + Math.cos(yaw) * (side * postSpan) / 2,
    baseY + postHeight / 2,
    z - Math.sin(yaw) * (side * postSpan) / 2,
  ] as PartVec3);
  return {
    boardCenterY,
    faceZ,
    parts: [
      many(geo.box(postSize, postHeight, postSize), postColor, posts, { roughness: 0.92, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true }),
      one(geo.box(boardWidth, boardHeight, boardThickness), boardColor, [x, boardCenterY, z], { roughness: 0.9, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true }),
      // 和紙牌面：文字貼圖再疊在這一層外面 ≥0.02。
      one(geo.box(boardWidth * 0.9, boardHeight * 0.84, SIGN_PAPER_THICKNESS), paperColor, [
        x + Math.sin(yaw) * face.paperCenter,
        boardCenterY,
        z + Math.cos(yaw) * face.paperCenter,
      ], { roughness: 0.88 }, { rotation: [0, yaw, 0] }),
      // 背面和紙牌面：正反兩面都貼文字，遊客從任何一側走近都讀得到。
      ...(doubleSided ? [one(geo.box(boardWidth * 0.9, boardHeight * 0.84, SIGN_PAPER_THICKNESS), paperColor, [
        x - Math.sin(yaw) * face.paperCenter,
        boardCenterY,
        z - Math.cos(yaw) * face.paperCenter,
      ], { roughness: 0.88 }, { rotation: [0, yaw, 0] })] : []),
    ],
  };
}

/** 石階：連續階梯盒，每階高度不超過 0.22（可直接走上高台）。 */
export function stoneStairRun({
  steps,
  stepHeight,
  stepDepth,
  width,
  centerX,
  centerZ,
  axisX,
  axisZ,
  fromY,
  color,
  edgeColor,
}: {
  steps: number;
  stepHeight: number;
  stepDepth: number;
  width: number;
  centerX: number;
  centerZ: number;
  axisX: number;
  axisZ: number;
  fromY: number;
  color: string;
  edgeColor: string;
}): PartGroup[] {
  const yaw = Math.atan2(axisX, axisZ);
  const parts: PartGroup[] = [];
  for (let index = 0; index < steps; index += 1) {
    const offset = (index + 0.5) * stepDepth;
    const topY = fromY + (index + 1) * stepHeight;
    const height = topY;
    parts.push(one(geo.box(width, height, stepDepth), index % 2 ? color : edgeColor, [
      centerX + axisX * offset,
      height / 2,
      centerZ + axisZ * offset,
    ], { roughness: 0.97, flatShading: true }, { rotation: [0, yaw, 0] }, { castShadow: true, receiveShadow: true }));
  }
  return parts;
}
