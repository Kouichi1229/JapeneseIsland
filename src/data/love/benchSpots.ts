/**
 * 戀愛心動島「可坐下休息」長椅的座標資料（純資料層）。
 *
 * 座標一律重疊場景中實際的長椅 mesh：`baseY` 是長椅所在平面的高度，
 * 椅面高度與坐姿換算由 `features/love/engine/loveBench.ts` 的純函式負責，
 * 這裡只描述長椅在哪裡、面向哪個方向、以及使用哪一款木椅幾何。
 */
import { LOVE_STAGE_BLEACHER, LOVE_STAGE_BLEACHER_FRONT_SEAT, LOVE_STAGE_BLEACHER_TOPS } from './stageBleachers';

export type LoveBenchKind = 'bench' | 'arc' | 'bleacher';

export type LoveBenchSpot = {
  id: string;
  zone: 'dock' | 'coast' | 'shrine' | 'market' | 'stage';
  kind: LoveBenchKind;
  x: number;
  z: number;
  /** 所在平面高度：長椅原點 y。 */
  baseY: number;
  /** 長椅朝向（弧度）：椅背在區域 -Z 側，正面朝 +Z。 */
  rotation: number;
  /** 神社紅木椅等自訂椅色。 */
  color?: string;
  /** 看台長椅的總寬度（公尺）；其他椅款沿用固定幾何。 */
  width?: number;
};

export const LOVE_BENCH_SPOTS: LoveBenchSpot[] = [
  // 心動廣場噴水池旁的四張弧背木椅。
  { id: 'dock-bench-1', zone: 'dock', kind: 'arc', x: -4.4, z: 30.6, baseY: 0, rotation: Math.PI * 0.75 },
  { id: 'dock-bench-2', zone: 'dock', kind: 'arc', x: 4.4, z: 30.6, baseY: 0, rotation: -Math.PI * 0.75 },
  { id: 'dock-bench-3', zone: 'dock', kind: 'arc', x: -4.8, z: 39.2, baseY: 0, rotation: Math.PI * 0.25 },
  { id: 'dock-bench-4', zone: 'dock', kind: 'arc', x: 4.8, z: 39.2, baseY: 0, rotation: -Math.PI * 0.25 },
  // 海風木棧道的看海長椅。
  { id: 'coast-bench', zone: 'coast', kind: 'arc', x: -39.3, z: 16.4, baseY: 0.3, rotation: -Math.PI / 2 },
  // 結緣神社的紅色境內長椅。
  { id: 'shrine-bench-1', zone: 'shrine', kind: 'bench', x: 13, z: -34.2, baseY: 6, rotation: -0.9, color: '#a94335' },
  { id: 'shrine-bench-2', zone: 'shrine', kind: 'bench', x: 10.4, z: -36.6, baseY: 6, rotation: -0.3, color: '#a94335' },
  // 運河祭典街的兩張木椅。
  { id: 'market-bench-1', zone: 'market', kind: 'bench', x: 44, z: 32, baseY: 0, rotation: Math.PI },
  { id: 'market-bench-2', zone: 'market', kind: 'bench', x: 52, z: -6, baseY: 0, rotation: 0 },
  // 夜海星光舞台前看台第一排：坐著看 Reina 的星光 Live（面向 -Z 的舞台）。
  {
    id: 'stage-bleacher-front',
    zone: 'stage',
    kind: 'bleacher',
    x: LOVE_STAGE_BLEACHER_FRONT_SEAT.x,
    z: LOVE_STAGE_BLEACHER_FRONT_SEAT.z,
    baseY: LOVE_STAGE_BLEACHER_TOPS.front,
    rotation: Math.PI,
    width: LOVE_STAGE_BLEACHER.front.width - 1.2,
  },
];

export const LOVE_BENCH_SPOT_BY_ID = new Map(LOVE_BENCH_SPOTS.map((spot) => [spot.id, spot]));
