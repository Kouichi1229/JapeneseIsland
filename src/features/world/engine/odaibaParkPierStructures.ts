/**
 * 分區②：船著場的兩座地標結構（純幾何，禁 three／React）。
 *
 * ① 白色弧形頂棚的碼頭候船長廊：立柱只在走道兩側，白色弧頂把整條候船動線
 *    收在屋簷下；弧頂由多片薄板沿圓弧拼接而成，兩端收邊、不懸空。
 * ② 碼頭入口的海藍色鋼構迎賓拱門：兩根立柱站在斜坡兩側、橫樑高掛 4.2m，
 *    樑上是一道左右對稱的分段拱、樑下懸掛日英雙語匾額，玩家從中間穿過去登船。
 *
 * 尺寸讀 `data/world/odaibaParkLayout` 的 `ODAIBA_PARK_CANOPY`／`ODAIBA_PARK_GANTRY`。
 */
import {
  ODAIBA_PARK_CANOPY as CANOPY,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_GANTRY as GANTRY,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { segmentBarPose } from './odaibaParkRailing';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 弧頂的圓心高度與半徑：兩端簷口剛好落在立柱頂端（`postHeight`）。 */
export function odaibaParkCanopyArc() {
  const halfWidth = CANOPY.width / 2;
  const radius = (halfWidth * halfWidth + CANOPY.arcRise * CANOPY.arcRise) / (2 * CANOPY.arcRise);
  const halfAngle = Math.asin(halfWidth / radius);
  const centerY = GROUND_Y + CANOPY.postHeight - radius * Math.cos(halfAngle);
  return { radius, halfAngle, centerY, crownY: centerY + radius, eaveY: GROUND_Y + CANOPY.postHeight };
}

/** ① 白色弧形頂棚＋兩側立柱＋簷口橫樑。 */
function canopyParts(): PartGroup[] {
  const arc = odaibaParkCanopyArc();
  const segments = CANOPY.segments;
  const step = (arc.halfAngle * 2) / segments;
  const plates: PartVec3[] = [];
  const rotations: PartVec3[] = [];
  const chord = 2 * arc.radius * Math.sin(step / 2) + 0.02;
  for (let index = 0; index < segments; index += 1) {
    const angle = -arc.halfAngle + step * (index + 0.5);
    plates.push([
      CANOPY.x + Math.sin(angle) * arc.radius,
      arc.centerY + Math.cos(angle) * arc.radius,
      CANOPY.z,
    ] as PartVec3);
    rotations.push([0, 0, -angle] as PartVec3);
  }
  const posts: PartVec3[] = [];
  const count = Math.max(2, Math.round(CANOPY.length / CANOPY.postSpacing) + 1);
  for (let index = 0; index < count; index += 1) {
    const z = CANOPY.z - CANOPY.length / 2 + (CANOPY.length * index) / (count - 1);
    for (const side of [-1, 1]) {
      posts.push([CANOPY.x + side * (CANOPY.width / 2 - CANOPY.postSize / 2), GROUND_Y + CANOPY.postHeight / 2, z] as PartVec3);
    }
  }
  return [
    part(geo.box(chord, 0.07, CANOPY.length + 0.3), mat(C.canopy, { roughness: 0.86, flatShading: true }), plates.map((position, index) => ({
      position,
      rotation: rotations[index],
    })), { castShadow: true, receiveShadow: true }),
    // 簷口橫樑：兩側各一道，把弧頂與立柱牢牢接在一起（不留懸空縫）。
    many(geo.box(0.16, 0.16, CANOPY.length + 0.3), C.stoneLight, [-1, 1].map((side) => [
      CANOPY.x + side * (CANOPY.width / 2 - 0.08),
      arc.eaveY,
      CANOPY.z,
    ] as PartVec3), { roughness: 0.9 }, {}, { castShadow: true }),
    many(geo.box(CANOPY.postSize, CANOPY.postHeight, CANOPY.postSize), C.plaster, posts, { roughness: 0.88, flatShading: true }, {}, { castShadow: true }),
    // 走道地坪：淺色石材鋪面，比草地高一階，玩家踩得到。
    one(geo.box(CANOPY.width + 0.6, 0.04, CANOPY.length + 0.6), C.stoneLight, [CANOPY.x, GROUND_Y + 0.02, CANOPY.z], { roughness: 0.96 }, {}, { receiveShadow: true }),
  ];
}

/**
 * ② 海藍色鋼構迎賓拱門：兩根立柱＋柱腳基座＋頂部橫樑＋左右對稱的分段拱。
 *
 * 結構完全對稱、沒有任何斜插的雜棍：舊版的兩根灰細旗桿與兩根交叉斜撐整組刪除。
 * 樑下懸掛的日英雙語匾額由 `OdaibaParkSigns` 的 `OdaibaParkGantrySign` 貼上，
 * 匾額頂端緊貼橫樑下緣（`odaibaParkGantryPlaquePose`），不靠吊桿、不浮空。
 */
function gantryParts(): PartGroup[] {
  const halfSpan = GANTRY.span / 2;
  const topY = GROUND_Y + GANTRY.height;
  const beamBottomY = topY - GANTRY.beamHeight / 2;
  const legs = [-1, 1].map((side) => [
    GANTRY.x + side * halfSpan,
    GROUND_Y + GANTRY.height / 2,
    GANTRY.z,
  ] as PartVec3);
  // 對稱的分段拱：以橫樑頂為起點，往中央拱起 `archRise`（兩端同高、左右鏡像）。
  const archBaseY = topY + GANTRY.beamHeight / 2;
  const archPoints = Array.from({ length: GANTRY.archSegments + 1 }, (_, index) => {
    const t = index / GANTRY.archSegments;
    const x = GANTRY.x - halfSpan + GANTRY.span * t;
    const lift = Math.sin(Math.PI * t) * GANTRY.archRise;
    return [x, archBaseY + lift, GANTRY.z] as PartVec3;
  });
  const archBars = archPoints.slice(1).map((point, index) => segmentBarPose(
    archPoints[index],
    point,
    GANTRY.archBarSize,
    GANTRY.archBarSize,
  ));
  return [
    many(geo.box(GANTRY.legSize, GANTRY.height, GANTRY.legSize), C.skyBlue, legs, { roughness: 0.55, metalness: 0.25, flatShading: true }, {}, { castShadow: true }),
    // 柱腳的混凝土基座：拱門真的站在地面上。
    many(geo.box(GANTRY.legSize * 2.2, 0.22, GANTRY.legSize * 2.2), C.concrete, legs.map(([x, , z]) => [x, GROUND_Y + 0.11, z] as PartVec3), { roughness: 0.96, flatShading: true }, {}, { castShadow: true }),
    // 柱頭收邊與頂部橫樑。
    many(geo.box(GANTRY.legSize * 1.5, 0.16, GANTRY.legSize * 1.5), C.skyBlue, legs.map(([x, , z]) => [x, topY - GANTRY.beamHeight / 2 - 0.08, z] as PartVec3), { roughness: 0.55, metalness: 0.25, flatShading: true }, {}, { castShadow: true }),
    one(geo.box(GANTRY.span + GANTRY.legSize, GANTRY.beamHeight, GANTRY.legSize * 1.3), C.skyBlue, [GANTRY.x, topY, GANTRY.z], { roughness: 0.55, metalness: 0.25, flatShading: true }, {}, { castShadow: true }),
    // 橫樑下緣的深藍飾條：匾額就鎖在這一道樑底下。
    one(geo.box(GANTRY.span * 0.96, 0.06, GANTRY.legSize * 1.4), C.teal, [GANTRY.x, beamBottomY + 0.03, GANTRY.z], { roughness: 0.5, metalness: 0.3 }),
    // 左右對稱的分段拱。
    part(geo.box(1, 1, 1), mat(C.skyBlue, { roughness: 0.5, metalness: 0.3, flatShading: true }), archBars, { castShadow: true }),
    // 拱心石：正中央壓一塊略大的收頭，拱看起來有結構而不是一根彎管。
    one(geo.box(0.34, 0.24, GANTRY.archBarSize + 0.06), C.teal, [GANTRY.x, archBaseY + GANTRY.archRise + 0.02, GANTRY.z], { roughness: 0.5, metalness: 0.3 }, {}, { castShadow: true }),
    // 懸掛式匾額的底板：頂端緊貼橫樑下緣（不靠吊桿），牌面文字由 `OdaibaParkSigns` 貼上。
    one(geo.box(GANTRY.plaque.width, GANTRY.plaque.height, GANTRY.plaque.thickness), C.paper, [
      GANTRY.x,
      beamBottomY - GANTRY.plaque.height / 2,
      GANTRY.z,
    ], { roughness: 0.86, flatShading: true }, {}, { castShadow: true }),
  ];
}

/** 分區②的兩座地標結構。 */
export function odaibaParkPierStructures(): PartGroup[] {
  return [...canopyParts(), ...gantryParts()];
}

/** 拱門匾額的姿態：頂端緊貼橫樑下緣，牌面法線朝 +Z（迎向走上碼頭的玩家）。 */
export function odaibaParkGantryPlaquePose() {
  const plaque = GANTRY.plaque;
  const beamBottomY = GROUND_Y + GANTRY.height - GANTRY.beamHeight / 2;
  return {
    position: [GANTRY.x, beamBottomY - plaque.height / 2, GANTRY.z] as PartVec3,
    rotation: [0, 0, 0] as PartVec3,
    width: plaque.width,
    height: plaque.height,
    thickness: plaque.thickness,
    topY: beamBottomY,
    bottomY: beamBottomY - plaque.height,
  };
}

/** 龍門架橫樑下緣高度（玩家要從下面穿過去，測試核對淨空用）。 */
export const ODAIBA_GANTRY_CLEARANCE_Y = GROUND_Y + GANTRY.height - GANTRY.beamHeight / 2;
