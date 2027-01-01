/**
 * 村長九題全數通過後的「金色合掌達人印章」頒獎演出曲線（純計算）。
 *
 * 動森風 Item Get Showcase：鏡頭平滑拉近對準玩家、玩家轉身正對鏡頭、
 * 雙手把印章捧在胸口前方微微向前傾展示、輕快小跳躍與金粉／雪花紙吹雪粒子，
 * 總長 3.5 秒。印章全程留在木亭屋簷下，不會再高舉過頭插穿亭頂。
 * 3D 元件只讀這份時間軸，不在元件內另寫數字。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHIRAKAWA_FOLLOW_CAMERA } from '../../../data/shirakawa/player';

/** 頒獎展示期（秒）：展示完自動收掉橫幅與印章。 */
export const SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS = 3.5;

/** 首通發放的金幣（重複挑戰不再發放）。 */
export const SHIRAKAWA_GOLD_SEAL_COIN_REWARD = 200;

/** 輕快小跳躍的最大彈起高度（公尺）：屋簷淨空稽核要把這一段算進去。 */
export const SHIRAKAWA_GOLD_SEAL_BOUNCE_MAX = 0.11;

/** 展示時雙手捧在胸口前方的印章位置（角色腳底為原點，+Z 是身體正前方）。 */
export const SHIRAKAWA_GOLD_SEAL_HOLD = {
  /** 印章中心離地高度：角色胸口。 */
  height: 0.85,
  /** 印章離身體中線前方的距離。 */
  forward: 0.38,
  /** 捧在胸前微微向前傾的展示角度（弧度，約 -14 度）。 */
  tilt: -0.24,
  /** 浮現前先沉在胸口下方，再升到定位。 */
  revealDrop: 0.16,
  /** 印章最外緣（含金色光暈）的半徑，供屋簷淨空稽核使用。 */
  haloRadius: 0.34,
} as const;

export const SHIRAKAWA_GOLD_SEAL_CAMERA = {
  /** 先停在原位一小段，讓玩家看清楚自己。 */
  holdSeconds: 0.35,
  /** 平滑拉近所需秒數。 */
  dollySeconds: 0.95,
  /** 拉近後的鏡頭距離與高度（角色腳底往上）。 */
  distance: 2.9,
  /** 鏡頭高度與胸口、臉部齊平：平視取景，不會仰角拍到亭頂。 */
  lift: 1.02,
  /** 鏡頭看向的高度（胸口與印章之間）。 */
  targetHeight: 0.95,
  /** 起始機位沿用過肩跟隨鏡頭，轉場才不會突然跳鏡。 */
  startDistance: SHIRAKAWA_FOLLOW_CAMERA.distance,
  startLift: SHIRAKAWA_FOLLOW_CAMERA.lift,
} as const;

