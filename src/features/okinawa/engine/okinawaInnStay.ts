/**
 * 首里古民家民宿住宿劇情的狀態機（純計算）。
 *
 * 只處理「門口 → 第一幕 → 第二幕 → 第三幕 → 走出民宿」的推進規則與
 * 拉門感應半徑；不寫入任何存檔，也不引入 React／three。
 */
import {
  OKINAWA_INN_ACT_ORDER,
  OKINAWA_INN_ENTRANCE,
  okinawaInnAct,
  type OkinawaInnStayActId,
  type OkinawaInnStayReplyId,
} from '../../../data/okinawa/shuriInnStay';

export interface OkinawaInnStayState {
  /** 是否已進屋（true 時島上街景卸載、屋內場景上場）。 */
  inside: boolean;
  actId: OkinawaInnStayActId;
  /** 第一幕二選一回應；尚未選擇時為 null。 */
  replyId: OkinawaInnStayReplyId | null;
  /** 三幕都看完（只存在本次瀏覽的記憶體，不寫存檔）。 */
  completed: boolean;
}

export const OKINAWA_INN_INITIAL_STATE: OkinawaInnStayState = {
  inside: false,
  actId: 'welcome',
  replyId: null,
  completed: false,
};

export function okinawaInnActIndex(actId: OkinawaInnStayActId): number {
  return OKINAWA_INN_ACT_ORDER.indexOf(actId);
}

export function enterOkinawaInn(state: OkinawaInnStayState): OkinawaInnStayState {
  return { ...OKINAWA_INN_INITIAL_STATE, completed: state.completed, inside: true };
}

export function replyOkinawaInn(
  state: OkinawaInnStayState,
  replyId: OkinawaInnStayReplyId,
): OkinawaInnStayState {
  const replies = okinawaInnAct(state.actId).replies;
  if (!replies?.some((reply) => reply.id === replyId)) return state;
  return { ...state, replyId };
}

/** 第一幕必須先選一個回應，才能進入夜晚送餐。 */
export function canAdvanceOkinawaInn(state: OkinawaInnStayState): boolean {
  if (!state.inside) return false;
  if (state.actId === 'welcome') return state.replyId !== null;
  return true;
}

/** 推進到下一幕；第三幕看完只標記 completed，仍留在屋內直到玩家走出。 */
export function advanceOkinawaInn(state: OkinawaInnStayState): OkinawaInnStayState {
  if (!canAdvanceOkinawaInn(state)) return state;
  const index = okinawaInnActIndex(state.actId);
  const next = OKINAWA_INN_ACT_ORDER[index + 1];
  if (!next) return { ...state, completed: true };
  return { ...state, actId: next };
}

/** 走出民宿：回到島上，把狀態歸零（下一位旅人仍可完整看一次三幕）。 */
export function leaveOkinawaInn(state: OkinawaInnStayState): OkinawaInnStayState {
  return { ...OKINAWA_INN_INITIAL_STATE, completed: state.completed || state.actId === 'farewell' };
}

/** 玩家是否站在古民家拉門前，可以點擊入住。 */
export function isNearOkinawaInnDoor(x: number, z: number): boolean {
  return Math.hypot(x - OKINAWA_INN_ENTRANCE.doorX, z - OKINAWA_INN_ENTRANCE.doorZ)
    <= OKINAWA_INN_ENTRANCE.promptRadius;
}

/** 走出民宿後角色落點（面向大門）。 */
export function okinawaInnExitStandPoint(): { x: number; z: number; yaw: number } {
  return {
    x: OKINAWA_INN_ENTRANCE.standX,
    z: OKINAWA_INN_ENTRANCE.standZ,
    yaw: OKINAWA_INN_ENTRANCE.standYaw,
  };
}
