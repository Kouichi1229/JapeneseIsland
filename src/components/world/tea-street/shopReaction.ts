import type { TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';

/** 店員反應：答對點頭、答錯搖頭；token 變動時重播一次。 */
export type ShopReactionState = {
  kind: 'nod' | 'shake';
  station: TeaStreetStationId;
  token: number;
} | null;
