/**
 * 瀬長島植物排除區的幾何掃描（純計算）。
 *
 * 規則：植物不得與建築、樓梯、露台、步道的碰撞盒相交，木道板面與欄杆內側
 * 也不得長出任何植物；相交的植物一律刪除，不做微調搬移。
 * 建築量體、花圃與植物座標都來自 `data/okinawa/`，3D 場景與測試共用同一份數字。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  SENAGA_CLUSTER,
  SENAGA_CLUSTER_SHOP_BOXES,
  SENAGA_DECK,
  SENAGA_TOTAL_DEPTH,
} from '../../../data/okinawa/senagaTerrace';
import { SENAGA_PROPS } from '../../../data/okinawa/worldProps';
import {
  SENAGA_PLAZA_DECOR_BOXES,
  SENAGA_PLAZA_FOUNTAIN_PALMS,
} from '../../../data/okinawa/senagaPlazaDecor';
import { SENAGA_PLAZA_OBSTACLE_BOXES } from '../../../data/okinawa/senagaPlaza';
import { SENAGA_TERRACE_GARDENS } from '../../../data/okinawa/senagaFacade';
import { SENAGA_COAST_BOARDWALK_WIDTH } from '../../../data/okinawa/senagaPlazaAvenue';
import type { OkinawaObstacleBox } from '../../../data/okinawa/worldProps';
import type { MeadowAvoidCircle } from './okinawaGroundBlend';
import { meadowScatterPositions } from './okinawaGroundBlend';
import { RESORT_MEADOW_AVOID } from './okinawaResortMeadow';
import { SENAGA_COAST_BOARDWALK_SAMPLES } from './okinawaSenagaBoardwalk';

/** 棕櫚樹幹與紅花灌木的實際佔地半徑（公尺）。 */
export const SENAGA_PALM_FOOTPRINT = 0.22;
export const SENAGA_HIBISCUS_FOOTPRINT = 0.42;
export const SENAGA_MEADOW_FOOTPRINT = 0.24;

const PERIOD = SENAGA_CLUSTER.stairRun + SENAGA_CLUSTER.platformDepth;

/** 白色露台建築群的碰撞盒：三層平台、三段石階、頂樓觀景平台。 */
export function senagaTerraceStructureBoxes(): OkinawaObstacleBox[] {
  const boxes: OkinawaObstacleBox[] = [];
  for (let level = 1; level <= SENAGA_CLUSTER.levels; level += 1) {
    const upperZ = SENAGA_CLUSTER.frontZ - SENAGA_CLUSTER.stairRun * level - SENAGA_CLUSTER.platformDepth * (level - 1);
    boxes.push({
      id: `senaga-terrace-level-${level}`,
      minX: SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth,
      maxX: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth,
      minZ: upperZ - SENAGA_CLUSTER.platformDepth,
      maxZ: upperZ,
    });
  }
  for (let flight = 0; flight < SENAGA_CLUSTER.levels; flight += 1) {
    boxes.push({
      id: `senaga-terrace-stairs-${flight}`,
      minX: SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth + 0.15,
      maxX: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth - 0.15,
      minZ: SENAGA_CLUSTER.frontZ - flight * PERIOD - SENAGA_CLUSTER.stairRun,
      maxZ: SENAGA_CLUSTER.frontZ - flight * PERIOD,
    });
  }
  boxes.push({
    id: 'senaga-terrace-deck',
    minX: SENAGA_CLUSTER.centerX - SENAGA_DECK.halfWidth,
    maxX: SENAGA_CLUSTER.centerX + SENAGA_DECK.halfWidth,
    minZ: SENAGA_DECK.z - SENAGA_DECK.depth / 2,
    maxZ: SENAGA_DECK.z + SENAGA_DECK.depth / 2,
  });
  boxes.push(...SENAGA_CLUSTER_SHOP_BOXES.map((box) => ({ ...box })));
  boxes.push(...SENAGA_PLAZA_OBSTACLE_BOXES.map((box) => ({ ...box })));
  boxes.push(...SENAGA_PLAZA_DECOR_BOXES.map((box) => ({
    id: box.id,
    minX: box.x - box.width / 2,
    maxX: box.x + box.width / 2,
    minZ: box.z - box.depth / 2,
    maxZ: box.z + box.depth / 2,
  })));
  return boxes;
}

export interface SenagaPlant {
  id: string;
  x: number;
  z: number;
  /** 植物本身的地面佔地半徑。 */
  radius: number;
}

