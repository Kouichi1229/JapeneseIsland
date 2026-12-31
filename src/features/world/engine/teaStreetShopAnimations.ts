/**
 * 金澤茶街・店家互動動畫的純曲線。
 *
 * 店內店員的點頭／搖頭與公告蓋章的節奏全部集中在這裡，
 * 3D 元件只負責把數值貼到 mesh 上；不碰 React、Three.js 或瀏覽器 API。
 */

export const TEA_STREET_SHOP_ANIMATION = {
  nodSeconds: 1.15,
  nodAmplitude: 0.3,
  shakeSeconds: 1.0,
  shakeAmplitude: 0.34,
  idleSwaySeconds: 5.4,
  idleSwayAmplitude: 0.06,
  lookAtRange: 3.6,
  lookAtMaxYaw: 0.62,
  /** 鞠躬：2 秒、前傾 14 度（0.245 弧度）。 */
  bowSeconds: 2,
  bowAmplitude: 0.245,
  /** 低頭看腳：待機時每 6.5 秒羞怯低頭 1.5 秒，垂角 0.2 弧度。 */
  lookDownInterval: 6.5,
  lookDownSeconds: 1.5,
  lookDownAmplitude: 0.2,
  stampSeconds: 1.7,
  stampStartY: 2.36,
  stampPressY: 1.62,
  stampSealDelay: 0.46,
} as const;

/** 選項結果 → 店員反應：答錯搖頭、答對（含知識點）點頭。 */
export function shopReaction(outcome: 'correct' | 'knowledge' | 'wrong' | null | undefined): 'nod' | 'shake' | null {
  if (outcome === 'wrong') return 'shake';
  if (outcome === 'correct' || outcome === 'knowledge') return 'nod';
  return null;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** 點頭：只往低頭方向擺動，結束時回到 0。 */
export function nodAngle(elapsed: number): number {
  const { nodSeconds, nodAmplitude } = TEA_STREET_SHOP_ANIMATION;
  if (elapsed <= 0 || elapsed >= nodSeconds) return 0;
  const t = elapsed / nodSeconds;
  return Math.abs(Math.sin(t * Math.PI * 3)) * nodAmplitude * (1 - t) ** 1.2;
}

/** 搖頭：左右來回，幅度遞減，結束時回到 0。 */
export function shakeAngle(elapsed: number): number {
  const { shakeSeconds, shakeAmplitude } = TEA_STREET_SHOP_ANIMATION;
  if (elapsed <= 0 || elapsed >= shakeSeconds) return 0;
  const t = elapsed / shakeSeconds;
  return Math.sin(t * Math.PI * 5) * shakeAmplitude * (1 - t) ** 1.1;
}

/** 鞠躬：店員向進門的玩家問候時的前傾曲線，起點與終點都停在 0。 */
export function bowAngle(elapsed: number): number {
  const { bowSeconds, bowAmplitude } = TEA_STREET_SHOP_ANIMATION;
  if (elapsed <= 0 || elapsed >= bowSeconds) return 0;
  const t = elapsed / bowSeconds;
  return Math.sin(t * Math.PI) * bowAmplitude;
}

/** 低頭看腳：待機時每 `lookDownInterval` 秒低頭一次，只繞頸部樞紐轉。 */
export function lookDownAngle(elapsed: number): number {
  const { lookDownInterval, lookDownSeconds, lookDownAmplitude } = TEA_STREET_SHOP_ANIMATION;
  if (elapsed <= 0) return 0;
  const phase = elapsed % lookDownInterval;
  if (phase >= lookDownSeconds) return 0;
  return Math.sin((phase / lookDownSeconds) * Math.PI) * lookDownAmplitude;
}

/** 待機時緩慢左右擺頭。 */
export function idleHeadYaw(elapsed: number): number {
  const { idleSwaySeconds, idleSwayAmplitude } = TEA_STREET_SHOP_ANIMATION;
  return Math.sin((elapsed / idleSwaySeconds) * Math.PI * 2) * idleSwayAmplitude;
}

/** 玩家靠近時頭轉向玩家，超出範圍回正。 */
export function lookAtYaw(distance: number, bearing: number): number {
  const { lookAtRange, lookAtMaxYaw } = TEA_STREET_SHOP_ANIMATION;
  if (distance > lookAtRange) return 0;
  const weight = smooth((lookAtRange - distance) / 1.2);
  return Math.max(-lookAtMaxYaw, Math.min(lookAtMaxYaw, bearing)) * weight;
}

/** 公告蓋章：印章下壓、蓋上紅印、抬起收走。 */
export function stampPose(elapsed: number): { y: number; seal: number; visible: boolean } {
  const { stampSeconds, stampStartY, stampPressY, stampSealDelay } = TEA_STREET_SHOP_ANIMATION;
  if (elapsed < 0) return { y: stampStartY, seal: 0, visible: false };
  if (elapsed > stampSeconds) return { y: stampStartY, seal: 1, visible: false };
  const t = elapsed / stampSeconds;
  let y: number = stampStartY;
  if (t < 0.3) y = stampStartY - (stampStartY - stampPressY) * smooth(t / 0.3);
  else if (t < 0.5) y = stampPressY;
  else y = stampPressY + (stampStartY - stampPressY) * smooth((t - 0.5) / 0.35);
  return { y, seal: clamp01((elapsed - stampSealDelay) / 0.12), visible: t < 0.9 };
}

/** 截圖用凍結時刻：讓互動動畫停在最好看的一格。 */
export const TEA_STREET_SHOP_PREVIEW = {
  nod: 0.2,
  stamp: 1.1,
} as const;
