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
  ODAIBA_PARK_LAMPS,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_SIGN,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SHRUBS } from '../../../data/world/odaibaParkForest';
import { odaibaParkFortTrees } from './odaibaParkFortPlan';
import { odaibaParkRelicSignSpecs } from './odaibaParkFortSigns';
import { insideSignView, signFacing, type ParkSignSpec } from './odaibaParkSignFacing';
import { odaibaParkTreePlan } from './odaibaParkForest';

export { SIGN_VIEW, insideSignView, signFacing, type ParkSignSpec } from './odaibaParkSignFacing';

/** 全場需要淨空視野的 3D 導覽木牌（電子看板是雙面螢幕，不列入）。 */
export function odaibaParkSignSpecs(): ParkSignSpec[] {
  return [
    { id: 'park', x: ODAIBA_PARK_SIGN.x, z: ODAIBA_PARK_SIGN.z, yaw: ODAIBA_PARK_SIGN.yaw },
    { id: 'pier', x: ODAIBA_PARK_PIER_SIGN.x, z: ODAIBA_PARK_PIER_SIGN.z, yaw: ODAIBA_PARK_PIER_SIGN.yaw },
    { id: 'beach', x: ODAIBA_PARK_BEACH_SIGN.x, z: ODAIBA_PARK_BEACH_SIGN.z, yaw: ODAIBA_PARK_BEACH_SIGN.yaw },
    { id: 'fort', x: ODAIBA_PARK_FORT_SIGN.x, z: ODAIBA_PARK_FORT_SIGN.z, yaw: ODAIBA_PARK_FORT_SIGN.yaw },
    ...odaibaParkRelicSignSpecs().map((sign) => ({ id: `relic-${sign.id}`, x: sign.x, z: sign.z, yaw: sign.yaw })),
  ];
}

/** 每一面牌「應該」朝向的方向（步道在哪一邊，文字面就朝哪一邊）。 */
const EXPECTED_FACING: Record<string, readonly [number, number]> = {
  park: [0, -1],
  pier: [0, -1],
  beach: [0, 1],
  fort: [-1, 0],
};

/** 史跡解說牌的預期朝向：法線就是遺跡的徑向朝外（正對碎石環形步道）。 */
const RELIC_FACING: Record<string, readonly [number, number]> = Object.fromEntries(
  odaibaParkRelicSignSpecs().map((sign) => [`relic-${sign.id}`, sign.facing]),
);

export type SignViewBlocker = { sign: string; kind: string; x: number; z: number };

/** 所有擋住招牌字面的樹木、灌木、路燈與礁岩。 */
export function odaibaParkSignViewBlockers(): SignViewBlocker[] {
  const blockers: Array<{ kind: string; x: number; z: number }> = [
    ...odaibaParkTreePlan().map((tree) => ({ kind: tree.kind === 'evergreen' ? '針葉樹' : '複合樹冠喬木', x: tree.x, z: tree.z })),
    ...odaibaParkFortTrees().map((tree) => ({ kind: tree.kind === 'pine' ? '黑松' : '常綠樹', x: tree.x, z: tree.z })),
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
    const expected = EXPECTED_FACING[spec.id] ?? RELIC_FACING[spec.id];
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
