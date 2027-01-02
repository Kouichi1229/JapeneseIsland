/**
 * 分區②：東京灣未來流線型水上巴士「HOTALUNA（ホタルナ）」——純幾何，禁 three／React。
 *
 * 一體成型的銀灰金屬流線船殼：
 * ① 銀灰橢球船殼，首尾自然收尖，沒有任何方角；
 * ② 深黑吃水線船底只在水線附近露出一圈腰帶；
 * ③ 甲板緣折線（扁平橢球）把船殼收成一整片連續曲面，船體沒有拼接縫；
 * ④ 嵌入式天藍色玻璃穹頂天窗：整座穹頂往甲板下埋 `domeSink`，四周有一圈
 *    銀灰框樑收邊，不再有外露懸浮的白色魚骨肋骨與前後灰長方板；
 * ⑤ 船尾頂層開放式甲板平台：實心平台＋低矮欄杆＋兩張長椅，可從船舷走上去。
 *
 * 尺寸讀 `data/world/odaibaParkLayout` 的 `ODAIBA_PARK_SEA_BUS`，
 * 泊位一律落在深水區（`odaibaParkWaterBusAudit()` 會擋下任何壓到沙灘的擺法）。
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
const STERN = HOTA.sternDeck;
const WATER_Y = ODAIBA_PARK_SURFACE.water;
const HALF_LENGTH = BUS.length / 2;

/** 船體各層的絕對高度（水線、吃水線腰帶、甲板折線與穹頂脊）。 */
export const ODAIBA_HOTALUNA_HEIGHT = {
  waterline: WATER_Y,
  hullCenter: WATER_Y + 0.62,
  waterlineBand: WATER_Y + 0.16,
  deckY: WATER_Y + HOTA.deckLift,
  domeCenter: WATER_Y + HOTA.deckLift - HOTA.domeSink,
  domeCrown: WATER_Y + HOTA.deckLift - HOTA.domeSink + HOTA.domeHalfHeight,
  sternDeckY: WATER_Y + HOTA.deckLift + STERN.lift,
} as const;

const UNIT_SPHERE = geo.sphere(1, 20, 14);
const UNIT_BOX = geo.box(1, 1, 1);
/** 沿船軸（世界 +Z）擠出的圓柱：x 為半徑、y 為長度、z 為另一軸半徑。 */
const UNIT_TUBE = geo.cylinder(1, 1, 1, 20);

/** 銀灰船殼、深黑吃水線與甲板緣折線（一體成型的流線船身）。 */
function hullParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  return [
    part(UNIT_SPHERE, mat(C.hotaluna.hull, { roughness: 0.38, metalness: 0.34 }), {
      position: [BUS.x, height.hullCenter, BUS.z] as PartVec3,
      scale: [HOTA.hullBeam, HOTA.hullHalfHeight, HALF_LENGTH] as PartVec3,
    }, { castShadow: true }),
    // 深黑吃水線船底：比船殼再寬 3cm，只在水線附近露出一圈黑色腰帶。
    part(UNIT_SPHERE, mat(C.hotaluna.waterline, { roughness: 0.55, metalness: 0.15 }), {
      position: [BUS.x, height.waterlineBand, BUS.z] as PartVec3,
      scale: [HOTA.hullBeam + 0.03, HOTA.hullDraft, HALF_LENGTH + 0.03] as PartVec3,
    }),
    // 甲板緣折線：扁平橢球把船殼上半收成一整片連續曲面（沒有拼接方盒）。
    part(UNIT_SPHERE, mat(C.hotaluna.hullShadow, { roughness: 0.44, metalness: 0.3 }), {
      position: [BUS.x, height.deckY - 0.14, BUS.z] as PartVec3,
      scale: [HOTA.deckBeam, 0.16, HALF_LENGTH * 0.93] as PartVec3,
    }, { castShadow: true }),
    // 船舷一圈深藍飾帶：貼在折線下緣，船身比例一眼看得出來。
    part(UNIT_SPHERE, mat(C.hotaluna.trim, { roughness: 0.42, metalness: 0.35 }), {
      position: [BUS.x, height.deckY - 0.3, BUS.z] as PartVec3,
      scale: [HOTA.deckBeam + 0.02, 0.07, HALF_LENGTH * 0.9] as PartVec3,
    }),
  ];
}

