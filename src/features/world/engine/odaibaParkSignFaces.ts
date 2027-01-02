/**
 * 全島雙柱導覽牌的「正反雙面文字」稽核（純數學，禁 three／React）。
 *
 * 施工單要求：海濱大道、沙灘邊、防波堤入口與砲台半島的每一座雙柱導覽牌，
 * 正反兩面都必須貼上日英雙語文字貼圖，而且兩面都相對木板底板往外推 ≥0.02m。
 * 這裡把 3D 元件實際用的那幾個 `*SignPose()` 全部抓出來，逐面量測外推量與朝向，
 * 元件（`OdaibaParkSigns`）只要照著 `front`／`back` 各疊一片貼圖就一定合格。
 */
import {
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_SIGN,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_BOARD } from '../../../data/world/odaibaParkFortLayout';
import { SIGN_FACE_GAP, type DoubleSidedFacePose } from './odaibaParkKit';
import { odaibaParkRelicBoardPose } from './odaibaParkFortRelicParts';
import { odaibaParkBeachSignPose } from './odaibaParkBeachParts';
import { odaibaParkFortSignPose } from './odaibaParkFortParts';
import { odaibaParkPierSignPose } from './odaibaParkHarbourParts';
import { odaibaParkSignPose } from './odaibaParkWestParts';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

export type SignFaceCheck = {
  id: string;
  x: number;
  z: number;
  yaw: number;
  boardThickness: number;
  face: DoubleSidedFacePose;
};

/** 全島雙柱導覽牌（含砲台四座史跡解說牌）的正反兩面姿態。 */
export function odaibaParkSignFaceChecks(): SignFaceCheck[] {
  const simple = [
    { id: 'park', spec: ODAIBA_PARK_SIGN, face: odaibaParkSignPose() },
    { id: 'pier', spec: ODAIBA_PARK_PIER_SIGN, face: odaibaParkPierSignPose() },
    { id: 'beach', spec: ODAIBA_PARK_BEACH_SIGN, face: odaibaParkBeachSignPose() },
    { id: 'fort', spec: ODAIBA_PARK_FORT_SIGN, face: odaibaParkFortSignPose() },
  ].map((entry) => ({
    id: entry.id,
    x: entry.spec.x,
    z: entry.spec.z,
    yaw: entry.spec.yaw,
    boardThickness: entry.spec.boardThickness,
    face: entry.face,
  }));
  const relics = odaibaParkRelicBoardPose;
  const relicChecks = (['cannon', 'magazine', 'jinya', 'kamado'] as const).map((id) => {
    const pose = relics(id);
    return {
      id: `relic-${id}`,
      x: pose.spec.x,
      z: pose.spec.z,
      yaw: pose.spec.yaw,
      boardThickness: ODAIBA_PARK_FORT_BOARD.boardThickness,
      face: { ...pose.front, back: pose.back, width: pose.width, height: pose.height } as DoubleSidedFacePose,
    };
  });
  return [...simple, ...relicChecks];
}

/** 一片文字貼圖相對牌框表面的外推量（量在牌面法線方向）。 */
export function odaibaParkSignFaceGap(
  entry: SignFaceCheck,
  side: 'front' | 'back',
): number {
  const face = side === 'front' ? entry.face : entry.face.back;
  const normalSign = side === 'front' ? 1 : -1;
  const normalX = Math.sin(entry.yaw) * normalSign;
  const normalZ = Math.cos(entry.yaw) * normalSign;
  const offset = (face.position[0] - entry.x) * normalX + (face.position[2] - entry.z) * normalZ;
  return offset - entry.boardThickness / 2;
}

/** 正反雙面稽核（守門測試要求空陣列）。 */
export function odaibaParkSignFaceAudit(): string[] {
  const problems: string[] = [];
  for (const entry of odaibaParkSignFaceChecks()) {
    for (const side of ['front', 'back'] as const) {
      const gap = odaibaParkSignFaceGap(entry, side);
      if (gap < SIGN_FACE_GAP - 1e-9) problems.push(`${entry.id} 的${side === 'front' ? '正' : '背'}面文字只外推 ${gap.toFixed(3)}m`);
      if (gap > 0.12) problems.push(`${entry.id} 的${side === 'front' ? '正' : '背'}面文字浮離牌框太遠（${gap.toFixed(3)}m）`);
    }
    const centerY = getOdaibaParkTerrainHeight(entry.x, entry.z);
    if (!Number.isFinite(centerY)) problems.push(`${entry.id} 的牌面高度算不出來`);
    const delta = Math.abs(Math.cos(entry.face.back.rotation[1] - entry.face.rotation[1]) + 1);
    if (delta > 1e-9) problems.push(`${entry.id} 的背面沒有轉 180°（正反兩面同向）`);
    if (entry.face.width <= 0 || entry.face.height <= 0) problems.push(`${entry.id} 的牌面尺寸不正確`);
  }
  return problems;
}
