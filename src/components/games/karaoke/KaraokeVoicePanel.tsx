'use client';

/** 朗讀模式的麥克風狀態、示範／跟讀提示、發音吻合度與麥克風 preflight 分流。 */

import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeLine } from '../../../data/karaokeSongs';
import { FuriganaText } from './KaraokeLyricsStage';
import { KaraokePitchGuide } from './KaraokePitchAccent';
import { clamp } from './karaokeChart';
import type { MicStatus, VoicePhase } from './karaokeTypes';

const MIC_HEADLINE: Record<MicStatus, string> = {
  idle: '準備中…',
  listening: '正在聽你唸…',
  denied: '麥克風未授權',
  unsupported: '此瀏覽器不支援語音辨識',
  error: '麥克風暫時無法使用',
};

function micReason(status: MicStatus, message: string) {
  if (message) return message;
  if (status === 'denied') return '瀏覽器沒有取得麥克風權限，所以無法評分。';
  if (status === 'unsupported') return '此瀏覽器不支援語音辨識。';
  if (status === 'error') return '麥克風目前無法使用。';
  return '麥克風尚未就緒，請稍候或按重試。';
}

export function VoiceCuePanel({
  micStatus,
  micMessage,
  voicePhase,
  transcript,
  voiceLine,
  showFurigana,
  showPitchAccent,
  followRemain,
  followTotal,
  voiceScore,
  onSkip,
  onRetryMic,
  onSwitchToRhythm,
  compact = false,
}: {
  micStatus: MicStatus;
  micMessage: string;
  voicePhase: VoicePhase;
  transcript: string;
  voiceLine: KaraokeLine | null;
  showFurigana: boolean;
  showPitchAccent: boolean;
  followRemain: number;
  followTotal: number;
  voiceScore: number;
  onSkip: () => void;
  onRetryMic: () => void;
  onSwitchToRhythm: () => void;
  compact?: boolean;
}) {
  const blocked = micStatus === 'denied' || micStatus === 'unsupported' || micStatus === 'error';
  const preflight = blocked || voicePhase === 'blocked';
  const headline = micStatus === 'listening'
    ? (voicePhase === 'follow' ? '正在聽你唸…' : '正在聽原唱示範…')
    : MIC_HEADLINE[micStatus];
  const preflightTitle = micStatus === 'unsupported'
    ? '此瀏覽器無法使用麥克風，不是你的發音問題'
    : micStatus === 'error'
      ? '麥克風暫時無法使用，不是你的發音問題'
      : '麥克風沒有開啟，不是你的發音問題';
  const preflightNote = micStatus === 'unsupported'
    ? '請改用支援語音辨識的瀏覽器，或直接改玩下落音遊。'
    : '允許麥克風後就能繼續評分；不想開麥克風也可以直接改玩下落音遊。';

  return <div className={`karaoke-voice-panel ${compact ? 'is-compact' : ''}`}>
    <div className={`karaoke-mic ${micStatus === 'listening' ? 'listening' : ''} ${preflight ? 'is-blocked' : ''}`}>
      <span className="karaoke-mic-icon"><GameIcon name={preflight ? 'warning' : 'mic'} size={18} /></span>
      <div>
        <strong>{headline}</strong>
        <small>
          {preflight
            ? micReason(micStatus, micMessage)
            : transcript
              ? `辨識到：${transcript}`
              : voicePhase === 'follow'
                ? '用正常說話語氣唸出這句日文，慢一點也沒關係。'
                : '先聽原唱示範，這句播完就換你唸。'}
        </small>
      </div>
    </div>
    {preflight ? <>
      <div className="karaoke-mic-preflight" role="alert">
        <strong className="inline-flex items-center gap-1">
          <GameIcon name="warning" size={16} />{preflightTitle}
        </strong>
        <p>{micReason(micStatus, micMessage)}</p>
        <p className="karaoke-mic-preflight-note">{preflightNote}</p>
        <div className="karaoke-mic-preflight-actions">
          <button
            type="button"
            className="karaoke-mic-retry"
            onClick={onRetryMic}
            disabled={micStatus === 'unsupported'}
            title={micStatus === 'unsupported' ? '此瀏覽器不支援語音辨識，請改玩下落音遊' : undefined}
          >
            <GameIcon name="mic" size={14} /> 允許麥克風再試一次
          </button>
          <button type="button" className="karaoke-mic-rhythm" onClick={onSwitchToRhythm}>
            <GameIcon name="music" size={14} /> 改玩下落音遊
          </button>
        </div>
      </div>
      {voicePhase === 'demo' && <p className="karaoke-hint">示範播放完畢後會停在這裡，不會進入跟讀倒數。</p>}
    </> : <>
      <div className={`karaoke-voice-cue phase-${voicePhase}`}>
        {voicePhase === 'demo' && <>
          <strong className="inline-flex items-center gap-1"><GameIcon name="sound" size={14} />原唱示範中</strong>
          <span>仔細聽這一句，播放結束會自動暫停，換你跟著唸。</span>
        </>}
        {voicePhase === 'follow' && voiceLine && <>
          <strong className="karaoke-voice-title inline-flex items-center gap-1"><GameIcon name="mic" size={14} />輪到你唸囉！</strong>
          <p className="karaoke-voice-sub">（用正常說話語氣唸出這句日文）</p>
          <p className="karaoke-voice-line"><FuriganaText line={voiceLine} showFurigana={showFurigana} /></p>
          <KaraokePitchGuide line={voiceLine} showPitchAccent={showPitchAccent} compact />
          <div className="karaoke-countdown" role="timer" aria-label={`剩餘 ${Math.ceil(followRemain)} 秒`}>
            <i style={{ width: `${Math.round(clamp(followRemain / Math.max(1, followTotal)) * 100)}%` }} />
            <span>{Math.ceil(followRemain)}s</span>
          </div>
        </>}
        {voicePhase === 'cleared' && <strong className="karaoke-voice-title is-clear inline-flex items-center gap-1"><GameIcon name="sparkle" size={14} />發音超標準！</strong>}
        {voicePhase === 'idle' && <strong className="inline-flex items-center gap-1"><GameIcon name="mic" size={14} />朗讀模式</strong>}
      </div>
      <div className="karaoke-voice-actions">
        <button type="button" className="karaoke-skip" onClick={onSkip}>⏭ 跳過此句</button>
        <span className="karaoke-voice-score">發音吻合度 {Math.round(voiceScore * 100)}% · 65% 即過關</span>
      </div>
    </>}
  </div>;
}
