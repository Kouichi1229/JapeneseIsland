/**
 * 分區①：Sky Walk 高架步道的「去生硬感」細節（純幾何，禁 three／React）。
 *
 * 純白平面補上三層細節，消除整塊白石膏板的感覺：
 * ① 淺灰石磚接縫（橫向 + 縱向，抬升 0.016m，不與橋板共面閃爍）；
 * ② 橋側深灰緣石收邊（兩側各一道，比橋面高 0.14m）；
 * ③ 橋墩柱頭（方形柱帽）與基座（方形柱腳），讓圓柱橋墩有上下收頭。
 *
 * 尺寸全部讀 `data/world/odaibaParkWestLayout` 的 `ODAIBA_PARK_SKYWALK.detail`，
 * 走面高度讀 `odaibaParkSkywalkPlan`，元件內不得硬寫座標。
 */
import { ODAIBA_PARK_SKYWALK as SKY } from '../../../data/world/odaibaParkWestLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many } from './odaibaParkKit';
import { SKYWALK_HALF_WIDTH, skywalkPiers } from './odaibaParkSkywalkPlan';

const DETAIL = SKY.detail;
const UNIT_BOX = geo.box(1, 1, 1);

/** ① 橋面石磚接縫：橫向每 1.15m 一道，縱向兩道，抬升 0.016m。 */
function tileJointParts(): PartGroup[] {
  const joints: PartVec3[] = [];
  const length = SKY.toX - SKY.fromX;
  const count = Math.max(2, Math.round(length / DETAIL.tilePitch));
  for (let index = 1; index < count; index += 1) {
    const x = SKY.fromX + (length * index) / count;
    joints.push([x, SKY.deckY + DETAIL.tileJointLift / 2, SKY.centerZ] as PartVec3);
  }
  const longitudinal: PartVec3[] = [-1, 1].map((side) => [
    (SKY.fromX + SKY.toX) / 2,
    SKY.deckY + DETAIL.tileJointLift / 2,
    SKY.centerZ + side * (SKYWALK_HALF_WIDTH / 2),
  ] as PartVec3);
  return [
    many(geo.box(DETAIL.tileJointWidth, DETAIL.tileJointLift, SKY.width - DETAIL.curbWidth * 2), SKY.colors.tileJoint, joints, { roughness: 0.94 }),
    many(geo.box(length, DETAIL.tileJointLift, DETAIL.tileJointWidth), SKY.colors.tileJoint, longitudinal, { roughness: 0.94 }),
  ];
}

/** ② 橋側深灰緣石收邊：兩側各一道，壓在橋板邊緣上。 */
function curbParts(): PartGroup[] {
  const length = SKY.toX - SKY.fromX;
  return [
    many(geo.box(length, DETAIL.curbHeight, DETAIL.curbWidth), SKY.colors.curb, [-1, 1].map((side) => [
      (SKY.fromX + SKY.toX) / 2,
      SKY.deckY + DETAIL.curbHeight / 2,
      SKY.centerZ + side * (SKYWALK_HALF_WIDTH - DETAIL.curbWidth / 2),
    ] as PartVec3), { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
  ];
}

/** ③ 橋墩柱頭與基座：每一根圓柱橋墩都有方形收頭，不再是一根直筒。 */
function pierCapParts(): PartGroup[] {
  const piers = skywalkPiers();
  return [
    many(UNIT_BOX, SKY.colors.capital, piers.map((pier) => [
      pier.x,
      pier.topY - DETAIL.capitalHeight / 2 + 0.02,
      pier.z,
    ] as PartVec3), { roughness: 0.92, flatShading: true }, {}, { castShadow: true }),
    many(UNIT_BOX, SKY.colors.capital, piers.map((pier) => [
      pier.x,
      pier.topY - DETAIL.capitalHeight - 0.04,
      pier.z,
    ] as PartVec3), { roughness: 0.92, flatShading: true }),
    many(geo.box(DETAIL.baseWidth, DETAIL.baseHeight, DETAIL.baseWidth), SKY.colors.base, piers.map((pier) => [
      pier.x,
      pier.baseY + DETAIL.baseHeight / 2,
      pier.z,
    ] as PartVec3), { roughness: 0.96, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    // 柱腳的方形壓頂石：基座與柱身之間多一道收邊。
    many(geo.box(DETAIL.baseWidth - 0.12, 0.08, DETAIL.baseWidth - 0.12), SKY.colors.curb, piers.map((pier) => [
      pier.x,
      pier.baseY + DETAIL.baseHeight + 0.04,
      pier.z,
    ] as PartVec3), { roughness: 0.94 }),
  ];
}

/** Sky Walk 橋面的全部細節片段。 */
export function odaibaParkSkywalkDetailParts(): PartGroup[] {
  return [...tileJointParts(), ...curbParts(), ...pierCapParts()];
}

/** 緣石頂端高度（HUD／測試核對用）。 */
export const ODAIBA_SKYWALK_CURB_TOP_Y = SKY.deckY + DETAIL.curbHeight;
