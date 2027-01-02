/**
 * 御台場海濱公園的多層次綠林純幾何（禁 three／React）。
 *
 * 座標一律讀 `odaibaParkTreePlan()`（候選座標已經過互斥淨距解算），
 * 全部走 `PartGroup` 批次（`DistrictInstancedBatch` 會壓成少量 InstancedMesh）。
 *
 * ・常綠喬木：樹幹＋三層收尖圓錐樹冠（下層最寬、上層最尖）；
 * ・複合樹冠喬木：微微傾斜的樹幹＋**五團大小、位置、角度都不同的蓬鬆樹冠**，
 *   不再是舊版「上下兩顆扁綠球疊在一根細棍上」的怪樹；
 * ・灌木花叢：貼地兩層球體，三種低飽和色票錯落。
 *
 * 所有樹幹底部一律 `baseY - TREE_CLEARANCE.sink`（深嵌地面 0.08m），
 * 樹冠最低層也一定咬住樹幹頂端，不會有樹冠浮在樹幹上方。
 */
import {
  ODAIBA_PARK_SHRUBS,
  ODAIBA_PARK_SHRUB_COLORS,
} from '../../../data/world/odaibaParkForest';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { TREE_CLEARANCE, odaibaParkTreePlan } from './odaibaParkForest';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const UNIT_CONE = geo.cone(1, 1, 9);
const UNIT_SPHERE = geo.sphere(1, 10, 7);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 7);
const TRUNK = '#5A4632';
const COMPOUND_TRUNK = '#4E3B2A';
const EVERGREEN = ['#2F4A33', '#3A5C3D', '#476F48'] as const;
/** 複合樹冠喬木的兩層綠（下層深、上層亮）。 */
const COMPOUND_LOW = '#33513A';
const COMPOUND_HIGH = '#3E6145';

/** 常綠樹幹高度佔全樹高的比例（一定高過最低一層樹冠的下緣 0.28h）。 */
const EVERGREEN_TRUNK_RATIO = 0.34;

/** 多層次常綠喬木：樹幹＋三層收尖樹冠（下層最寬、上層最尖）。 */
function evergreenParts(): PartGroup[] {
  const layers = [
    { ratio: 0.28, height: 0.42, radius: 0.3 },
    { ratio: 0.5, height: 0.36, radius: 0.22 },
    { ratio: 0.7, height: 0.32, radius: 0.15 },
  ];
  const trees = odaibaParkTreePlan().filter((tree) => tree.kind === 'evergreen');
  const trunks: PartVec3[] = [];
  const crowns = layers.map(() => [] as PartVec3[]);
  for (const tree of trees) {
    const trunkHeight = tree.height * EVERGREEN_TRUNK_RATIO + TREE_CLEARANCE.sink;
    trunks.push([tree.x, tree.baseY - TREE_CLEARANCE.sink + trunkHeight / 2, tree.z] as PartVec3);
    layers.forEach((layer, index) => {
      crowns[index].push([tree.x, tree.baseY + tree.height * (layer.ratio + layer.height / 2), tree.z] as PartVec3);
    });
  }
  return [
    part(UNIT_CYLINDER, mat(TRUNK, { roughness: 0.95, flatShading: true }), trunks.map((position, index) => ({
      position,
      scale: [0.12, trees[index].height * EVERGREEN_TRUNK_RATIO + TREE_CLEARANCE.sink, 0.12] as PartVec3,
    })), { castShadow: true }),
    ...crowns.map((positions, index) => part(UNIT_CONE, mat(EVERGREEN[index], { roughness: 0.96, flatShading: true }), positions.map((position, treeIndex) => {
      const height = trees[treeIndex].height;
      const layer = layers[index];
      return {
        position,
        scale: [height * layer.radius, height * layer.height, height * layer.radius] as PartVec3,
        // 每棵樹的樹冠朝向都不同（`rotY` 由座標推導，重新載入也不會跳）。
        rotation: [0, index * 0.7 + trees[treeIndex].rotY, 0] as PartVec3,
      };
    }), { castShadow: true })),
  ];
}

/**
 * 複合樹冠喬木：五團大小、位置、角度都不同的蓬鬆樹冠（黑松的自然樹形）。
 *
 * 每一團都是 `[相對X, 相對Y, 相對Z, 半徑X, 半徑Y]`（以樹高為單位），
 * 中央最大、四周錯落，最低一團的下緣 0.45h 仍低於樹幹頂端 0.56h，
 * 樹冠與樹幹實體相接、不會浮空。
 */
