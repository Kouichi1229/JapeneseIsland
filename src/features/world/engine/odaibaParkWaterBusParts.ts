/**
 * 分區②：東京灣未來流線型水上巴士「HOTALUNA（ホタルナ）」（純幾何，禁 three／React）。
 *
 * 舊版是一台「黑白方盒船」：一個長方體船身＋一個方盒船艙＋一條玻璃帶，
 * 完全看不出是水上巴士。這裡重製成經典的未來流線型銀白船體：
 * ① 銀白船殼是**拉長的橢球**（sphere 三軸縮放），首尾自然收尖、沒有任何方角；
 * ② 全船身拱形天藍色透明玻璃穹頂客艙（圓柱沿船軸擠出、下半段埋進船殼裡）；
 * ③ 深黑吃水線船底：比船殼再寬一點、位置更低，只在水線附近露出黑色腰帶；
 * ④ 船側與船首的白色波紋水花，貼著海面而不是浮在半空。
 *
 * 尺寸讀 `data/world/odaibaParkLayout` 的 `ODAIBA_PARK_SEA_BUS`，
 * 碰撞包圍盒（`odaibaParkCollision`）仍用同一組 length／width。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { one } from './odaibaParkKit';

const BUS = ODAIBA_PARK_SEA_BUS;
const HOTA = BUS.hotaluna;
const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 船體各層的絕對高度（水線、吃水線腰帶、甲板緣與穹頂脊）。 */
export const ODAIBA_HOTALUNA_HEIGHT = {
  waterline: WATER_Y,
  hullCenter: WATER_Y + 0.62,
  waterlineBand: WATER_Y + 0.16,
  deckTrim: WATER_Y + 1,
  domeCenter: WATER_Y + 1.1,
  domeCrown: WATER_Y + 1.76,
} as const;

const UNIT_SPHERE = geo.sphere(1, 20, 14);
const UNIT_BOX = geo.box(1, 1, 1);
/** 沿船軸（世界 +Z）擠出的圓柱：x 為半徑、y 為長度、z 為另一軸半徑。 */
const UNIT_TUBE = geo.cylinder(1, 1, 1, 20);

/** 銀白船殼、深黑吃水線與甲板緣飾帶。 */
function hullParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  return [
    // 銀白船殼：拉長的橢球，首尾自然收尖。
    part(UNIT_SPHERE, mat(C.hotaluna.hull, { roughness: 0.42, metalness: 0.28, flatShading: false }), {
      position: [BUS.x, height.hullCenter, BUS.z] as PartVec3,
      scale: [HOTA.hullBeam, HOTA.hullHalfHeight, BUS.length / 2] as PartVec3,
    }, { castShadow: true }),
    // 深黑吃水線船底：比船殼再寬 3cm，只在水線附近露出一圈黑色腰帶。
    part(UNIT_SPHERE, mat(C.hotaluna.waterline, { roughness: 0.55, metalness: 0.15 }), {
      position: [BUS.x, height.waterlineBand, BUS.z] as PartVec3,
      scale: [HOTA.hullBeam + 0.03, HOTA.hullDraft, BUS.length / 2 + 0.03] as PartVec3,
    }),
    // 甲板緣的深藍飾帶：貼著船殼外緣拉一圈，船身比例一眼看得出來。
    part(UNIT_BOX, mat(C.hotaluna.trim, { roughness: 0.5, metalness: 0.3 }), {
      position: [BUS.x, height.deckTrim, BUS.z] as PartVec3,
      scale: [HOTA.hullBeam * 1.94, 0.07, BUS.length * 0.9] as PartVec3,
    }),
    // 船首的銀白防浪唇與船尾的甲板收邊（兩端都有實體，沒有懸空斷面）。
    part(UNIT_BOX, mat(C.hotaluna.hullShadow, { roughness: 0.5, metalness: 0.25 }), [
      { position: [BUS.x, height.deckTrim + 0.06, BUS.z - BUS.length / 2 + 0.55] as PartVec3, scale: [HOTA.hullBeam * 1.2, 0.09, 0.7] as PartVec3 },
      { position: [BUS.x, height.deckTrim + 0.06, BUS.z + BUS.length / 2 - 0.75] as PartVec3, scale: [HOTA.hullBeam * 1.5, 0.09, 0.9] as PartVec3 },
    ]),
  ];
}

