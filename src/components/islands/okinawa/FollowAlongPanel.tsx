'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useKaraokeVoice } from '../../games/karaoke/useKaraokeVoice';
import {
  followAlongPercent,
  resolveFollowAlongAttempt,
  scoreListeningFallback,
  type ListeningFallbackResult,
  type VoiceAttemptResult,
} from '../../../features/okinawa/engine/followAlong';
import { okinawaDistractorExamples, type OkinawaLevel } from '../../../data/okinawa';
import { playExampleVoice, stopExampleVoice } from '../../../features/audio/okinawa/exampleVoice';
import type { ActiveLocale } from '../../../i18n/types';
import { getOkinawaCopy } from './okinawaCopy';

type Phase = 'idle' | 'listening' | 'result' | 'fallback' | 'blocked';
type MicIssue = 'denied' | 'unsupported' | 'error';
type PanelResult = VoiceAttemptResult | ListeningFallbackResult;

const LISTEN_WINDOW_MS = 7000;
const SETTLE_MS = 750;

function shuffleOptions(level: OkinawaLevel): string[] {
  const options = [level.example.jp, ...okinawaDistractorExamples(level.id).map((example) => example.jp)];
  const shift = level.order % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

export default function FollowAlongPanel({
  level,
  locale,
  nextLevel,
  onGoNext,
  onClose,
  onClear,
}: {
  level: OkinawaLevel;
  locale: ActiveLocale;
  /** 下一關；最後一關為 null，改顯示完成收尾。 */
  nextLevel?: OkinawaLevel | null;
  onGoNext?: () => void;
  onClose: () => void;
  /** 第一次通關時回傳 true，呼叫端據此彈出獎勵。 */
  onClear: (firstClear: boolean) => void;
}) {
  const copy = getOkinawaCopy(locale);
  const [phase, setPhase] = useState<Phase>('idle');
  const [attempt, setAttempt] = useState(0);
  const [failures, setFailures] = useState(0);
  const [result, setResult] = useState<PanelResult | null>(null);
  const [micIssue, setMicIssue] = useState<MicIssue | null>(null);
  const [showKana, setShowKana] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<'correct' | 'wrong' | null>(null);
  const [slowPlaying, setSlowPlaying] = useState(false);
  const transcriptRef = useRef('');
  const settleTimer = useRef<number | null>(null);
  const windowTimer = useRef<number | null>(null);
  const clearedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
    if (windowTimer.current) window.clearTimeout(windowTimer.current);
    settleTimer.current = null;
    windowTimer.current = null;
  }, []);

  useEffect(() => () => {
    clearTimers();
    stopExampleVoice();
  }, [clearTimers]);

  const finishAttemptRef = useRef<(text: string) => void>(() => {});

  const { micStatus, micMessage } = useKaraokeVoice({
    active: phase === 'listening',
    sessionKey: `${level.id}-${attempt}`,
    onTranscript: (text) => {
      transcriptRef.current = text;
      if (settleTimer.current) window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => finishAttemptRef.current(transcriptRef.current), SETTLE_MS);
    },
  });

  const finishAttempt = useCallback((text: string) => {
    clearTimers();
    const outcome = resolveFollowAlongAttempt({
      micStatus,
      heard: text,
      example: level.example,
      failures,
    });
    if (outcome.kind === 'mic-blocked') {
      setMicIssue(outcome.status);
      setResult(null);
      setPhase('blocked');
      return;
    }
    setResult({ ...outcome.result, via: 'voice' });
    setFailures(outcome.failures);
    setPhase('result');
    if (outcome.result.passed) {
      if (!clearedRef.current) {
        clearedRef.current = true;
        onClear(true);
      }
      return;
    }
    if (outcome.enterFallback) setPhase('fallback');
  }, [clearTimers, failures, level.example, micStatus, onClear]);
  finishAttemptRef.current = finishAttempt;

  // 權限／裝置／辨識錯誤不是「沒說對」：不評分、不計失敗，等玩家重試或主動選備援。
  useEffect(() => {
    if (phase !== 'listening') return;
    if (micStatus !== 'denied' && micStatus !== 'unsupported' && micStatus !== 'error') return;
    clearTimers();
    setMicIssue(micStatus);
    setResult(null);
    setPhase('blocked');
  }, [clearTimers, micStatus, phase]);

  const startListening = useCallback(() => {
    transcriptRef.current = '';
    setMicIssue(null);
    setResult(null);
    setQuizAnswer(null);
    setAttempt((value) => value + 1);
    setPhase('listening');
    if (windowTimer.current) window.clearTimeout(windowTimer.current);
    windowTimer.current = window.setTimeout(() => finishAttempt(transcriptRef.current), LISTEN_WINDOW_MS);
  }, [finishAttempt]);

  const stopListening = useCallback(() => {
    finishAttempt(transcriptRef.current);
  }, [finishAttempt]);

  const listen = useCallback((rate: number) => {
    setSlowPlaying(rate < 1);
    playExampleVoice({
      src: level.audioSrc,
      text: level.example.jp,
      rate,
      onEnd: () => setSlowPlaying(false),
    });
  }, [level.audioSrc, level.example.jp]);

  const options = useMemo(() => shuffleOptions(level), [level]);
  const answeringQuiz = phase === 'fallback';

  const retryMic = () => {
    setMicIssue(null);
    startListening();
  };

  const openFallback = () => {
    clearTimers();
    setMicIssue(null);
    setResult(null);
    setQuizAnswer(null);
    setShowKana(false);
    setPhase('fallback');
  };

  const retryFromFallback = () => {
    setPhase('idle');
    setResult(null);
    setQuizAnswer(null);
  };

  const answerQuiz = (option: string) => {
    const scored = scoreListeningFallback(option, level.example.jp);
    if (!scored.passed) {
      setQuizAnswer('wrong');
      return;
    }
    setQuizAnswer('correct');
    if (!clearedRef.current) {
      clearedRef.current = true;
      onClear(true);
    }
    setResult(scored);
    setPhase('result');
  };

  return <div className={`okinawa-panel okinawa-panel-dock ${phase === 'fallback' ? 'is-fallback' : ''}`} role="dialog" aria-modal="true" aria-label={copy.follow.title}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="okinawa-panel-eyebrow text-[11px] font-black tracking-[0.18em] text-[#c1572f]">{copy.follow.title}</p>
        <h3 className="font-jp text-lg font-black text-[#3d2b1f]" lang="ja">{level.npcNameJa}・{level.titleJa}</h3>
      </div>
      <button type="button" onClick={() => { stopExampleVoice(); onClose(); }} className="okinawa-icon-btn" aria-label={copy.follow.close}>✕</button>
    </div>

    <div className="mt-3 rounded-2xl border-2 border-[#e8c9a0] bg-[#fffaf0] p-3" data-testid="okinawa-example">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black tracking-wider text-[#8a6a45]">{copy.follow.example}</span>
        <span className="text-[10px] font-bold text-[#8a6a45]">{copy.follow.attempt(Math.max(1, attempt))}</span>
      </div>
      {answeringQuiz
        ? <p className="okinawa-example-masked mt-1 text-xs font-bold leading-snug text-[#8a6a45]">{copy.follow.fallbackMasked}</p>
        : <>
          <p className="font-jp mt-1 text-xl font-black leading-snug text-[#2f2419]" lang="ja">{level.example.jp}</p>
          {showKana && <p className="font-jp mt-1 text-sm font-bold text-[#b0562f]" lang="ja">{level.example.kana}</p>}
          <p className="mt-1 text-xs font-semibold text-[#6b5844]">{level.example.romaji}</p>
          <p className="mt-1 text-xs text-[#6b5844]">{locale === 'en' ? level.example.en : level.example.zh}</p>
        </>}
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => listen(1)} className="okinawa-chip">🔊 {copy.follow.listen}</button>
        <button type="button" onClick={() => listen(0.72)} className={`okinawa-chip ${slowPlaying ? 'is-active' : ''}`}>🐢 {copy.follow.slowListen}</button>
      </div>
    </div>

    {micStatus === 'listening' && <p className="okinawa-listening mt-3" aria-live="polite"><span className="okinawa-mic-dot" />{copy.follow.listening}</p>}
    {phase === 'blocked' && micIssue && <div className="mt-3 rounded-xl border border-[#e5b3a1] bg-[#fff1ec] p-2 text-xs text-[#8c3a22]">
      <p className="font-black">{copy.follow.micBlockedTitle}</p>
      <p className="mt-0.5">{micIssue === 'unsupported' ? copy.follow.micUnsupported : micIssue === 'denied' ? copy.follow.micDenied : (locale === 'en' ? copy.follow.micError : (micMessage || copy.follow.micError))}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={retryMic} className="okinawa-primary">{copy.follow.retryMic}</button>
        <button type="button" onClick={openFallback} className="okinawa-chip">{copy.follow.useFallback}</button>
      </div>
    </div>}

    <div className="okinawa-action-row mt-3 flex flex-wrap gap-2">
      {phase === 'listening'
        ? <button type="button" onClick={stopListening} className="okinawa-primary">{copy.follow.listening}</button>
        : <button type="button" onClick={startListening} className="okinawa-primary">🎤 {copy.follow.start}</button>}
      {result?.via === 'voice' && <span className={`okinawa-score ${result.passed ? 'is-pass' : 'is-fail'}`}>{copy.follow.score} {followAlongPercent(result.score)}</span>}
    </div>

    {phase === 'result' && result && <div className={`mt-3 rounded-xl p-2 text-sm font-bold ${result.passed ? 'bg-[#e6f6e4] text-[#2f6b31]' : 'bg-[#fff0e8] text-[#a24a25]'}`}>
      <p>{result.via === 'listening' ? copy.follow.fallbackPassed : result.passed ? copy.follow.passed : copy.follow.failed}</p>
      {result.via === 'voice' && <p className="font-jp mt-1 text-xs opacity-80" lang="ja">{level.example.kana}</p>}
      {!result.passed && <button type="button" onClick={startListening} className="okinawa-chip mt-2">{copy.follow.tryAgain}</button>}
    </div>}

    {phase === 'result' && result?.passed && <div className="mt-3 flex flex-wrap items-center gap-2">
      {nextLevel && onGoNext
        ? <button type="button" onClick={onGoNext} className="okinawa-primary">➡ {copy.follow.nextLevel(nextLevel.order)}</button>
        : <Link href="/" className="okinawa-primary inline-block">{copy.follow.finishToMap}</Link>}
      <button type="button" onClick={() => { stopExampleVoice(); onClose(); }} className="okinawa-chip">{copy.follow.stay}</button>
    </div>}

    {phase === 'fallback' && <div className="okinawa-fallback-box mt-3 rounded-2xl border-2 border-dashed border-[#d9a05b] bg-[#fff7e6] p-3">
      <p className="text-sm font-black text-[#8a4b1f]">{copy.follow.fallbackTitle}</p>
      <p className="okinawa-fallback-hint mt-0.5 text-[11px] text-[#8a6a45]">{copy.follow.fallbackHint}</p>
      <div className="okinawa-fallback-grid mt-2 grid gap-2">
        <div className="okinawa-fallback-ways grid gap-2">
          <button type="button" onClick={() => listen(0.72)} className="okinawa-fallback-option">
            <span className="font-black">{copy.follow.slowTitle}</span>
            <span className="okinawa-fallback-desc text-[11px] opacity-80">{copy.follow.slowDesc}</span>
          </button>
          <button type="button" onClick={() => { setShowKana(true); startListening(); }} className="okinawa-fallback-option">
            <span className="font-black">{copy.follow.kanaTitle}</span>
            <span className="okinawa-fallback-desc text-[11px] opacity-80">{copy.follow.kanaDesc}</span>
          </button>
        </div>
        <div className="okinawa-fallback-quiz rounded-xl border-2 border-[#e0bd8c] bg-white p-2">
          <p className="text-sm font-black text-[#6b4a2a]">{copy.follow.listenTitle}</p>
          <p className="okinawa-fallback-desc text-[11px] opacity-80">{copy.follow.listenDesc}</p>
          <p className="mt-1 text-xs font-bold text-[#8a4b1f]">{copy.follow.choosePrompt}</p>
          <div className="mt-1 grid gap-1">
            {options.map((option) => <button key={option} type="button" lang="ja" className="font-jp rounded-lg border border-[#e3cba8] bg-[#fffaf0] px-2 py-1.5 text-left text-sm font-bold hover:bg-[#ffeccd]" onClick={() => answerQuiz(option)}>{option}</button>)}
          </div>
          {quizAnswer === 'wrong' && <p className="mt-1 text-xs font-bold text-[#a24a25]">{copy.follow.wrong}</p>}
        </div>
      </div>
      <p className="okinawa-fallback-note mt-2 text-[10px] font-semibold text-[#8a6a45]">{copy.follow.fallbackNote}</p>
      <button type="button" onClick={retryFromFallback} className="okinawa-chip mt-2">{copy.follow.backToRetry}</button>
    </div>}

    <p className="font-jp mt-3 text-right text-[10px] font-bold tracking-wider text-[#9b8064]">{copy.hud.voiceCredit}</p>
  </div>;
}
