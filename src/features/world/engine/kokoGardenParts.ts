/**
 * 好古園「池泉迴遊庭園」的純幾何片段（島台本地座標的原點在打卡點上）。
 *
 * 七個部位，全部貼地、零懸空：
 * 1. 曲水錦鯉池：數個咬合的水窪組成不規則水面，池畔圍一圈自然疊石。
 * 2. 踏腳汀步石（飛び石）與跨越曲水的弧形切石橋。
 * 3. 和風茶室數寄屋：柱網、礎石、桁條、障子與緣側坐榻全部由
 *    `kokoTeaHouseGrid` 推導，木條不會穿出白牆或屋頂（見 `kokoTeaHouseParts`）。
 * 4. 枯山水白砂紋（砂紋與景石）。
 * 5. 四季植栽：修剪圓潤的松樹、紅楓與青竹叢。
 * 6. 築地塀圍牆（牆頂壓黑瓦）。
 * 7. 庭園點景：竹製添水、石水鉢、六角笠石燈籠與低矮杜鵑花叢。
 * 所有重複元件都共用同一份幾何與材質，由 `DistrictInstancedBatch` 合成 InstancedMesh。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  KOKO_DRY_GARDEN,
  KOKO_GARDEN_FLORA,
  KOKO_GARDEN_POND,
  KOKO_GARDEN_WALL,
} from '../../../data/world/himejiLayout';
import {
  geo,
  mat,
  mergeParts,
  part,
  transformParts,
  type PartGroup,
  type PartPose,
  type PartVec3,
} from './districtParts';
import { districtGroundParts } from './districtStructureParts';
import { pineTreeParts, sakuraTreeParts, stoneLanternParts } from './districtNatureParts';
import { kokoTeaHouseParts } from './kokoTeaHouseParts';
import {
  azaleaBushParts,
  hexLanternParts,
  shishiOdoshiParts,
  stoneArchBridgeParts,
  waterBasinParts,
} from './kokoGardenDetailParts';

const POND = KOKO_GARDEN_POND;

/** 池水：不規則曲水（數個咬合水窪）、岸邊疊石與紅白錦鯉。 */
function pondParts(): PartGroup[] {
  const water = POND.lumps.map((lump) => ({
    position: [lump.x, POND.waterY, lump.z] as PartVec3,
    rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    scale: [lump.radius, lump.radius, 1] as PartVec3,
  }));
  const basin = POND.lumps.map((lump) => ({
    position: [lump.x, POND.waterY - 0.012, lump.z] as PartVec3,
    rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    scale: [lump.radius * 1.08, lump.radius * 1.08, 1] as PartVec3,
  }));
  const edgeRocks = POND.lumps.flatMap((lump, lumpIndex) => Array.from({ length: 7 }, (_, index) => {
    const angle = (index / 7) * Math.PI * 2 + lumpIndex * 0.6;
    return {
      position: [lump.x + Math.cos(angle) * lump.radius * 1.02, 0.09, lump.z + Math.sin(angle) * lump.radius * 1.02] as PartVec3,
      rotation: [0, angle, 0] as PartVec3,
      scale: 0.8 + (index % 3) * 0.18,
    };
  }));
  // 錦鯉只露出背部一線：細長魚身貼著水面，尾巴朝後擺開，不再是一顆顆漂浮紅方塊。
  const koiBodies = POND.koi.map((fish) => ({
    position: [fish.x, POND.waterY + 0.012, fish.z] as PartVec3,
    rotation: [0, fish.yaw, 0] as PartVec3,
    scale: [0.5, 0.3, 1.15] as PartVec3,
    color: fish.color,
  }));
  const koiTails = POND.koi.map((fish) => ({
    position: [fish.x - Math.sin(fish.yaw) * 0.16, POND.waterY + 0.008, fish.z - Math.cos(fish.yaw) * 0.16] as PartVec3,
    rotation: [Math.PI / 2, fish.yaw, 0] as PartVec3,
    scale: [0.7, 0.9, 0.7] as PartVec3,
    color: fish.color,
  }));
  return mergeParts(
    part(geo.circle(1, 20), mat(POND.deepColor, { roughness: 0.5 }), basin),
    part(geo.circle(1, 20), mat(POND.waterColor, { roughness: 0.16, metalness: 0.22 }), water, { receiveShadow: true }),
    part(geo.dodecahedron(0.13, 0), mat('#9E978A', { roughness: 0.98, flatShading: true }), edgeRocks),
    part(geo.sphere(0.1, 8, 6), mat('#ffffff', { roughness: 0.6 }), koiBodies as PartPose[]),
    part(geo.cone(0.05, 0.1, 4), mat('#ffffff', { roughness: 0.6 }), koiTails as PartPose[]),
  );
}

