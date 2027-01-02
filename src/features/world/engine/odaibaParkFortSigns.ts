/**
 * 御台場沙盒「分區⑤遺跡解說牌」的座標推算（純數學，禁 three／React）。
 *
 * 高台上的四大史跡（砲台跡・火薬庫跡・陣屋跡・かまど跡）各配一面日英雙語木質解說牌：
 * 牌面沿著遺跡的徑向站在碎石步道內緣（半徑 `BOARD_RADIUS`）、往旁邊讓開一點，
 * 文字面朝外正對步道，玩家繞著環形步道走就會依序讀到四段說明。
 * 舊版只有陣屋跡有一面沒有文字的空白咖啡色木牌，這裡把四面的文字全部補齊。
 */
import { ODAIBA_PARK_FORT, ODAIBA_PARK_RELICS, ODAIBA_PARK_SIGNS } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_BOARD as BOARD } from '../../../data/world/odaibaParkFortLayout';
import { signFaceOffsets } from './odaibaParkKit';

/** 解說牌站在碎石步道內緣的半徑與往旁邊讓開的角度。 */
export const BOARD_RADIUS = 5.15;
export const BOARD_TANGENT = 1.05;

export type RelicId = 'cannon' | 'magazine' | 'jinya' | 'kamado';
export type RelicSignSpec = {
  id: RelicId;
  /** 牌面中心（立柱中點）的世界座標。 */
  x: number;
  z: number;
  yaw: number;
  /** 牌面法線（= 徑向朝外）。 */
  facing: readonly [number, number];
};

/** 四處史跡解說牌的座標與朝向（3D 幾何、視野淨空與測試共用）。 */
export function odaibaParkRelicSignSpecs(): RelicSignSpec[] {
  const [cx, cz] = ODAIBA_PARK_FORT.center;
  return (Object.keys(ODAIBA_PARK_RELICS) as RelicId[]).map((id) => {
    const relic = ODAIBA_PARK_RELICS[id];
    const dx = relic.x - cx;
    const dz = relic.z - cz;
    const length = Math.hypot(dx, dz);
    const outward = [dx / length, dz / length] as const;
    const tangent = [-outward[1], outward[0]] as const;
    const side = id === 'jinya' || id === 'kamado' ? 1 : -1;
    return {
      id,
      x: cx + outward[0] * BOARD_RADIUS + tangent[0] * BOARD_TANGENT * side,
      z: cz + outward[1] * BOARD_RADIUS + tangent[1] * BOARD_TANGENT * side,
      yaw: Math.atan2(outward[0], outward[1]),
      facing: outward,
    };
  });
}

/** 解說牌底座的碰撞圓（兩根木柱）與牌面姿態。 */
export function odaibaParkRelicSignPose(id: RelicId) {
  const spec = odaibaParkRelicSignSpecs().find((entry) => entry.id === id);
  if (!spec) throw new Error(`沒有這面解說牌：${id}`);
  const face = signFaceOffsets(BOARD.boardThickness);
  return {
    spec,
    position: [
      spec.x + Math.sin(spec.yaw) * face.textFace,
      ODAIBA_PARK_FORT.plateauY + BOARD.postHeight + BOARD.boardHeight / 2,
      spec.z + Math.cos(spec.yaw) * face.textFace,
    ] as [number, number, number],
    rotation: [0, spec.yaw, 0] as [number, number, number],
    width: BOARD.boardWidth * 0.84,
    height: BOARD.boardHeight * 0.76,
  };
}

/** 四處史跡的日英雙語牌面文字（3D 牌面零中文，中文只留在 HUD 文案）。 */
export function odaibaParkRelicSignText(): Record<RelicId, { ja: string; en: string }> {
  return {
    cannon: ODAIBA_PARK_SIGNS.cannon,
    magazine: ODAIBA_PARK_SIGNS.magazine,
    jinya: ODAIBA_PARK_SIGNS.jinya,
    kamado: ODAIBA_PARK_SIGNS.kamado,
  };
}
