'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { OkinawaGrandmaCgScript } from '../../../data/okinawa/travelCasualChats/grandmaCgScript';
import {
  OKINAWA_GRANDMA_CG_INITIAL_STATE,
  advanceOkinawaGrandmaCg,
  chooseOkinawaGrandmaCg,
  currentOkinawaGrandmaCgBeat,
  okinawaGrandmaCgProgress,
  okinawaGrandmaCgVoiceAt,
  restartOkinawaGrandmaCg,
  startOkinawaGrandmaCg,
  type OkinawaGrandmaCgState,
} from '../travelChats/grandmaCgFlow';
import {
  startOkinawaGrandmaVoice,
  type OkinawaGrandmaVoiceFailure,
  type OkinawaGrandmaVoicePlayback,
} from '../audio/okinawaGrandmaVoicePlayer';

export type OkinawaGrandmaVoiceStatus = 'idle' | 'playing' | OkinawaGrandmaVoiceFailure;

/**
 * 老奶奶 CG 的唯一互動入口。
 *
 * 每次換句都在同一個點擊事件中先停掉上一句、再播放新台詞，
 * 讓 `HTMLAudioElement.play()` 留在使用者手勢內；沒有音檔或音效關閉時
 * 只回報 idle，畫面照常逐句推進。
 */
export function useOkinawaGrandmaCg(script: OkinawaGrandmaCgScript) {
  const [state, setState] = useState<OkinawaGrandmaCgState>(OKINAWA_GRANDMA_CG_INITIAL_STATE);
  const [voiceStatus, setVoiceStatus] = useState<OkinawaGrandmaVoiceStatus>('idle');
  const playback = useRef<OkinawaGrandmaVoicePlayback | null>(null);

  const stopVoice = useCallback(() => {
    playback.current?.stop();
    playback.current = null;
    setVoiceStatus('idle');
  }, []);

  const playVoice = useCallback((next: OkinawaGrandmaCgState) => {
    playback.current?.stop();
    playback.current = null;
    const voice = okinawaGrandmaCgVoiceAt(next, script);
    if (!voice) {
      setVoiceStatus('idle');
      return;
    }
    const handle = startOkinawaGrandmaVoice(voice, {
      onEnded: () => setVoiceStatus('idle'),
      onError: (reason) => setVoiceStatus(reason),
    });
    playback.current = handle;
    setVoiceStatus(handle ? 'playing' : 'idle');
  }, [script]);

  const commit = useCallback((next: OkinawaGrandmaCgState) => {
    setState(next);
    playVoice(next);
  }, [playVoice]);

  useEffect(() => () => {
    playback.current?.stop();
    playback.current = null;
  }, []);

  const start = useCallback(() => commit(startOkinawaGrandmaCg()), [commit]);
  const advance = useCallback(() => commit(advanceOkinawaGrandmaCg(state, script)), [commit, script, state]);
  const choose = useCallback((choice: 'help' | 'decline') => commit(chooseOkinawaGrandmaCg(choice)), [commit]);
  const restart = useCallback(() => commit(restartOkinawaGrandmaCg()), [commit]);
  const close = useCallback(() => stopVoice(), [stopVoice]);
  const replay = useCallback(() => playVoice(state), [playVoice, state]);

  return {
    state,
    beat: currentOkinawaGrandmaCgBeat(state, script),
    progress: okinawaGrandmaCgProgress(state, script),
    voiceStatus,
    start,
    advance,
    choose,
    restart,
    replay,
    close,
  };
}
