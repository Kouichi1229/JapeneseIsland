/**
 * 慢步老奶奶在国際通り商店街人行道的巡邏曲線（純計算）。
 *
 * 她沿著西側石板人行道中線三點來回折返，全程都在 y = 0 的平地，
 * 絕對不會跨上牧志站月台、階梯或商店街以外的斜坡。
 * 中段以一般島民的 `0.35x` 速度慢慢走，兩端各停下 2.5 秒假裝滑手機。
 * 3D 人物與玩家感應圈共用同一個函式，因此她停下來時感應位置也同步停住。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KOKUSAI_GRANDMA_WALK_PATH } from './okinawaKokusaiDori';
import { OKINAWA_NORMAL_WALK_SPEED } from './okinawaWorldSpeed';

export interface OkinawaGrandmaPatrolPoint {
  x: number;
  z: number;
  yaw: number;
}

/** 老奶奶的悠閒步速：一般移動速度的 0.35 倍。 */
export const OKINAWA_GRANDMA_SPEED_FACTOR = 0.35;
export const OKINAWA_GRANDMA_SPEED = OKINAWA_NORMAL_WALK_SPEED * OKINAWA_GRANDMA_SPEED_FACTOR;
/** 走到步道兩端時停下來看手機的時間。 */
export const OKINAWA_GRANDMA_DWELL_SECONDS = 2.5;

/** 國際通西側人行道的來回長步道（全程平地、不經車站月台）。 */
export const OKINAWA_GRANDMA_PATROL_PATH: readonly { x: number; z: number }[] = KOKUSAI_GRANDMA_WALK_PATH;

const SEGMENTS = OKINAWA_GRANDMA_PATROL_PATH.slice(0, -1).map((from, index) => {
  const to = OKINAWA_GRANDMA_PATROL_PATH[index + 1];
  return { from, to, length: Math.hypot(to.x - from.x, to.z - from.z) };
});
const PATH_LENGTH = SEGMENTS.reduce((total, segment) => total + segment.length, 0);
const WALK_SECONDS = PATH_LENGTH / OKINAWA_GRANDMA_SPEED;
/** 去程 → 停下 → 回程 → 停下。 */
export const OKINAWA_GRANDMA_CYCLE_SECONDS = 2 * (WALK_SECONDS + OKINAWA_GRANDMA_DWELL_SECONDS);

const yawBetween = (
  from: { x: number; z: number },
  to: { x: number; z: number },
  direction: number,
) => Math.atan2((to.x - from.x) * direction, (to.z - from.z) * direction);

function pointAlong(distance: number, direction: number): OkinawaGrandmaPatrolPoint {
  let walked = 0;
  for (const segment of SEGMENTS) {
    if (distance <= walked + segment.length || segment === SEGMENTS[SEGMENTS.length - 1]) {
      const t = segment.length > 0 ? Math.min(1, Math.max(0, (distance - walked) / segment.length)) : 0;
      return {
        x: segment.from.x + (segment.to.x - segment.from.x) * t,
        z: segment.from.z + (segment.to.z - segment.from.z) * t,
        yaw: yawBetween(segment.from, segment.to, direction),
      };
    }
    walked += segment.length;
  }
  const first = OKINAWA_GRANDMA_PATROL_PATH[0];
  const last = OKINAWA_GRANDMA_PATROL_PATH[OKINAWA_GRANDMA_PATROL_PATH.length - 1];
  return { x: first.x, z: first.z, yaw: yawBetween(first, last, 1) };
}

export function okinawaGrandmaPatrolPoint(elapsedSeconds: number): OkinawaGrandmaPatrolPoint {
  const elapsed = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
  const phase = OKINAWA_GRANDMA_CYCLE_SECONDS > 0 ? elapsed % OKINAWA_GRANDMA_CYCLE_SECONDS : 0;
  const last = OKINAWA_GRANDMA_PATROL_PATH[OKINAWA_GRANDMA_PATROL_PATH.length - 1];
  const first = OKINAWA_GRANDMA_PATROL_PATH[0];

  if (phase < WALK_SECONDS) return pointAlong(phase * OKINAWA_GRANDMA_SPEED, 1);
  if (phase < WALK_SECONDS + OKINAWA_GRANDMA_DWELL_SECONDS) {
    return { x: last.x, z: last.z, yaw: yawBetween(first, last, 1) };
  }
  const returning = phase - (WALK_SECONDS + OKINAWA_GRANDMA_DWELL_SECONDS);
  if (returning < WALK_SECONDS) return pointAlong((WALK_SECONDS - returning) * OKINAWA_GRANDMA_SPEED, -1);
  return { x: first.x, z: first.z, yaw: yawBetween(first, last, -1) };
}
