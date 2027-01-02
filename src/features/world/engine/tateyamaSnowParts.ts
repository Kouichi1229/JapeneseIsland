/**
 * 立山黑部・雪之大谷（巨型雪牆步道）的純幾何片段。
 *
 * 雪壁改成「階梯式層理」：底部冰藍陰影、中上層純白積雪，頂端再壓三段
 * 不等高的圓弧雪簷，兩側雪壁夾出壯觀的峽谷。步道鋪深灰瀝青與白色車道邊線，
 * 入口停放一輛紅白雙色的立山黑部高原觀光巴士，雪壁上另掛 15m／18m 高度刻度牌。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TATEYAMA_BUS, TATEYAMA_SNOW_CORRIDOR as SNOW } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);
const UNIT_SPHERE = geo.sphere(1, 8, 6);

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

/**
 * 紅白雙色的立山黑部高原觀光巴士。
 *
 * 前後兩軸共四顆黑色輪胎（不可只剩中間兩顆）：輪心到車身中線的距離＝
 * 車身半寬 − 「內緣咬進車身側緣的深度」＋ 半個輪胎厚度，因此輪胎內側整半顆
 * 埋進車身輪拱、外側只露出半顆輪胎厚度，四顆輪胎都緊貼車身、不會浮貼在外側。
 * 原本懸在車身外的獨立灰色擋泥板條已全部移除，改為收在車身底盤輪廓內的下緣飾板。
 */
function sightseeingBus(): PartGroup[] {
  const bus = TATEYAMA_BUS;
  const cos = Math.cos(bus.yaw);
  const sin = Math.sin(bus.yaw);
  const halfWidth = bus.width / 2;
  /**
   * 輪心到車身中線的距離：輪胎外側只露出 `wheelVisible` 比例的厚度，
   * 其餘（`1 - wheelVisible` ＝ `wheelEmbed` 0.08）整段咬進車身輪拱。
   */
  const wheelAxis = halfWidth + bus.wheelWidth * (bus.wheelVisible - 0.5);
  const bodyBottom = bus.wheelRadius;
  const lowerHeight = bus.bodyHeight * 0.58;
  const upperHeight = bus.bodyHeight * 0.42;
  /** 車身本地座標（dx 橫向、dz 縱向）→ 島內世界座標。 */
  const at = (dx: number, y: number, dz: number): PartVec3 => [
    bus.x + cos * dx - sin * dz,
    y,
    bus.z + sin * dx + cos * dz,
  ] as PartVec3;
  const body = (y: number, extra: Omit<PartPose, 'position'> = {}): PartPose => ({
    position: at(0, y, 0),
    rotation: [0, bus.yaw, 0] as PartVec3,
    ...extra,
  });
  const wheels: PartPose[] = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => ({
    position: at(sideX * wheelAxis, bus.wheelRadius, sideZ * bus.axleOffset),
    rotation: [0, bus.yaw, Math.PI / 2] as PartVec3,
    scale: [bus.wheelRadius, bus.wheelWidth, bus.wheelRadius] as PartVec3,
  })));
  // 白色輪框中心點：貼在輪胎外側面，輪子一眼就看得到。
  const hubs: PartPose[] = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => ({
    position: at(
      sideX * (wheelAxis + bus.wheelWidth / 2 + bus.hubThickness / 2),
      bus.wheelRadius,
      sideZ * bus.axleOffset,
    ),
    rotation: [0, bus.yaw, Math.PI / 2] as PartVec3,
    scale: [bus.hubRadius, bus.hubThickness, bus.hubRadius] as PartVec3,
  })));
  return [
    // 底盤下緣飾板：寬度收在車身輪廓之內，不會像舊版一樣凸出車身側面。
    part(UNIT_BOX, mat(bus.trimColor, { roughness: 0.88, metalness: 0.15 }), {
      ...body(bodyBottom + 0.02),
      scale: [bus.width * 0.94, 0.05, bus.length * 0.92] as PartVec3,
    }),
    part(UNIT_BOX, mat(bus.bodyRed, { roughness: 0.82, metalness: 0.1 }), {
      ...body(bodyBottom + lowerHeight / 2),
      scale: [bus.width, lowerHeight, bus.length] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(bus.bodyWhite, { roughness: 0.84 }), {
      ...body(bodyBottom + lowerHeight + upperHeight / 2),
      scale: [bus.width, upperHeight, bus.length] as PartVec3,
    }, { castShadow: true }),
    // 車窗帶與白色腰線：比車身略寬 0.01，貼在車體外皮上不閃爍。
    part(UNIT_BOX, mat(bus.windowColor, { roughness: 0.42, metalness: 0.2 }), {
      ...body(bodyBottom + lowerHeight + upperHeight * 0.52),
      scale: [bus.width + 0.012, upperHeight * 0.52, bus.length * 0.84] as PartVec3,
    }),
    part(UNIT_BOX, mat(bus.bodyWhite, { roughness: 0.8 }), {
      ...body(bodyBottom + lowerHeight * 0.72),
      scale: [bus.width + 0.01, 0.06, bus.length * 0.98] as PartVec3,
    }),
    part(UNIT_BOX, mat(bus.trimColor, { roughness: 0.7, metalness: 0.3 }), {
      ...body(bodyBottom + bus.bodyHeight + 0.02),
      scale: [bus.width * 0.94, 0.04, bus.length * 0.96] as PartVec3,
    }),
    part(UNIT_CYLINDER, mat(bus.wheelColor, { roughness: 0.9 }), wheels),
    part(UNIT_CYLINDER, mat(bus.hubColor, { roughness: 0.55, metalness: 0.15 }), hubs),
    // 車頭大燈。
    part(UNIT_SPHERE, mat('#FFF3C4', { roughness: 0.4, emissive: '#FFD98A', emissiveIntensity: 0.5 }), [-1, 1].map((side) => ({
      position: at(side * 0.18, bodyBottom + lowerHeight * 0.6, bus.length / 2),
      scale: 0.045,
    }))),
  ];
}

/** 觀光巴士的世界座標包圍盒（彩蛋 NPC 安全生成排除區共用）。 */
export function tateyamaBusFootprint(): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const bus = TATEYAMA_BUS;
  const halfLength = bus.length / 2;
  const halfWidth = bus.width / 2;
  const cos = Math.abs(Math.cos(bus.yaw));
  const sin = Math.abs(Math.sin(bus.yaw));
  const spanX = halfLength * sin + halfWidth * cos;
  const spanZ = halfLength * cos + halfWidth * sin;
  return { minX: bus.x - spanX, maxX: bus.x + spanX, minZ: bus.z - spanZ, maxZ: bus.z + spanZ };
}

export function tateyamaSnowCorridorParts(): PartGroup[] {
  return mergeParts(
    districtGroundParts({ radius: 2.5, tone: '#E8EEF1' }),
    snowWalls(),
    corridorRoad(),
    heightMarkers(),
    sightseeingBus(),
  );
}
