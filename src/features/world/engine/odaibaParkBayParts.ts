/**
 * 東京灣遠景的幾何片段（純幾何，禁 three／React）：
 * 彩虹大橋細節、對岸高樓立面、以及海灣中段的「鳥島（第六台場跡）」。
 *
 * 所有座標與尺寸都讀 `odaibaParkRainbowDetail`／`odaibaParkSkylineFacade`／
 * `odaibaParkBirdIsland` 的推算結果，由 `OdaibaParkScene` 以 `DistrictInstancedBatch`
 * 一次合批繪製；元件內不得再硬寫任何座標。
 */
import {
  ODAIBA_PARK_BIRD_ISLAND as ISLAND,
  ODAIBA_PARK_RAINBOW_DETAIL as DETAIL,
  ODAIBA_PARK_SKYLINE_FACADE as FACADE,
} from '../../../data/world/odaibaParkBayLayout';
import { ODAIBA_PARK_RAINBOW as RAINBOW, ODAIBA_PARK_SKYLINE as SKYLINE } from '../../../data/world/odaibaParkRoads';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { many } from './odaibaParkKit';
import {
  RAINBOW_UPPER_DECK_Y,
  rainbowAnchorages,
  rainbowAxes,
  rainbowDeckFurniture,
  rainbowDeckTiers,
  rainbowSuspension,
  rainbowTowers,
} from './odaibaParkRainbowDetail';
import { skylineRoofs, skylineWindows } from './odaibaParkSkylineFacade';
import { birdIslandBase, birdIslandForest, birdIslandRocks } from './odaibaParkBirdIsland';
import { rainbowBridge, skylineBlocks } from './odaibaParkRoads';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 10);
const UNIT_SPHERE = geo.sphere(1, 10, 8);
/** 停機坪護欄圈：平躺的圓環。 */
const UNIT_RING = geo.torus(1, 0.05, 6, 22);
/** 六角柱：石垣基座與壓頂石共用（與 `CylinderGeometry` 6 段完全吻合）。 */
const HEX = geo.cylinder(1, 1, 1, 6);
const CONE = geo.cone(1, 1, 7);
const ROCK = geo.dodecahedron(1, 0);

/** ① 彩虹大橋：雙層橋面、A 字主塔、錨碇座、主纜吊索與燈飾。 */
function rainbowBridgeParts(): PartGroup[] {
  const { yaw, bridge } = rainbowAxes();
  const tiers = rainbowDeckTiers();
  const furniture = rainbowDeckFurniture();
  const towers = rainbowTowers();
  const anchors = rainbowAnchorages();
  const suspension = rainbowSuspension();
  return [
    part(UNIT_BOX, mat(RAINBOW.colors.deck, { roughness: 0.92, flatShading: true }), tiers.lower, { castShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.upperDeck, { roughness: 0.9, flatShading: true }), tiers.upper, { castShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.truss, { roughness: 0.88, metalness: 0.25 }), [...tiers.columns, ...furniture.trusses]),
    part(UNIT_BOX, mat(DETAIL.colors.towerShadow, { roughness: 0.86 }), furniture.parapets),
    part(UNIT_BOX, mat(DETAIL.colors.lowerDeck, { roughness: 0.86 }), furniture.rails),
    part(UNIT_BOX, mat(DETAIL.colors.tower, { roughness: 0.8, metalness: 0.2 }), furniture.lamps),
    // 主塔：A 字塔柱、多層橫樑與塔頂 H 型頂帽。
    part(UNIT_CYLINDER, mat(DETAIL.colors.tower, { roughness: 0.7, metalness: 0.3, flatShading: true }), towers.legs, { castShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.towerShadow, { roughness: 0.8 }), [...towers.beams, ...towers.caps]),
    // 兩端錨碇座：巨大實心混凝土墩座與頂部壓頂板。
    part(UNIT_BOX, mat(DETAIL.colors.anchorage, { roughness: 0.95, flatShading: true }), anchors.bodies, { castShadow: true }),
    part(UNIT_BOX, mat(DETAIL.colors.anchorageCap, { roughness: 0.93 }), anchors.caps),
    // 主纜、吊索與側跨主纜。
    part(UNIT_BOX, mat(RAINBOW.colors.cable, { roughness: 0.5, metalness: 0.4 }), [...suspension.cables, ...suspension.hangers, ...anchors.sideCables]),
    // 主塔照明燈飾（暖白）與塔頂紅色航空障礙燈。
    part(UNIT_SPHERE, mat(DETAIL.lamps.color, {
      roughness: 0.4,
      emissive: DETAIL.lamps.color,
      emissiveIntensity: 1.4,
      toneMapped: false,
    }), towers.lamps),
    part(UNIT_BOX, mat(DETAIL.aviation.color, {
      roughness: 0.4,
      emissive: DETAIL.aviation.color,
      emissiveIntensity: 1.8,
      toneMapped: false,
    }), towers.aviation),
    // 橋墩：兩座塔的基礎墩座與沿線引道橋墩（整座橋從海面撐起來）。
    part(UNIT_BOX, mat(RAINBOW.colors.pier, { roughness: 0.95, flatShading: true }), [
      ...bridge.towers.map((tower) => ({
        position: [tower.x, RAINBOW.deckY / 2, tower.z] as PartVec3,
        rotation: [0, yaw, 0] as PartVec3,
        scale: [DETAIL.tower.capWidth * 0.6, RAINBOW.deckY, RAINBOW.deckWidth * 0.9] as PartVec3,
      })),
      ...bridge.piers.map((pier) => ({
        position: [pier.x, (pier.baseY + pier.topY) / 2, pier.z] as PartVec3,
        scale: [RAINBOW.pierRadius, pier.topY - pier.baseY, RAINBOW.pierRadius] as PartVec3,
      })),
    ]),
  ];
}

