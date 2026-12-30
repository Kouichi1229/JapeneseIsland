/**
 * 木道（木棧道／麻繩木道）沿線的植物淨空掃描（純計算）。
 *
 * 規則：任何植物（棕櫚、紅花灌木、露兜樹、草叢、野花）都不得壓到木道板面，
 * 也不得長進板面兩側 `OKINAWA_BOARDWALK_PLANT_BUFFER` 的緩衝帶；相交一律刪除。
 * 木道清冊與植物清冊都在 `data/okinawa/boardwalkPlants`（沙灘、沙洲）與
 * `data/okinawa/senagaPlazaAvenue`（瀬長島海岸木棧道），3D 場景與測試共用同一份數字。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_PLANT_FOOTPRINT,
  TAKETOMI_BEACH_BOARDWALK,
  TAKETOMI_BEACH_PLANTS,
  TAKETOMI_ISLET_BOARDWALK,
  TAKETOMI_ISLET_PLANTS,
  type OkinawaPlantKind,
} from '../../../data/okinawa/boardwalkPlants';
import { TAKETOMI_PROPS } from '../../../data/okinawa/worldProps';
import { SENAGA_COAST_BOARDWALK_WIDTH } from '../../../data/okinawa/senagaPlazaAvenue';
import { beachFacing, beachLegacyRadius, beachPoint } from './okinawaCoast';
import { SENAGA_COAST_BOARDWALK_SAMPLES } from './okinawaSenagaBoardwalk';
import { OKINAWA_TAKETOMI_BRIDGE, OKINAWA_TAKETOMI_ISLET } from './okinawaWalkSurface';

/** 木道板面兩側要留空的緩衝帶寬度（公尺）。 */
export const OKINAWA_BOARDWALK_PLANT_BUFFER = 0.5;

export interface BoardwalkPlant {
  id: string;
  kind: OkinawaPlantKind;
  x: number;
  z: number;
  radius: number;
}

export interface BoardwalkCorridor {
  id: string;
  label: string;
  /** 木道中心線取樣點（世界座標）。 */
  samples: readonly { x: number; z: number }[];
  halfWidth: number;
}

function lineSamples(fromX: number, fromZ: number, toX: number, toZ: number, step = 0.2) {
  const length = Math.hypot(toX - fromX, toZ - fromZ);
  const count = Math.max(1, Math.ceil(length / step));
  return Array.from({ length: count + 1 }, (_, index) => ({
    x: fromX + ((toX - fromX) * index) / count,
    z: fromZ + ((toZ - fromZ) * index) / count,
  }));
}

/** 星砂海灘麻繩木道的世界中心與前進方向（local +z 指向外海）。 */
export function taketomiBeachBoardwalkPose() {
  const { angleOffset, legacyRadius } = TAKETOMI_BEACH_BOARDWALK;
  const [x, z] = beachPoint(angleOffset, beachLegacyRadius(legacyRadius));
  const yaw = beachFacing(angleOffset);
  return { x, z, yaw, dirX: Math.sin(yaw), dirZ: Math.cos(yaw) };
}

/** 星砂沙洲麻繩木道的世界中心（沿沙洲本地 z 軸鋪設）。 */
export function taketomiIsletBoardwalkPose() {
  return {
    x: OKINAWA_TAKETOMI_ISLET.x + TAKETOMI_ISLET_BOARDWALK.x,
    z: OKINAWA_TAKETOMI_ISLET.z + TAKETOMI_ISLET_BOARDWALK.z,
    yaw: TAKETOMI_ISLET_BOARDWALK.rotation,
  };
}

/** 島上所有木道走廊（含板面寬度）。 */
export function okinawaBoardwalkCorridors(): BoardwalkCorridor[] {
  const beach = taketomiBeachBoardwalkPose();
  const beachHalf = TAKETOMI_BEACH_BOARDWALK.length / 2;
  const islet = taketomiIsletBoardwalkPose();
  const isletHalf = TAKETOMI_ISLET_BOARDWALK.length / 2;
  return [
    {
      id: 'senaga-coast-boardwalk',
      label: '瀬長島海岸木棧道',
      samples: SENAGA_COAST_BOARDWALK_SAMPLES,
      halfWidth: SENAGA_COAST_BOARDWALK_WIDTH / 2,
    },
    {
      id: 'taketomi-beach-boardwalk',
      label: '星砂海灘麻繩木道',
      samples: lineSamples(
        beach.x - beach.dirX * beachHalf,
        beach.z - beach.dirZ * beachHalf,
        beach.x + beach.dirX * beachHalf,
        beach.z + beach.dirZ * beachHalf,
      ),
      halfWidth: TAKETOMI_BEACH_BOARDWALK.width / 2,
    },
    {
      id: 'taketomi-islet-boardwalk',
      label: '星砂沙洲麻繩木道',
      samples: lineSamples(islet.x, islet.z - isletHalf, islet.x, islet.z + isletHalf),
      halfWidth: TAKETOMI_ISLET_BOARDWALK.width / 2,
    },
    {
      id: 'taketomi-arc-bridge',
      label: '跨海弧形木橋',
      samples: lineSamples(0, OKINAWA_TAKETOMI_BRIDGE.farZ, 0, OKINAWA_TAKETOMI_BRIDGE.nearZ),
      halfWidth: OKINAWA_TAKETOMI_BRIDGE.halfWidth,
    },
  ];
}

