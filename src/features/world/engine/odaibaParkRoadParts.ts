/**
 * 御台場沙盒「全區路網與地形輪廓」的純幾何片段（禁 three／React）。
 *
 * 內容：雙色石磚海濱主幹道（含黃色導盲磚）、南側外環道路與兩座商場的地基廣場、
 * ゆりかもめ高架軌道廊道（混凝土橋墩＋軌道床＋鋼軌＋導牆）、
 * 包住跨海木橋的石砌防波堤（砌石胸牆＋堤腳拋石）、
 * 台場公園砲台半島後緣的石砌胸牆（實體邊界），以及西北海面的彩虹大橋遠景。
 * 所有座標與尺寸都讀 `data/world/odaibaParkRoads` 與 `features/world/engine/odaibaParkRoads`。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_BREAKWATER as BREAKWATER,
  ODAIBA_PARK_FORT_PARAPET as PARAPET,
  ODAIBA_PARK_MONORAIL as MONORAIL,
  ODAIBA_PARK_RAINBOW as RAINBOW,
  ODAIBA_PARK_RING_ROAD as RING,
  ODAIBA_PARK_SKYLINE as SKYLINE,
  ODAIBA_PARK_ROAD_LAYER as LAYER,
  ODAIBA_PARK_TRUNK as TRUNK,
} from '../../../data/world/odaibaParkRoads';
import { geo, mat, part, singlePart, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import {
  breakwaterParts,
  fortParapetBlocks,
  mallYards,
  monorailDeckSegments,
  monorailPiers,
  rainbowBridge,
  skylineBlocks,
  trunkBeds,
  trunkBricks,
  trunkTactileStrips,
} from './odaibaParkRoads';

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;
const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);

type Point3 = { x: number; y: number; z: number };

/** 兩點之間的箱體（長軸沿本地 +Z）：主纜、吊索與斜撐共用。 */
function betweenBox(a: Point3, b: Point3, width: number, height: number): PartPose {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  const horizontal = Math.hypot(dx, dz);
  return {
    position: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2] as PartVec3,
    rotation: [-Math.atan2(dy, horizontal), Math.atan2(dx, dz), 0] as PartVec3,
    scale: [width, height, Math.hypot(horizontal, dy)] as PartVec3,
  };
}

/** ① 雙色石磚海濱主幹道：路基、交錯砌法的石磚與黃色導盲磚。 */
function trunkParts(): PartGroup[] {
  const bricks = trunkBricks();
  const body = (colorIndex: 0 | 1) => bricks
    .filter((brick) => brick.colorIndex === colorIndex)
    .map((brick) => ({
      geometry: geo.box(brick.width, 0.016, brick.depth),
      color: colorIndex === 0 ? TRUNK.colors.brickA : TRUNK.colors.brickB,
      position: [brick.x, GROUND_Y + LAYER.brick, brick.z] as PartVec3,
    }));
  return [
    part(UNIT_BOX, mat(TRUNK.colors.bed, { roughness: 0.98 }), trunkBeds().map((bed) => ({
      position: [(bed.minX + bed.maxX) / 2, GROUND_Y + LAYER.base, (bed.minZ + bed.maxZ) / 2] as PartVec3,
      scale: [bed.maxX - bed.minX, 0.04, bed.maxZ - bed.minZ] as PartVec3,
    })), { receiveShadow: true }),
    ...[0, 1].map((side) => {
      const entries = body(side as 0 | 1);
      return part(entries[0].geometry, mat(entries[0].color, { roughness: 0.95, flatShading: true }), entries.map((entry) => ({
        position: entry.position,
      })), { receiveShadow: true });
    }),
    part(UNIT_BOX, mat(TRUNK.colors.tactile, { roughness: 0.9 }), trunkTactileStrips().map((strip) => ({
      position: [(strip.minX + strip.maxX) / 2, GROUND_Y + LAYER.tactile, strip.z] as PartVec3,
      scale: [strip.maxX - strip.minX, 0.016, strip.width] as PartVec3,
    })), { receiveShadow: true }),
  ];
}

