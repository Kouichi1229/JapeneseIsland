/**
 * 沖繩旅行島所有可坐下休息的長椅（純資料層）。
 *
 * 每張長椅都記錄世界座標、朝向、椅面高度與椅寬，資料層不得引入
 * Three.js／React；月台長椅由引擎依車站座標換算後併入同一份清單。
 */
import type { OkinawaTourZoneId } from './tourZones';
import { KOKUSAI_SIDEWALK_MID } from './kokusaiDori';
import { SENAGA_PLAZA_BENCHES } from './senagaPlaza';
import { SENAGA_PLAZA_REST_BENCHES } from './senagaPlazaDecor';
import {
  SENAGA_FOUNTAIN_STONE_BENCHES,
  SENAGA_BOARDWALK_STONE_BENCHES,
  TAKETOMI_BEACH_STONE_BENCHES,
  type OkinawaStoneBenchDef,
} from './stoneBenches';
import { SHURI_ENGAWA_BENCHES } from './shuriMinshuku';
import { OKINAWA_EXTRA_SEAT_SPOTS } from './seatRegistry';

export type OkinawaBenchKind = 'seaside' | 'rest' | 'sidewalk' | 'platform' | 'stone' | 'engawa' | 'chair';

function fromStoneBench(bench: OkinawaStoneBenchDef): OkinawaBenchSpot {
  return {
    id: bench.id,
    zoneId: bench.zoneId,
    kind: 'stone',
    x: bench.x,
    z: bench.z,
    rotation: bench.rotation,
    baseY: 0,
    seatTop: bench.seatTop,
    width: bench.width,
  };
}

export interface OkinawaBenchSpot {
  id: string;
  zoneId: OkinawaTourZoneId;
  kind: OkinawaBenchKind;
  x: number;
  z: number;
  /** 0 = 椅面正對 +z；`Math.PI / 2` = 正對 +x。 */
  rotation: number;
  baseY: number;
  /** 椅面上緣的世界高度。 */
  seatTop: number;
  width: number;
}

/** 瀬長島、國際通等固定長椅：座標與各分區 3D 模型完全共用同一組資料。 */
export const OKINAWA_STATIC_BENCH_SPOTS: readonly OkinawaBenchSpot[] = [
  ...SENAGA_PLAZA_BENCHES.map((bench) => ({
    id: bench.id,
    zoneId: 'senagajima' as const,
    kind: 'stone' as const,
    x: bench.x,
    z: bench.z,
    rotation: bench.rotation,
    baseY: 0,
    seatTop: 0.46,
    width: 1.6,
  })),
  ...SENAGA_PLAZA_REST_BENCHES.map((bench) => ({
    id: bench.id,
    zoneId: 'senagajima' as const,
    kind: 'rest' as const,
    x: bench.x,
    z: bench.z,
    rotation: bench.rotation,
    baseY: 0,
    seatTop: 0.46,
    width: 1.3,
  })),
  ...SENAGA_FOUNTAIN_STONE_BENCHES.map(fromStoneBench),
  ...SENAGA_BOARDWALK_STONE_BENCHES.map(fromStoneBench),
  ...TAKETOMI_BEACH_STONE_BENCHES.map(fromStoneBench),
  ...SHURI_ENGAWA_BENCHES.map((bench) => ({
    id: bench.id,
    zoneId: bench.zoneId,
    kind: 'engawa' as const,
    x: bench.x,
    z: bench.z,
    rotation: bench.rotation,
    baseY: 0,
    seatTop: bench.seatTop,
    width: bench.width,
  })),
  {
    id: 'kokusai-bench-west',
    zoneId: 'kokusai-dori',
    kind: 'sidewalk',
    x: -KOKUSAI_SIDEWALK_MID,
    z: -7.4,
    rotation: Math.PI / 2,
    baseY: 0,
    seatTop: 0.44,
    width: 1.4,
  },
  {
    id: 'kokusai-bench-east',
    zoneId: 'kokusai-dori',
    kind: 'sidewalk',
    x: KOKUSAI_SIDEWALK_MID,
    z: -8.4,
    rotation: -Math.PI / 2,
    baseY: 0,
    seatTop: 0.44,
    width: 1.4,
  },
  // 其餘只在 3D 場景出現過的椅子（巴士站候車椅、古民家白石凳與庭院木椅、
  // 涼亭長凳、遮陽傘與露台咖啡座）由集中清冊補進同一份坐下互動資料。
  ...OKINAWA_EXTRA_SEAT_SPOTS.map((seat) => ({ ...seat })),
];
