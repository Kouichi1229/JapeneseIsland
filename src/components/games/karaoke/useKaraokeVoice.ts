'use client';

/**
 * 朗讀模式的瀏覽器語音辨識生命週期。
 *
 * 只負責啟動／重啟 SpeechRecognition、把錯誤碼分類成 UI 狀態，
 * 以及限制 onend 自動重啟次數；發音比對仍由 KaraokeGame 的 evaluate 回呼處理。
 * 純分類與計數函式單獨匯出，方便在 src/tests 驗證。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSpeechCtor, type SpeechRecognitionLike } from './karaokePlayer';
import { releaseAudioDuck, requestAudioDuck } from '../../../features/audio/context/audioDucking';
import type { MicStatus } from './karaokeTypes';

/** 連續 3 次沒有成功辨識就停止自動重啟，避免靜默無限重啟 */
export const MAX_RECOGNITION_FAILURES = 3;

export type SpeechErrorKind = 'denied' | 'error' | 'recoverable';
export type SpeechErrorInfo = { kind: SpeechErrorKind; message: string };

/** 把 SpeechRecognition 的 error code 映射成 UI 狀態；no-speech／aborted 交給 onend 重啟 */
export function classifySpeechError(error: string): SpeechErrorInfo {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return { kind: 'denied', message: '瀏覽器沒有取得麥克風權限，所以無法評分。' };
    case 'audio-capture':
      return { kind: 'error', message: '找不到麥克風裝置，請確認麥克風已連接後再試一次。' };
    case 'network':
      return { kind: 'error', message: '語音辨識連線失敗（網路問題），請檢查網路後再試一次。' };
    case 'no-speech':
    case 'aborted':
      return { kind: 'recoverable', message: '' };
    case 'language-not-supported':
      return { kind: 'error', message: '此瀏覽器不支援日文語音辨識，請改用音遊節奏模式。' };
    default:
      return { kind: 'error', message: '語音辨識暫時無法使用，請再試一次或改用音遊節奏模式。' };
  }
}

/** 連續失敗未達上限才自動重啟 */
export function shouldRestartRecognition(consecutiveFailures: number) {
  return consecutiveFailures < MAX_RECOGNITION_FAILURES;
}

/** 啟動後聆聽滿 2 秒才結束，視為正常週期，不計入失敗 */
export const RECOGNITION_HEALTHY_MS = 2000;

/** 只有「啟動後很快結束」才累計失敗；正常聆聽後結束會歸零 */
export function nextFailureCount(prevFailures: number, startedAt: number | null, endedAt: number) {
  if (startedAt === null) return prevFailures + 1;
  return endedAt - startedAt >= RECOGNITION_HEALTHY_MS ? 0 : prevFailures + 1;
}

/** 只有 denied／unsupported／error 會擋住跟讀；idle 是啟動中的暫態 */
export function isMicBlocked(status: MicStatus) {
  return status === 'denied' || status === 'unsupported' || status === 'error';
}

type RecognitionWithStart = SpeechRecognitionLike & { onstart?: (() => void) | null };

type VoiceController = {
  recognition: RecognitionWithStart;
  stopped: boolean;
  terminal: boolean;
  running: boolean;
  startedAt: number | null;
};

let micDuckSeq = 0;