/** ② 南側外環道路（海濱大道）路基與兩座商場的地基廣場。 */
function ringAndYardParts(): PartGroup[] {
  const length = RING.toX - RING.fromX;
  const centerX = (RING.fromX + RING.toX) / 2;
  return [
    singlePart(geo.box(length, 0.02, RING.width), mat(RING.colors.asphalt, { roughness: 0.97 }), [
      centerX,
      GROUND_Y + LAYER.roadbed,
      RING.z,
    ] as PartVec3, {}, { receiveShadow: true }),
    part(UNIT_BOX, mat(RING.colors.edge, { roughness: 0.9 }), [-1, 1].map((side) => ({
      position: [centerX, GROUND_Y + LAYER.roadbed + 0.012, RING.z + side * (RING.width / 2 - 0.1)] as PartVec3,
      scale: [length, 0.012, 0.1] as PartVec3,
    }))),
    part(UNIT_BOX, mat(C.stoneLight, { roughness: 0.96 }), mallYards().map((yard) => ({
      position: [yard.x, GROUND_Y + 0.016, yard.z] as PartVec3,
      scale: [yard.width, 0.032, yard.depth] as PartVec3,
    })), { receiveShadow: true }),
    part(UNIT_BOX, mat(C.stone, { roughness: 0.96, flatShading: true }), mallYards().map((yard) => ({
      position: [yard.x, GROUND_Y + 0.036, yard.minZ + 0.09] as PartVec3,
      scale: [yard.width, 0.072, 0.18] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** ③ ゆりかもめ高架軌道廊道：混凝土橋墩、柱頂橫樑、軌道床、鋼軌與導牆。 */
function monorailParts(): PartGroup[] {
  const piers = monorailPiers();
  const segments = monorailDeckSegments();
  const deckY = MONORAIL.deckY;
  const railZ = MONORAIL.railGauge / 2;
  const railLength = MONORAIL.toX - MONORAIL.fromX;
  const centerX = (MONORAIL.fromX + MONORAIL.toX) / 2;
  return [
    part(UNIT_CYLINDER, mat(MONORAIL.colors.concrete, { roughness: 0.93, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierRadius, pier.topY - pier.baseY, MONORAIL.pierRadius] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_BOX, mat(MONORAIL.colors.concreteDark, { roughness: 0.94, flatShading: true }), piers.map((pier) => ({
      position: [pier.x, pier.topY + MONORAIL.pierCapHeight / 2, pier.z] as PartVec3,
      scale: [MONORAIL.pierCapWidth, MONORAIL.pierCapHeight, 0.8] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(1, 1, 1), mat(MONORAIL.colors.bed, { roughness: 0.95, flatShading: true }), segments.map((segment) => ({
      position: [segment.x, deckY - MONORAIL.deckThickness / 2, segment.z] as PartVec3,
      scale: [MONORAIL.deckWidth, MONORAIL.deckThickness, segment.length] as PartVec3,
    })), { castShadow: true, receiveShadow: true }),
    // 兩條鋼軌：貫穿整條高架軌道（不分段，減少繪製物件）。
    part(UNIT_BOX, mat(MONORAIL.colors.rail, { roughness: 0.4, metalness: 0.55 }), [-1, 1].map((side) => ({
      position: [centerX, deckY + MONORAIL.railHeight / 2, MONORAIL.z + side * railZ] as PartVec3,
      scale: [railLength, MONORAIL.railHeight, 0.14] as PartVec3,
    }))),
    // 兩側導牆：高架橋邊緣的實體護牆。
    part(UNIT_BOX, mat(MONORAIL.colors.parapet, { roughness: 0.94, flatShading: true }), [-1, 1].map((side) => ({
      position: [centerX, deckY + MONORAIL.parapetHeight / 2, MONORAIL.z + side * (MONORAIL.deckWidth / 2 - MONORAIL.parapetThickness / 2)] as PartVec3,
      scale: [railLength, MONORAIL.parapetHeight, MONORAIL.parapetThickness] as PartVec3,
    })), { castShadow: true }),
  ];
}

/** ④ 石砌防波堤陸橋：兩側砌石胸牆、壓頂石與堤腳拋石（橋面本身仍由木棧橋提供）。 */
function breakwaterGeomParts(): PartGroup[] {
  const breakwater = breakwaterParts();
  const midY = ODAIBA_PARK_SURFACE.ground + (ODAIBA_PARK_SURFACE.terrace - ODAIBA_PARK_SURFACE.ground) / 2;
  return [
    part(geo.box(BREAKWATER.block.length - 0.04, BREAKWATER.parapetHeight, BREAKWATER.parapetThickness),
      mat(BREAKWATER.colors.stone, { roughness: 0.98, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, block.y + BREAKWATER.parapetHeight / 2, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true, receiveShadow: true }),
    part(geo.box(BREAKWATER.block.length + 0.04, 0.1, BREAKWATER.parapetThickness + 0.08),
      mat(BREAKWATER.colors.stoneLight, { roughness: 0.97, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, block.y + BREAKWATER.parapetHeight + 0.05, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true }),
    part(geo.dodecahedron(BREAKWATER.riprap.radius, 0),
      mat(BREAKWATER.colors.riprap, { roughness: 0.99, flatShading: true }),
      breakwater.riprap.map((stone, index) => ({
        position: [stone.x, stone.y, stone.z] as PartVec3,
        scale: [1, 0.72 + (index % 3) * 0.08, 0.88] as PartVec3,
        rotation: [0, index * 0.9, 0] as PartVec3,
      })), { castShadow: true }),
    // 堤身肩部的砌石（貼在木橋兩側下方，看得出是石砌防波堤而不是空橋）。
    part(UNIT_BOX, mat(BREAKWATER.colors.stoneDark, { roughness: 0.99, flatShading: true }),
      breakwater.parapets.map((block) => ({
        position: [block.x, midY, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
        scale: [0.9, midY * 1.6, 0.5] as PartVec3,
      }))),
  ];
}

/** ⑤ 台場公園砲台半島後緣的石砌胸牆（唯一的陸路豁口在石階方向）。 */
function fortParapetParts(): PartGroup[] {
  const blocks = fortParapetBlocks();
  const baseY = ODAIBA_PARK_SURFACE.terrace;
  return [
    part(geo.box(PARAPET.blockLength - 0.03, PARAPET.height, PARAPET.thickness),
      mat(PARAPET.colors.stone, { roughness: 0.98, flatShading: true }),
      blocks.map((block) => ({
        position: [block.x, baseY + PARAPET.height / 2, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true, receiveShadow: true }),
    part(geo.box(PARAPET.blockLength + 0.03, 0.09, PARAPET.thickness + 0.08),
      mat(PARAPET.colors.cap, { roughness: 0.97, flatShading: true }),
      blocks.map((block) => ({
        position: [block.x, baseY + PARAPET.height + 0.04, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
      })), { castShadow: true }),
    part(UNIT_BOX, mat(PARAPET.colors.stoneDark, { roughness: 0.99, flatShading: true }),
      blocks.map((block) => ({
        position: [block.x, baseY - 0.18, block.z] as PartVec3,
        rotation: [0, block.yaw, 0] as PartVec3,
        scale: [PARAPET.blockLength, 0.4, PARAPET.thickness + 0.1] as PartVec3,
      }))),
  ];
}

/** ⑥ 彩虹大橋遠景：橋面、橋塔、主纜、吊索與橋墩（整座橫跨西北側海面）。 */
function rainbowParts(): PartGroup[] {
  const bridge = rainbowBridge();
  const segments = 18;
  const decks: PartPose[] = [];
  for (let index = 0; index < segments; index += 1) {
    const t = (index + 0.5) / segments;
    decks.push({
      position: [bridge.from[0] + (bridge.to[0] - bridge.from[0]) * t, RAINBOW.deckY, bridge.from[1] + (bridge.to[1] - bridge.from[1]) * t] as PartVec3,
      rotation: [0, bridge.yaw, 0] as PartVec3,
      scale: [RAINBOW.deckWidth, RAINBOW.deckThickness, bridge.length / segments + 0.05] as PartVec3,
    });
  }
  const towers = bridge.towers.flatMap((tower) => [-1, 1].map((side) => ({
    position: [
      tower.x - Math.sin(bridge.yaw) * side * (RAINBOW.towerBeamWidth / 2 - RAINBOW.towerRadius),
      RAINBOW.deckY + RAINBOW.towerHeight / 2,
      tower.z - Math.cos(bridge.yaw) * side * (RAINBOW.towerBeamWidth / 2 - RAINBOW.towerRadius),
    ] as PartVec3,
    scale: [RAINBOW.towerRadius, RAINBOW.towerHeight, RAINBOW.towerRadius] as PartVec3,
  })));
  const beams = bridge.towers.map((tower) => ({
    position: [tower.x, tower.topY - 0.6, tower.z] as PartVec3,
    rotation: [0, bridge.yaw, 0] as PartVec3,
    scale: [RAINBOW.towerBeamWidth + 0.6, RAINBOW.towerBeamHeight, 0.7] as PartVec3,
  }));
  const cables = bridge.cables.slice(1).map((point, index) => {
    const previous = bridge.cables[index];
    return betweenBox(
      { x: previous.x, y: previous.y, z: previous.z },
      { x: point.x, y: point.y, z: point.z },
      0.22,
      0.22,
    );
  });
  const hangers = bridge.hangers.map((hanger) => betweenBox(
    { x: hanger.x, y: hanger.topY, z: hanger.z },
    { x: hanger.x, y: hanger.bottomY, z: hanger.z },
    0.08,
    0.08,
  ));
  const piers = [
    ...bridge.towers.map((tower) => ({
      position: [tower.x, RAINBOW.deckY / 2, tower.z] as PartVec3,
      scale: [RAINBOW.towerBeamWidth * 0.5, RAINBOW.deckY, RAINBOW.deckWidth * 0.8] as PartVec3,
    })),
    ...bridge.piers.map((pier) => ({
      position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
      scale: [RAINBOW.pierRadius, pier.topY - pier.baseY, RAINBOW.pierRadius] as PartVec3,
    })),
  ];
  return [
    part(UNIT_BOX, mat(RAINBOW.colors.deck, { roughness: 0.92, flatShading: true }), decks, { castShadow: true }),
    part(UNIT_BOX, mat(RAINBOW.colors.deckDark, { roughness: 0.94 }), decks.map((pose) => ({
      ...pose,
      position: [(pose.position as PartVec3)[0], RAINBOW.deckY - RAINBOW.deckThickness, (pose.position as PartVec3)[2]] as PartVec3,
      scale: [RAINBOW.deckWidth - 0.5, 0.16, (pose.scale as PartVec3)[2]] as PartVec3,
    }))),
    part(UNIT_CYLINDER, mat(RAINBOW.colors.tower, { roughness: 0.7, metalness: 0.25, flatShading: true }), towers, { castShadow: true }),
    part(UNIT_BOX, mat(RAINBOW.colors.towerShadow, { roughness: 0.75 }), beams),
    part(UNIT_BOX, mat(RAINBOW.colors.cable, { roughness: 0.5, metalness: 0.4 }), cables),
    part(UNIT_BOX, mat(RAINBOW.colors.cable, { roughness: 0.5, metalness: 0.4 }), hangers),
    part(UNIT_BOX, mat(RAINBOW.colors.pier, { roughness: 0.95, flatShading: true }), piers),
    // 塔頂航空障礙燈：夜景一眼就認得出是彩虹大橋。
    part(UNIT_BOX, mat('#E2554F', { emissive: '#E2554F', emissiveIntensity: 0.8, toneMapped: false }),
      bridge.towers.map((tower) => ({
        position: [tower.x, tower.topY + 0.2, tower.z] as PartVec3,
        scale: [0.5, 0.28, 0.5] as PartVec3,
      }))),
  ];
}

/** 遠岸城市高樓剪影：低飽和量體與少量窗光，坐在海霧與彩虹大橋之間。 */
function skylineParts(): PartGroup[] {
  const blocks = skylineBlocks();
  return [
    part(UNIT_BOX, mat(SKYLINE.colors.far, { roughness: 0.98, flatShading: true }), blocks.map((block) => ({
      position: [block.x, (block.baseY + block.topY) / 2, SKYLINE.z] as PartVec3,
      scale: [block.width, block.height, block.depth] as PartVec3,
    })), { receiveShadow: false }),
    // 量體正面的一條窗光帶：每三棟亮一棟，夜景天際線有節奏。
    part(UNIT_BOX, mat(SKYLINE.colors.near, { roughness: 0.9 }), blocks.map((block) => ({
      position: [block.x, block.topY - block.height * 0.2, SKYLINE.z - block.depth / 2 - 0.02] as PartVec3,
      scale: [block.width * 0.62, block.height * 0.36, 0.06] as PartVec3,
    }))),
    part(UNIT_BOX, mat(SKYLINE.colors.window, { emissive: SKYLINE.colors.window, emissiveIntensity: 0.45, toneMapped: false }), blocks.filter((block) => block.lit).map((block) => ({
      position: [block.x, block.topY - block.height * 0.2, SKYLINE.z - block.depth / 2 - 0.06] as PartVec3,
      scale: [block.width * 0.4, block.height * 0.12, 0.04] as PartVec3,
    }))),
  ];
}

/** 全區路網與地形輪廓的靜態造景片段（主幹道、外環道路、軌道廊道、防波堤、胸牆、彩虹大橋、城市剪影）。 */
export function odaibaParkRoadParts(): PartGroup[] {
  return [
    ...trunkParts(),
    ...ringAndYardParts(),
    ...monorailParts(),
    ...breakwaterGeomParts(),
    ...fortParapetParts(),
    ...rainbowParts(),
    ...skylineParts(),
  ];
}

/** 砲台公園胸牆的世界座標（僅給 HUD／測試核對用）。 */
export function fortParapetSummary() {
  return { center: ODAIBA_PARK_FORT.center, blocks: fortParapetBlocks().length };
}
