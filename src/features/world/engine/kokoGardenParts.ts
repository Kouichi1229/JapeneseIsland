/**
 * 好古園「池泉迴遊庭園」的純幾何片段（島台本地座標的原點在打卡點上）。
 *
 * 六個部位，全部貼地、零懸空：
 * 1. 曲水錦鯉池：數個咬合的水窪組成不規則水面，池畔圍一圈自然疊石。
 * 2. 踏腳汀步石（飛び石）與石造太鼓橋。
 * 3. 和風茶室數寄屋：木造緣側、榻榻米、木格柵拉門與黑瓦屋頂。
 * 4. 枯山水白砂紋（砂紋與景石）。
 * 5. 四季植栽：修剪圓潤的松樹、紅楓、青竹叢與石燈籠。
 * 6. 築地塀圍牆（牆頂壓黑瓦）。
 * 所有重複元件都共用同一份幾何與材質，由 `DistrictInstancedBatch` 合成 InstancedMesh。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  KOKO_DRY_GARDEN,
  KOKO_GARDEN_FLORA,
  KOKO_GARDEN_POND,
  KOKO_GARDEN_WALL,
  KOKO_TEA_HOUSE,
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
import { districtGroundParts, gableRoofParts } from './districtStructureParts';
import { pineTreeParts, sakuraTreeParts, stoneLanternParts } from './districtNatureParts';

const POND = KOKO_GARDEN_POND;
const HOUSE = KOKO_TEA_HOUSE;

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
  const koiBodies = POND.koi.map((fish) => ({
    position: [fish.x, POND.waterY + 0.03, fish.z] as PartVec3,
    rotation: [0, fish.yaw, 0] as PartVec3,
    scale: [0.9, 0.52, 1.5] as PartVec3,
    color: fish.color,
  }));
  const koiTails = POND.koi.map((fish) => ({
    position: [fish.x - Math.sin(fish.yaw) * 0.13, POND.waterY + 0.03, fish.z - Math.cos(fish.yaw) * 0.13] as PartVec3,
    rotation: [0, fish.yaw, Math.PI / 2] as PartVec3,
    color: fish.color,
  }));
  return mergeParts(
    part(geo.circle(1, 20), mat(POND.deepColor, { roughness: 0.5 }), basin),
    part(geo.circle(1, 20), mat(POND.waterColor, { roughness: 0.16, metalness: 0.22 }), water, { receiveShadow: true }),
    part(geo.dodecahedron(0.13, 0), mat('#9E978A', { roughness: 0.98, flatShading: true }), edgeRocks),
    part(geo.sphere(0.1, 8, 6), mat('#ffffff', { roughness: 0.6 }), koiBodies as PartPose[]),
    part(geo.cone(0.05, 0.12, 4), mat('#ffffff', { roughness: 0.6 }), koiTails as PartPose[]),
  );
}

/** 踏腳汀步石與石造太鼓橋。 */
function steppingParts(): PartGroup[] {
  const stones = POND.steppingStones.map((stone) => ({
    position: [stone.x, 0.05, stone.z] as PartVec3,
    rotation: [0, stone.yaw, 0] as PartVec3,
    scale: [1, 1, 0.82] as PartVec3,
  }));
  const bridge = POND.drumBridge;
  const segments = 5;
  const deck: PartPose[] = Array.from({ length: segments }, (_, index) => {
    const t = (index + 0.5) / segments;
    const z = bridge.z - bridge.halfLength + bridge.halfLength * 2 * t;
    const y = 0.08 + Math.sin(t * Math.PI) * bridge.riseY;
    const tilt = -Math.cos(t * Math.PI) * bridge.riseY * Math.PI / bridge.halfLength * 0.16;
    return {
      position: [bridge.x, y, z] as PartVec3,
      rotation: [tilt, bridge.yaw, 0] as PartVec3,
    };
  });
  const posts = [-1, 1].flatMap((side) => [
    { position: [bridge.x + side * bridge.halfWidth, 0.16, bridge.z - bridge.halfLength * 0.7] as PartVec3 },
    { position: [bridge.x + side * bridge.halfWidth, 0.16, bridge.z + bridge.halfLength * 0.7] as PartVec3 },
  ]);
  return mergeParts(
    part(geo.cylinder(0.21, 0.23, 0.09, 7), mat('#B3AA99', { roughness: 0.96, flatShading: true }), stones, { receiveShadow: true }),
    part(geo.box(bridge.halfWidth * 2, 0.07, bridge.halfLength * 2 / segments * 1.1), mat('#C9C1B2', { roughness: 0.95, flatShading: true }), deck, { castShadow: true }),
    part(geo.box(0.06, 0.3, 0.06), mat('#8D887E', { roughness: 0.96, flatShading: true }), posts),
    part(geo.box(0.04, 0.04, bridge.halfLength * 1.5), mat('#5A3E28', { roughness: 0.9 }), [-1, 1].map((side) => ({
      position: [bridge.x + side * bridge.halfWidth, 0.34, bridge.z] as PartVec3,
      rotation: [0, bridge.yaw, 0] as PartVec3,
    }))),
  );
}

