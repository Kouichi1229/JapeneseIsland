/**
 * 立繪表情選擇：扣分選項（-5／-10）一律切換成失落／生氣的 `sad` 差分，
 * 加分或普通回應則沿用資料指定的表情。
 */
import type { LoveEmotion } from '../types';

export function loveReactionEmotion(delta: number, fallback: LoveEmotion): LoveEmotion {
  return delta < 0 ? 'sad' : fallback;
}