/** 兩個草地散佈種子實際長出來的花草（與 3D 地表共用同一組種子）。 */
export const SENAGA_MEADOW_PLANTS: readonly SenagaPlant[] = [
  ...meadowScatterPositions(517, 22, 10, 21, RESORT_MEADOW_AVOID),
  ...meadowScatterPositions(921, 16, 11, 21, RESORT_MEADOW_AVOID),
].map((point, index) => ({
  id: `senaga-meadow-${point.kind}-${index}`,
  x: point.x,
  z: point.z,
  radius: SENAGA_MEADOW_FOOTPRINT,
}));

/** 度假區所有植物：棕櫚樹、紅花灌木、花圃棕櫚與草地花草。 */
export const SENAGA_PLANTS: readonly SenagaPlant[] = [
  ...SENAGA_PROPS.palms.map((prop, index) => ({ id: `senaga-palm-${index}`, x: prop.x, z: prop.z, radius: SENAGA_PALM_FOOTPRINT })),
  ...SENAGA_PROPS.hibiscus.map((prop, index) => ({ id: `senaga-hibiscus-${index}`, x: prop.x, z: prop.z, radius: SENAGA_HIBISCUS_FOOTPRINT })),
  ...SENAGA_PLAZA_FOUNTAIN_PALMS.map((prop, index) => ({ id: `senaga-fountain-palm-${index}`, x: prop.x, z: prop.z, radius: SENAGA_PALM_FOOTPRINT })),
  ...SENAGA_TERRACE_GARDENS.map((garden) => ({ id: `${garden.id}-palm`, x: garden.x, z: garden.z, radius: SENAGA_PALM_FOOTPRINT })),
  ...SENAGA_MEADOW_PLANTS,
];

export interface SenagaPlantHit {
  plantId: string;
  /** 相交的碰撞盒 ID；木道則為 `senaga-coast-boardwalk`。 */
  hitId: string;
}

function overlaps(plant: SenagaPlant, box: OkinawaObstacleBox): boolean {
  return plant.x + plant.radius > box.minX
    && plant.x - plant.radius < box.maxX
    && plant.z + plant.radius > box.minZ
    && plant.z - plant.radius < box.maxZ;
}

/** 植物與建築／樓梯／露台／步道碰撞盒相交的清單；必須為空。 */
export function findSenagaPlantStructureHits(
  plants: readonly SenagaPlant[] = SENAGA_PLANTS,
  boxes: readonly OkinawaObstacleBox[] = senagaTerraceStructureBoxes(),
): SenagaPlantHit[] {
  const hits: SenagaPlantHit[] = [];
  for (const plant of plants) {
    for (const box of boxes) {
      if (overlaps(plant, box)) hits.push({ plantId: plant.id, hitId: box.id });
    }
  }
  return hits;
}

/** 木道板面、板縫與欄杆內側（含植物半徑）長出來的植物；必須為空。 */
export function findSenagaBoardwalkPlantHits(
  plants: readonly SenagaPlant[] = SENAGA_PLANTS,
): SenagaPlantHit[] {
  const corridor = SENAGA_COAST_BOARDWALK_WIDTH / 2;
  const hits: SenagaPlantHit[] = [];
  for (const plant of plants) {
    const nearest = SENAGA_COAST_BOARDWALK_SAMPLES.reduce((best, sample) => (
      Math.min(best, Math.hypot(plant.x - sample.x, plant.z - sample.z))
    ), Number.POSITIVE_INFINITY);
    if (nearest <= corridor + plant.radius) {
      hits.push({ plantId: plant.id, hitId: 'senaga-coast-boardwalk' });
    }
  }
  return hits;
}

export interface SenagaPlantClearanceReport {
  plantCount: number;
  structureHits: SenagaPlantHit[];
  boardwalkHits: SenagaPlantHit[];
}

export function senagaPlantClearanceReport(): SenagaPlantClearanceReport {
  return {
    plantCount: SENAGA_PLANTS.length,
    structureHits: findSenagaPlantStructureHits(),
    boardwalkHits: findSenagaBoardwalkPlantHits(),
  };
}

/** 花圃外框（給草地散佈與其他道具避讓用）。 */
export const SENAGA_GARDEN_AVOID: readonly MeadowAvoidCircle[] = SENAGA_TERRACE_GARDENS.map((garden) => ({
  x: garden.x,
  z: garden.z,
  radius: garden.radius + 0.4,
}));

/** 露台建築群（含頂樓平台）的平面外框，供其他淨空檢查使用。 */
export const SENAGA_TERRACE_BLOCK_FOOTPRINT = {
  minX: SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth,
  maxX: SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth,
  minZ: SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH - SENAGA_DECK.depth,
  maxZ: SENAGA_CLUSTER.frontZ,
} as const;
