/**
 * 御台場海濱公園的多層次綠林純幾何（禁 three／React）。
 *
 * 全部樹木與灌木都走 `PartGroup` 批次（`DistrictInstancedBatch` 會壓成少量
 * InstancedMesh）。常綠樹是「樹幹＋三層收尖樹冠」、松樹是「樹幹＋三層傘狀樹冠」，
 * 灌木花叢貼地錯落，完全沒有單調的圓球棒棒糖樹。所有座標讀
 * `data/world/odaibaParkForest`，元件內不得硬寫。
 */
import {
  ODAIBA_PARK_EVERGREENS,
  ODAIBA_PARK_PINES,
  ODAIBA_PARK_SHRUBS,
  ODAIBA_PARK_SHRUB_COLORS,
} from '../../../data/world/odaibaParkForest';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const UNIT_CONE = geo.cone(1, 1, 9);
const UNIT_SPHERE = geo.sphere(1, 10, 7);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 7);
const TRUNK = '#5A4632';
const PINE_TRUNK = '#4E3B2A';
const EVERGREEN = ['#2F4A33', '#3A5C3D', '#476F48'] as const;
const PINE_COLOR = '#33513A';

/** 多層次常綠喬木：樹幹＋三層收尖樹冠（下層最寬、上層最尖）。 */
function evergreenParts(): PartGroup[] {
  const layers = [
    { ratio: 0.28, height: 0.42, radius: 0.3 },
    { ratio: 0.5, height: 0.36, radius: 0.22 },
    { ratio: 0.7, height: 0.32, radius: 0.15 },
  ];
  const trunks: PartVec3[] = [];
  const crowns = layers.map(() => [] as PartVec3[]);
  for (const [x, z, height] of ODAIBA_PARK_EVERGREENS) {
    const baseY = getOdaibaParkTerrainHeight(x, z);
    trunks.push([x, baseY + height * 0.26, z] as PartVec3);
    layers.forEach((layer, index) => {
      crowns[index].push([x, baseY + height * (layer.ratio + layer.height / 2), z] as PartVec3);
    });
  }
  return [
    part(UNIT_CYLINDER, mat(TRUNK, { roughness: 0.95, flatShading: true }), trunks.map((position) => ({
      position,
      scale: [0.12, 1.0, 0.12] as PartVec3,
    })), { castShadow: true }),
    ...crowns.map((positions, index) => part(UNIT_CONE, mat(EVERGREEN[index], { roughness: 0.96, flatShading: true }), positions.map((position, treeIndex) => {
      const height = ODAIBA_PARK_EVERGREENS[treeIndex][2];
      const layer = layers[index];
      return {
        position,
        scale: [height * layer.radius, height * layer.height, height * layer.radius] as PartVec3,
        rotation: [0, index * 0.7, 0] as PartVec3,
      };
    }), { castShadow: true })),
  ];
}

/** 松樹：微微傾斜的樹幹＋三層扁平傘狀樹冠。 */
function pineParts(): PartGroup[] {
  const trunks: PartVec3[] = [];
  const crownA: PartVec3[] = [];
  const crownB: PartVec3[] = [];
  for (const [x, z, height] of ODAIBA_PARK_PINES) {
    const baseY = getOdaibaParkTerrainHeight(x, z);
    trunks.push([x, baseY + height * 0.28, z] as PartVec3);
    crownA.push([x, baseY + height * 0.6, z] as PartVec3);
    crownB.push([x, baseY + height * 0.85, z] as PartVec3);
  }
  return [
    part(UNIT_CYLINDER, mat(PINE_TRUNK, { roughness: 0.95, flatShading: true }), trunks.map((position, index) => ({
      position,
      scale: [0.13, ODAIBA_PARK_PINES[index][2] * 0.56, 0.13] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_SPHERE, mat(PINE_COLOR, { roughness: 0.97, flatShading: true }), crownA.map((position, index) => ({
      position,
      scale: [ODAIBA_PARK_PINES[index][2] * 0.34, ODAIBA_PARK_PINES[index][2] * 0.15, ODAIBA_PARK_PINES[index][2] * 0.34] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_SPHERE, mat('#3E6145', { roughness: 0.97, flatShading: true }), crownB.map((position, index) => ({
      position,
      scale: [ODAIBA_PARK_PINES[index][2] * 0.23, ODAIBA_PARK_PINES[index][2] * 0.11, ODAIBA_PARK_PINES[index][2] * 0.23] as PartVec3,
    })), { castShadow: true }),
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
    ...pineParts(),
    ...shrubParts(),
  ];
}
