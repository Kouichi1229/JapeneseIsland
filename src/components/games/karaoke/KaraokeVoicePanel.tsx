'use client';

/** 朗讀模式的麥克風狀態、示範／跟讀提示與發音吻合度。 */

import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeLine } from '../../../data/karaokeSongs';
import { FuriganaText } from './KaraokeLyricsStage';
import { clamp } from './karaokeChart';
import type { VoicePhase } from './karaokeTypes';

export function VoiceCuePanel({
  micStatus,
  voicePhase,
  transcript,
  voiceLine,
  showFurigana,
  followRemain,
  followTotal,
  voiceScore,
  onSkip,
  compact = false,
}: {
  micStatus: 'idle' | 'listening' | 'denied' | 'unsupported';
  voicePhase: VoicePhase;
  transcript: string;
  voiceLine: KaraokeLine | null;
  showFurigana: boolean;
  followRemain: number;
  followTotal: number;
  voiceScore: number;
  onSkip: () => void;
  compact?: boolean;
}) {
  return <div className={`karaoke-voice-panel ${compact ? 'is-compact' : ''}`}>
    <div className={`karaoke-mic ${micStatus === 'listening' ? 'listening' : ''}`}>
      <span className="karaoke-mic-icon"><GameIcon name="mic" size={18} /></span>
      <div>
        <strong>{micStatus === 'listening' ? (voicePhase === 'follow' ? '正在聽你唸…' : '正在聽原唱示範…') : micStatus === 'denied' ? '麥克風未授權' : micStatus === 'unsupported' ? '此瀏覽器不支援語音辨識' : '準備中…'}</strong>
        <small>{transcript ? `辨識到：${transcript}` : voicePhase === 'follow' ? '用正常說話語氣唸出這句日文，慢一點也沒關係。' : '先聽原唱示範，這句播完就換你唸。'}</small>
      </div>
    </div>
    <div className={`karaoke-voice-cue phase-${voicePhase}`}>
      {voicePhase === 'demo' && <>
        <strong className="inline-flex items-center gap-1"><GameIcon name="sound" size={14} />原唱示範中</strong>
        <span>仔細聽這一句，播放結束會自動暫停，換你跟著唸。</span>
      </>}
      {voicePhase === 'follow' && voiceLine && <>
        <strong className="karaoke-voice-title inline-flex items-center gap-1"><GameIcon name="mic" size={14} />輪到你唸囉！</strong>
        <p className="karaoke-voice-sub">（用正常說話語氣唸出這句日文）</p>
        <p className="karaoke-voice-line"><FuriganaText line={voiceLine} showFurigana={showFurigana} /></p>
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
    {micStatus === 'denied' && <p className="karaoke-hint">請允許麥克風權限，或改用音遊節奏模式。</p>}
    {micStatus === 'unsupported' && <p className="karaoke-hint">此瀏覽器不支援語音辨識，已為你切換到音遊節奏模式。</p>}
  </div>;
}
