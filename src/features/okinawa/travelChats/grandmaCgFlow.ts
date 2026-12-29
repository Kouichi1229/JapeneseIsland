import type {
  OkinawaGrandmaCgBeat,
  OkinawaGrandmaCgScript,
  OkinawaGrandmaCgVoiceId,
} from '../../../data/okinawa/travelCasualChats/grandmaCgScript';

/**
 * 老奶奶 CG 的純狀態機：開場 → 提問 → 雙選項 → 溫柔教她／禮貌婉拒 → 收尾。
 *
 * 每一步只回傳下一句台詞；播放語音、解鎖成就與畫面渲染都由呼叫端負責，
 * 因此同一份流程可以在單元測試裡逐步驗證，不會被 React 或音訊環境綁住。
 */
export type OkinawaGrandmaCgStage =
  | 'start'
  | 'intro'
  | 'question'
  | 'choice'
  | 'help'
  | 'decline'
  | 'help-done'
  | 'decline-done';

export interface OkinawaGrandmaCgState {
  stage: OkinawaGrandmaCgStage;
  line: number;
}

export const OKINAWA_GRANDMA_CG_INITIAL_STATE: OkinawaGrandmaCgState = { stage: 'start', line: 0 };

export function startOkinawaGrandmaCg(): OkinawaGrandmaCgState {
  return { stage: 'intro', line: 0 };
}

/** 目前顯示的台詞；選項、開始與收尾畫面沒有台詞。 */
export function currentOkinawaGrandmaCgBeat(
  state: OkinawaGrandmaCgState,
  script: OkinawaGrandmaCgScript,
): OkinawaGrandmaCgBeat | null {
  switch (state.stage) {
    case 'intro':
      return script.intro[state.line] ?? null;
    case 'question':
      return script.question;
    case 'help':
      return script.help[state.line] ?? null;
    case 'decline':
      return script.decline[state.line] ?? null;
    default:
      return null;
  }
}

/** 推進一句；提問之後進入選項，分支講完後進入收尾。 */
export function advanceOkinawaGrandmaCg(
  state: OkinawaGrandmaCgState,
  script: OkinawaGrandmaCgScript,
): OkinawaGrandmaCgState {
  switch (state.stage) {
    case 'intro':
      return state.line + 1 < script.intro.length
        ? { stage: 'intro', line: state.line + 1 }
        : { stage: 'question', line: 0 };
    case 'question':
      return { stage: 'choice', line: 0 };
    case 'help':
      return state.line + 1 < script.help.length
        ? { stage: 'help', line: state.line + 1 }
        : { stage: 'help-done', line: 0 };
    case 'decline':
      return { stage: 'decline-done', line: 0 };
    default:
      return state;
  }
}

/** 選完回應後立刻跳到該分支第一句（由呼叫端在同一個手勢內播放語音）。 */
export function chooseOkinawaGrandmaCg(choice: 'help' | 'decline'): OkinawaGrandmaCgState {
  return { stage: choice, line: 0 };
}

/** 婉拒後可以重新回到提問，不必重看開場。 */
export function restartOkinawaGrandmaCg(): OkinawaGrandmaCgState {
  return { stage: 'question', line: 0 };
}

export function okinawaGrandmaCgVoiceAt(
  state: OkinawaGrandmaCgState,
  script: OkinawaGrandmaCgScript,
): OkinawaGrandmaCgVoiceId | null {
  return currentOkinawaGrandmaCgBeat(state, script)?.voice ?? null;
}

export interface OkinawaGrandmaCgProgress {
  index: number;
  total: number;
}

/** 目前分支的句數進度；開場與提問合併計算，選項與收尾回傳 null。 */
export function okinawaGrandmaCgProgress(
  state: OkinawaGrandmaCgState,
  script: OkinawaGrandmaCgScript,
): OkinawaGrandmaCgProgress | null {
  if (state.stage === 'intro') {
    return { index: state.line, total: script.intro.length + 1 };
  }
  if (state.stage === 'question') {
    return { index: script.intro.length, total: script.intro.length + 1 };
  }
  if (state.stage === 'help') {
    return { index: state.line, total: script.help.length };
  }
  if (state.stage === 'decline') {
    return { index: state.line, total: script.decline.length };
  }
  return null;
}
