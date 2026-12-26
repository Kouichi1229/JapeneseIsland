/**
 * 長椅入座的純計算：把長椅資料換算成角色小人偶的站位與面向。
 *
 * 坐姿由 `CharacterModel` 的 `pose="sit"` 程序化旋轉四肢呈現：
 * 軀幹下移 0.3、雙腿前轉 90°。髖部要略高於椅面一個大腿厚度，
 * 大腿下緣才會貼著椅板，而不是整條腿埋進座面。
 */
import type { LoveBenchSpot } from '../../../data/love/benchSpots';
import { isLoveBlocked } from '../selectors/loveCollision';

/** 小人偶髖部高度比例，與 CharacterModel 的 chibi 比例一致。 */
export const LOVE_CHIBI_HIP_RATIO = 0.42;
export const LOVE_CHIBI_HEIGHT = 1.45;
export const LOVE_CHIBI_HIP_HEIGHT = LOVE_CHIBI_HEIGHT * LOVE_CHIBI_HIP_RATIO;
/** 坐姿時整個人偶下移量，對應 CharacterModel 的 `pose === 'sit'`。 */
export const LOVE_CHIBI_SIT_DROP = 0.3;
/** 座面頂端相對長椅原點的高度。 */
export const LOVE_BENCH_SEAT_TOP = { bench: 0.52, arc: 0.47, bleacher: 0.52 } as const;
/**
 * 髖部抬高量：大腿前轉 90° 後仍有厚度，抬 6cm 讓大腿下緣貼在座面上，
 * 同時屁股仍微微陷入椅墊，看起來是坐著而不是浮在半空。
 */
export const LOVE_BENCH_SEAT_CLEARANCE = 0.06;
/** 角色往前坐一點，避免背板切進身體。 */
export const LOVE_BENCH_SEAT_FORWARD = 0.12;
/** 起身後沿椅背正前方退出碰撞箱的距離；預設 1.2m。 */
export const LOVE_BENCH_EXIT_FORWARD = 1.2;

export type LoveBenchSeat = { x: number; y: number; z: number; yaw: number };

export function loveBenchSeatY(spot: LoveBenchSpot): number {
  return spot.baseY + LOVE_BENCH_SEAT_TOP[spot.kind] + LOVE_BENCH_SEAT_CLEARANCE;
}

export function loveBenchSeat(spot: LoveBenchSpot): LoveBenchSeat {
  return {
    x: spot.x + Math.sin(spot.rotation) * LOVE_BENCH_SEAT_FORWARD,
    y: loveBenchSeatY(spot) - (LOVE_CHIBI_HIP_HEIGHT - LOVE_CHIBI_SIT_DROP),
    z: spot.z + Math.cos(spot.rotation) * LOVE_BENCH_SEAT_FORWARD,
    yaw: spot.rotation,
  };
}

/** 長椅正前方（+Z 經 rotation 旋轉）的世界向量。 */
export function loveBenchForward(spot: LoveBenchSpot): { x: number; z: number } {
  return { x: Math.sin(spot.rotation), z: Math.cos(spot.rotation) };
}

/**
 * 起身出口：從座面沿長椅正前方退出 1.2m。若該點仍被其他家具或地形阻擋，
 * 依序往更前方找最近的安全地面，確保站起來後立刻能自由行走。
 */
export function loveBenchExit(spot: LoveBenchSpot): { x: number; z: number; yaw: number } {
  const seat = loveBenchSeat(spot);
  const forward = loveBenchForward(spot);
  for (const distance of [LOVE_BENCH_EXIT_FORWARD, 1.6, 2.0, 2.4]) {
    const x = seat.x + forward.x * distance;
    const z = seat.z + forward.z * distance;
    if (!isLoveBlocked(x, z)) return { x, z, yaw: spot.rotation };
  }
  return {
    x: seat.x + forward.x * LOVE_BENCH_EXIT_FORWARD,
    z: seat.z + forward.z * LOVE_BENCH_EXIT_FORWARD,
    yaw: spot.rotation,
  };
}
