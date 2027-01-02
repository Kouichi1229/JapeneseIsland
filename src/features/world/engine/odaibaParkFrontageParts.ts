/**
 * 御台場最終造景收尾的幾何片段（純幾何，禁 three／React）：
 * 前排商場的一樓玻璃店面／招牌燈箱／屋頂女兒牆、岸邊半透明白色水紋、
 * 公園草地上的木質長椅與復古路燈。
 *
 * 座標全部來自 `odaibaParkFrontage` 的推算結果，元件內不得再硬寫任何座標。
 */
import { ODAIBA_PARK_COLORS as C } from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_LAWN_SET as LAWN,
  ODAIBA_PARK_MALL_FACADE_DETAIL as DETAIL,
  ODAIBA_PARK_SHORE_FOAM as FOAM,
} from '../../../data/world/odaibaParkFrontage';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import {
  odaibaParkLawnBenches,
  odaibaParkLawnLamps,
  odaibaParkMallFascia,
  odaibaParkMallRoofParapets,
  odaibaParkMallShopfronts,
  odaibaParkShoreFoam,
} from './odaibaParkFrontage';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);
const UNIT_SPHERE = geo.sphere(1, 12, 8);
const panel = DETAIL.shopfront;

/** 前排兩棟商場的一樓玻璃店面：櫥窗、窗框、窗台與深色窗間實牆。 */
function shopfrontParts(): PartGroup[] {
  const shops = odaibaParkMallShopfronts();
  return [
    many(geo.box(panel.panelWidth, panel.height, 0.04), DETAIL.colors.glass,
      shops.map((shop) => [shop.x, shop.centerY, shop.z] as PartVec3),
      { roughness: 0.22, metalness: 0.35, transparent: true, opacity: 0.72 }),
    // 窗框：左右兩根細立柱（比玻璃再往外凸 2cm，玻璃不會與框共面）。
    part(UNIT_BOX, mat(DETAIL.colors.frame, { roughness: 0.7, metalness: 0.25 }),
      shops.flatMap((shop) => [-1, 1].map((side) => ({
        position: [shop.x + side * (panel.panelWidth / 2 + panel.frameWidth / 2), shop.centerY, shop.z - 0.02] as PartVec3,
        scale: [panel.frameWidth, panel.height + panel.frameWidth * 2, 0.07] as PartVec3,
      })))),
    // 窗台：比玻璃再往外凸 4cm 的淺色石台。
    many(geo.box(panel.panelWidth + 0.14, panel.sillThickness, 0.16), DETAIL.colors.sill,
      shops.map((shop) => [shop.x, shop.sillY, shop.z - 0.04] as PartVec3), { roughness: 0.92, flatShading: true }),
  ];
}

/** 一樓與二樓之間的招牌燈箱：發光面板＋上下收邊條。 */
function fasciaParts(): PartGroup[] {
  const fascia = odaibaParkMallFascia();
  return [
    part(UNIT_BOX, mat(DETAIL.colors.fascia, { roughness: 0.55, emissive: DETAIL.colors.fasciaGlow, emissiveIntensity: 0.35 }),
      fascia.map((entry) => ({
        position: [entry.x, entry.y, entry.z] as PartVec3,
        scale: [entry.width, entry.height, entry.thickness] as PartVec3,
      })), { castShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.parapetCap, { roughness: 0.6 }),
      fascia.flatMap((entry) => [-1, 1].map((side) => ({
        position: [entry.x, entry.y + side * (entry.height / 2 + 0.03), entry.z] as PartVec3,
        scale: [entry.width + 0.08, 0.06, entry.thickness + 0.05] as PartVec3,
      })))),
  ];
}

/** 屋頂女兒牆：前緣＋左右三面一整圈有厚度的邊框，簷口再壓一道淺色壓頂。 */
function parapetParts(): PartGroup[] {
  const edges = odaibaParkMallRoofParapets();
  return [
    part(UNIT_BOX, mat(DETAIL.colors.parapet, { roughness: 0.9, flatShading: true }),
      edges.map((edge) => ({
        position: [edge.x, edge.y, edge.z] as PartVec3,
        scale: [edge.size[0], edge.size[1], edge.size[2]] as PartVec3,
      })), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.parapetCap, { roughness: 0.82 }),
      edges.map((edge) => ({
        position: [edge.x, edge.y + edge.size[1] / 2 + 0.04, edge.z] as PartVec3,
        scale: [edge.size[0] + 0.06, 0.08, edge.size[2] + 0.06] as PartVec3,
      })), { castShadow: true }),
  ];
}

