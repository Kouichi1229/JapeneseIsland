/**
 * 戀愛心動島的地形高度合成（純幾何，不引入 three.js）。
 *
 * 判斷順序即遊玩體感：太鼓橋 → 中央石階 → 星光舞台 → 舞台側木階梯 →
 * 神社後方草坪 → 高地 → 舞台鋪面 → 木棧道 → 沙灘 → 廣場平地。
 * 這個順序不能任意調換，木階梯與草坪必須比高地矩形先判定。
 */
import {
  LOVE_HIGHLAND,
  LOVE_STAGE,
  LOVE_STAGE_PLATFORM,
  LOVE_STAGE_STEP,
  LOVE_STAIR,
} from '../../../data/love/island';
import { loveBridgeHeight } from './loveCanalGeometry';
import {
  loveBoardwalkHeight,
  loveSandHeight,
  loveShrineLawnHeight,
  loveStageStairHeight,
} from './loveTerrainRules';

function insideRect(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
}

/** 18 階石階：從廣場 z=-13 平滑線性爬升到高地 z=-23。 */
export function loveStairHeight(x: number, z: number): number | null {
  if (Math.abs(x) > LOVE_STAIR.halfWidth + 0.1 || z > LOVE_STAIR.startZ || z < LOVE_STAIR.endZ) return null;
  const ratio = (LOVE_STAIR.startZ - z) / (LOVE_STAIR.startZ - LOVE_STAIR.endZ);
  return Math.min(1, Math.max(0, ratio)) * LOVE_STAIR.height;
}

/** 夜海星光舞台：面向觀眾的 +Z 半圓木地板與外圈階梯；不在舞台範圍時回傳 null。 */
export function loveStageHeight(x: number, z: number): number | null {
  const dx = x - LOVE_STAGE_PLATFORM.x;
  const dz = z - LOVE_STAGE_PLATFORM.z;
  // 舞台是面向觀眾的 +Z 半圓；背板後方（dz < 0）仍是海灣鋪面。
  if (dz < 0) return null;
  const distance = Math.hypot(dx, dz);
  if (distance <= LOVE_STAGE_PLATFORM.radius) return LOVE_STAGE_PLATFORM.y;
  if (distance <= LOVE_STAGE_STEP.radius) return LOVE_STAGE_STEP.y;
  return null;
}

export function getLoveGroundHeight(x: number, z: number): number {
  const bridge = loveBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  const stair = loveStairHeight(x, z);
  if (stair !== null) return stair;

  const stage = loveStageHeight(x, z);
  if (stage !== null) return stage;

  // 星光舞台旁的上山木階梯與頂端平台，必須比高地矩形先判斷。
  const stageStair = loveStageStairHeight(x, z);
  if (stageStair !== null) return stageStair;

  // 拜殿後方草坪的草皮頂面比高地基準高 2cm，避免角色陷進草坡。
  const lawn = loveShrineLawnHeight(x, z);
  if (lawn !== null) return lawn;

  if (insideRect(x, z, LOVE_HIGHLAND.minX, LOVE_HIGHLAND.maxX, LOVE_HIGHLAND.minZ, LOVE_HIGHLAND.maxZ)) {
    return LOVE_STAIR.height;
  }

  if (insideRect(x, z, LOVE_STAGE.minX, LOVE_STAGE.maxX, LOVE_STAGE.minZ, LOVE_STAGE.maxZ)) {
    return LOVE_STAGE.y;
  }

  // 沙灘與木棧道各自是一整片水平 mesh，高度必須回傳實際頂面，
  // 否則 shion／haru 會陷進沙裡、走上木棧道又浮空。
  const boardwalk = loveBoardwalkHeight(x, z);
  if (boardwalk !== null) return boardwalk;
  const sand = loveSandHeight(x, z);
  if (sand !== null) return sand;

  return 0;
}
