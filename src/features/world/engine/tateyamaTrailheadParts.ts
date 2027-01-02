/**
 * 立山黑部島心登山口的純幾何片段：立山黑部阿爾卑斯路線的山小屋廣場。
 *
 * 山小屋依五層公式組裝：石基座貼地、白漆喰牆體壓在基座上、封閉山牆屋頂
 * 向下包覆牆頂，屋瓦再鋪一層殘雪。站前立一支單柱木牌（柱子在牌背，
 * 不貫穿牌面），廣場四周散落殘雪堆與高山松。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { TATEYAMA_TRAILHEAD as SITE } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';
import { pineTreeParts } from './districtNatureParts';
import { closedGableRoofParts } from './wafuRoofParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 8);
const UNIT_SPHERE = geo.sphere(1, 10, 8);

const HUT = SITE.hut;

/** 山小屋的屋頂下緣：比牆頂低 0.15，飛簷完整包覆牆體。 */
export const TRAILHEAD_ROOF_BASE = 0.1 + HUT.wallHeight - 0.15;

export function tateyamaTrailheadParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const baseTop = 0.1;
  const wallTop = baseTop + HUT.wallHeight;
  const halfW = HUT.width / 2;
  const halfD = HUT.depth / 2;
  const place = (x: number, y: number, z: number, extra: Omit<PartPose, 'position'> = {}): PartPose => ({
    position: [HUT.x + Math.cos(HUT.yaw) * x - Math.sin(HUT.yaw) * z, y, HUT.z + Math.sin(HUT.yaw) * x + Math.cos(HUT.yaw) * z] as PartVec3,
    rotation: [0, HUT.yaw, 0] as PartVec3,
    ...extra,
  });
  const windowGlow = mat(night ? '#FFE9C4' : SITE.windowColor, {
    roughness: 0.5,
    emissive: night ? '#FFB765' : '#FFD08A',
    emissiveIntensity: night ? 1.1 : 0.35,
  });
  const roofSlope = Math.atan2(HUT.roofHeight, HUT.width / 2 + 0.25);
  const snowSlabs = [-1, 1].map((side) => place(
    side * (HUT.width / 2 + 0.25) * 0.46,
    TRAILHEAD_ROOF_BASE + HUT.roofHeight * 0.52,
    0,
    {
      rotation: [0, HUT.yaw, side * roofSlope] as PartVec3,
      scale: [Math.hypot(HUT.width / 2 + 0.25, HUT.roofHeight) * 0.9, 0.05, HUT.depth + 0.42] as PartVec3,
    },
  ));
  return mergeParts(
    districtGroundParts({ radius: 2.3, tone: '#DDE6EA' }),
    // 第 1 層：石基座深嵌地面，牆體底部與基座重疊 0.02。
    part(UNIT_BOX, mat(SITE.stoneColor, { roughness: 0.97, flatShading: true }), place(0, baseTop / 2, 0, {
      scale: [HUT.width + 0.12, baseTop, HUT.depth + 0.12] as PartVec3,
    }), { receiveShadow: true }),
    // 第 2 層：白漆喰牆體與深木色樑柱。
    part(UNIT_BOX, mat(SITE.wallColor, { roughness: 0.94, flatShading: true }), place(0, baseTop + HUT.wallHeight / 2 - 0.01, 0, {
      scale: [HUT.width, HUT.wallHeight + 0.02, HUT.depth] as PartVec3,
    }), { castShadow: true }),
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92, flatShading: true }), [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => place(
      sideX * (halfW - 0.04),
      baseTop + HUT.wallHeight / 2,
      sideZ * (halfD - 0.04),
      { scale: [0.07, HUT.wallHeight, 0.07] as PartVec3 },
    ))), { castShadow: true }),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.92 }), [
      place(0, wallTop - 0.05, halfD + 0.01, { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
      place(0, baseTop + 0.05, halfD + 0.01, { scale: [HUT.width * 0.94, 0.05, 0.05] as PartVec3 }),
    ]),
    // 正面木門與兩扇暖黃格窗：高度一律由牆身推導，牆身拉高後門窗比例跟著還原。
    part(UNIT_BOX, mat(SITE.woodColor, { roughness: 0.92 }), place(
      0,
      baseTop + HUT.wallHeight * 0.31,
      halfD + 0.01,
      { scale: [HUT.width * 0.24, HUT.wallHeight * 0.62, 0.03] as PartVec3 },
    )),
    part(UNIT_BOX, windowGlow, [-1, 1].map((side) => place(side * HUT.width * 0.32, baseTop + HUT.wallHeight * 0.62, halfD + 0.015, {
      scale: [HUT.width * 0.19, HUT.wallHeight * 0.28, 0.025] as PartVec3,
    }))),
    // 第 3 層：封閉山牆屋頂 + 屋瓦殘雪。
    transformParts(closedGableRoofParts({
      width: HUT.width + 0.5,
      depth: HUT.depth + 0.4,
      height: HUT.roofHeight,
      tileColor: SITE.roofColor,
      gableColor: SITE.gableColor,
      trimColor: SITE.trimColor,
      eave: HUT.eave,
      eaveZ: HUT.eaveZ,
    }), { position: [HUT.x, TRAILHEAD_ROOF_BASE, HUT.z] as PartVec3, rotation: [0, HUT.yaw, 0] as PartVec3 }),
    part(UNIT_BOX, mat(SITE.snowColor, { roughness: 0.97 }), snowSlabs),
    // 站前單柱立牌：柱子鎖在牌面後方，牌面不被打穿。
    part(UNIT_CYLINDER, mat(SITE.woodColor, { roughness: 0.92 }), {
      position: [
        SITE.sign.x - Math.sin(SITE.sign.yaw) * 0.04,
        SITE.sign.poleHeight / 2,
        SITE.sign.z - Math.cos(SITE.sign.yaw) * 0.04,
      ] as PartVec3,
      rotation: [0, SITE.sign.yaw, 0] as PartVec3,
      scale: [0.05, SITE.sign.poleHeight, 0.05] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_BOX, mat(SITE.beamColor, { roughness: 0.9 }), {
      position: [SITE.sign.x, SITE.sign.poleHeight + SITE.sign.height / 2, SITE.sign.z] as PartVec3,
      rotation: [0, SITE.sign.yaw, 0] as PartVec3,
      scale: [SITE.sign.width, SITE.sign.height, 0.05] as PartVec3,
    }, { castShadow: true }),
    // 廣場殘雪堆與高山松。
    part(UNIT_SPHERE, mat(SITE.snowColor, { roughness: 0.97 }), SITE.snowPiles.map((pile) => ({
      position: [pile.x, 0.11 * pile.scale, pile.z] as PartVec3,
      scale: [0.3 * pile.scale, 0.1 * pile.scale, 0.26 * pile.scale] as PartVec3,
    })), { receiveShadow: true }),
    ...[[-1.75, 0.9, 0.85], [1.7, 1.15, 0.8]].map(([x, z, scale]) => transformParts(pineTreeParts(), {
      position: [x, 0, z] as PartVec3,
      scale,
    })),
  );
}
