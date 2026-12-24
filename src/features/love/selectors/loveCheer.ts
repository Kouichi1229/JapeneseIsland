/**
 * Reina Live「✨ 揮舞星光應援（打 Call）」的應援狀態（純函式）。
 *
 * 點擊一次啟動 6 秒的舉手揮舞螢光棒演出，期間再點會把結束時間往後延；
 * 演唱結束或離開舞台時呼叫 stopped 立刻收手並隱藏螢光棒。
 */
export const LOVE_CHEER_DURATION_MS = 6000;

export type LoveCheerState = {
  active: boolean;
  /** 應援結束的時間戳（毫秒）；未應援時為 0。 */
  expiresAt: number;
};

export const LOVE_CHEER_IDLE: LoveCheerState = { active: false, expiresAt: 0 };

export function withLoveCheerStarted(now: number): LoveCheerState {
  return { active: true, expiresAt: now + LOVE_CHEER_DURATION_MS };
}

export function withLoveCheerStopped(): LoveCheerState {
  return LOVE_CHEER_IDLE;
}

/** 剩餘應援毫秒數；未應援時為 0，供計時器與 UI 進度條使用。 */
export function loveCheerRemainingMs(state: LoveCheerState, now: number): number {
  return state.active ? Math.max(0, state.expiresAt - now) : 0;
}
