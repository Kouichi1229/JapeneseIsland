/**
 * 長椅入座的純計算：把長椅資料換算成角色小人偶的站位與面向。
 *
 * 坐姿由 `CharacterModel` 的 `pose="sit"` 程序化旋轉四肢呈現：
 * 軀幹下移 0.3、雙腿前轉 90°。髖部要略高於椅面一個大腿厚度，
 * 大腿下緣才會貼著椅板，而不是整條腿埋進座面。
 */
import type { LoveBenchSpot } from '../../../data/love/benchSpots';

/** 小人偶髖部高度比例，與 CharacterModel 的 chibi 比例一致。 */
export const LOVE_CHIBI_HIP_RATIO = 0.42;
export const LOVE_CHIBI_HEIGHT = 1.45;
export const LOVE_CHIBI_HIP_HEIGHT = LOVE_CHIBI_HEIGHT * LOVE_CHIBI_HIP_RATIO;
/** 坐姿時整個人偶下移量，對應 CharacterModel 的 `pose === 'sit'`。 */
export const LOVE_CHIBI_SIT_DROP = 0.3;
/** 座面頂端相對長椅原點的高度。 */
export const LOVE_BENCH_SEAT_TOP = { bench: 0.52, arc: 0.47 } as const;
/**
 * 髖部抬高量：大腿前轉 90° 後仍有厚度，抬 6cm 讓大腿下緣貼在座面上，
 * 同時屁股仍微微陷入椅墊，看起來是坐著而不是浮在半空。
 */
export const LOVE_BENCH_SEAT_CLEARANCE = 0.06;
/** 角色往前坐一點，避免背板切進身體。 */
export const LOVE_BENCH_SEAT_FORWARD = 0.12;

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
