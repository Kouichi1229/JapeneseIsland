/**
 * 戀愛心動島「心動小劇場（Heart Event）」全島彙整（純資料層）。
 *
 * 六位角色各有 Lv.1 初識、Lv.2 背景初心、Lv.3 秘密心事、Lv.4 曖昧依賴與
 * Lv.5 浪漫告白五場，共 30 場；Lv.5 結束時頒發該角色的定情信物。
 * 角色劇本分檔放在 `heartEvents/{id}.ts`，避免單檔超過 400 行。
 * 本檔只含資料，不碰 React／window／Three.js。
 */
import type { LoveNpcId } from '../../../features/love/types';
import type { LoveHeartEvent } from './types';
import { HARU_HEART_EVENTS } from './haru';
import { MOMO_HEART_EVENTS } from './momo';
import { REN_HEART_EVENTS } from './ren';
import { KOTOHA_HEART_EVENTS } from './kotoha';
import { SHION_HEART_EVENTS } from './shion';
import { REINA_HEART_EVENTS } from './reina';

export type {
  LoveHeartEvent,
  LoveHeartEventLine,
  LoveHeartEventLocation,
  LoveHeartEventOption,
} from './types';

export const LOVE_HEART_EVENTS: LoveHeartEvent[] = [
  ...HARU_HEART_EVENTS,
  ...MOMO_HEART_EVENTS,
  ...REN_HEART_EVENTS,
  ...KOTOHA_HEART_EVENTS,
  ...SHION_HEART_EVENTS,
  ...REINA_HEART_EVENTS,
];

export function loveHeartEventsFor(npcId: LoveNpcId): LoveHeartEvent[] {
  return LOVE_HEART_EVENTS.filter((event) => event.npcId === npcId);
}

export function loveHeartEventById(id: string): LoveHeartEvent | null {
  return LOVE_HEART_EVENTS.find((event) => event.id === id) ?? null;
}
