/**
 * 南側天際線「富士電視台本社大樓（フジテレビ本社ビル / FUJI TV）」的純幾何片段。
 *
 * 造型拆解（全部由 `ODAIBA_PARK_FUJI_TV` 的尺寸推導，元件不得自己寫死座標）：
 * 石砌台階廣場 → 左右兩棟對稱的銀白網格高樓（每層腰帶＋直立豎框＋玻璃帶）
 * → 三層橫向空中走廊把雙塔串起來 → 環形托座托住 Hachitama 球體展望室
 * → 球體赤道環形觀景窗帶 → 台階廣場正面「フジテレビ／FUJI TV」門牌。
 * 由下往上每一層都與下一層實體重疊，沒有任何懸空結構。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { odaibaParkFujiTvFrame, FUJI_TV_PODIUM_TOP } from './odaibaParkFujiTv';
import { ODAIBA_PARK_FUJI_TV as TV } from '../../../data/world/odaibaParkSkyline';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 18);
const UNIT_SPHERE = geo.sphere(1, 20, 14);

/** 台階廣場：石砌基座 ＋ 正面三階，底緣全部貼地。 */
function podiumParts(): PartGroup[] {
  const podium = TV.podium;
  const steps = TV.steps;
  const stepPoses: PartPose[] = Array.from({ length: steps.count }, (_, index) => {
    const height = steps.height * (index + 1);
    return {
      position: [TV.x, height / 2, TV.z - podium.halfDepth - steps.depth * (steps.count - index) + steps.depth / 2] as PartVec3,
      scale: [steps.halfWidth * 2, height, steps.depth] as PartVec3,
    };
  });
  return [
    part(UNIT_BOX, mat(TV.colors.podium, { roughness: 0.95, flatShading: true }), {
      position: [TV.x, podium.height / 2, TV.z] as PartVec3,
      scale: [podium.halfWidth * 2, podium.height, podium.halfDepth * 2] as PartVec3,
    }, { receiveShadow: true }),
    part(UNIT_BOX, mat(TV.colors.podiumEdge, { roughness: 0.92, flatShading: true }), stepPoses),
  ];
}

