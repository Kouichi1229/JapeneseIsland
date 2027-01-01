/**
 * 書寫山圓教寺「仁王山門 ＋ 懸空木柱舞台式摩尼殿」的純幾何片段。
 *
 * 兩個部位：
 * 1. 仁王山門：粗木柱、冠木橫樑、實心側壁與黑瓦山牆屋頂（沒有神社鳥居）。
 * 2. 摩尼殿：清水造懸空舞台——深棕木柱群縱橫交錯撐起木平台與圍欄，
 *    上方是重簷黑瓦歇山頂主殿（深紅木柱、暖黃透光木格窗、賽錢箱）。
 * 周圍環繞翠綠杉樹林。所有量體都是「同幾何＋同材質」的實例。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  ENGYOJI_CEDARS,
  ENGYOJI_CEDAR_STYLE,
  ENGYOJI_GATE,
  ENGYOJI_MANIDEN,
  ENGYOJI_STEPS,
} from '../../../data/world/engyojiLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { closedGableRoofParts, doubleEaveRoofParts } from './wafuRoofParts';

const GATE = ENGYOJI_GATE;
const HALL = ENGYOJI_MANIDEN;

/** 參道石階：三級實心石階，貼地疊起。 */
function approachStepsParts(): PartGroup[] {
  const steps = Array.from({ length: ENGYOJI_STEPS.count }, (_, index) => ({
    position: [0, ENGYOJI_STEPS.height * (index + 0.5), ENGYOJI_STEPS.startZ - index * ENGYOJI_STEPS.stepZ] as PartVec3,
    scale: [1 - index * 0.06, 1, 1] as PartVec3,
  }));
  return [
    part(geo.box(ENGYOJI_STEPS.width, ENGYOJI_STEPS.height, ENGYOJI_STEPS.stepZ * 1.6), mat(ENGYOJI_STEPS.color, { roughness: 0.98, flatShading: true }), steps, { receiveShadow: true }),
  ];
}

/** 仁王山門：兩根粗木柱撐起冠木與黑瓦山牆屋頂，兩側是實心木壁與仁王像。 */
function gateParts(): PartGroup[] {
  const posts = [-1, 1].map((side) => ({
    position: [side * GATE.halfWidth, GATE.postHeight / 2, GATE.z] as PartVec3,
  }));
  const walls = [-1, 1].map((side) => ({
    position: [side * (GATE.halfWidth - GATE.wallWidth / 2 + 0.02), GATE.wallHeight / 2, GATE.z] as PartVec3,
  }));
  const statues = [-1, 1].map((side) => ({
    position: [side * (GATE.halfWidth - GATE.wallWidth / 2 + 0.02), GATE.wallHeight + 0.12, GATE.z + 0.24] as PartVec3,
  }));
  return mergeParts(
    part(geo.box(GATE.postThickness, GATE.postHeight, GATE.postThickness), mat(GATE.woodDarkColor, { roughness: 0.94, flatShading: true }), posts, { castShadow: true }),
    part(geo.box(GATE.wallWidth, GATE.wallHeight, GATE.postThickness * 1.4), mat(GATE.woodColor, { roughness: 0.94, flatShading: true }), walls, { castShadow: true }),
    // 冠木與上方的小壁：山門的橫向木構。
    part(geo.box(GATE.roofSpanX * 0.92, 0.09, GATE.postThickness * 1.2), mat(GATE.woodColor, { roughness: 0.92, flatShading: true }), {
      position: [0, GATE.lintelY, GATE.z],
    }, { castShadow: true }),
    part(geo.box(GATE.roofSpanX * 0.8, 0.1, 0.06), mat(GATE.woodDarkColor, { roughness: 0.92 }), {
      position: [0, GATE.lintelY + 0.09, GATE.z],
    }),
    // 仁王像：簡化的深赭色守護像剪影（不含貼圖）。
    part(geo.box(0.16, 0.3, 0.14), mat(GATE.statueColor, { roughness: 0.95, flatShading: true }), statues),
    part(geo.sphere(0.075, 8, 6), mat(GATE.statueColor, { roughness: 0.95, flatShading: true }), statues.map((pose) => ({
      position: [pose.position[0], pose.position[1] + 0.21, pose.position[2]] as PartVec3,
    }))),
    // 山門屋頂：屋脊沿 X 方向，所以把封閉山牆屋頂轉 90°。
    transformParts(closedGableRoofParts({
      width: GATE.roofSpanZ,
      depth: GATE.roofSpanX,
      height: GATE.roofHeight,
      tileColor: GATE.roofColor,
      gableColor: GATE.gableColor,
      eave: 0.1,
      eaveZ: 0.08,
      thickness: 0.04,
    }), { position: [0, GATE.roofY, GATE.z], rotation: [0, Math.PI / 2, 0] }),
  );
}

