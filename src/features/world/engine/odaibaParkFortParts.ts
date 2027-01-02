/**
 * 分區⑤：台場公園（第三台場跡）的造景總成（純幾何，禁 three／React）。
 *
 * 外殼（跨海陸橋、斜坡梯形石垣、草坡高台、碎石環形步道、連續石階、平緩石垣夾道入口）
 * ＋ 高台松林 ＋ 四大史跡與日英雙語解說牌 ＋ 入口史跡導覽牌。
 * 舊版的斜插灰方塊、鋸齒狀石墩、厚石門框、灰色石板平台與直角綠草屋頂全部拆除。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT_SIGN,
} from '../../../data/world/odaibaParkLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { doublePostSign, one, signFaceOffsets } from './odaibaParkKit';
import { odaibaParkFortDetailParts } from './odaibaParkFortDetailParts';
import { odaibaParkFortTrees } from './odaibaParkFortPlan';
import { odaibaParkFortRelicParts } from './odaibaParkFortRelicParts';
import { odaibaParkFortShellParts } from './odaibaParkFortShellParts';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

/** 沿海黑松與常綠樹：樹幹深嵌草坡 0.12m，三層樹冠逐層收窄（不是一根圓錐疊到底）。 */
function fortTreeParts(): PartGroup[] {
  return odaibaParkFortTrees().flatMap((tree) => {
    const baseY = tree.baseY - 0.12;
    const trunk = Math.max(0.5, tree.height * 0.38);
    const canopy = tree.height - trunk;
    const trunkColor = tree.kind === 'pine' ? C.woodDark : C.wood;
    const leaf = tree.kind === 'pine' ? C.grassDark : C.grass;
    return [
      one(geo.cylinder(0.07, 0.1, trunk, 6), trunkColor, [tree.x, baseY + trunk / 2, tree.z], { roughness: 0.96 }, {}, { castShadow: true }),
      one(geo.cone(canopy * 0.52, canopy * 0.5, 7), leaf, [tree.x, baseY + trunk + canopy * 0.24, tree.z], { roughness: 0.97, flatShading: true }, {}, { castShadow: true }),
      one(geo.cone(canopy * 0.42, canopy * 0.42, 7), leaf, [tree.x, baseY + trunk + canopy * 0.5, tree.z], { roughness: 0.97, flatShading: true }, {}, { castShadow: true }),
      one(geo.cone(canopy * 0.3, canopy * 0.34, 7), leaf, [tree.x, baseY + trunk + canopy * 0.72, tree.z], { roughness: 0.97, flatShading: true }, {}, { castShadow: true }),
    ];
  });
}

/** 台場公園入口的雙柱史跡導覽牌（立在陸橋橋頭，面向海濱大道）。 */
function fortSignParts(): PartGroup[] {
  const sign = ODAIBA_PARK_FORT_SIGN;
  return doublePostSign({
    x: sign.x,
    z: sign.z,
    yaw: sign.yaw,
    baseY: getOdaibaParkTerrainHeight(sign.x, sign.z),
    postSpan: sign.postSpan,
    postHeight: sign.postHeight,
    postSize: sign.postSize,
    boardWidth: sign.boardWidth,
    boardHeight: sign.boardHeight,
    boardThickness: sign.boardThickness,
    postColor: C.woodDark,
    boardColor: C.wood,
    paperColor: C.paper,
  }).parts;
}

/** 台場公園入口導覽牌的牌面姿態（文字貼圖已外推 ≥0.02）。 */
export function odaibaParkFortSignPose() {
  const sign = ODAIBA_PARK_FORT_SIGN;
  const face = signFaceOffsets(sign.boardThickness);
  return {
    position: [
      sign.x + Math.sin(sign.yaw) * face.textFace,
      getOdaibaParkTerrainHeight(sign.x, sign.z) + sign.postHeight + sign.boardHeight / 2,
      sign.z + Math.cos(sign.yaw) * face.textFace,
    ] as PartVec3,
    rotation: [0, sign.yaw, 0] as PartVec3,
    width: sign.boardWidth * 0.84,
    height: sign.boardHeight * 0.76,
  };
}

/** 分區⑤的全部靜態造景片段。 */
export function odaibaParkFortParts(): PartGroup[] {
  return [
    ...odaibaParkFortShellParts(),
    ...fortTreeParts(),
    ...odaibaParkFortRelicParts(),
    ...odaibaParkFortDetailParts(),
    ...fortSignParts(),
  ];
}
