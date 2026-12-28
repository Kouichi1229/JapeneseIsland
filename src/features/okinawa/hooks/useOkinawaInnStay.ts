'use client';

import { useCallback, useState } from 'react';
import type { OkinawaInnStayReplyId } from '../../../data/okinawa/shuriInnStay';
import {
  OKINAWA_INN_INITIAL_STATE,
  advanceOkinawaInn,
  canAdvanceOkinawaInn,
  enterOkinawaInn,
  leaveOkinawaInn,
  replyOkinawaInn,
  type OkinawaInnStayState,
} from '../engine/okinawaInnStay';

export interface OkinawaInnStayController extends OkinawaInnStayState {
  canAdvance: boolean;
  enter: () => void;
  reply: (replyId: OkinawaInnStayReplyId) => void;
  advance: () => void;
  leave: () => void;
}

/** 住宿劇情只存在本次瀏覽的記憶體狀態，刻意不接觸任何 LocalStorage 存檔。 */
export function useOkinawaInnStay(): OkinawaInnStayController {
  const [state, setState] = useState<OkinawaInnStayState>(OKINAWA_INN_INITIAL_STATE);

  const enter = useCallback(() => setState((previous) => enterOkinawaInn(previous)), []);
  const reply = useCallback(
    (replyId: OkinawaInnStayReplyId) => setState((previous) => replyOkinawaInn(previous, replyId)),
    [],
  );
  const advance = useCallback(() => setState((previous) => advanceOkinawaInn(previous)), []);
  const leave = useCallback(() => setState((previous) => leaveOkinawaInn(previous)), []);

  return { ...state, canAdvance: canAdvanceOkinawaInn(state), enter, reply, advance, leave };
}