export function useKaraokeVoice({
  active,
  sessionKey,
  onTranscript,
}: {
  active: boolean;
  /** 換歌時重建辨識，避免沿用上一首的 denied／error 狀態 */
  sessionKey: string;
  onTranscript: (text: string) => void;
}) {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [micMessage, setMicMessage] = useState('');
  const controllerRef = useRef<VoiceController | null>(null);
  const failuresRef = useRef(0);
  const transcriptRef = useRef(onTranscript);

  useEffect(() => {
    transcriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    if (!active) {
      setMicStatus('idle');
      setMicMessage('');
      return;
    }
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setMicStatus('unsupported');
      setMicMessage('此瀏覽器不支援語音辨識，請改用音遊節奏模式。');
      return;
    }

    const recognition = new Ctor() as RecognitionWithStart;
    const controller: VoiceController = { recognition, stopped: false, terminal: false, running: false, startedAt: null };
    controllerRef.current = controller;
    failuresRef.current = 0;
    setMicStatus('idle');
    setMicMessage('');

    // 開始收音即把 BGM 降到 15%，結束（送出／停止／逾時／錯誤）後才淡回。
    const duckReason = `mic-${++micDuckSeq}`;
    let duckHeld = false;
    const holdDuck = () => {
      if (duckHeld) return;
      duckHeld = true;
      requestAudioDuck(duckReason);
    };
    const releaseDuck = () => {
      if (!duckHeld) return;
      duckHeld = false;
      releaseAudioDuck(duckReason);
    };
    holdDuck();

    recognition.lang = 'ja-JP';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      if (controller.stopped) return;
      controller.running = true;
      controller.startedAt = performance.now();
      holdDuck();
      setMicStatus('listening');
      setMicMessage('');
    };

    recognition.onresult = (event) => {
      if (controller.stopped) return;
      let text = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        text += event.results[index][0]?.transcript ?? '';
      }
      if (!text) return;
      controller.running = true;
      controller.terminal = false;
      failuresRef.current = 0;
      setMicStatus('listening');
      setMicMessage('');
      transcriptRef.current(text);
    };

    recognition.onerror = (event) => {
      if (controller.stopped) return;
      const info = classifySpeechError(event.error);
      if (info.kind === 'recoverable') return;
      controller.terminal = true;
      controller.running = false;
      releaseDuck();
      setMicStatus(info.kind === 'denied' ? 'denied' : 'error');
      setMicMessage(info.message);
    };

    recognition.onend = () => {
      controller.running = false;
      if (controller.stopped || controller.terminal) return;
      failuresRef.current = nextFailureCount(failuresRef.current, controller.startedAt, performance.now());
      if (!shouldRestartRecognition(failuresRef.current)) {
        controller.terminal = true;
        releaseDuck();
        setMicStatus('error');
        setMicMessage('語音辨識連續中斷 3 次，已停止自動重啟。請按「允許麥克風再試一次」或改玩下落音遊。');
        return;
      }
      controller.startedAt = null;
      try {
        recognition.start();
      } catch {
        controller.terminal = true;
        releaseDuck();
        setMicStatus('error');
        setMicMessage('語音辨識中斷後無法重新啟動，請按「允許麥克風再試一次」或改玩下落音遊。');
      }
    };

    controller.startedAt = null;
    try {
      recognition.start();
    } catch {
      controller.terminal = true;
      releaseDuck();
      setMicStatus('denied');
      setMicMessage('無法啟動麥克風，請在瀏覽器允許麥克風權限後再試一次。');
    }

    return () => {
      controller.stopped = true;
      releaseDuck();
      try { recognition.stop(); } catch { /* ignore */ }
      if (controllerRef.current === controller) controllerRef.current = null;
      setMicStatus('idle');
      setMicMessage('');
    };
  }, [active, sessionKey]);

  /** 重設連續失敗計數並重新啟動辨識；成功與否由 onstart／onerror 回報 */
  const retry = useCallback(() => {
    failuresRef.current = 0;
    setMicMessage('');
    const controller = controllerRef.current;
    if (!controller) return;
    controller.terminal = false;
    if (controller.running) {
      setMicStatus('listening');
      return;
    }
    controller.startedAt = null;
    try {
      controller.recognition.start();
    } catch {
      controller.terminal = true;
      setMicStatus('denied');
      setMicMessage('無法啟動麥克風，請在瀏覽器允許麥克風權限後再試一次。');
    }
  }, []);

  return { micStatus, micMessage, retry };
}