/** 和風茶室數寄屋：緣側、榻榻米、木格柵拉門與黑瓦屋頂，全部坐在地面上。 */
function teaHouseParts({ night }: { night: boolean }): PartGroup[] {
  const cos = Math.cos(HOUSE.yaw);
  const sin = Math.sin(HOUSE.yaw);
  const place = (x: number, y: number, z: number, extra: Omit<PartPose, 'position'> = {}): PartPose => ({
    position: [HOUSE.x + cos * x - sin * z, y, HOUSE.z + sin * x + cos * z] as PartVec3,
    rotation: [0, HOUSE.yaw, 0] as PartVec3,
    ...extra,
  });
  const halfW = HOUSE.width / 2;
  const halfD = HOUSE.depth / 2;
  const posts = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => place(
    sideX * (halfW + HOUSE.engawa * 0.7),
    0.1 + HOUSE.deckHeight + HOUSE.postHeight / 2,
    sideZ * (halfD + HOUSE.engawa * 0.7),
  )));
  const lattice = Array.from({ length: HOUSE.latticeCount }, (_, index) => place(
    -halfW + (HOUSE.width * (index + 0.6)) / (HOUSE.latticeCount + 0.2),
    0.1 + HOUSE.deckHeight + HOUSE.wallHeight / 2,
    halfD + 0.015,
  ));
  const lit = night ? '#FFE9C4' : HOUSE.latticeColor;
  return mergeParts(
    part(geo.box(HOUSE.width + HOUSE.engawa * 2, HOUSE.deckHeight, HOUSE.depth + HOUSE.engawa * 2), mat(HOUSE.woodColor, { roughness: 0.94, flatShading: true }), [
      place(0, 0.1 + HOUSE.deckHeight / 2, 0),
    ], { receiveShadow: true }),
    part(geo.box(HOUSE.width, 0.04, HOUSE.depth), mat(HOUSE.tatamiColor, { roughness: 0.92 }), [
      place(0, 0.1 + HOUSE.deckHeight + 0.02, 0),
    ]),
    part(geo.box(0.07, HOUSE.postHeight, 0.07), mat(HOUSE.woodDarkColor, { roughness: 0.92, flatShading: true }), posts, { castShadow: true }),
    part(geo.box(HOUSE.width, HOUSE.wallHeight, HOUSE.depth), mat(HOUSE.wallColor, { roughness: 0.92, flatShading: true }), [
      place(0, 0.1 + HOUSE.deckHeight + HOUSE.wallHeight / 2 + 0.02, 0),
    ], { castShadow: true }),
    // 正面木格柵拉門：直櫺一路排開，夜裡透出暖光。
    part(geo.box(0.035, HOUSE.wallHeight * 0.78, 0.03), mat(lit, {
      roughness: 0.9,
      emissive: night ? '#FFB765' : '#000000',
      emissiveIntensity: night ? 0.9 : 0,
    }), lattice),
    part(geo.box(HOUSE.width * 0.92, 0.035, 0.03), mat(lit, {
      roughness: 0.9,
      emissive: night ? '#FFB765' : '#000000',
      emissiveIntensity: night ? 0.9 : 0,
    }), [place(0, 0.1 + HOUSE.deckHeight + HOUSE.wallHeight * 0.72, halfD + 0.03)]),
    transformParts(gableRoofParts({ width: HOUSE.width + 0.5, depth: HOUSE.depth + 0.52, height: HOUSE.roofHeight, color: HOUSE.roofColor }), {
      position: [HOUSE.x, 0.1 + HOUSE.deckHeight + HOUSE.postHeight + 0.16, HOUSE.z],
      rotation: [0, HOUSE.yaw, 0],
    }),
    transformParts(gableRoofParts({ width: HOUSE.width + 0.34, depth: HOUSE.depth + 0.38, height: HOUSE.roofHeight * 0.72, color: HOUSE.roofRidgeColor }), {
      position: [HOUSE.x, 0.1 + HOUSE.deckHeight + HOUSE.postHeight + 0.34, HOUSE.z],
      rotation: [0, HOUSE.yaw, 0],
    }),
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
    teaHouseParts({ night }),
    dryGardenParts(),
    wallParts(),
    floraParts({ night }),
  );
}
