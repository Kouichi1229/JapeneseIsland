/**
 * 御台場沙盒「3D 導覽牌視野淨空」的純幾何檢查（純數學，禁 three／React）。
 *
 * 施工單要求：全場木牌的**文字面必須正對人行步道**（不得背對步道去朝著斜坡綠地），
 * 而且招牌正前方 `2.5m` 的扇形視野內不得長著針葉樹、灌木、路燈或礁岩，
 * 否則牌面文字會被樹冠擋掉。
 *
 * 牌面法線一律是 `(sin yaw, cos yaw)`（與 `doublePostSign`、`signFaceOffsets`
 * 的貼圖外推方向完全一致），因此這裡算出來的扇形就是玩家實際看得到的那一片。
 */
import {
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_GUIDE_SIGN,
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_SIGN,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_EVERGREENS, ODAIBA_PARK_PINES, ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';

/** 視野淨空的扇形半徑與半角（招牌正前方 2.5m、左右各 40°）。 */
export const SIGN_VIEW = { radius: 2.5, halfAngle: (40 * Math.PI) / 180 } as const;

export type ParkSignSpec = {
  id: string;
  x: number;
  z: number;
  yaw: number;
};

/** 全場需要淨空視野的 3D 導覽木牌（電子看板是雙面螢幕，不列入）。 */
export function odaibaParkSignSpecs(): ParkSignSpec[] {
  return [
    { id: 'park', x: ODAIBA_PARK_SIGN.x, z: ODAIBA_PARK_SIGN.z, yaw: ODAIBA_PARK_SIGN.yaw },
    { id: 'pier', x: ODAIBA_PARK_PIER_SIGN.x, z: ODAIBA_PARK_PIER_SIGN.z, yaw: ODAIBA_PARK_PIER_SIGN.yaw },
    { id: 'guide', x: ODAIBA_PARK_GUIDE_SIGN.x, z: ODAIBA_PARK_GUIDE_SIGN.z, yaw: ODAIBA_PARK_GUIDE_SIGN.yaw },
    { id: 'beach', x: ODAIBA_PARK_BEACH_SIGN.x, z: ODAIBA_PARK_BEACH_SIGN.z, yaw: ODAIBA_PARK_BEACH_SIGN.yaw },
    { id: 'fort', x: ODAIBA_PARK_FORT_SIGN.x, z: ODAIBA_PARK_FORT_SIGN.z, yaw: ODAIBA_PARK_FORT_SIGN.yaw },
  ];
}

/** 每一面牌「應該」朝向的方向（步道在哪一邊，文字面就朝哪一邊）。 */
const EXPECTED_FACING: Record<string, readonly [number, number]> = {
  park: [0, -1],
  pier: [0, -1],
  guide: [0, -1],
  beach: [0, 1],
  fort: [-1, 0],
};

/** 牌面法線：`(sin yaw, cos yaw)`。 */
export function signFacing(yaw: number): readonly [number, number] {
  return [Math.sin(yaw), Math.cos(yaw)] as const;
}

/** 這個座標是否落在招牌正前方的扇形視野內。 */
export function insideSignView(spec: ParkSignSpec, x: number, z: number): boolean {
  const dx = x - spec.x;
  const dz = z - spec.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 1e-6 || distance > SIGN_VIEW.radius) return false;
  const facing = signFacing(spec.yaw);
  const dot = (dx * facing[0] + dz * facing[1]) / distance;
  return dot >= Math.cos(SIGN_VIEW.halfAngle);
}

export type SignViewBlocker = { sign: string; kind: string; x: number; z: number };

/** 所有擋住招牌字面的樹木、灌木、路燈與礁岩。 */
export function odaibaParkSignViewBlockers(): SignViewBlocker[] {
  const blockers: Array<{ kind: string; x: number; z: number }> = [
    ...ODAIBA_PARK_EVERGREENS.map(([x, z]) => ({ kind: '針葉樹', x, z })),
    ...ODAIBA_PARK_PINES.map(([x, z]) => ({ kind: '松樹', x, z })),
    ...ODAIBA_PARK_SHRUBS.map(([x, z]) => ({ kind: '灌木', x, z })),
    ...ODAIBA_PARK_LAMPS.map(([x, z]) => ({ kind: '路燈', x, z })),
    ...ODAIBA_PARK_REEF.map(([x, z]) => ({ kind: '礁岩', x, z })),
  ];
  const found: SignViewBlocker[] = [];
  for (const spec of odaibaParkSignSpecs()) {
    for (const blocker of blockers) {
      if (insideSignView(spec, blocker.x, blocker.z)) {
        found.push({ sign: spec.id, kind: blocker.kind, x: blocker.x, z: blocker.z });
      }
    }
  }
  return found;
}

/** 牌面朝向稽核：每一面牌都必須正對步道（法線與預期方向夾角 ≤ 25°）。 */
export function odaibaParkSignFacingAudit(): string[] {
  const problems: string[] = [];
  for (const spec of odaibaParkSignSpecs()) {
    const expected = EXPECTED_FACING[spec.id];
    if (!expected) {
      problems.push(`${spec.id} 沒有登記應該朝向的步道方向`);
      continue;
    }
    const facing = signFacing(spec.yaw);
    const dot = facing[0] * expected[0] + facing[1] * expected[1];
    if (dot < Math.cos((25 * Math.PI) / 180)) {
      problems.push(`${spec.id} 的牌面背對步道（法線 (${facing[0].toFixed(2)}, ${facing[1].toFixed(2)})）`);
    }
  }
  return problems;
}