/** 星砂海灘與沙洲上的植物（世界座標），沙洲棕櫚沿用 `TAKETOMI_PROPS.palms`。 */
export function taketomiBoardwalkPlants(): BoardwalkPlant[] {
  const islet = OKINAWA_TAKETOMI_ISLET;
  const beachPlants = TAKETOMI_BEACH_PLANTS.map((plant) => {
    const [x, z] = beachPoint(plant.angleOffset, beachLegacyRadius(plant.legacyRadius));
    return { id: plant.id, kind: plant.kind, x, z, radius: OKINAWA_PLANT_FOOTPRINT[plant.kind] };
  });
  const isletPlants = TAKETOMI_ISLET_PLANTS.map((plant) => ({
    id: plant.id,
    kind: plant.kind,
    x: islet.x + plant.x,
    z: islet.z + plant.z,
    radius: OKINAWA_PLANT_FOOTPRINT[plant.kind],
  }));
  const isletPalms = TAKETOMI_PROPS.palms.map((palm, index) => ({
    id: `islet-palm-${index}`,
    kind: 'palm' as const,
    x: palm.x,
    z: palm.z,
    radius: OKINAWA_PLANT_FOOTPRINT.palm,
  }));
  return [...beachPlants, ...isletPlants, ...isletPalms];
}

/** 植物中心到木道中心線的最短距離。 */
export function distanceToCorridor(x: number, z: number, corridor: BoardwalkCorridor): number {
  return corridor.samples.reduce((best, sample) => (
    Math.min(best, Math.hypot(x - sample.x, z - sample.z))
  ), Number.POSITIVE_INFINITY);
}

export interface BoardwalkPlantHit {
  plantId: string;
  plantKind: OkinawaPlantKind;
  corridorId: string;
  /** 植物中心到中心線的距離。 */
  distance: number;
  /** 必須清空的距離：板面半寬＋緩衝帶＋植物自身半徑。 */
  clearance: number;
}

/**
 * 找出行道板面或兩側緩衝帶上的植物；回傳清單必須為空。
 * `corridors` 預設為全島木道，`plants` 預設為星砂海灘／沙洲植物。
 */
export function findBoardwalkPlantHits(
  plants: readonly BoardwalkPlant[] = taketomiBoardwalkPlants(),
  corridors: readonly BoardwalkCorridor[] = okinawaBoardwalkCorridors(),
): BoardwalkPlantHit[] {
  const hits: BoardwalkPlantHit[] = [];
  for (const plant of plants) {
    for (const corridor of corridors) {
      const clearance = corridor.halfWidth + OKINAWA_BOARDWALK_PLANT_BUFFER + plant.radius;
      const distance = distanceToCorridor(plant.x, plant.z, corridor);
      if (distance < clearance) {
        hits.push({ plantId: plant.id, plantKind: plant.kind, corridorId: corridor.id, distance, clearance });
      }
    }
  }
  return hits;
}

export interface BoardwalkPlantClearanceReport {
  corridorCount: number;
  plantCount: number;
  hits: BoardwalkPlantHit[];
  /** 每條木道最近的一株植物，方便肉眼核對。 */
  nearest: { corridorId: string; plantId: string; distance: number; clearance: number }[];
}

export function boardwalkPlantClearanceReport(
  plants: readonly BoardwalkPlant[] = taketomiBoardwalkPlants(),
  corridors: readonly BoardwalkCorridor[] = okinawaBoardwalkCorridors(),
): BoardwalkPlantClearanceReport {
  const nearest = corridors.map((corridor) => {
    let best = { corridorId: corridor.id, plantId: '-', distance: Number.POSITIVE_INFINITY, clearance: 0 };
    for (const plant of plants) {
      const clearance = corridor.halfWidth + OKINAWA_BOARDWALK_PLANT_BUFFER + plant.radius;
      const distance = distanceToCorridor(plant.x, plant.z, corridor);
      if (distance - clearance < best.distance - best.clearance) {
        best = { corridorId: corridor.id, plantId: plant.id, distance, clearance };
      }
    }
    return best;
  });
  return {
    corridorCount: corridors.length,
    plantCount: plants.length,
    hits: findBoardwalkPlantHits(plants, corridors),
    nearest,
  };
}
