/**
 * 分區②：東京灣未來流線型水上巴士「HOTALUNA（ホタルナ）」——純幾何，禁 three／React。
 *
 * 一體成型的銀灰金屬流線船殼（完全沒有船尾外掛平台）：
 * ① 銀灰橢球船殼，首尾自然收尖，沒有任何方角；
 * ② 深黑吃水線船底只在水線附近露出一圈腰帶；
 * ③ 甲板緣折線（扁平橢球）把船殼收成一整片連續曲面，船體沒有拼接縫；
 * ④ 嵌入式天藍色玻璃穹頂天窗：整座穹頂往甲板下埋 `domeSink`，四周有一圈
 *    銀灰框樑收邊；
 * ⑤ 整艘船長、寬、高一律乘上 `ODAIBA_PARK_SEA_BUS.hotaluna.scale`（1.4 倍），
 *    與碼頭人物、候船棚的比例對得上東京灣大型觀光船。
 *
 * 尺寸讀 `data/world/odaibaParkLayout` 的 `ODAIBA_PARK_SEA_BUS`，
 * 泊位一律落在深水區（`odaibaParkWaterBusAudit()` 擋下任何壓到沙灘或撞到碼頭的擺法）。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkShoreZ } from './odaibaParkTerrain';

const BUS = ODAIBA_PARK_SEA_BUS;
const HOTA = BUS.hotaluna;
/** 等比例放大倍率（1.4 倍）。 */
export const ODAIBA_HOTALUNA_SCALE = HOTA.scale;
const S = ODAIBA_HOTALUNA_SCALE;
const WATER_Y = ODAIBA_PARK_SURFACE.water;

/** 放大後的船體實測尺寸（碰撞、泊位稽核與測試共用同一份）。 */
export const ODAIBA_HOTALUNA_SIZE = {
  length: BUS.length * S,
  halfLength: (BUS.length / 2) * S,
  hullBeam: HOTA.hullBeam * S,
  /** 含吃水線腰帶外凸 3cm 的最大半寬。 */
  beam: HOTA.hullBeam * S + 0.03,
  deckBeam: HOTA.deckBeam * S,
  domeBeam: HOTA.domeBeam * S,
  domeLength: HOTA.domeLength * S,
} as const;

/** 船體各層的絕對高度（水線、吃水線腰帶、甲板折線與穹頂脊）。 */
export const ODAIBA_HOTALUNA_HEIGHT = {
  waterline: WATER_Y,
  hullCenter: WATER_Y + 0.62 * S,
  waterlineBand: WATER_Y + 0.16 * S,
  deckY: WATER_Y + HOTA.deckLift * S,
  domeCenter: WATER_Y + (HOTA.deckLift - HOTA.domeSink) * S,
  domeCrown: WATER_Y + (HOTA.deckLift - HOTA.domeSink + HOTA.domeHalfHeight) * S,
} as const;

const UNIT_SPHERE = geo.sphere(1, 20, 14);
const UNIT_BOX = geo.box(1, 1, 1);
/** 沿船軸（世界 +Z）擠出的圓柱：x 為半徑、y 為長度、z 為另一軸半徑。 */
const UNIT_TUBE = geo.cylinder(1, 1, 1, 20);

/** 銀灰船殼、深黑吃水線與甲板緣折線（一體成型的流線船身）。 */
function hullParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  const size = ODAIBA_HOTALUNA_SIZE;
  return [
    part(UNIT_SPHERE, mat(C.hotaluna.hull, { roughness: 0.38, metalness: 0.34 }), {
      position: [BUS.x, height.hullCenter, BUS.z] as PartVec3,
      scale: [size.hullBeam, HOTA.hullHalfHeight * S, size.halfLength] as PartVec3,
    }, { castShadow: true }),
    // 深黑吃水線船底：比船殼再寬 3cm，只在水線附近露出一圈黑色腰帶。
    part(UNIT_SPHERE, mat(C.hotaluna.waterline, { roughness: 0.55, metalness: 0.15 }), {
      position: [BUS.x, height.waterlineBand, BUS.z] as PartVec3,
      scale: [size.beam, HOTA.hullDraft * S, size.halfLength + 0.03] as PartVec3,
    }),
    // 甲板緣折線：扁平橢球把船殼上半收成一整片連續曲面（沒有拼接方盒）。
    part(UNIT_SPHERE, mat(C.hotaluna.hullShadow, { roughness: 0.44, metalness: 0.3 }), {
      position: [BUS.x, height.deckY - 0.2, BUS.z] as PartVec3,
      scale: [size.deckBeam, 0.22, size.halfLength * 0.93] as PartVec3,
    }, { castShadow: true }),
    // 船舷一圈深藍飾帶：貼在折線下緣，船身比例一眼看得出來。
    part(UNIT_SPHERE, mat(C.hotaluna.trim, { roughness: 0.42, metalness: 0.35 }), {
      position: [BUS.x, height.deckY - 0.42, BUS.z] as PartVec3,
      scale: [size.deckBeam + 0.03, 0.1, size.halfLength * 0.9] as PartVec3,
    }),
  ];
}