/** 踏腳汀步石（飛び石）：成串橫跨曲水窄段，每顆都貼地。 */
function steppingParts(): PartGroup[] {
  const stones = POND.steppingStones.map((stone) => ({
    position: [stone.x, 0.05, stone.z] as PartVec3,
    rotation: [0, stone.yaw, 0] as PartVec3,
    scale: [1, 1, 0.82] as PartVec3,
  }));
  return mergeParts(
    part(geo.cylinder(0.21, 0.23, 0.09, 7), mat('#B3AA99', { roughness: 0.96, flatShading: true }), stones, { receiveShadow: true }),
    stoneArchBridgeParts(),
  );
}

/** 築地塀：後方與左右各一道，牆頂壓黑瓦。 */
function wallParts(): PartGroup[] {
  const bodies = KOKO_GARDEN_WALL.sections.map((section) => ({
    position: [section.x, KOKO_GARDEN_WALL.height / 2, section.z] as PartVec3,
    rotation: [0, section.yaw, 0] as PartVec3,
    scale: [section.length, 1, 1] as PartVec3,
  }));
  const caps = KOKO_GARDEN_WALL.sections.map((section) => ({
    position: [section.x, KOKO_GARDEN_WALL.height + 0.035, section.z] as PartVec3,
    rotation: [0, section.yaw, 0] as PartVec3,
    scale: [section.length + 0.1, 1, 1] as PartVec3,
  }));
  return mergeParts(
    part(geo.box(1, KOKO_GARDEN_WALL.height, KOKO_GARDEN_WALL.thickness), mat(KOKO_GARDEN_WALL.wallColor, { roughness: 0.94, flatShading: true }), bodies, { receiveShadow: true }),
    part(geo.box(1, 0.07, KOKO_GARDEN_WALL.thickness + 0.1), mat(KOKO_GARDEN_WALL.capColor, { roughness: 0.86, flatShading: true }), caps),
  );
}

/** 枯山水白砂紋與景石。 */
function dryGardenParts(): PartGroup[] {
  const garden = KOKO_DRY_GARDEN;
  const rakes = Array.from({ length: garden.rakeCount }, (_, index) => ({
    position: [garden.x, 0.062, garden.z - garden.depth / 2 + (garden.depth * (index + 1)) / (garden.rakeCount + 1)] as PartVec3,
  }));
  return mergeParts(
    part(geo.box(garden.width, 0.06, garden.depth), mat(garden.sandColor, { roughness: 1 }), {
      position: [garden.x, 0.03, garden.z],
    }, { receiveShadow: true }),
    part(geo.box(garden.width * 0.86, 0.008, 0.03), mat(garden.rakeColor, { roughness: 1 }), rakes),
    part(geo.dodecahedron(0.16, 0), mat('#8D887E', { roughness: 0.98, flatShading: true }), garden.rocks.map((rock) => ({
      position: [rock.x, 0.12, rock.z] as PartVec3,
      scale: rock.scale,
    }))),
  );
}

/** 四季植栽：圓冠松樹、紅楓、青竹叢與石燈籠。 */
function floraParts({ night }: { night: boolean }): PartGroup[] {
  const flora = KOKO_GARDEN_FLORA;
  const bamboo = flora.bamboo;
  const stalks = Array.from({ length: bamboo.stalks }, (_, index) => {
    const angle = (index / bamboo.stalks) * Math.PI * 2;
    return {
      position: [bamboo.x + Math.cos(angle) * 0.14, bamboo.height / 2, bamboo.z + Math.sin(angle) * 0.14] as PartVec3,
      rotation: [Math.cos(angle) * 0.06, 0, Math.sin(angle) * 0.06] as PartVec3,
    };
  });
  const leaves = Array.from({ length: bamboo.stalks }, (_, index) => {
    const angle = (index / bamboo.stalks) * Math.PI * 2;
    return {
      position: [bamboo.x + Math.cos(angle) * 0.22, bamboo.height * 0.82, bamboo.z + Math.sin(angle) * 0.22] as PartVec3,
      rotation: [0, angle, 0.2] as PartVec3,
    };
  });
  return mergeParts(
    ...flora.pines.map((pine) => transformParts(pineTreeParts(), { position: [pine.x, 0, pine.z], scale: pine.scale })),
    ...flora.maples.map((maple) => transformParts(sakuraTreeParts({ color: flora.mapleColor }), { position: [maple.x, 0, maple.z], scale: maple.scale })),
    part(geo.cylinder(0.018, 0.022, bamboo.height, 4), mat(bamboo.color, { roughness: 0.9, flatShading: true }), stalks, { castShadow: true }),
    part(geo.cone(0.16, 0.34, 5), mat('#8CB45E', { roughness: 0.92, flatShading: true }), leaves),
    ...flora.lanterns.map((lantern) => transformParts(stoneLanternParts({ night }), { position: [lantern.x, 0, lantern.z], scale: lantern.scale })),
  );
}

export function kokoGardenParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    districtGroundParts({ radius: 2.5, tone: '#CFC7B0' }),
    pondParts(),
    steppingParts(),
    kokoTeaHouseParts({ night }),
    dryGardenParts(),
    wallParts(),
    floraParts({ night }),
    // 江戶池泉回遊庭園點景。
    shishiOdoshiParts(),
    waterBasinParts(),
    hexLanternParts({ night }),
    azaleaBushParts(),
  );
}