/** ② 對岸高樓群：量體、玻璃帷幕窗格（含夜間亮窗）與多樣化樓頂結構。 */
function skylineFacadeParts(): PartGroup[] {
  const blocks = skylineBlocks();
  const windows = skylineWindows();
  const roofs = skylineRoofs();
  const shadeGroups = FACADE.band.shades.map((shade) => part(
    UNIT_BOX,
    mat(shade, { roughness: 0.86, metalness: 0.15 }),
    windows.filter((entry) => entry.shade === shade && !entry.lit).map((entry) => entry.pose),
  ));
  return [
    part(UNIT_BOX, mat(SKYLINE.colors.far, { roughness: 0.98, flatShading: true }), blocks.map((block) => ({
      position: [block.x, (block.baseY + block.topY) / 2, SKYLINE.z] as PartVec3,
      scale: [block.width, block.height, block.depth] as PartVec3,
    }))),
    // 立面窗格：三種深淺灰藍交替，形成直向玻璃帷幕帶。
    ...shadeGroups,
    // 夜間微光窗戶點陣。
    part(UNIT_BOX, mat(FACADE.windowLitColor, {
      roughness: 0.65,
      emissive: FACADE.windowLitColor,
      emissiveIntensity: 0.55,
      toneMapped: false,
    }), windows.filter((entry) => entry.lit).map((entry) => entry.pose)),
    // 樓頂結構：停機坪、天線與階梯狀退縮塔頂。
    part(UNIT_CYLINDER, mat(FACADE.colors.roofDeck, { roughness: 0.92, flatShading: true }), roofs.helipads),
    part(UNIT_RING, mat(FACADE.colors.roofEdge, { roughness: 0.86, metalness: 0.2 }), roofs.helipadRails),
    part(UNIT_CYLINDER, mat(FACADE.colors.antenna, { roughness: 0.5, metalness: 0.4 }), roofs.antennas),
    part(UNIT_CYLINDER, mat(FACADE.colors.antenna, { roughness: 0.45, metalness: 0.45 }), roofs.dishes),
    part(UNIT_BOX, mat(SKYLINE.colors.near, { roughness: 0.92, flatShading: true }), roofs.setbacks),
  ];
}

/** ③ 鳥島（第六台場跡）：六角石垣、頂面綠地、濃密深綠樹林與海鷗礁岩。 */
function birdIslandParts(): PartGroup[] {
  const base = birdIslandBase();
  const forest = birdIslandForest();
  const rocks = birdIslandRocks();
  return [
    part(HEX, mat(ISLAND.colors.stone, { roughness: 0.98, flatShading: true }), base.courses, { castShadow: true }),
    part(HEX, mat(ISLAND.colors.stoneLight, { roughness: 0.96, flatShading: true }), base.caps),
    part(HEX, mat(ISLAND.colors.top, { roughness: 0.97, flatShading: true }), base.soil),
    part(UNIT_CYLINDER, mat(ISLAND.colors.stoneDark, { roughness: 0.99 }), forest.trunks),
    part(CONE, mat(ISLAND.colors.leafDark, { roughness: 0.98, flatShading: true }), forest.crowns, { castShadow: true }),
    part(ROCK, mat(ISLAND.colors.rock, { roughness: 0.99, flatShading: true }), rocks),
    // 海鷗：礁岩上與石垣壓頂石的白色小身影（遠景點綴，不佔效能）。
    many(UNIT_SPHERE, '#F2F5F6', rocks.slice(0, 3).map((rock) => [
      (rock.position as PartVec3)[0],
      (rock.position as PartVec3)[1] + 0.62,
      (rock.position as PartVec3)[2],
    ] as PartVec3), { roughness: 0.8 }, { scale: [0.16, 0.13, 0.2] as PartVec3 }),
  ];
}

/** 東京灣遠景的全部幾何片段（彩虹大橋、天際線立面與鳥島）。 */
export function odaibaParkBayParts(): PartGroup[] {
  return [...rainbowBridgeParts(), ...skylineFacadeParts(), ...birdIslandParts()];
}

/** 遠景片段裡實際出現的橋面與島礁高度（HUD／測試核對用）。 */
export const ODAIBA_PARK_BAY_SUMMARY = {
  upperDeckY: RAINBOW_UPPER_DECK_Y,
  towerTopY: rainbowBridge().towers[0].topY,
  birdIsland: { x: ISLAND.x, z: ISLAND.z, radius: ISLAND.radius },
} as const;
