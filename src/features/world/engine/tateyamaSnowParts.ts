/**
 * 立山黑部・雪之大谷（巨型雪牆步道）的純幾何片段。
 *
 * 雪壁改成「階梯式層理」：底部冰藍陰影、中上層純白積雪，頂端再壓三段
 * 不等高的圓弧雪簷，兩側雪壁夾出壯觀的峽谷。步道鋪深灰瀝青與白色車道邊線，
 * 雪壁上另掛 15m／18m 高度刻度牌；步道中央保持淨空，沒有停放任何車輛。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TATEYAMA_SNOW_CORRIDOR as SNOW } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);

/** 兩側階梯式層理雪壁（含頂端圓弧雪簷）。 */
function snowWalls(): PartGroup[] {
  const length = SNOW.halfLength * 2;
  const tierPoses: PartPose[][] = SNOW.tiers.map(() => []);
  const yTops: number[] = [];
  let y = 0;
  for (const tier of SNOW.tiers) {
    for (const side of [-1, 1]) {
      tierPoses[yTops.length].push({
        position: [side * (SNOW.wallInnerX + tier.inset + tier.depth / 2), y + tier.height / 2, 0] as PartVec3,
        scale: [tier.depth, tier.height, length] as PartVec3,
      });
    }
    y += tier.height;
    yTops.push(y);
  }
  const cornices = SNOW.cornice.flatMap((segment) => [-1, 1].map((side) => ({
    position: [side * (SNOW.wallInnerX + 0.13), segment.y, segment.z] as PartVec3,
    rotation: [Math.PI / 2, 0, 0] as PartVec3,
    scale: [segment.radius, 1.5, segment.radius] as PartVec3,
  })));
  const topY = yTops[yTops.length - 1];
  return [
    ...SNOW.tiers.map((tier, index) => part(
      UNIT_BOX,
      mat(tier.color, { roughness: 0.97, flatShading: true }),
      tierPoses[index],
      { castShadow: true, receiveShadow: true },
    )),
    part(UNIT_CYLINDER, mat('#FBFDFF', { roughness: 0.96 }), cornices, { castShadow: true }),
    // 雪壁頂端的積雪收邊：把最上層與雪簷之間的縫隙封住。
    part(UNIT_BOX, mat('#FFFFFF', { roughness: 0.97 }), [-1, 1].map((side) => ({
      position: [side * (SNOW.wallInnerX + 0.34), topY + 0.02, 0] as PartVec3,
      scale: [0.36, 0.06, length] as PartVec3,
    }))),
  ];
}

/** 深灰瀝青步道與白色車道邊線。 */
function corridorRoad(): PartGroup[] {
  const length = SNOW.halfLength * 2;
  return [
    part(UNIT_BOX, mat(SNOW.roadColor, { roughness: 0.95 }), {
      position: [0, SNOW.roadY, 0] as PartVec3,
      scale: [SNOW.roadHalfWidth * 2, 0.04, length] as PartVec3,
    }, { receiveShadow: true }),
    part(UNIT_BOX, mat(SNOW.laneColor, { roughness: 0.9 }), [-1, 1].map((side) => ({
      position: [side * SNOW.laneInset, SNOW.roadY + 0.026, 0] as PartVec3,
      scale: [SNOW.laneWidth, 0.012, length] as PartVec3,
    }))),
  ];
}

/**
 * 雪壁內側面上的 15m／18m 高度刻度牌。
 * 牌面平貼在面向步道的雪壁面上（厚度一半埋在雪裡），
 * 背面不再有任何外凸的牌子或木柱，玩家走過峽谷兩側都看得到紅牌。
 */
function heightMarkers(): PartGroup[] {
  return [
    part(UNIT_BOX, mat(SNOW.markerColor, { roughness: 0.9 }), SNOW.markers.map((marker) => ({
      position: [marker.side * SNOW.wallInnerX, marker.y, SNOW.markerZ] as PartVec3,
      scale: [SNOW.markerThickness, marker.height, SNOW.markerDepth] as PartVec3,
    }))),
    // 牌面白框：讓紅牌在雪壁上不會糊成一團。
    part(UNIT_BOX, mat('#FBFDFF', { roughness: 0.93 }), SNOW.markers.map((marker) => ({
      position: [marker.side * (SNOW.wallInnerX - 0.002), marker.y, SNOW.markerZ] as PartVec3,
      scale: [SNOW.markerThickness * 0.6, marker.height * 1.22, SNOW.markerDepth * 1.16] as PartVec3,
    }))),
  ];
}

export function tateyamaSnowCorridorParts(): PartGroup[] {
  return mergeParts(
    districtGroundParts({ radius: 2.5, tone: '#E8EEF1' }),
    snowWalls(),
    corridorRoad(),
    heightMarkers(),
  );
}
