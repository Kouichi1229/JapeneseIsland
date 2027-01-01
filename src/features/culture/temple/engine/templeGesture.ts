/**
 * 古寺參拜的 3D 玩家禮儀動作曲線（純計算）。
 *
 * 山門一禮（`bow`）、常香爐撥煙（`waveIncense`）、撞鐘（`strikeBell`）、
 * 大本堂合掌（`gassho`）與納經所領印（`receiveSeal`）都由同一組關鍵參數描述：
 * **手掌要往哪個方向伸**、身體前傾與低頭角度。
 *
 * 手掌方向以「手臂靜止時垂在身體兩側」為起點做球面插值（slerp），
 * 再換算成肩膀樞紐的兩個角度（`armAngle` = rotation.z、`armForward` = rotation.x）。
 * 因此所有動作都是從身體兩側自然抬到定位，不會再現「雙手往兩側高舉歡呼」的
 * 錯誤姿態：合掌是雙臂往中線內收、掌心在胸口正前方相貼；領印是雙臂往前平伸、
 * 手心朝上捧接御朱印帳，兩者都在肩線以下。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { TempleGestureId } from '../../../../data/culture/templePilgrimage';

/** 手掌方向（單位向量，左臂、身體座標：＋X 往外、＋Y 往上、＋Z 往前）。 */
export interface TempleHandDirection {
  x: number;
  y: number;
  z: number;
}

export interface TempleGestureSpec {
  /** 整段動作長度（秒）。 */
  seconds: number;
  /** 抬手到定位的時間（秒）。 */
  riseSeconds: number;
  /** 收手回正的時間（秒）。 */
  fallSeconds: number;
  /** 手掌目標方向：合掌往中線內收、領印往前平伸。 */
  hand: TempleHandDirection;
  /** 身體前傾角度（度）。 */
  bodyPitchDeg: number;
  /** 低頭角度（度，負值代表抬頭）。 */
  headPitchDeg: number;
  /** 撥煙動作的來回次數（其他動作為 0）。 */
  sweeps: number;
}

/** 手臂靜止時的肩膀角度（度）：垂在身體兩側、微微往外（與 Q 版骨架一致）。 */
export const TEMPLE_ARM_REST_DEG = -45;

const DEG = Math.PI / 180;

/** 手臂靜止方向：由肩膀往斜下外伸出。 */
export const TEMPLE_ARM_REST: TempleHandDirection = {
  x: Math.cos(TEMPLE_ARM_REST_DEG * DEG),
  y: Math.sin(TEMPLE_ARM_REST_DEG * DEG),
  z: 0,
};

/**
 * 五個禮儀動作的關鍵參數。
 *
 * - `bow`：2 秒、15° 鞠躬，雙手自然垂在身側微微往前。
 * - `waveIncense`：雙手抬到面前，把香煙往上撥兩回，身體微微後仰、抬頭。
 * - `strikeBell`：雙臂往前往前上方推撞木，身體順勢前傾。
 * - `gassho`：雙臂往身體中線內收、掌心在胸口正前方相貼，上半身前傾 15°，
 *   手掌高度全程留在肩線以下（嚴禁高舉過肩）。
 * - `receiveSeal`：雙臂往前平伸於胸腹高度，掌心朝上捧接御朱印帳。
 */
