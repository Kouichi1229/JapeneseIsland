import type { KeigoAct, KeigoActId, KeigoStationId } from './types';
import { KEIGO_ACT_1 } from './acts/act1';
import { KEIGO_ACT_2 } from './acts/act2';
import { KEIGO_ACT_3 } from './acts/act3';
import { KEIGO_ACT_4 } from './acts/act4';
import { KEIGO_ACT_5, KEIGO_FRIEND_ENDING } from './acts/act5';

export * from './types';
export { KEIGO_COACHING } from './coaching';
export { KEIGO_FRIEND_ENDING };

export const KEIGO_ACTS: KeigoAct[] = [
  KEIGO_ACT_1,
  KEIGO_ACT_2,
  KEIGO_ACT_3,
  KEIGO_ACT_4,
  KEIGO_ACT_5,
];

export const KEIGO_ACT_IDS: KeigoActId[] = [1, 2, 3, 4, 5];

export const KEIGO_TOTAL_QUESTIONS = KEIGO_ACTS.reduce((sum, act) => sum + act.questions.length, 0);

export function getKeigoAct(id: KeigoActId): KeigoAct {
  return KEIGO_ACTS.find((act) => act.id === id) ?? KEIGO_ACTS[0];
}

export function getKeigoActByStation(stationId: KeigoStationId): KeigoAct {
  return KEIGO_ACTS.find((act) => act.stationId === stationId) ?? KEIGO_ACTS[0];
}
