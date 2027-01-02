/**
 * 分區⑤：火薬庫跡（弾薬庫跡）的 3D 幾何（純幾何，禁 three／React）。
 *
 * 座標全部來自 `odaibaParkMagazinePlan`：伊豆石砌石立面（砌縫凹線）、深邃內凹的
 * 雙層拱圈石門洞、厚重深色木門板與鐵件門環、石製通風口、屋簷壓頂石、綠草覆土
 * 拱頂與兩側／後方的覆土斜坡；只有正面露出石砌立面。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_MAGAZINE as MAG } from '../../../data/world/odaibaParkFortLayout';
import { geo, mat, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { one } from './odaibaParkKit';
import {
  magazinePoint,
  odaibaParkMagazineApron,
  odaibaParkMagazineArchRings,
  odaibaParkMagazineDoorPlanks,
  odaibaParkMagazineDoorRings,
  odaibaParkMagazineFacadeBacking,
  odaibaParkMagazineFacadeBlocks,
  odaibaParkMagazineFrame,
  odaibaParkMagazineKeystone,
  odaibaParkMagazineVents,
  type MagazineBox,
} from './odaibaParkMagazinePlan';
import {
  odaibaParkMagazineCoping,
  odaibaParkMagazineMound,
  odaibaParkMagazinePortalBlocks,
} from './odaibaParkMagazineMound';

const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;
const UNIT_BOX = geo.box(1, 1, 1);

/** 局部量體 → 世界姿態（roll 讓覆土斜坡沿坡面傾斜）。 */
function magazinePose(box: MagazineBox): PartPose {
  const frame = odaibaParkMagazineFrame();
  const [x, z] = magazinePoint(box.u, box.w);
  return {
    position: [x, box.y, z] as PartVec3,
    rotation: [0, frame.yaw + (box.yawOffset ?? 0), box.roll ?? 0] as PartVec3,
    scale: [box.size[0], box.size[1], box.size[2]] as PartVec3,
  };
}

/** 伊豆石砌石立面：砌縫底板 ＋ 逐塊砌石（兩種深淺交錯，砌縫是真的凹線）。 */
function facadeParts(): PartGroup[] {
  const blocks = odaibaParkMagazineFacadeBlocks();
  const dark = blocks.filter((_, index) => index % 2 === 0);
  const light = blocks.filter((_, index) => index % 2 === 1);
  return [
    part(UNIT_BOX, mat('#4E5154', { roughness: 0.99, flatShading: true }), magazinePose(odaibaParkMagazineFacadeBacking())),
    part(UNIT_BOX, mat('#8E9193', { roughness: 0.98, flatShading: true }), dark.map(magazinePose), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat('#A6A9AA', { roughness: 0.98, flatShading: true }), light.map(magazinePose), { castShadow: true, receiveShadow: true }),
  ];
}

/**
 * 一體成型的石砌拱門正面牆（左右門垛＋過樑的實心量體）與屋簷壓頂石。
 *
 * 灰色方盒本體已整組刪除：建築的量體就是這面石牆＋後方的實心綠草土丘。
 */
