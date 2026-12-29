'use client';

/** 手機版練唱舞台：影片 + HUD、目前句焦點、下落區或朗讀面板。 */

import type { CSSProperties, MutableRefObject, RefObject } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeLine, KaraokeSong } from '../../../data/karaokeSongs';
import { FallingBoard } from './KaraokeFallingBoard';
import { FuriganaText } from './KaraokeLyricsStage';
import { KaraokePitchGuide } from './KaraokePitchAccent';
import { KaraokeMobileDrawer, KaraokeMobileToolbar } from './KaraokeControls';
import { VoiceCuePanel } from './KaraokeVoicePanel';
import { clamp } from './karaokeChart';
import { useI18n } from '../../../i18n';
import type {
  FallingNote,
  HitGrade,
  MicStatus,
  NoteResult,
  PlayMode,
  PlayerStatus,
  VoicePhase,
} from './karaokeTypes';

export function KaraokeMobileStage({
  song,
  mode,
  speechSupported,
  playerHostRef,
  playerStatus,
  videoFailed,
  needsPlayTap,
  playing,
  statusText,
  liveAccuracy,
  combo,
  activeIndex,
  lineProgress,
  focusLine,
  nextFocusLine,
  chart,
  noteResults,
  stageRef,
  noteRefs,
  hitGrade,
  lanePulse,
  micStatus,
  micMessage,
  voicePhase,
  transcript,
  voiceLine,
  followRemain,
  followTotal,
  voiceScore,
  showFurigana,
  showPitchAccent,
  fallback,
  offset,
  mobilePanel,
  notice,
  onStop,
  onToggleSync,
  onSwitchMode,
  onToggleFurigana,
  onTogglePitchAccent,
  onToggleFallback,
  onSeekToLine,
  onNudgeOffset,
  onApplyOffset,
  onRequestMobilePlay,
  onTogglePlayback,
  onHitLane,
  onSkipVoice,
  onRetryMic,
}: {
  song: KaraokeSong;
  mode: PlayMode;
  speechSupported: boolean;
  playerHostRef: RefObject<HTMLDivElement>;
  playerStatus: PlayerStatus;
  videoFailed: boolean;
  needsPlayTap: boolean;
  playing: boolean;
  statusText: string;
  liveAccuracy: number;
  combo: number;
  activeIndex: number;
  lineProgress: number;
  focusLine: KaraokeLine | null;
  nextFocusLine: KaraokeLine | null;
  chart: FallingNote[];
  noteResults: Record<string, NoteResult>;
  stageRef: MutableRefObject<HTMLDivElement | null>;
  noteRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  hitGrade: HitGrade | null;
  lanePulse: { lane: number; id: number } | null;
  micStatus: MicStatus;
  micMessage: string;
  voicePhase: VoicePhase;
  transcript: string;
  voiceLine: KaraokeLine | null;
  followRemain: number;
  followTotal: number;
  voiceScore: number;
  showFurigana: boolean;
  showPitchAccent: boolean;
  fallback: boolean;
  offset: number;
  mobilePanel: 'none' | 'sync';
  notice: string;
  onStop: () => void;
  onToggleSync: () => void;
  onSwitchMode: (mode: PlayMode) => void;
  onToggleFurigana: () => void;
  onTogglePitchAccent: () => void;
  onToggleFallback: () => void;
  onSeekToLine: (index: number) => void;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
  onRequestMobilePlay: () => void;
  onTogglePlayback: () => void;
  onHitLane: (lane: number) => void;
  onSkipVoice: () => void;
  onRetryMic: () => void;
}) {
  const { t } = useI18n();
  const micBlocked = micStatus === 'denied' || micStatus === 'unsupported' || micStatus === 'error' || voicePhase === 'blocked';
  return <div className="karaoke-mobile-stage">
    <KaraokeMobileToolbar
      onStop={onStop}
      mobilePanel={mobilePanel}
      onToggleSync={onToggleSync}
      mode={mode}
      onSwitchMode={onSwitchMode}
      speechSupported={speechSupported}
    />

    {mobilePanel === 'sync' && <KaraokeMobileDrawer
      showFurigana={showFurigana}
      onToggleFurigana={onToggleFurigana}
      showPitchAccent={showPitchAccent}
      onTogglePitchAccent={onTogglePitchAccent}
      fallback={fallback}
      onToggleFallback={onToggleFallback}
      onSeekToLine={onSeekToLine}
      offset={offset}
      onNudgeOffset={onNudgeOffset}
      onApplyOffset={onApplyOffset}
    />}

    <div className="karaoke-mobile-console">
      {needsPlayTap && <p className="karaoke-mobile-guide" role="status">
        {t('請輕點一下影片中央的播放按鈕，音樂響起後遊戲與歌詞就會自動同步啟動！')}
      </p>}

      <div className="karaoke-mobile-top">
        <div className={`karaoke-yt-frame karaoke-mobile-video h-28 ${videoFailed ? 'has-error' : ''}`}>
          <div ref={playerHostRef} className="karaoke-yt-host" />
          {playerStatus !== 'ready' && <div className="karaoke-yt-placeholder">
            <span>{playerStatus === 'error' ? <GameIcon name="warning" size={18} /> : <GameIcon name="video" size={18} />}</span>
            <p>{playerStatus === 'error' ? t('無法嵌入播放') : t('載入原曲…')}</p>
          </div>}
          {needsPlayTap && <button type="button" className="karaoke-mobile-play-overlay" onClick={onRequestMobilePlay}>
            <span><GameIcon name="play" size={18} /></span>
            <b>{t('輕點播放')}</b>
          </button>}
        </div>
        <div className="karaoke-mobile-hud">
          <div className="karaoke-mobile-hud-title">
            <strong>{song.title}</strong>
            <span>{t(statusText)}</span>
          </div>
          <div className="karaoke-mobile-stats">
            {micBlocked
              ? <span className="inline-flex items-center gap-1"><GameIcon name="warning" size={12} />{t('麥克風未開啟')}</span>
              : <span className="inline-flex items-center gap-1"><GameIcon name="target" size={12} />{liveAccuracy}%</span>}
            <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={12} />{combo} COMBO</span>
          </div>
          <div className="karaoke-mobile-hud-actions">
            <button type="button" onClick={onTogglePlayback}>{playing ? t('⏸ 暫停') : t('▶ 播放')}</button>
            <button type="button" className="is-stop" onClick={onStop}>{t('⏹ 停止')}</button>
          </div>
        </div>
      </div>

      <div className="karaoke-mobile-focus">
        <div className="karaoke-mobile-focus-head">
          <span>{t('第 {current} / {total} 句', { current: activeIndex + 1 > 0 ? activeIndex + 1 : 1, total: song.lines.length })}</span>
          <span className="inline-flex items-center gap-1">
            {micBlocked
              ? <><GameIcon name="warning" size={12} />{t('麥克風未開啟')} ·</>
              : <><GameIcon name="target" size={12} />{liveAccuracy}% ·</>}
            <GameIcon name="flame" size={12} />{combo}
          </span>
        </div>
        <p
          className="karaoke-mobile-current"
          style={{ '--karaoke-fill': `${Math.round(clamp(lineProgress) * 100)}%` } as CSSProperties}
        >
          {focusLine ? <FuriganaText line={focusLine} showFurigana={showFurigana} /> : '準備中…'}
        </p>
        <KaraokePitchGuide line={focusLine} showPitchAccent={showPitchAccent} compact showLegend />
        <p className="karaoke-mobile-zh">{focusLine?.zh ?? '下一句即將進場'}</p>
        <p className="karaoke-mobile-next">
          {nextFocusLine
            ? `下一句：${nextFocusLine.jp.replace(/\([^)]*\)/g, '')}`
            : '最後一句，唱完就收工！'}
        </p>
      </div>

      {mode === 'rhythm' ? <div className="karaoke-mobile-bottom">
        <FallingBoard
          chart={chart}
          noteResults={noteResults}
          stageRef={stageRef}
          noteRefs={noteRefs}
          hitGrade={hitGrade}
          combo={combo}
          lanePulse={lanePulse}
          onHitLane={onHitLane}
          className="karaoke-falling-mobile"
        />
      </div> : <div className="karaoke-mobile-bottom">
        <VoiceCuePanel
          micStatus={micStatus}
          micMessage={micMessage}
          voicePhase={voicePhase}
          transcript={transcript}
          voiceLine={voiceLine}
          showFurigana={showFurigana}
          showPitchAccent={showPitchAccent}
          followRemain={followRemain}
          followTotal={followTotal}
          voiceScore={voiceScore}
          onSkip={onSkipVoice}
          onRetryMic={onRetryMic}
          onSwitchToRhythm={() => onSwitchMode('rhythm')}
          compact
        />
      </div>}
    </div>
    {notice && <p className="karaoke-notice karaoke-mobile-toast">{notice}</p>}
  </div>;
}
