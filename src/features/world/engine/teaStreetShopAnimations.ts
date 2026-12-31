/**
 * 金澤茶街・店家互動動畫的純資料與曲線。
 *
 * 店員站位、點頭／搖頭、和菓子遞交、倒茶與公告蓋章的節奏全部集中在這裡，
 * 3D 元件只負責把數值貼到 mesh 上；不碰 React、Three.js 或瀏覽器 API。
 */
import type { TeaStreetStationId } from './teaStreetLayout';

export type ShopActorPose = 'stand' | 'kneel';

export interface ShopActorSpec {
  station: Exclude<TeaStreetStationId, 'board'>;
  /** 站在店面開口前、可行走走廊之外，玩家不會撞進身體。 */
  x: number;
  z: number;
  /** 面向街道（-X）。 */
  facing: number;
  pose: ShopActorPose;
  kimono: string;
  obi: string;
}

export const TEA_STREET_SHOP_ACTORS: ShopActorSpec[] = [
  { station: 'wagashi', x: 2.08, z: 13.38, facing: -Math.PI / 2, pose: 'stand', kimono: '#33405e', obi: '#e8dcc0' },
  { station: 'tea-house', x: 2.12, z: 3.3, facing: -Math.PI / 2, pose: 'kneel', kimono: '#7b3a34', obi: '#f0dcb8' },
  { station: 'inn', x: 2.06, z: -4, facing: -Math.PI / 2, pose: 'stand', kimono: '#4a3a52', obi: '#e3d3a8' },
  { station: 'meeting', x: 2.06, z: -12, facing: -Math.PI / 2, pose: 'stand', kimono: '#35503f', obi: '#e6dcc4' },
];

export const TEA_STREET_SHOP_ANIMATION = {
  nodSeconds: 1.15,
  nodAmplitude: 0.3,
  shakeSeconds: 1.0,
  shakeAmplitude: 0.34,
  idleSwaySeconds: 5.4,
  idleSwayAmplitude: 0.06,
  lookAtRange: 3.6,
  lookAtMaxYaw: 0.62,
  handoverPeriod: 7.2,
  handoverSeconds: 2.6,
  handoverLift: 0.34,
  handoverReach: 0.74,
  pourPeriod: 8.4,
  pourSeconds: 3.1,
  pourTilt: 0.95,
  pourLift: 0.3,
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

/** 和菓子遞交：從檯面托起、往前送到玩家面前再收回，其餘時間靜止。 */
export function handoverPose(elapsed: number): { lift: number; reach: number } {
  const { handoverPeriod, handoverSeconds, handoverLift, handoverReach } = TEA_STREET_SHOP_ANIMATION;
  const cycle = elapsed % handoverPeriod;
  if (cycle > handoverSeconds) return { lift: 0, reach: 0 };
  const t = cycle / handoverSeconds;
  const arc = Math.sin(Math.PI * t);
  return { lift: arc * handoverLift, reach: arc ** 0.85 * handoverReach };
}

/** 倒茶：舉壺、出水、注滿，最後放下；沒有在倒茶的時段一律歸零。 */
export function pourPose(elapsed: number): { tilt: number; lift: number; stream: number; fill: number } {
  const { pourPeriod, pourSeconds, pourTilt, pourLift } = TEA_STREET_SHOP_ANIMATION;
  const cycle = elapsed % pourPeriod;
  if (cycle > pourSeconds) return { tilt: 0, lift: 0, stream: 0, fill: 0 };
  const t = cycle / pourSeconds;
  const tilt = t < 0.2 ? smooth(t / 0.2) : t > 0.78 ? smooth((1 - t) / 0.22) : 1;
  const stream = t > 0.24 && t < 0.78 ? 1 : 0;
  return { tilt: tilt * pourTilt, lift: tilt * pourLift, stream, fill: clamp01((t - 0.28) / 0.42) };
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
  handover: 1.15,
  pour: 1.55,
  stamp: 1.1,
} as const;