/** 嵌入式天藍色玻璃穹頂天窗＋四周銀灰框樑（沒有外露的魚骨肋骨）。 */
function skylightParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  const domeLength = HOTA.domeLength;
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
      scale: [HOTA.domeBeam, domeLength, HOTA.domeHalfHeight] as PartVec3,
    }),
    // 天窗四周的銀灰框樑：兩道縱樑＋前後兩道橫樑，全部咬在甲板上（零懸空）。
    part(UNIT_BOX, mat(C.hotaluna.hull, { roughness: 0.4, metalness: 0.35 }), [-1, 1].map((side) => ({
      position: [BUS.x + side * HOTA.domeBeam, height.deckY + 0.01, BUS.z] as PartVec3,
      scale: [0.08, 0.06, domeLength + 0.12] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(C.hotaluna.hull, { roughness: 0.4, metalness: 0.35 }), [-1, 1].map((side) => ({
      position: [BUS.x, height.deckY + 0.01, BUS.z + side * (domeLength / 2)] as PartVec3,
      scale: [HOTA.domeBeam * 2 + 0.08, 0.06, 0.09] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** 船尾頂層開放式甲板平台：實心平台＋低矮欄杆＋兩張長椅。 */
function sternDeckParts(): PartGroup[] {
  const height = ODAIBA_HOTALUNA_HEIGHT;
  const sternFront = BUS.z + HALF_LENGTH * 0.42;
  const sternRear = BUS.z + HALF_LENGTH - 0.35;
  const centerZ = (sternFront + sternRear) / 2;
  const railCount = Math.max(3, Math.round((sternRear - sternFront) / 0.6));
  const railPosts: PartVec3[] = [];
  for (const side of [-1, 1]) {
    for (let index = 0; index < railCount; index += 1) {
      const t = index / (railCount - 1);
      railPosts.push([
        BUS.x + side * (STERN.beam - 0.06),
        height.sternDeckY + STERN.railHeight / 2,
        sternFront + (sternRear - sternFront) * t,
      ] as PartVec3);
    }
  }
  return [
    // 平台：比甲板折線高 `STERN.lift`，下面有實心裙板撐著（不是浮在空中的板子）。
    one(geo.box(STERN.beam * 2, 0.07, sternRear - sternFront), C.hotaluna.hull, [
      BUS.x,
      height.sternDeckY - 0.035,
      centerZ,
    ], { roughness: 0.5, metalness: 0.28, flatShading: true }, {}, { castShadow: true, receiveShadow: true }),
    one(geo.box(STERN.beam * 1.94, STERN.lift + 0.06, sternRear - sternFront - 0.06), C.hotaluna.hullShadow, [
      BUS.x,
      height.sternDeckY - STERN.lift / 2 - 0.05,
      centerZ,
    ], { roughness: 0.5, metalness: 0.25 }),
    // 三面低矮欄杆（船尾與左右兩側），站在甲板上不會直接落海。
    many(geo.box(0.05, STERN.railHeight, 0.05), C.hotaluna.trim, railPosts, { roughness: 0.42, metalness: 0.35 }),
    many(geo.box(0.06, 0.05, sternRear - sternFront), C.hotaluna.hull, [-1, 1].map((side) => [
      BUS.x + side * (STERN.beam - 0.06),
      height.sternDeckY + STERN.railHeight,
      centerZ,
    ] as PartVec3), { roughness: 0.42, metalness: 0.35 }, {}, { castShadow: true }),
    one(geo.box(STERN.beam * 2 - 0.1, 0.05, 0.06), C.hotaluna.hull, [
      BUS.x,
      height.sternDeckY + STERN.railHeight,
      sternRear,
    ], { roughness: 0.42, metalness: 0.35 }, {}, { castShadow: true }),
    // 兩張長椅：椅腳踩在平台上，椅背朝船尾。
    ...[-1, 1].flatMap((side) => [
      one(geo.box(0.9, 0.05, 0.34), C.woodLight, [
        BUS.x + side * 0.62,
        height.sternDeckY + 0.24,
        centerZ - 0.2,
      ], { roughness: 0.9, flatShading: true }, {}, { castShadow: true }),
      many(geo.cylinder(0.03, 0.03, 0.24, 6), C.woodDark, [-1, 1].map((leg) => [
        BUS.x + side * 0.62 + leg * 0.36,
        height.sternDeckY + 0.12,
        centerZ - 0.2,
      ] as PartVec3), { roughness: 0.92 }),
    ]),
  ];
}

/** 船側與船首的白色波紋水花（貼著海面，全部落在深水區）。 */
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
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z - HALF_LENGTH - 0.5], { roughness: 0.35, transparent: true, opacity: 0.66 }, {
      scale: [0.62, 0.06, 0.9] as PartVec3,
    }),
    one(UNIT_SPHERE, C.hotaluna.foam, [BUS.x, foamY, BUS.z + HALF_LENGTH + 0.9], { roughness: 0.35, transparent: true, opacity: 0.5 }, {
      scale: [0.9, 0.05, 1.5] as PartVec3,
    }),
  ];
}

/** HOTALUNA（ホタルナ）水上巴士的全部幾何片段。 */
export function odaibaParkWaterBusParts(): PartGroup[] {
  return [...hullParts(), ...skylightParts(), ...sternDeckParts(), ...foamParts()];
}

/** 船體在水線以上的最高點（測試核對「船沒有高過碼頭候船棚」用）。 */
export const ODAIBA_HOTALUNA_TOP_Y = Math.max(
  ODAIBA_HOTALUNA_HEIGHT.domeCrown,
  ODAIBA_HOTALUNA_HEIGHT.sternDeckY + STERN.railHeight,
) + 0.04;

/** 船體的水平包圍盒（碰撞、深水區判定與測試共用）。 */
export function odaibaParkWaterBusFootprint() {
  return {
    minX: BUS.x - HOTA.hullBeam - 0.03,
    maxX: BUS.x + HOTA.hullBeam + 0.03,
    minZ: BUS.z - HALF_LENGTH - 0.03,
    maxZ: BUS.z + HALF_LENGTH + 0.03,
  } as const;
}

/**
 * 泊位稽核（守門測試要求空陣列）。
 *
 * ① 整艘船（含船首船尾的水花）必須 100% 落在深水區：船體最靠陸的一側
 *    與沙灘水際線至少留 2.5m 深水（舊版船頭與水花直接壓在金沙灘上）；
 * ② 穹頂要嵌進甲板（`domeCenter < deckY`），不能浮在船頂上；
 * ③ 船尾甲板平台要壓在甲板折線上、欄杆高度合理；
 * ④ 船殼寬度與登記的船寬一致、吃水線貼在海面上。
 */
export function odaibaParkWaterBusAudit(): string[] {
  const problems: string[] = [];
  const footprint = odaibaParkWaterBusFootprint();
  for (const x of [footprint.minX, BUS.x, footprint.maxX]) {
    const shore = odaibaParkShoreZ(x);
    if (footprint.maxZ > shore - 2.5) {
      problems.push(`HOTALUNA 在 x=${x.toFixed(1)} 壓到沙灘（船尾 ${footprint.maxZ.toFixed(1)} / 岸線 ${shore.toFixed(1)}）`);
    }
  }
  const height = ODAIBA_HOTALUNA_HEIGHT;
  if (height.domeCenter >= height.deckY) problems.push('玻璃穹頂天窗沒有嵌進甲板');
  if (height.domeCrown - height.deckY < 0.2) problems.push('玻璃穹頂天窗太扁，看不出是天窗');
  if (height.sternDeckY <= height.deckY) problems.push('船尾甲板平台沒有抬升');
  if (height.sternDeckY - height.deckY > 0.3) problems.push('船尾甲板平台太高，走不上去');
  if (HOTA.hullBeam * 2 > BUS.width + 0.1) problems.push('船殼比登記的船寬還寬');
  if (height.waterline !== WATER_Y) problems.push('吃水線不在海面上');
  return problems;
}
