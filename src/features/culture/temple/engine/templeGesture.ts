/**
 * 古寺參拜的 3D 玩家禮儀動作曲線（純計算）。
 *
 * 山門一禮（`bow`）、常香爐撥煙（`waveIncense`）、撞鐘（`strikeBell`）、
 * 大本堂合掌（`gassho`）與納經所領印（`receiveSeal`）都由同一組關鍵參數描述：
 * 抬手角度、往前伸的量、身體前傾與低頭角度。Q 版身體只把數值貼到肢體樞紐上，
 * 曲線本身留在這裡，3D 元件與守門測試共用同一份來源。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { TempleGestureId } from '../../../../data/culture/templePilgrimage';

export interface TempleGestureSpec {
  /** 整段動作長度（秒）。 */
  seconds: number;
  /** 抬手到定位的時間（秒）。 */
  riseSeconds: number;
  /** 收手回正的時間（秒）。 */
  fallSeconds: number;
  /** 手臂抬離身體的角度（度）。 */
  armAngleDeg: number;
  /** 手臂往前伸的量（弧度，正值往前）。 */
  armForward: number;
  /** 身體前傾角度（度）。 */
  bodyPitchDeg: number;
  /** 低頭角度（度，負值代表抬頭）。 */
  headPitchDeg: number;
  /** 撥煙動作的來回次數（其他動作為 0）。 */
  sweeps: number;
}

/**
 * 五個禮儀動作的關鍵參數。
 *
 * - `bow`：2 秒、15° 鞠躬（與茶街敬語鞠躬同一組尺度）。
 * - `waveIncense`：雙手把香煙往上撥兩回，身體微微後仰、抬頭。
 * - `strikeBell`：雙臂往前推撞木，身體順勢前傾。
 * - `gassho`：雙手胸前合十、靜靜一禮，角度不超過 46°（手掌不會抬到頭頂）。
 * - `receiveSeal`：雙掌往前捧起御朱印。
 */
export const TEMPLE_GESTURES: Record<TempleGestureId, TempleGestureSpec> = {
  bow: {
    seconds: 2,
    riseSeconds: 0.55,
    fallSeconds: 0.7,
    armAngleDeg: 12,
    armForward: 0.05,
    bodyPitchDeg: 15,
    headPitchDeg: 8,
    sweeps: 0,
  },
  waveIncense: {
    seconds: 2.6,
    riseSeconds: 0.4,
    fallSeconds: 0.5,
    armAngleDeg: 72,
    armForward: 0.42,
    bodyPitchDeg: -4,
    headPitchDeg: -7,
    sweeps: 2,
  },
  strikeBell: {
    seconds: 1.4,
    riseSeconds: 0.25,
    fallSeconds: 0.45,
    armAngleDeg: 46,
    armForward: 0.72,
    bodyPitchDeg: 9,
    headPitchDeg: 4,
    sweeps: 1,
  },
  gassho: {
    seconds: 2.6,
    riseSeconds: 0.5,
    fallSeconds: 0.8,
    armAngleDeg: 46,
    armForward: 0.55,
    bodyPitchDeg: 12,
    headPitchDeg: 10,
    sweeps: 0,
  },
  receiveSeal: {
    seconds: 2.2,
    riseSeconds: 0.45,
    fallSeconds: 0.6,
    armAngleDeg: 40,
    armForward: 0.62,
    bodyPitchDeg: 10,
    headPitchDeg: 9,
    sweeps: 0,
  },
};

const DEG = Math.PI / 180;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function smooth(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/** 動作的 0 → 1 → 0 權重；時間到就回正，不會停在鞠躬或合掌姿勢。 */
export function templeGestureWeight(gestureId: TempleGestureId, elapsed: number): number {
  const spec = TEMPLE_GESTURES[gestureId];
  if (!(elapsed > 0) || elapsed >= spec.seconds) return 0;
  if (elapsed < spec.riseSeconds) return smooth(elapsed / spec.riseSeconds);
  const holdEnd = Math.max(spec.riseSeconds, spec.seconds - spec.fallSeconds);
  if (elapsed < holdEnd) return 1;
  return smooth(1 - (elapsed - holdEnd) / spec.fallSeconds);
}

export interface TempleGestureFrame {
  id: TempleGestureId;
  /** 動作總長度（秒）。 */
  seconds: number;
  elapsed: number;
  /** 0～1 的動作權重。 */
  weight: number;
  /** 手臂抬離身體的角度（弧度）。 */
  armAngle: number;
  /** 手臂往前伸的量（弧度）。 */
  armForward: number;
  /** 身體前傾角度（弧度，正值前傾）。 */
  bodyPitch: number;
  /** 低頭角度（弧度，負值代表抬頭）。 */
  headPitch: number;
  /** 是否還在演出中。 */
  playing: boolean;
}

/** 第 `elapsed` 秒的動作姿勢；3D 元件每一幀只讀這一個函式。 */
export function templeGestureFrame(gestureId: TempleGestureId, elapsed: number): TempleGestureFrame {
  const spec = TEMPLE_GESTURES[gestureId];
  const weight = templeGestureWeight(gestureId, elapsed);
  // 撥煙與撞鐘帶有來回節奏：權重乘上正弦擺動，動作才會「一撥一撥」。
  const sweep = spec.sweeps > 0 && weight > 0
    ? Math.sin(clamp01(elapsed / spec.seconds) * Math.PI * 2 * spec.sweeps)
    : 0;
  const armAngleDeg = spec.armAngleDeg + sweep * (spec.sweeps > 0 ? 14 : 0);
  return {
    id: gestureId,
    seconds: spec.seconds,
    elapsed,
    weight,
    armAngle: weight * armAngleDeg * DEG,
    armForward: weight * (spec.armForward + sweep * 0.12),
    bodyPitch: weight * spec.bodyPitchDeg * DEG,
    headPitch: weight * spec.headPitchDeg * DEG,
    playing: weight > 0,
  };
}

/** 動作演出長度（毫秒）：頁面用它排定「動作結束後恢復站立」。 */
export function templeGestureMillis(gestureId: TempleGestureId): number {
  return Math.round(TEMPLE_GESTURES[gestureId].seconds * 1000);
}

/**
 * 動作特寫視窗（秒）：點「演出 3D 禮儀動作」後，步驟彈窗先收合、
 * 鏡頭拉近到角色正面斜角，讓玩家完整看見整段動作；時間到彈窗自動浮回。
 * 取 2.8 秒是為了蓋住最長的撥煙／合掌動作（2.6 秒）再加上收手回正。
 */
export const TEMPLE_GESTURE_FOCUS_SECONDS = 2.8;

/** 特寫視窗長度（毫秒）：頁面依這個值排定彈窗復原時間。 */
export function templeGestureFocusMillis(): number {
  return Math.round(TEMPLE_GESTURE_FOCUS_SECONDS * 1000);
}

/** 這一串字串是不是合法的禮儀動作 ID（外部資料進來時先驗）。 */
export function isTempleGestureId(value: string): value is TempleGestureId {
  return Object.prototype.hasOwnProperty.call(TEMPLE_GESTURES, value);
}