/** 粒子總數：金色星星與雪花紙吹雪各半。 */
export const SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT = 24;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function smoothstep(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

/** 0～1 的拉近進度（前 0.35 秒不動，接著 0.95 秒平滑推近）。 */
export function shirakawaGoldSealDolly(elapsed: number): number {
  const C = SHIRAKAWA_GOLD_SEAL_CAMERA;
  return smoothstep((elapsed - C.holdSeconds) / C.dollySeconds);
}

export interface ShirakawaGoldSealPose {
  position: [number, number, number];
  target: [number, number, number];
  /** 玩家要轉向的 Y 軸角度：鏡頭在角色 +Z 側，0 就是正對鏡頭。 */
  facingYaw: number;
  /** 0～1 的拉近進度。 */
  progress: number;
}

/** 頒獎鏡頭：站在角色正前方 +Z、平滑拉近到 2.9m，平視胸口與臉部。 */
export function shirakawaGoldSealShowcaseCamera(
  elapsed: number,
  x: number,
  groundY: number,
  z: number,
): ShirakawaGoldSealPose {
  const C = SHIRAKAWA_GOLD_SEAL_CAMERA;
  const progress = shirakawaGoldSealDolly(elapsed);
  const distance = C.startDistance + (C.distance - C.startDistance) * progress;
  const lift = C.startLift + (C.lift - C.startLift) * progress;
  return {
    position: [x, groundY + lift, z + distance],
    target: [x, groundY + C.targetHeight, z],
    facingYaw: 0,
    progress,
  };
}

/** 展示期的出場／收場包絡：0 → 1 → 0，讓跳躍與粒子自然淡入淡出。 */
export function shirakawaGoldSealEnvelope(elapsed: number): number {
  const fadeIn = smoothstep(elapsed / 0.28);
  const fadeOut = smoothstep((SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS - elapsed) / 0.45);
  return Math.min(fadeIn, fadeOut);
}

/** 輕快小跳躍：角色整體往上彈，落地後再彈。 */
export function shirakawaGoldSealBounce(elapsed: number): number {
  if (elapsed < 0) return 0;
  return Math.abs(Math.sin(elapsed * 5.4)) * SHIRAKAWA_GOLD_SEAL_BOUNCE_MAX * shirakawaGoldSealEnvelope(elapsed);
}

/** 胸前展示時印章的慢速自轉（弧度量）。 */
export function shirakawaGoldSealSpin(elapsed: number): number {
  return Math.max(0, elapsed) * 0.85;
}

/** 印章從雙手之間放大浮現的 0～1 比例。 */
export function shirakawaGoldSealReveal(elapsed: number): number {
  return smoothstep((elapsed - 0.12) / 0.42);
}

export interface ShirakawaGoldSealHoldPose {
  /** 印章在角色外層座標的位置（腳底為原點，+Z 是身體正前方）。 */
  position: [number, number, number];
  /** 微微向前傾的展示角度（弧度）。 */
  rotation: [number, number, number];
  /** 印章中心離腳底的高度。 */
  centerY: number;
  /** 印章最頂端離腳底的高度，供木亭屋簷淨空稽核使用。 */
  topY: number;
}

/**
 * 雙手捧在胸口的印章姿態：`Y = 0.85m`、身體前方 `0.38m`，
 * 浮現時先沉在胸口下方，再升到定位並微微向前傾展示。
 */
export function shirakawaGoldSealHoldPose(elapsed: number): ShirakawaGoldSealHoldPose {
  const hold = SHIRAKAWA_GOLD_SEAL_HOLD;
  const reveal = shirakawaGoldSealReveal(elapsed);
  const centerY = hold.height - hold.revealDrop * (1 - reveal);
  return {
    position: [0, centerY, hold.forward],
    rotation: [
      hold.tilt * reveal,
      Math.sin(Math.max(0, elapsed) * 0.9) * 0.18,
      shirakawaGoldSealSpin(elapsed) * 0.12,
    ],
    centerY,
    topY: centerY + hold.haloRadius,
  };
}

/** 展示期印章的最高點（含跳躍彈起）：必須低於木亭屋簷下緣。 */
export function shirakawaGoldSealClearanceTopY(): number {
  return SHIRAKAWA_GOLD_SEAL_HOLD.height
    + SHIRAKAWA_GOLD_SEAL_HOLD.haloRadius
    + SHIRAKAWA_GOLD_SEAL_BOUNCE_MAX;
}

export function shirakawaGoldSealShowcaseDone(elapsed: number): boolean {
  return elapsed >= SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS;
}

export interface ShirakawaGoldSealParticle {
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
  /** star：金色星星；snow：雪花紙吹雪。 */
  kind: 'star' | 'snow';
  spin: number;
}

/**
 * 金粉與雪花紙吹雪：以角色腳底為原點向上爆開，後半段慢慢淡出。
 * 位置全部由索引與經過時間算出，每一幀都一致，不需要保存狀態。
 */
export function shirakawaGoldSealParticles(elapsed: number): ShirakawaGoldSealParticle[] {
  const time = Math.max(0, elapsed);
  const envelope = shirakawaGoldSealEnvelope(time);
  return Array.from({ length: SHIRAKAWA_GOLD_SEAL_PARTICLE_COUNT }, (_, index) => {
    const angle = index * GOLDEN_ANGLE;
    const speed = 0.55 + (index % 5) * 0.16;
    const radius = 0.18 + speed * Math.min(time, 1.6);
    const lift = 1.35 + speed * 0.9 * time - 0.32 * time * time;
    const kind: 'star' | 'snow' = index % 2 === 0 ? 'star' : 'snow';
    const fade = smoothstep((SHIRAKAWA_GOLD_SEAL_SHOWCASE_SECONDS - time) / 1.1);
    return {
      x: Math.cos(angle) * radius,
      y: Math.max(0.15, lift),
      z: Math.sin(angle) * radius,
      scale: (kind === 'star' ? 0.055 : 0.045) * (0.7 + (index % 4) * 0.15) * envelope,
      opacity: fade * (kind === 'star' ? 0.95 : 0.8),
      kind,
      spin: time * (kind === 'star' ? 2.4 : 1.1) + index,
    };
  });
}