/**
 * 岸邊半透明白色水紋：金色沙灘與石垣護岸交界處的一整條浪花帶。
 *
 * 全部段共用同一個 `#FFFFFF` 半透明材質（與沙面錯開 5cm、每段交疊 0.12m），
 * 看起來就是連續的水紋，而不是一排白色小方塊。
 */
function shoreFoamParts(): PartGroup[] {
  const foam = odaibaParkShoreFoam();
  return [
    part(UNIT_BOX, mat(FOAM.color, {
      roughness: 0.35,
      transparent: true,
      opacity: FOAM.opacity,
      depthWrite: false,
    }), foam.map((segment) => ({
      position: [segment.x, segment.y, segment.z] as PartVec3,
      scale: [segment.width, FOAM.thickness, segment.depth] as PartVec3,
    })), { receiveShadow: false }),
  ];
}

/** 公園草地上的木質長椅：座面、靠背、四隻椅腳與扶手。 */
function lawnBenchParts(): PartGroup[] {
  const benches = odaibaParkLawnBenches();
  const pose = (entry: { x: number; y: number; z: number; size: readonly [number, number, number] }, yaw: number) => ({
    position: [entry.x, entry.y, entry.z] as PartVec3,
    rotation: [0, yaw, 0] as PartVec3,
    scale: [entry.size[0], entry.size[1], entry.size[2]] as PartVec3,
  });
  return [
    part(UNIT_BOX, mat(LAWN.colors.wood, { roughness: 0.9 }),
      benches.map((bench) => pose(bench.seat, bench.yaw)), { castShadow: true }),
    part(UNIT_BOX, mat(LAWN.colors.wood, { roughness: 0.9 }),
      benches.map((bench) => pose(bench.back, bench.yaw)), { castShadow: true }),
    part(UNIT_BOX, mat(LAWN.colors.woodDark, { roughness: 0.94 }),
      benches.flatMap((bench) => [...bench.legs, ...bench.arms].map((entry) => pose(entry, bench.yaw)))),
  ];
}

/** 公園裡的復古路燈：鑄鐵燈桿與底座＋暖黃玻璃燈罩＋燈頂小帽。 */
function lawnLampParts(): PartGroup[] {
  const lamps = odaibaParkLawnLamps();
  const box = (entry: { x: number; y: number; z: number; size: readonly [number, number, number] }) => ({
    position: [entry.x, entry.y, entry.z] as PartVec3,
    scale: [entry.size[0], entry.size[1], entry.size[2]] as PartVec3,
  });
  return [
    part(UNIT_CYLINDER, mat(LAWN.colors.iron, { roughness: 0.55, metalness: 0.4 }),
      lamps.map((lamp) => ({ ...box(lamp.post), scale: [lamp.post.size[0] / 2, lamp.post.size[1], lamp.post.size[0] / 2] as PartVec3 })),
      { castShadow: true }),
    part(UNIT_CYLINDER, mat(LAWN.colors.iron, { roughness: 0.6, metalness: 0.35 }),
      lamps.map((lamp) => ({ ...box(lamp.base), scale: [lamp.base.size[0] / 2, lamp.base.size[1], lamp.base.size[0] / 2] as PartVec3 }))),
    part(UNIT_SPHERE, mat(LAWN.colors.globe, {
      roughness: 0.3,
      emissive: LAWN.colors.globe,
      emissiveIntensity: 1.4,
      toneMapped: false,
    }), lamps.map((lamp) => box(lamp.globe))),
    part(UNIT_BOX, mat(LAWN.colors.iron, { roughness: 0.6, metalness: 0.35 }),
      lamps.map((lamp) => box(lamp.cap)), { castShadow: true }),
  ];
}

/** 最終造景收尾的全部幾何片段（商場立面細節＋岸邊水紋＋公園家具）。 */
export function odaibaParkFrontageParts(): PartGroup[] {
  return [
    ...shopfrontParts(),
    ...fasciaParts(),
    ...parapetParts(),
    ...shoreFoamParts(),
    ...lawnBenchParts(),
    ...lawnLampParts(),
  ];
}