/** 懸空舞台的木柱群與縱橫貫：清水造的縱橫交錯木構。 */
function stageStructureParts(): PartGroup[] {
  const pillars: PartPose[] = [];
  for (const x of HALL.pillarXs) {
    for (const z of HALL.pillarZs) {
      pillars.push({ position: [x, HALL.stageY / 2, z] as PartVec3 });
    }
  }
  const bracesX = HALL.braceYs.flatMap((y) => HALL.pillarZs.map((z) => ({
    position: [0, y, z] as PartVec3,
  })));
  const bracesZ = HALL.braceYs.flatMap((y) => HALL.pillarXs.map((x) => ({
    position: [x, y, HALL.z] as PartVec3,
    rotation: [0, Math.PI / 2, 0] as PartVec3,
  })));
  return mergeParts(
    part(geo.box(HALL.pillarThickness, HALL.stageY, HALL.pillarThickness), mat(HALL.woodColor, { roughness: 0.94, flatShading: true }), pillars, { castShadow: true }),
    part(geo.box(HALL.stageWidth * 0.96, 0.06, 0.07), mat(HALL.woodColor, { roughness: 0.92, flatShading: true }), bracesX),
    part(geo.box(HALL.stageDepth * 0.96, 0.06, 0.07), mat(HALL.woodColor, { roughness: 0.92, flatShading: true }), bracesZ),
  );
}

/** 懸空木平台與圍欄：平台板、欄柱與扶手。 */
function stageDeckParts(): PartGroup[] {
  const railY = HALL.stageY + HALL.railHeight;
  const deckTop = HALL.stageY + HALL.stageThickness / 2;
  const corners: PartPose[] = [];
  for (const x of [-HALL.stageWidth / 2 + 0.06, HALL.stageWidth / 2 - 0.06]) {
    for (const z of [HALL.z - HALL.stageDepth / 2 + 0.06, HALL.z + HALL.stageDepth / 2 - 0.06]) {
      corners.push({ position: [x, deckTop + HALL.railHeight / 2, z] as PartVec3 });
      corners.push({ position: [0, deckTop + HALL.railHeight / 2, z] as PartVec3, rotation: [0, 0, 0] as PartVec3 });
    }
  }
  const frontBack = [-1, 1].map((side) => ({
    position: [0, railY, HALL.z + side * (HALL.stageDepth / 2 - 0.06)] as PartVec3,
  }));
  const leftRight = [-1, 1].map((side) => ({
    position: [side * (HALL.stageWidth / 2 - 0.06), railY, HALL.z] as PartVec3,
  }));
  return mergeParts(
    part(geo.box(HALL.stageWidth, HALL.stageThickness, HALL.stageDepth), mat(HALL.woodColor, { roughness: 0.94, flatShading: true }), {
      position: [0, HALL.stageY, HALL.z],
    }, { castShadow: true, receiveShadow: true }),
    part(geo.box(HALL.railPostThickness, HALL.railHeight, HALL.railPostThickness), mat(HALL.woodColor, { roughness: 0.92, flatShading: true }), corners),
    part(geo.box(HALL.stageWidth - 0.06, 0.05, HALL.railPostThickness), mat(HALL.woodColor, { roughness: 0.92, flatShading: true }), frontBack),
    part(geo.box(HALL.stageDepth - 0.06, 0.05, HALL.railPostThickness), mat(HALL.woodColor, { roughness: 0.92, flatShading: true }), leftRight.map((pose) => ({
      ...pose,
      rotation: [0, Math.PI / 2, 0] as PartVec3,
    }))),
  );
}