export const TEMPLE_GESTURES: Record<TempleGestureId, TempleGestureSpec> = {
  bow: {
    seconds: 2,
    riseSeconds: 0.55,
    fallSeconds: 0.7,
    hand: { x: 0.68, y: -0.7, z: 0.22 },
    bodyPitchDeg: 15,
    headPitchDeg: 8,
    sweeps: 0,
  },
  waveIncense: {
    seconds: 2.6,
    riseSeconds: 0.4,
    fallSeconds: 0.5,
    hand: { x: 0.3, y: 0.55, z: 0.78 },
    bodyPitchDeg: -4,
    headPitchDeg: -7,
    sweeps: 2,
  },
  strikeBell: {
    seconds: 1.4,
    riseSeconds: 0.25,
    fallSeconds: 0.45,
    hand: { x: 0.24, y: 0.18, z: 0.95 },
    bodyPitchDeg: 9,
    headPitchDeg: 4,
    sweeps: 1,
  },
  gassho: {
    seconds: 2.6,
    riseSeconds: 0.5,
    fallSeconds: 0.8,
    hand: { x: -0.3, y: -0.25, z: 0.92 },
    bodyPitchDeg: 15,
    headPitchDeg: 12,
    sweeps: 0,
  },
  receiveSeal: {
    seconds: 2.2,
    riseSeconds: 0.45,
    fallSeconds: 0.6,
    hand: { x: -0.12, y: -0.45, z: 0.88 },
    bodyPitchDeg: 10,
    headPitchDeg: 12,
    sweeps: 0,
  },
};

/** 撥煙時手掌左右擺動的幅度（弧度）。 */
const SWEEP_ARMANGLE = 0.26;
/** 撥煙時手臂上下帶動的幅度（弧度）。 */
const SWEEP_FORWARD = 0.16;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function smooth(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function normalize(direction: TempleHandDirection): TempleHandDirection {
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (!(length > 1e-6)) return { ...TEMPLE_ARM_REST };
  return { x: direction.x / length, y: direction.y / length, z: direction.z / length };
}

/** 兩道手掌方向之間的球面插值：手臂沿最短弧從靜止位置擺到目標位置。 */
export function templeHandSlerp(from: TempleHandDirection, to: TempleHandDirection, amount: number): TempleHandDirection {
  const a = normalize(from);
  const b = normalize(to);
  const t = clamp01(amount);
  const dot = Math.min(1, Math.max(-1, a.x * b.x + a.y * b.y + a.z * b.z));
  const angle = Math.acos(dot);
  if (angle < 1e-4) return b;
  const sinAngle = Math.sin(angle);
  const weightFrom = Math.sin((1 - t) * angle) / sinAngle;
  const weightTo = Math.sin(t * angle) / sinAngle;
  return normalize({
    x: a.x * weightFrom + b.x * weightTo,
    y: a.y * weightFrom + b.y * weightTo,
    z: a.z * weightFrom + b.z * weightTo,
  });
}

/**
 * 把手掌方向換算成肩膀樞紐的兩個角度。
 *
 * Q 版骨架的手臂由肩膀往外伸出，`rotation.z` 讓手臂繞身體正面轉、
 * `rotation.x` 再把手臂往身體前方推，方向為：
 *   (cos z, sin z · cos x, sin z · sin x)
 * 反解時固定取「與靜止姿勢同一側」的分支（`sin z` 與手掌上下同號），
 * 手臂才會從身體兩側自然抬起來。右臂由 3D 層以 `side` 鏡像同一個角度。
 */
export function templeGestureArmAngles(hand: TempleHandDirection): { armAngle: number; armForward: number } {
  const direction = normalize(hand);
  const sign = direction.y < 0 ? -1 : 1;
  const sinZ = sign * Math.hypot(direction.y, direction.z);
  const armAngle = Math.atan2(sinZ, direction.x);
  const armForward = Math.atan2(direction.z * sign, direction.y * sign);
  return { armAngle, armForward };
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
  /** 手掌方向（單位向量，左臂；右臂為 X 軸鏡像）。 */
  hand: TempleHandDirection;
  /** 肩膀 `rotation.z`（弧度）：正值往外上方，負值往身體中線內收。 */
  armAngle: number;
  /** 肩膀 `rotation.x`（弧度）：把手掌往身體前方推。 */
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
  const hand = templeHandSlerp(TEMPLE_ARM_REST, spec.hand, weight);
  const angles = templeGestureArmAngles(hand);
  return {
    id: gestureId,
    seconds: spec.seconds,
    elapsed,
    weight,
    hand,
    armAngle: angles.armAngle + sweep * SWEEP_ARMANGLE,
    armForward: angles.armForward + sweep * SWEEP_FORWARD,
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
