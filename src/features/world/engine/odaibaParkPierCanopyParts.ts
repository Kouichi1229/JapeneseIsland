/**
 * 分區②：碼頭「白色斜頂遮陽雨棚長廊」與「登船跳板」的純幾何（禁 three／React）。
 *
 * ① 白色彎拱雨棚：弧頂由 7 片薄板沿圓弧拼接、兩端簷口精準落在金屬立柱頂端，
 *    立柱只在走道兩側（離碼頭邊緣還有 2.3m），登船口缺口完全不被擋住。
 * ② 防滑登船跳板：斜木板＋間隔防滑橫條＋兩側矮扶手，前端貼齊碼頭橋面、
 *    後端抬到船舷，坡度 0.24（輪椅推得上去）。
 *
 * 尺寸一律讀 `data/world/odaibaParkStructures` 與 `odaibaParkLayout`，
 * 走面高度讀 `odaibaParkGangway`，元件內不得硬寫座標。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_CANOPY as CANOPY,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkGangway } from './odaibaParkGangway';

const PIER_Y = ODAIBA_PARK_SURFACE.pier;

/** 彎拱的圓心高度與半徑：兩端簷口剛好落在立柱頂端。 */
export function odaibaParkPierCanopyArc() {
  const halfWidth = CANOPY.width / 2;
  const radius = (halfWidth * halfWidth + CANOPY.arcRise * CANOPY.arcRise) / (2 * CANOPY.arcRise);
  const halfAngle = Math.asin(halfWidth / radius);
  const postTopY = PIER_Y + CANOPY.postHeight;
  const centerY = postTopY - radius * Math.cos(halfAngle);
  return { radius, halfAngle, centerY, postTopY, crownY: centerY + radius };
}

/** 兩排金屬立柱的落點（走道兩側、等距，登船口缺口不會被擋）。 */
export function odaibaParkPierCanopyPosts(): Array<{ x: number; z: number }> {
  const count = Math.max(2, Math.round((CANOPY.maxZ - CANOPY.minZ) / CANOPY.postSpacing) + 1);
  const posts: Array<{ x: number; z: number }> = [];
  for (let index = 0; index < count; index += 1) {
    const z = Math.min(CANOPY.maxZ, CANOPY.minZ + ((CANOPY.maxZ - CANOPY.minZ) * index) / (count - 1));
    for (const side of [-1, 1]) posts.push({ x: CANOPY.x + side * (CANOPY.width / 2 - CANOPY.postSize), z });
  }
  return posts;
}