/** 主殿：深紅木柱、白漆喰壁、暖黃透光木格窗、賽錢箱與重簷黑瓦歇山頂。 */
function hallParts({ night }: { night: boolean }): PartGroup[] {
  const deckTop = HALL.stageY + HALL.stageThickness / 2;
  const hallY = deckTop + HALL.hallHeight / 2;
  const pillars = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => ({
    position: [sideX * (HALL.hallWidth / 2 - 0.05), deckTop + HALL.hallHeight / 2, HALL.z + HALL.hallInsetZ + sideZ * (HALL.hallDepth / 2 - 0.05)] as PartVec3,
  })));
  const windowX = Array.from({ length: HALL.windowCount }, (_, index) => (
    -HALL.hallWidth / 2 + (HALL.hallWidth * (index + 0.5)) / HALL.windowCount
  ));
  const windows = windowX.map((x) => ({
    position: [x, deckTop + HALL.hallHeight * 0.58, HALL.z + HALL.hallInsetZ + HALL.hallDepth / 2 + 0.005] as PartVec3,
  }));
  const windowBars = windowX.flatMap((x) => [-0.055, 0, 0.055].map((offset) => ({
    position: [x + offset, deckTop + HALL.hallHeight * 0.58, HALL.z + HALL.hallInsetZ + HALL.hallDepth / 2 + 0.02] as PartVec3,
  })));
  return mergeParts(
    part(geo.box(HALL.hallWidth, HALL.hallHeight, HALL.hallDepth), mat(HALL.wallColor, { roughness: 0.92, flatShading: true }), {
      position: [0, hallY, HALL.z + HALL.hallInsetZ],
    }, { castShadow: true }),
    part(geo.box(0.08, HALL.hallHeight, 0.08), mat(HALL.pillarColor, { roughness: 0.88, flatShading: true }), pillars, { castShadow: true }),
    // 暖黃透光木格窗（夜裡發亮）。
    part(geo.box(HALL.hallWidth * 0.24, HALL.hallHeight * 0.34, 0.02), mat(HALL.windowColor, {
      roughness: 0.86,
      emissive: night ? '#FFB765' : '#3B2820',
      emissiveIntensity: night ? 1 : 0,
    }), windows),
    part(geo.box(0.016, HALL.hallHeight * 0.34, 0.02), mat(HALL.gableColor, { roughness: 0.9 }), windowBars),
    // 賽錢箱：舞台正前方的木箱。
    part(geo.box(HALL.saisenSize, HALL.saisenSize * 0.8, HALL.saisenSize * 0.7), mat(HALL.saisenColor, { roughness: 0.94, flatShading: true }), {
      position: [0, deckTop + HALL.saisenSize * 0.4, HALL.z + HALL.stageDepth / 2 - 0.22],
    }, { castShadow: true }),
    part(geo.box(HALL.saisenSize * 0.9, 0.04, HALL.saisenSize * 0.5), mat(HALL.gableColor, { roughness: 0.9 }), {
      position: [0, deckTop + HALL.saisenSize * 0.8 + 0.02, HALL.z + HALL.stageDepth / 2 - 0.22],
    }),
    // 重簷黑瓦歇山頂：下層寬飛簷、上層收分，前後山牆全部封閉。
    transformParts(doubleEaveRoofParts({
      width: HALL.roofWidth,
      depth: HALL.roofDepth,
      height: HALL.roofHeight,
      tileColor: HALL.roofColor,
      gableColor: HALL.gableColor,
      trimColor: HALL.trimColor,
      eave: 0.16,
    }), { position: [0, deckTop + HALL.hallHeight, HALL.z + HALL.hallInsetZ] }),
  );
}

/** 翠綠杉樹林：直挺樹幹 ＋ 兩層深綠樹冠。 */
function cedarParts(): PartGroup[] {
  const style = ENGYOJI_CEDAR_STYLE;
  const trunks: PartPose[] = [];
  const crowns: PartPose[] = [];
  const tips: PartPose[] = [];
  for (const cedar of ENGYOJI_CEDARS) {
    const scale = cedar.scale;
    trunks.push({
      position: [cedar.x, style.trunkHeight * scale / 2, cedar.z] as PartVec3,
      scale,
    });
    crowns.push({
      position: [cedar.x, (style.trunkHeight + style.crownHeight * 0.4) * scale, cedar.z] as PartVec3,
      scale,
    });
    tips.push({
      position: [cedar.x, (style.trunkHeight + style.crownHeight * 0.95) * scale, cedar.z] as PartVec3,
      scale,
    });
  }
  return mergeParts(
    part(geo.cylinder(0.055, 0.08, style.trunkHeight, 5), mat(style.trunkColor, { roughness: 0.95, flatShading: true }), trunks),
    part(geo.cone(0.34, style.crownHeight * 0.72, 7), mat(style.foliageColor, { roughness: 0.94, flatShading: true }), crowns, { castShadow: true }),
    part(geo.cone(0.22, style.crownHeight * 0.6, 7), mat(style.foliageLightColor, { roughness: 0.94, flatShading: true }), tips),
  );
}

/** 書寫山圓教寺的全部量體：石階參道、仁王山門、懸空摩尼殿與杉樹林。 */
export function engyojiTempleParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    approachStepsParts(),
    gateParts(),
    stageStructureParts(),
    stageDeckParts(),
    hallParts({ night }),
    cedarParts(),
  );
}
