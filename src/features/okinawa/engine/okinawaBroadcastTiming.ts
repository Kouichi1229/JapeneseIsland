/**
 * 車內廣播長度 ↔ 行駛演出時間軸的共用計算（純函式）。
 *
 * 沖繩旅行島的電車與接駁巴士都是「點擊確認搭乘的同一個手勢」開始播 MP3，
 * 因此動畫長度必須由廣播長度反推：列車／巴士在廣播講完之後才進站停穩，
 * 而不是像舊版固定 11.5 秒／5.5 秒，讓 12～16 秒的廣播被切在半句話。
 *
 * 時間軸一律三段：關門發車（boarding）→ 巡航（cruise）→ 進站減速（arrival）。
 * 減速段永遠是最後 `arrivalSeconds` 秒，廣播結束點落在減速段內，
 * 收尾再留 `tailSeconds` 的呼吸空間，讓最後一個音節不會被換圖蓋掉。
 * 沒有音檔（缺檔、被瀏覽器擋下、玩家關閉音效）時改用字幕字數估算，
 * 演出照樣跑完，不會卡在等不到 `ended` 事件的狀態。
 *
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

/** 廣播收尾到停車之間的留白（秒）。 */
export const OKINAWA_BROADCAST_TAIL_SECONDS = 0.4;
/** 字幕估算的最短長度（秒），避免極短句子讓演出短到看不清。 */
export const OKINAWA_BROADCAST_MIN_SECONDS = 2;
/** 字幕估算：每字（假名／漢字／英數字）平均秒數，依 AivisSpeech 站員語速校準。 */
export const OKINAWA_BROADCAST_SECONDS_PER_CHAR = 0.45;
/** 字幕估算：每個句讀符號額外的停頓秒數。 */
export const OKINAWA_BROADCAST_PAUSE_SECONDS = 0.3;
/** 字幕估算：開口前的前導時間。 */
export const OKINAWA_BROADCAST_LEAD_SECONDS = 0.5;
/** 起步加速段長度（秒）；巡航段前段用來把速度拉起來。 */
export const OKINAWA_BROADCAST_ACCEL_SECONDS = 1.2;

const PAUSE_PATTERN = /[、。，．,.!?！？・…‥]/;
/** 時間一律量化到 0.1 秒。 */
const TENTHS_PER_SECOND = 10;

export type OkinawaBroadcastTimingSource = 'audio' | 'subtitle';

export interface OkinawaBroadcastRidePlan {
  /** 廣播長度（秒）：音檔實測值或字幕估算值。 */
  broadcastSeconds: number;
  /** 這個長度是量測音檔還是字幕估算而來。 */
  source: OkinawaBroadcastTimingSource;
  boardingSeconds: number;
  cruiseSeconds: number;
  /** 進站減速段長度；等於整段演出的最後幾秒。 */
  arrivalSeconds: number;
  /** 整段演出長度＝列車／巴士停穩的時間點。 */
  totalSeconds: number;
  /** 減速段起點（秒）。 */
  arrivingStartSeconds: number;
  /** 廣播播完的時間點（相對發車）；必定早於停車。 */
  broadcastEndSeconds: number;
}

export interface OkinawaBroadcastRidePlanInput {
  /** 預錄 MP3 實測長度；`null`／非有限值代表沒有音檔，改用字幕估算。 */
  audioSeconds?: number | null;
  /** 車內廣播台詞（日文原文），無音檔時用來估算長度。 */
  subtitle: string;
  boardingSeconds: number;
  arrivalSeconds: number;
  /** 巡航段最短秒數，避免超短廣播讓列車一閃而過。 */
  minCruiseSeconds: number;
  tailSeconds?: number;
}

