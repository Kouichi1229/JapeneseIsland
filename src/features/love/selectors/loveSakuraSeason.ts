/**
 * 戀愛心動島的櫻花季節規則：全島永久春季，樹冠花朵永不禁用。
 *
 * 白天晴空粉櫻、夜晚星光夜櫻都回傳完整花冠色票；
 * 呼叫端不得再以 `night` 當條件隱藏花朵（那會讓櫻花樹變成無花枯樹）。
 */
import { LOVE_SAKURA_CROWN } from '../constants';

export type LoveSakuraCrown = {
  colors: readonly string[];
  emissive: string;
  emissiveIntensity: number;
};

export const LOVE_SAKURA_SEASON = LOVE_SAKURA_CROWN.season;

export function loveSakuraCrown(night: boolean): LoveSakuraCrown {
  return night ? LOVE_SAKURA_CROWN.night : LOVE_SAKURA_CROWN.day;
}