/** 全船身拱形天藍色透明玻璃穹頂客艙＋銀白脊樑與兩側座艙框。 */
function domeParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  const ribs: PartVec3[] = [];
  for (let index = 0; index < 5; index += 1) {
    const t = (index + 0.5) / 5;
    ribs.push([BUS.x, height.domeCrown - 0.02, BUS.z - HOTA.domeLength / 2 + HOTA.domeLength * t] as PartVec3);
  }
  return [
    // 拱形玻璃穹頂：圓柱沿船軸擠出，下半段埋進船殼裡，只露出上半圓的拱。
    part(UNIT_TUBE, mat(C.hotaluna.dome, {
      roughness: 0.12,
      metalness: 0.34,
      transparent: true,
      opacity: 0.52,
    }), {
      position: [BUS.x, height.domeCenter, BUS.z] as PartVec3,
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
      scale: [HOTA.domeBeam, HOTA.domeLength, HOTA.domeHalfHeight] as PartVec3,
    }),
    // 穹頂脊樑：沿拱頂拉一條銀白細樑，玻璃才有骨架。
    one(geo.box(0.07, 0.07, HOTA.domeLength + 0.1), C.hotaluna.hull, [
      BUS.x,
      height.domeCrown,
      BUS.z,
    ], { roughness: 0.4, metalness: 0.35 }, {}, { castShadow: true }),
    // 五道橫向肋骨：等距跨在拱頂上，穹頂不會是一片沒有結構的玻璃。
    part(UNIT_BOX, mat(C.hotaluna.hullShadow, { roughness: 0.42, metalness: 0.3 }), ribs.map((position) => ({
      position,
      scale: [HOTA.domeBeam * 1.9, 0.05, 0.07] as PartVec3,
    }))),
    // 座艙兩側的銀白窗框（貼著穹頂基部，兩側對稱）。
    part(UNIT_BOX, mat(C.hotaluna.hull, { roughness: 0.4, metalness: 0.3 }), [-1, 1].map((side) => ({
      position: [BUS.x + side * HOTA.domeBeam, height.domeCenter - 0.06, BUS.z] as PartVec3,
      scale: [0.07, 0.1, HOTA.domeLength + 0.2] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 船側與船首的白色波紋水花（貼著海面，不浮空）。 */
function foamParts(): PartGroup[] {
  const foamY = WATER_Y + 0.05;
  const sides: PartVec3[] = [];
  for (const side of [-1, 1]) {
    sides.push([BUS.x + side * (HOTA.hullBeam + 0.02), foamY, BUS.z] as PartVec3);
    sides.push([BUS.x + side * (HOTA.hullBeam - 0.1), foamY, BUS.z - BUS.length * 0.22] as PartVec3);
  }
  return [
    part(UNIT_SPHERE, mat(C.hotaluna.foam, { roughness: 0.35, transparent: true, opacity: 0.72 }), sides.map((position, index) => ({
      position,
      scale: [0.42, 0.07, index % 2 === 0 ? BUS.length * 0.42 : BUS.length * 0.2] as PartVec3,
    }))),
    // 船首破浪與船尾尾流。
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z - BUS.length / 2 - 0.5], { roughness: 0.35, transparent: true, opacity: 0.66 }, {
      scale: [0.62, 0.06, 0.9] as PartVec3,
    }),
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z + BUS.length / 2 + 0.9], { roughness: 0.35, transparent: true, opacity: 0.5 }, {
      scale: [0.9, 0.05, 1.5] as PartVec3,
    }),
  ];
}

/** HOTALUNA（ホタルナ）水上巴士的全部幾何片段。 */
export function odaibaParkWaterBusParts(): PartGroup[] {
  return [...hullParts(), ...domeParts(), ...foamParts()];
}

/** 船體在水線以上的最高點（測試核對「船沒有高過碼頭候船棚」用）。 */
export const ODAIBA_HOTALUNA_TOP_Y = ODAIBA_HOTALUNA_HEIGHT.domeCrown + 0.04;
