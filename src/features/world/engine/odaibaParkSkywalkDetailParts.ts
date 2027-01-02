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
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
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

/** 橋面底板的實際下緣：所有柱頭都不得高過這一層（`pierTopY <= deckBottomY`）。 */
export const ODAIBA_SKYWALK_DECK_BOTTOM_Y = SKY.deckY - SKY.deckThickness;

export type SkywalkPierCap = {
  x: number;
  z: number;
  width: number;
  height: number;
  /** 柱頭頂面高度：嚴格鎖在橋面底板下緣以下。 */
  topY: number;
  centerY: number;
  layer: 'capital' | 'necking' | 'base' | 'baseCap';
};

/**
 * 橋墩柱頭與基座的完整高度表（幾何與守門測試共用）。
 *
 * 舊版柱頭用的是「1×1×1 的單位方塊」而且沒有給 scale，方塊中心又只比橋板下緣
 * 低 0.08m，於是每一根橋墩的柱頭都從橋面正中央凸出一塊 0.22m 高的灰白方塊，
 * 把整條高架長廊戳成一排障礙物。現在柱頭寬度、高度都由 `SKY.detail` 決定，
 * 頂面一律鎖在 `deckBottomY` 以下（等於或更低）。
 */
export function odaibaParkSkywalkPierCaps(): SkywalkPierCap[] {
  const caps: SkywalkPierCap[] = [];
  const deckBottom = ODAIBA_SKYWALK_DECK_BOTTOM_Y;
  const neckHeight = DETAIL.capitalHeight * 0.66;
  for (const pier of skywalkPiers()) {
    const capTop = Math.min(pier.topY, deckBottom);
    caps.push({
      x: pier.x,
      z: pier.z,
      width: DETAIL.capitalWidth,
      height: DETAIL.capitalHeight,
      topY: capTop,
      centerY: capTop - DETAIL.capitalHeight / 2,
      layer: 'capital',
    });
    caps.push({
      x: pier.x,
      z: pier.z,
      width: DETAIL.capitalWidth * 0.84,
      height: neckHeight,
      topY: capTop - DETAIL.capitalHeight,
      centerY: capTop - DETAIL.capitalHeight - neckHeight / 2,
      layer: 'necking',
    });
    caps.push({
      x: pier.x,
      z: pier.z,
      width: DETAIL.baseWidth,
      height: DETAIL.baseHeight,
      topY: pier.baseY + DETAIL.baseHeight,
      centerY: pier.baseY + DETAIL.baseHeight / 2,
      layer: 'base',
    });
    caps.push({
      x: pier.x,
      z: pier.z,
      width: DETAIL.baseWidth - 0.12,
      height: 0.08,
      topY: pier.baseY + DETAIL.baseHeight + 0.08,
      centerY: pier.baseY + DETAIL.baseHeight + 0.04,
      layer: 'baseCap',
    });
  }
  return caps;
}

/** ③ 橋墩柱頭與基座：方形收頭全部鎖在橋板下緣以下，橋面 100% 平整。 */
function pierCapParts(): PartGroup[] {
  const caps = odaibaParkSkywalkPierCaps();
  return [
    // 逐層給 scale：`many` 只能共用同一組縮放，因此同一層的柱頭尺寸一致才合批。
    part(geo.box(DETAIL.capitalWidth, DETAIL.capitalHeight, DETAIL.capitalWidth), mat(SKY.colors.capital, { roughness: 0.92, flatShading: true }), caps.filter((cap) => cap.layer === 'capital').map((cap) => ({ position: [cap.x, cap.centerY, cap.z] as PartVec3 })), { castShadow: true }),
    part(geo.box(DETAIL.capitalWidth * 0.84, DETAIL.capitalHeight * 0.66, DETAIL.capitalWidth * 0.84), mat(SKY.colors.capital, { roughness: 0.92, flatShading: true }), caps.filter((cap) => cap.layer === 'necking').map((cap) => ({ position: [cap.x, cap.centerY, cap.z] as PartVec3 }))),
    part(geo.box(DETAIL.baseWidth, DETAIL.baseHeight, DETAIL.baseWidth), mat(SKY.colors.base, { roughness: 0.96, flatShading: true }), caps.filter((cap) => cap.layer === 'base').map((cap) => ({ position: [cap.x, cap.centerY, cap.z] as PartVec3 })), { castShadow: true, receiveShadow: true }),
    part(geo.box(DETAIL.baseWidth - 0.12, 0.08, DETAIL.baseWidth - 0.12), mat(SKY.colors.curb, { roughness: 0.94 }), caps.filter((cap) => cap.layer === 'baseCap').map((cap) => ({ position: [cap.x, cap.centerY, cap.z] as PartVec3 }))),
  ];
}

/** Sky Walk 橋面的全部細節片段。 */
export function odaibaParkSkywalkDetailParts(): PartGroup[] {
  return [...tileJointParts(), ...curbParts(), ...pierCapParts()];
}

/** 緣石頂端高度（HUD／測試核對用）。 */
export const ODAIBA_SKYWALK_CURB_TOP_Y = SKY.deckY + DETAIL.curbHeight;