function finiteOr(value: number | undefined | null, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function round1(value: number): number {
  return Math.round(value * TENTHS_PER_SECOND) / TENTHS_PER_SECOND;
}

function ceil1(value: number): number {
  return Math.ceil(value * TENTHS_PER_SECOND - 1e-6) / TENTHS_PER_SECOND;
}

/**
 * 字幕時長估算：以字數＋句讀停頓推估站員唸完需要幾秒。
 *
 * 用途是「沒有音檔時仍要有合理長度的動畫」，因此寧可略長也不要短到被切斷。
 */
export function estimateBroadcastSeconds(subtitle: string): number {
  let spoken = 0;
  let pauses = 0;
  for (const char of Array.from(subtitle ?? '')) {
    if (/\s/.test(char)) continue;
    if (PAUSE_PATTERN.test(char)) {
      pauses += OKINAWA_BROADCAST_PAUSE_SECONDS;
      continue;
    }
    spoken += OKINAWA_BROADCAST_SECONDS_PER_CHAR;
  }
  const seconds = OKINAWA_BROADCAST_LEAD_SECONDS + spoken + pauses;
  return round1(Math.max(OKINAWA_BROADCAST_MIN_SECONDS, seconds));
}

/** 依廣播長度排出三段時間軸；所有數值都量化到 0.1 秒，方便狀態機比較。 */
export function planBroadcastRide(input: OkinawaBroadcastRidePlanInput): OkinawaBroadcastRidePlan {
  const audioSeconds = input.audioSeconds;
  const hasAudio = typeof audioSeconds === 'number' && Number.isFinite(audioSeconds) && audioSeconds > 0;
  const broadcastSeconds = hasAudio ? round1(audioSeconds) : estimateBroadcastSeconds(input.subtitle);
  const boardingSeconds = Math.max(0, round1(finiteOr(input.boardingSeconds, 0)));
  const arrivalSeconds = Math.max(0.1, round1(finiteOr(input.arrivalSeconds, 1)));
  const minCruiseSeconds = Math.max(0, round1(finiteOr(input.minCruiseSeconds, 0)));
  const tailSeconds = Math.max(0, finiteOr(input.tailSeconds, OKINAWA_BROADCAST_TAIL_SECONDS));
  const totalSeconds = round1(Math.max(
    ceil1(boardingSeconds + minCruiseSeconds + arrivalSeconds),
    ceil1(broadcastSeconds + tailSeconds),
  ));
  const cruiseSeconds = round1(Math.max(minCruiseSeconds, totalSeconds - boardingSeconds - arrivalSeconds));
  return {
    broadcastSeconds,
    source: hasAudio ? 'audio' : 'subtitle',
    boardingSeconds,
    cruiseSeconds,
    arrivalSeconds,
    totalSeconds,
    arrivingStartSeconds: round1(totalSeconds - arrivalSeconds),
    // 廣播與乘車動畫在同一個點擊手勢中一起開始，所以結束點就是音檔長度本身。
    broadcastEndSeconds: round1(broadcastSeconds),
  };
}

interface RideProfile {
  moving: number;
  accel: number;
  decel: number;
  cruise: number;
  area: number;
}

function rideProfile(plan: OkinawaBroadcastRidePlan): RideProfile {
  const moving = Math.max(0, plan.totalSeconds - plan.boardingSeconds);
  const accel = Math.min(OKINAWA_BROADCAST_ACCEL_SECONDS, moving / 3);
  const decel = Math.min(Math.max(0, plan.arrivalSeconds), Math.max(0, moving - accel));
  const cruise = Math.max(0, moving - accel - decel);
  return { moving, accel, decel, cruise, area: accel / 2 + cruise + decel / 2 };
}

/**
 * 行駛比例（0 = 出發站、1 = 目標站）。
 *
 * 速度曲線是梯形：起步加速 → 等速巡航 → 進站減速，因此減速段真的落在
 * `arrivingStartSeconds` 之後，廣播講完的同時車速已接近零並停穩。
 */
export function broadcastRideProgressAt(elapsed: number, plan: OkinawaBroadcastRidePlan): number {
  const { moving, accel, decel, cruise, area } = rideProfile(plan);
  if (moving <= 0 || area <= 0) return elapsed >= plan.totalSeconds ? 1 : 0;
  if (!Number.isFinite(elapsed) || elapsed <= plan.boardingSeconds) return 0;
  const x = Math.min(moving, elapsed - plan.boardingSeconds);
  if (x >= moving) return 1;
  let travelled: number;
  if (x <= accel) {
    travelled = accel > 0 ? (x * x) / (2 * accel) : 0;
  } else if (x <= accel + cruise) {
    travelled = accel / 2 + (x - accel);
  } else {
    const remaining = Math.max(0, moving - x);
    travelled = accel / 2 + cruise + (decel > 0 ? (decel * decel - remaining * remaining) / (2 * decel) : 0);
  }
  return Math.min(1, Math.max(0, travelled / area));
}

/**
 * 相對速度（0～1）：起步與停穩為 0、巡航為 1。
 *
 * 測試用它確認「到站前確實有減速段」，車廂晃動強度也可以直接乘上這個值。
 */
export function broadcastRideVelocityAt(elapsed: number, plan: OkinawaBroadcastRidePlan): number {
  const { moving, accel, decel, cruise } = rideProfile(plan);
  if (!Number.isFinite(elapsed) || elapsed <= plan.boardingSeconds) return 0;
  const x = Math.min(moving, elapsed - plan.boardingSeconds);
  if (x >= moving) return 0;
  if (accel > 0 && x <= accel) return x / accel;
  if (x <= accel + cruise) return 1;
  return decel > 0 ? Math.max(0, Math.min(1, (moving - x) / decel)) : 0;
}