/** 單一塔身：主體、樓層玻璃帶、橫向腰帶與直立豎框（全部貼在主體表面）。 */
function towerParts(centerX: number): PartGroup[] {
  const tower = TV.tower;
  const floorHeight = tower.height / TV.floors;
  const bandHeight = floorHeight * 0.44;
  const glassPoses: PartPose[] = [];
  const beltPoses: PartPose[] = [];
  const mullionPoses: PartPose[] = [];
  for (let floor = 0; floor < TV.floors; floor += 1) {
    const y = FUJI_TV_PODIUM_TOP + floorHeight * (floor + 0.5);
    for (const side of [-1, 1]) {
      glassPoses.push({
        position: [centerX, y, TV.z + side * (tower.depth / 2 + 0.02)] as PartVec3,
        scale: [tower.width * 0.8, bandHeight, 0.05] as PartVec3,
      });
      glassPoses.push({
        position: [centerX + side * (tower.width / 2 + 0.02), y, TV.z] as PartVec3,
        scale: [0.05, bandHeight, tower.depth * 0.8] as PartVec3,
      });
    }
  }
  for (let level = 0; level <= TV.floors; level += 1) {
    beltPoses.push({
      position: [centerX, FUJI_TV_PODIUM_TOP + floorHeight * level, TV.z] as PartVec3,
      scale: [tower.width + 0.1, 0.14, tower.depth + 0.1] as PartVec3,
    });
  }
  const columns = 4;
  for (let index = 0; index <= columns; index += 1) {
    const offset = -tower.width / 2 + (tower.width / columns) * index;
    for (const side of [-1, 1]) {
      mullionPoses.push({
        position: [centerX + offset, FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z + side * (tower.depth / 2 + 0.04)] as PartVec3,
        scale: [0.12, tower.height, 0.07] as PartVec3,
      });
      mullionPoses.push({
        position: [centerX + side * (tower.width / 2 + 0.04), FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z + offset * (tower.depth / tower.width)] as PartVec3,
        scale: [0.07, tower.height, 0.12] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(TV.colors.silver, { roughness: 0.44, metalness: 0.38, flatShading: true }), {
      position: [centerX, FUJI_TV_PODIUM_TOP + tower.height / 2, TV.z] as PartVec3,
      scale: [tower.width, tower.height, tower.depth] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_BOX, mat(TV.colors.glass, { roughness: 0.3, metalness: 0.42, emissive: '#20313A', emissiveIntensity: 0.2 }), glassPoses),
    part(UNIT_BOX, mat(TV.colors.silverDark, { roughness: 0.5, metalness: 0.3 }), beltPoses),
    part(UNIT_BOX, mat(TV.colors.mullion, { roughness: 0.42, metalness: 0.45 }), mullionPoses),
  ];
}

/** 三層橫向空中走廊：樓板 ＋ 玻璃帶 ＋ 上下白框，兩端咬進塔身。 */
function corridorParts(): PartGroup[] {
  const frame = odaibaParkFujiTvFrame();
  const corridor = TV.corridor;
  const slabs: PartPose[] = [];
  const glass: PartPose[] = [];
  const rails: PartPose[] = [];
  for (const y of frame.corridorYs) {
    slabs.push({
      position: [TV.x, y, TV.z] as PartVec3,
      scale: [frame.corridorSpan + 0.2, corridor.height * 0.34, corridor.depth] as PartVec3,
    });
    glass.push({
      position: [TV.x, y + corridor.height * 0.52, TV.z] as PartVec3,
      scale: [frame.corridorSpan, corridor.height * 0.6, corridor.depth * 0.88] as PartVec3,
    });
    for (const side of [-1, 1]) {
      rails.push({
        position: [TV.x, y + corridor.height * 0.36, TV.z + side * (corridor.depth / 2 + 0.02)] as PartVec3,
        scale: [frame.corridorSpan + 0.2, corridor.height * 0.16, 0.06] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_BOX, mat(TV.colors.silver, { roughness: 0.46, metalness: 0.34 }), slabs),
    part(UNIT_BOX, mat(TV.colors.silverDark, { roughness: 0.44, metalness: 0.36 }), rails),
    part(UNIT_BOX, mat(TV.colors.glass, { roughness: 0.3, metalness: 0.4, emissive: '#20313A', emissiveIntensity: 0.18 }), glass),
  ];
}

/** Hachitama 球體展望室：托座 ＋ 銀灰球體 ＋ 赤道環形觀景窗帶與上下壓條。 */
function sphereParts(): PartGroup[] {
  const frame = odaibaParkFujiTvFrame();
  const sphere = TV.sphere;
  const center: PartVec3 = [TV.x, sphere.centerY, TV.z];
  return [
    // 托座：坐在最上層空中走廊上，頂面伸進球體下緣（實體相接）。
    part(UNIT_CYLINDER, mat(TV.colors.sphereEdge, { roughness: 0.4, metalness: 0.5, flatShading: true }), {
      position: [TV.x, (frame.collarBottom + frame.collarTop) / 2, TV.z] as PartVec3,
      scale: [sphere.collarRadius, frame.collarTop - frame.collarBottom, sphere.collarRadius] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_SPHERE, mat(TV.colors.sphere, {
      roughness: 0.24,
      metalness: 0.66,
      emissive: '#506474',
      emissiveIntensity: 0.16,
    }), { position: center, scale: sphere.radius }, { castShadow: true }),
    // 赤道環形觀景窗帶：深色玻璃腰帶，比球體半徑略大、兩端由金属壓條收邊。
    part(UNIT_CYLINDER, mat(TV.colors.glass, { roughness: 0.2, metalness: 0.45 }), {
      position: center,
      scale: [sphere.bandRadius, sphere.bandHeight, sphere.bandRadius] as PartVec3,
    }),
    part(geo.torus(sphere.bandRadius * 0.99, sphere.ringTube, 6, 30), mat(TV.colors.sphereEdge, { roughness: 0.24, metalness: 0.8 }), [
      { position: [TV.x, sphere.centerY + sphere.bandHeight / 2, TV.z] as PartVec3, rotation: [Math.PI / 2, 0, 0] as PartVec3 },
      { position: [TV.x, sphere.centerY - sphere.bandHeight / 2, TV.z] as PartVec3, rotation: [Math.PI / 2, 0, 0] as PartVec3 },
    ]),
    // 球體頂端的航空警示燈。
    part(geo.sphere(0.26, 8, 6), mat('#FF5748', { emissive: '#FF2D22', emissiveIntensity: 0.9 }), {
      position: [TV.x, sphere.centerY + sphere.radius, TV.z] as PartVec3,
    }),
  ];
}

/** 台階廣場正面的門牌：雙柱 ＋ 牌框 ＋ 和紙牌面（文字貼圖另由 Signs 疊上）。 */
function signParts(): PartGroup[] {
  const frame = odaibaParkFujiTvFrame();
  const sign = TV.sign;
  const posts = [-1, 1].map((side) => ({
    position: [frame.sign.x + (side * sign.postSpan) / 2, frame.sign.baseY + frame.sign.postHeight / 2, frame.sign.z] as PartVec3,
    scale: [sign.postSize, frame.sign.postHeight, sign.postSize] as PartVec3,
  }));
  return [
    part(UNIT_CYLINDER, mat(TV.colors.frame, { roughness: 0.55, metalness: 0.35 }), posts, { castShadow: true }),
    part(UNIT_BOX, mat(TV.colors.frame, { roughness: 0.5, metalness: 0.3 }), {
      position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z] as PartVec3,
      scale: [sign.boardWidth, sign.boardHeight, sign.boardThickness] as PartVec3,
    }, { castShadow: true }),
    part(UNIT_BOX, mat('#FAF5EB', { roughness: 0.86 }), {
      position: [frame.sign.x, frame.sign.boardCenterY, frame.sign.z - sign.boardThickness / 2 - 0.006] as PartVec3,
      scale: [sign.boardWidth * 0.92, sign.boardHeight * 0.8, 0.012] as PartVec3,
    }),
  ];
}

/** 富士電視台本社大樓的完整片段（台階廣場＋雙塔＋空中走廊＋球體＋門牌）。 */
export function odaibaParkFujiTvParts(): PartGroup[] {
  const frame = odaibaParkFujiTvFrame();
  return mergeParts(
    podiumParts(),
    ...frame.towers.map(towerParts),
    corridorParts(),
    sphereParts(),
    signParts(),
  );
}