const COMPOUND_LOBES = [
  { dx: 0, dy: 0.72, dz: 0, rx: 0.34, ry: 0.17, spin: 0, color: COMPOUND_LOW },
  { dx: -0.22, dy: 0.62, dz: 0.16, rx: 0.24, ry: 0.13, spin: 0.6, color: COMPOUND_LOW },
  { dx: 0.24, dy: 0.66, dz: -0.18, rx: 0.26, ry: 0.14, spin: 1.2, color: COMPOUND_HIGH },
  { dx: 0.06, dy: 0.88, dz: 0.12, rx: 0.2, ry: 0.11, spin: 1.8, color: COMPOUND_HIGH },
  { dx: -0.12, dy: 0.55, dz: -0.2, rx: 0.18, ry: 0.1, spin: 2.4, color: COMPOUND_LOW },
] as const;

/**
 * 樹形（3D 幾何與守門測試共用）：樹幹高度比例、最低樹冠下緣比例與五團樹冠偏移。
 * 最低樹冠下緣一定要低於樹幹頂端，樹冠才不會浮在樹幹上方。
 */
export const ODAIBA_TREE_FORM = {
  /** 常綠樹：樹幹頂端 0.34h，最低一層樹冠下緣 0.28h（咬住 0.06h）。 */
  evergreenTrunkRatio: EVERGREEN_TRUNK_RATIO,
  evergreenLowestCrownRatio: 0.28,
  /** 複合樹冠喬木：樹幹頂端 0.56h（再往上深嵌 0.08），最低一團樹冠下緣 0.45h。 */
  compoundTrunkRatio: 0.56,
  compoundLobes: COMPOUND_LOBES,
} as const;

/** 微微傾斜的樹幹＋五團錯落的蓬鬆樹冠。 */
function compoundParts(): PartGroup[] {
  const trees = odaibaParkTreePlan().filter((tree) => tree.kind === 'pine');
  const trunks = trees.map((tree) => ({
    position: [tree.x, tree.baseY - TREE_CLEARANCE.sink + (tree.height * 0.56) / 2, tree.z] as PartVec3,
    scale: [0.13, tree.height * 0.56, 0.13] as PartVec3,
    rotation: [0.03, 0, -0.02] as PartVec3,
  }));
  return [
    part(UNIT_CYLINDER, mat(COMPOUND_TRUNK, { roughness: 0.95, flatShading: true }), trunks, { castShadow: true }),
    ...COMPOUND_LOBES.map((lobe) => part(
      UNIT_SPHERE,
      mat(lobe.color, { roughness: 0.97, flatShading: true }),
      trees.map((tree) => {
        // 五團樹冠整組繞樹心轉 `rotY`：每棵黑松的枝葉朝向都自然不同。
        const cos = Math.cos(tree.rotY);
        const sin = Math.sin(tree.rotY);
        return {
          position: [
            tree.x + (lobe.dx * cos + lobe.dz * sin) * tree.height,
            tree.baseY + lobe.dy * tree.height,
            tree.z + (-lobe.dx * sin + lobe.dz * cos) * tree.height,
          ] as PartVec3,
          scale: [tree.height * lobe.rx, tree.height * lobe.ry, tree.height * lobe.rx] as PartVec3,
          rotation: [0, lobe.spin + tree.rotY, 0] as PartVec3,
        };
      }),
      { castShadow: true },
    )),
  ];
}

/** 低矮灌木花叢：貼地兩層球體，三種低飽和色票錯落，不擋主幹道。 */
function shrubParts(): PartGroup[] {
  return ODAIBA_PARK_SHRUB_COLORS.map((color, colorIndex) => {
    const positions = ODAIBA_PARK_SHRUBS
      .filter(([, , , variant]) => variant === colorIndex)
      .map(([x, z, height]) => ({
        position: [x, getOdaibaParkTerrainHeight(x, z) + height * 0.52, z] as PartVec3,
        scale: [height * 0.9, height * 0.55, height] as PartVec3,
        rotation: [0, colorIndex * 0.6, 0] as PartVec3,
      }));
    return part(UNIT_SPHERE, mat(color, { roughness: 0.98, flatShading: true }), positions, { castShadow: true, receiveShadow: true });
  });
}

/** 分區綠林的全部片段。 */
export function odaibaParkForestParts(): PartGroup[] {
  return [
    ...evergreenParts(),
    ...compoundParts(),
    ...shrubParts(),
  ];
}