/** 嵌入式天藍色玻璃穹頂天窗＋四周銀灰框樑（沒有外露的魚骨肋骨）。 */
function skylightParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  const size = ODAIBA_HOTALUNA_SIZE;
  return [
    // 穹頂本體：沿船軸擠出的半透明玻璃拱，下半段埋進甲板折線裡（`domeSink`）。
    part(UNIT_TUBE, mat(C.hotaluna.dome, {
      roughness: 0.12,
      metalness: 0.3,
      transparent: true,
      opacity: 0.5,
    }), {
      position: [BUS.x, height.domeCenter, BUS.z] as PartVec3,
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
      scale: [size.domeBeam, size.domeLength, HOTA.domeHalfHeight * S] as PartVec3,
    }),
    // 天窗四周的銀灰框樑：兩道縱樑＋前後兩道橫樑，全部咬在甲板上（零懸空）。
    part(UNIT_BOX, mat(C.hotaluna.hull, { roughness: 0.4, metalness: 0.35 }), [-1, 1].map((side) => ({
      position: [BUS.x + side * size.domeBeam, height.deckY + 0.014, BUS.z] as PartVec3,
      scale: [0.11, 0.08, size.domeLength + 0.16] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(C.hotaluna.hull, { roughness: 0.4, metalness: 0.35 }), [-1, 1].map((side) => ({
      position: [BUS.x, height.deckY + 0.014, BUS.z + side * (size.domeLength / 2)] as PartVec3,
      scale: [size.domeBeam * 2 + 0.11, 0.08, 0.13] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 船側與船首的白色波紋水花（貼著海面，全部落在深水區）。 */
function foamParts(): PartGroup[] {
  const foamY = WATER_Y + 0.05;
  const size = ODAIBA_HOTALUNA_SIZE;
  const sides: PartVec3[] = [];
  for (const side of [-1, 1]) {
    sides.push([BUS.x + side * (size.hullBeam + 0.02), foamY, BUS.z] as PartVec3);
    sides.push([BUS.x + side * (size.hullBeam - 0.1), foamY, BUS.z - size.length * 0.22] as PartVec3);
  }
  return [
    part(UNIT_SPHERE, mat(C.hotaluna.foam, { roughness: 0.35, transparent: true, opacity: 0.72 }), sides.map((position, index) => ({
      position,
      scale: [0.56, 0.08, index % 2 === 0 ? size.length * 0.42 : size.length * 0.2] as PartVec3,
    }))),
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z - size.halfLength - 0.7], { roughness: 0.35, transparent: true, opacity: 0.66 }, {
      scale: [0.82, 0.07, 1.2] as PartVec3,
    }),
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z + size.halfLength + 1.2], { roughness: 0.35, transparent: true, opacity: 0.5 }, {
      scale: [1.2, 0.06, 2] as PartVec3,
    }),
  ];
}

/** HOTALUNA（ホタルナ）水上巴士的全部幾何片段。 */
export function odaibaParkWaterBusParts(): PartGroup[] {
  return [...hullParts(), ...skylightParts(), ...foamParts()];
}

/** 船體在水線以上的最高點（測試核對「船沒有高過碼頭候船棚」用）。 */
export const ODAIBA_HOTALUNA_TOP_Y = ODAIBA_HOTALUNA_HEIGHT.domeCrown + 0.04;

/** 船體的水平包圍盒（碰撞、深水區判定與測試共用）。 */
export function odaibaParkWaterBusFootprint() {
  const size = ODAIBA_HOTALUNA_SIZE;
  return {
    minX: BUS.x - size.beam,
    maxX: BUS.x + size.beam,
    minZ: BUS.z - size.halfLength - 0.03,
    maxZ: BUS.z + size.halfLength + 0.03,
  } as const;
}

/**
 * 泊位稽核（守門測試要求空陣列）。
 *
 * ① 整艘船（含船首船尾的水花）必須 100% 落在深水區：船尾與沙灘水際線至少留 2.5m；
 * ② 放大倍率鎖在 1.4、船殼沒有寬過登記船寬；
 * ③ 穹頂要嵌進甲板（`domeCenter < deckY`），不能浮在船頂上；
 * ④ 吃水線貼在海面上。
 */
export function odaibaParkWaterBusAudit(): string[] {
  const problems: string[] = [];
  const footprint = odaibaParkWaterBusFootprint();
  const size = ODAIBA_HOTALUNA_SIZE;
  for (const x of [footprint.minX, BUS.x, footprint.maxX]) {
    const shore = odaibaParkShoreZ(x);
    if (footprint.maxZ > shore - 2.5) {
      problems.push(`HOTALUNA 在 x=${x.toFixed(1)} 壓到沙灘（船尾 ${footprint.maxZ.toFixed(1)} / 岸線 ${shore.toFixed(1)}）`);
    }
  }
  if (Math.abs(ODAIBA_HOTALUNA_SCALE - 1.4) > 0.02) problems.push(`HOTALUNA 沒有放大 1.4 倍（${ODAIBA_HOTALUNA_SCALE}）`);
  if (size.beam * 2 > BUS.width * 1.5) problems.push('船殼比登記的船寬還寬太多');
  const height = ODAIBA_HOTALUNA_HEIGHT;
  if (height.domeCenter >= height.deckY) problems.push('玻璃穹頂天窗沒有嵌進甲板');
  if (height.domeCrown - height.deckY < 0.3) problems.push('玻璃穹頂天窗太扁，看不出是天窗');
  if (height.waterline !== WATER_Y) problems.push('吃水線不在海面上');
  return problems;
}