/** ① 白色彎拱遮陽雨棚長廊本體。 */
export function odaibaParkPierCanopyParts(): PartGroup[] {
  const arc = odaibaParkPierCanopyArc();
  const length = CANOPY.maxZ - CANOPY.minZ;
  const centerZ = (CANOPY.minZ + CANOPY.maxZ) / 2;
  const step = (arc.halfAngle * 2) / CANOPY.segments;
  const chord = 2 * arc.radius * Math.sin(step / 2) + 0.02;
  const plates = Array.from({ length: CANOPY.segments }, (_, index) => {
    const angle = -arc.halfAngle + step * (index + 0.5);
    return {
      position: [CANOPY.x + Math.sin(angle) * arc.radius, arc.centerY + Math.cos(angle) * arc.radius, centerZ] as PartVec3,
      rotation: [0, 0, -angle] as PartVec3,
    };
  });
  return [
    part(geo.box(chord, CANOPY.plateThickness, length + 0.2), mat(C.canopy, { roughness: 0.84, flatShading: true }), plates, { castShadow: true, receiveShadow: true }),
    // 簷口橫樑：把弧頂兩端牢牢鎖在立柱頂端（零懸空縫）。
    many(geo.box(CANOPY.fasciaSize, CANOPY.fasciaSize, length + 0.2), C.stoneLight, [-1, 1].map((side) => [
      CANOPY.x + side * (CANOPY.width / 2 - CANOPY.fasciaSize / 2),
      arc.postTopY - CANOPY.fasciaSize / 2,
      centerZ,
    ] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    // 屋脊縱樑：沿拱頂最上方拉一條銀白細樑，棚頂有結構感。
    one(geo.box(CANOPY.ridgeSize, CANOPY.ridgeSize, length + 0.1), C.skyBlue, [CANOPY.x, arc.crownY - CANOPY.ridgeSize, centerZ], { roughness: 0.45, metalness: 0.4 }, {}, { castShadow: true }),
    // 金屬立柱（銀灰，淺色金屬感）與柱腳基座。
    many(geo.cylinder(CANOPY.postSize / 2, CANOPY.postSize / 2, CANOPY.postHeight, 8), C.stoneLight, odaibaParkPierCanopyPosts().map((post) => [
      post.x,
      PIER_Y + CANOPY.postHeight / 2,
      post.z,
    ] as PartVec3), { roughness: 0.42, metalness: 0.5, flatShading: true }, {}, { castShadow: true }),
    many(geo.cylinder(CANOPY.postSize * 0.75, CANOPY.postSize * 0.9, 0.08, 8), C.concrete, odaibaParkPierCanopyPosts().map((post) => [
      post.x,
      PIER_Y + 0.04,
      post.z,
    ] as PartVec3), { roughness: 0.94, flatShading: true }),
  ];
}

/** ② 防滑登船跳板：斜木板＋防滑橫條＋兩側矮扶手。 */
export function odaibaParkGangwayParts(): PartGroup[] {
  const gangway = odaibaParkGangway();
  const centerX = (gangway.minX + gangway.maxX) / 2;
  const centerZ = gangway.z;
  const length = Math.hypot(gangway.length, gangway.toY - gangway.fromY);
  const tilt = Math.atan2(gangway.toY - gangway.fromY, gangway.length);
  const centerY = (gangway.fromY + gangway.toY) / 2;
  const battens = Math.max(3, Math.round(gangway.length / 0.22));
  return [
    one(geo.box(length, 0.06, gangway.width), C.plankA, [centerX, centerY, centerZ], { roughness: 0.92, flatShading: true }, {
      rotation: [0, 0, tilt] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    // 防滑橫條：沿著跳板表面等距壓上深色木條。
    many(geo.box(0.05, 0.02, gangway.width - 0.12), C.woodDark, Array.from({ length: battens }, (_, index) => {
      const t = (index + 0.5) / battens;
      return [gangway.minX + gangway.length * t, gangway.fromY + (gangway.toY - gangway.fromY) * t + 0.045, centerZ] as PartVec3;
    }), { roughness: 0.9 }),
    // 兩側矮扶手：跟著跳板坡度傾斜，直接鎖在船與碼頭兩端。
    ...[-1, 1].map((side) => one(geo.box(length, 0.05, 0.05), C.stoneLight, [
      centerX,
      centerY + gangway.railHeight,
      centerZ + side * (gangway.width / 2 - 0.04),
    ], { roughness: 0.45, metalness: 0.5 }, { rotation: [0, 0, tilt] as PartVec3 }, { castShadow: true })),
    ...[-1, 1].map((side) => one(geo.box(0.06, gangway.railHeight, 0.06), C.stoneLight, [
      gangway.maxX - 0.05,
      gangway.toY + gangway.railHeight / 2,
      centerZ + side * (gangway.width / 2 - 0.04),
    ], { roughness: 0.45, metalness: 0.5 }, {}, { castShadow: true })),
    // 碼頭端的收邊踏板：與橋面同高，走進缺口不會絆到。
    one(geo.box(0.3, 0.03, gangway.width + 0.1), C.plankB, [ODAIBA_PARK_PIER.maxX - 0.15, gangway.fromY + 0.005, centerZ], { roughness: 0.94 }),
  ];
}