function bodyParts(): PartGroup[] {
  return [
    part(UNIT_BOX, mat('#7E817F', { roughness: 0.98, flatShading: true }),
      odaibaParkMagazinePortalBlocks().map(magazinePose), { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat('#B2B5B4', { roughness: 0.97, flatShading: true }),
      [magazinePose(odaibaParkMagazineCoping())], { castShadow: true }),
  ];
}

/** 深邃內凹的雙層拱圈石門洞：外圈在前、內圈退後，中央再壓一塊拱心石。 */
function archParts(): PartGroup[] {
  const frame = odaibaParkMagazineFrame();
  const [outer, inner] = odaibaParkMagazineArchRings();
  const ring = (radius: number, tube: number, w: number, color: string) => {
    const [x, z] = magazinePoint(0, w);
    return one(geo.torusArc(radius, tube, 8, 22, Math.PI), color, [x, outer.y, z],
      { roughness: 0.97, flatShading: true }, { rotation: [0, frame.yaw, 0] }, { castShadow: true });
  };
  const caveHeight = frame.openingTop - PLATEAU_Y;
  const [caveX, caveZ] = magazinePoint(0, frame.frontW + MAG.arch.innerRecess / 2);
  return [
    // 門洞裡的深色洞窟（讓拱圈看起來是深邃的洞，而不是貼在牆上的圓環）。
    one(geo.box(MAG.arch.innerRadius * 2, caveHeight, MAG.arch.innerRecess), '#2A2723',
      [caveX, PLATEAU_Y + caveHeight / 2, caveZ],
      { roughness: 0.99 }, { rotation: [0, frame.yaw, 0] }),
    ring(outer.radius, outer.tube, outer.w, '#B2B5B4'),
    ring(inner.radius, inner.tube, inner.w, '#9A9D9F'),
    part(UNIT_BOX, mat('#C0C3C2', { roughness: 0.96, flatShading: true }), magazinePose(odaibaParkMagazineKeystone()), { castShadow: true }),
  ];
}

/** 門額橫木的位置（門板上緣往內 3cm）。 */
function doorLintelPosition(): PartVec3 {
  const frame = odaibaParkMagazineFrame();
  const door = MAG.door;
  const [x, z] = magazinePoint(0, frame.doorW - door.thickness / 2 - 0.03);
  return [x, PLATEAU_Y + door.height - 0.04, z] as PartVec3;
}

/** 厚重深色木門板：逐片木板並排，門環是鐵件（深色金屬）。 */
function doorParts(): PartGroup[] {
  const frame = odaibaParkMagazineFrame();
  const door = MAG.door;
  return [
    part(UNIT_BOX, mat('#3B2A1E', { roughness: 0.95, flatShading: true }),
      odaibaParkMagazineDoorPlanks().map(magazinePose), { castShadow: true }),
    // 門額橫木：木門板上緣的收邊（不擋住拱圈）。
    one(geo.box(door.width + 0.06, 0.08, 0.05), '#26211C',
      doorLintelPosition(),
      { roughness: 0.9 }, { rotation: [0, frame.yaw, 0] }),
    ...odaibaParkMagazineDoorRings().map((ironRing) => one(
      geo.torus(ironRing.radius, ironRing.tube, 5, 14), '#2F3438',
      [ironRing.x, ironRing.y, ironRing.z],
      { roughness: 0.45, metalness: 0.7 },
      { rotation: [0, frame.yaw, 0] },
    )),
  ];
}

/** 石製通風口：石框 ＋ 深色內凹（拱圈上方左右各一道）。 */
function ventParts(): PartGroup[] {
  return odaibaParkMagazineVents().map((vent) => one(
    UNIT_BOX,
    vent.id.startsWith('vent-hole') ? '#2A2723' : '#B2B5B4',
    magazinePose(vent).position as PartVec3,
    { roughness: 0.98, flatShading: true },
    { rotation: magazinePose(vent).rotation, scale: magazinePose(vent).scale },
  ));
}

/**
 * 實心覆土綠草土丘：一顆壓扁的半球體（橢球），草坡從地面一路圓潤地收上丘頂。
 *
 * 舊版是三片 0.26m 厚的綠色斜板硬包在灰方盒外面（左、右、後各一片），
 * 從背面看破出巨大的三角形空洞、板邊還與牆體交錯；現在整個土丘就是一顆實心量體：
 * ・球心略高於砲台高台、下半顆沉進土裡，草丘與地面自然收邊（沒有懸空、沒有薄板）；
 * ・正面讓給石砌拱門牆，背面與兩側都是完整圓潤的草坡。
 */
function moundParts(): PartGroup[] {
  const mound = odaibaParkMagazineMound();
  return [
    one(
      geo.sphere(1, 26, 16),
      C.grass,
      [mound.center[0], mound.centerY, mound.center[1]],
      { roughness: 0.99, flatShading: true },
      { rotation: [0, mound.yaw, 0], scale: [...mound.radii] as PartVec3 },
      { castShadow: true, receiveShadow: true },
    ),
    // 丘頂的深色草皮：略微壓扁貼在球頂上，草丘看起來有層次（不與球面共面）。
    one(
      geo.sphere(1, 20, 10),
      C.grassDark,
      [mound.center[0], mound.centerY + mound.radii[1] * 0.52, mound.center[1]],
      { roughness: 0.99, flatShading: true },
      {
        rotation: [0, mound.yaw, 0],
        scale: [mound.radii[0] * 0.62, mound.radii[1] * 0.42, mound.radii[2] * 0.62] as PartVec3,
      },
      { receiveShadow: true },
    ),
  ];
}

/** 正面入口前的石砌前庭（踏面與門檻石）。 */
function apronParts(): PartGroup[] {
  return odaibaParkMagazineApron().map((apron) => one(
    UNIT_BOX,
    apron.id === 'apron' ? C.stoneLight : C.stoneDark,
    magazinePose(apron).position as PartVec3,
    { roughness: 0.98, flatShading: true },
    { rotation: magazinePose(apron).rotation, scale: magazinePose(apron).scale },
  ));
}

/** 火薬庫跡的全部幾何片段。 */
export function odaibaParkFortMagazineParts(): PartGroup[] {
  return [
    ...bodyParts(),
    ...facadeParts(),
    ...archParts(),
    ...doorParts(),
    ...ventParts(),
    ...apronParts(),
    ...moundParts(),
  ];
}
