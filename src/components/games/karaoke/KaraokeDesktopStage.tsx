'use client';

/** 桌機版練唱舞台：播放器欄、歌詞欄與下方判定控制台。 */

import type { MutableRefObject, RefObject } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { parseFurigana, type KaraokeLine, type KaraokeSong } from '../../../data/karaokeSongs';
import { FallingBoard } from './KaraokeFallingBoard';
import { useI18n } from '../../../i18n';
import { KaraokeLyricsStage } from './KaraokeLyricsStage';
import { KaraokeNowPlaying, KaraokeSyncBar } from './KaraokeControls';
import { VoiceCuePanel } from './KaraokeVoicePanel';
import { GREAT_WINDOW, PERFECT_WINDOW } from './karaokeChart';
import type {
  FallingNote,
  HitGrade,
  MicStatus,
  NoteResult,
  NoteBurst,
  PlayMode,
  PlayerStatus,
  VoicePhase,
} from './karaokeTypes';

/** 判定窗秒數文案由譜面常數產生，說明文字才不會和判定邏輯脫鉤 */
function windowLabel(seconds: number) {
  return `±${Number(seconds.toFixed(2))} 秒`;
}

export function KaraokeDesktopStage({
  song,
  mode,
  speechSupported,
  playerHostRef,
  playerStatus,
  videoFailed,
  videoId,
  needsPlayTap,
  statusText,
  playing,
  currentTime,
  offset,
  activeIndex,
  lineProgress,
  segmentProgress,
  combo,
  matchedWords,
  expanded,
  bursts,
  activeLineRef,
  chart,
  noteResults,
  stageRef,
  noteRefs,
  hitGrade,
  lanePulse,
  singingLine,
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
  notice,
  onSwitchMode,
  onTogglePlayback,
  onToggleFurigana,
  onTogglePitchAccent,
  onStop,
  onNudgeOffset,
  onApplyOffset,
  onRequestPlay,
  onSeekToLine,
  onToggleFallback,
  onToggleCapsule,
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
  videoId: string;
  needsPlayTap: boolean;
  statusText: string;
  playing: boolean;
  currentTime: number;
  offset: number;
  activeIndex: number;
  lineProgress: number;
  segmentProgress: number;
  combo: number;
  matchedWords: Record<number, number[]>;
  expanded: string | null;
  bursts: NoteBurst[];
  activeLineRef: RefObject<HTMLElement>;
  chart: FallingNote[];
  noteResults: Record<string, NoteResult>;
  stageRef: MutableRefObject<HTMLDivElement | null>;
  noteRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  hitGrade: HitGrade | null;
  lanePulse: { lane: number; id: number } | null;
  singingLine: KaraokeLine | null;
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
  notice: string;
  onSwitchMode: (mode: PlayMode) => void;
  onTogglePlayback: () => void;
  onToggleFurigana: () => void;
  onTogglePitchAccent: () => void;
  onStop: () => void;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
  onRequestPlay: () => void;
  onSeekToLine: (index: number) => void;
  onToggleFallback: () => void;
  onToggleCapsule: (key: string) => void;
  onHitLane: (lane: number) => void;
  onSkipVoice: () => void;
  onRetryMic: () => void;
}) {
  const { t } = useI18n();
  return <div className="karaoke-stage">
    <KaraokeNowPlaying
      song={song}
      mode={mode}
      onSwitchMode={onSwitchMode}
      speechSupported={speechSupported}
      onTogglePlayback={onTogglePlayback}
      playing={playing}
      showFurigana={showFurigana}
      onToggleFurigana={onToggleFurigana}
      showPitchAccent={showPitchAccent}
      onTogglePitchAccent={onTogglePitchAccent}
      fallback={fallback}
      onToggleFallback={onToggleFallback}
      onStop={onStop}
    />

    <div className="karaoke-player-layout">
      <div className="karaoke-player-column">
        <div className={`karaoke-yt-frame ${videoFailed ? 'has-error' : ''}`}>
          <div ref={playerHostRef} className="karaoke-yt-host" />
          {playerStatus !== 'ready' && <div className="karaoke-yt-placeholder">
            <span>{playerStatus === 'error' ? <GameIcon name="warning" size={18} /> : <GameIcon name="video" size={18} />}</span>
            <p>{playerStatus === 'error' ? t('這支影片無法嵌入播放') : t('正在載入 YouTube 原曲…')}</p>
          </div>}
          {videoFailed && <p className="karaoke-yt-error">{t('已自動切換「內建旋律導唱」，仍可完整練習。')}</p>}
          {needsPlayTap && <button type="button" className="karaoke-desktop-play-overlay" onClick={onRequestPlay}>
            <span><GameIcon name="play" size={30} /></span>
            <b>{t('點一下開始播放')}</b>
            <small>{t('YouTube 已就緒，點擊後歌詞與判定會自動同步')}</small>
          </button>}
        </div>
        <div className="karaoke-player-meta">
          <span className="karaoke-source-badge"><GameIcon name="play" size={12} /> {t('內建 MV')}</span>
          <span className="karaoke-player-status">{t(statusText)}</span>
          <span className="karaoke-player-channel">{song.channel}</span>
          <a
            className="karaoke-youtube"
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer noopener"
          >{t('在 YouTube 開啟')}</a>
        </div>

        <KaraokeSyncBar offset={offset} onNudgeOffset={onNudgeOffset} onApplyOffset={onApplyOffset} />
      </div>

      <KaraokeLyricsStage
        song={song}
        activeIndex={activeIndex}
        lineProgress={lineProgress}
        showFurigana={showFurigana}
        showPitchAccent={showPitchAccent}
        matchedWords={matchedWords}
        expanded={expanded}
        onToggleCapsule={onToggleCapsule}
        onSeek={onSeekToLine}
        bursts={bursts}
        activeRef={activeLineRef}
        currentTime={currentTime}
        offset={offset}
        combo={combo}
        segmentProgress={segmentProgress}
      />
    </div>

    <div className={`karaoke-control-deck karaoke-falling-deck ${mode === 'rhythm' && combo >= 5 ? 'is-gold' : ''}`}>
      {mode === 'rhythm' ? <>
        <div className="karaoke-falling-head">
          <strong className="inline-flex items-center gap-1"><GameIcon name="music" size={14} />{t('下落式歌詞單字音 Game')}</strong>
          <span>{t('D / F / J 或 1 / 2 / 3 · 手機直接點軌道')}</span>
        </div>
        <div className="karaoke-falling-subtitle" aria-live="polite">
          <span className="karaoke-falling-subtitle-tag">{t('♪ 現在演唱')}</span>
          <p>
            {singingLine
              ? parseFurigana(singingLine.jp).map((segment, segmentIndex) => segment.ruby && showFurigana
                ? <ruby key={segmentIndex}>{segment.text}<rt>{segment.ruby}</rt></ruby>
                : <span key={segmentIndex}>{segment.text}</span>)
              : <span className="karaoke-falling-subtitle-idle">{t('準備中…下一句即將進場')}</span>}
          </p>
          {singingLine && <small>{singingLine.zh}</small>}
        </div>
        <FallingBoard
          chart={chart}
          noteResults={noteResults}
          stageRef={stageRef}
          noteRefs={noteRefs}
          hitGrade={hitGrade}
          combo={combo}
          lanePulse={lanePulse}
          onHitLane={onHitLane}
        />
        <p className="karaoke-hint">{t('每句只精選 1～2 個重音核心詞。卡片落到發光判定線時按下對應軌道：PERFECT（{perfect}）金色光爆、GREAT（{great}）粉藍光圈；軌道上方的字幕條會同步顯示目前演唱的句子。擊中後歌詞立刻鍍金，整句全中觸發發光獎勵。', { perfect: windowLabel(PERFECT_WINDOW), great: windowLabel(GREAT_WINDOW) })}</p>
      </> : <>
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
        />
      </>}
    </div>
    {notice && <p className="karaoke-notice">{notice}</p>}
    <p className="karaoke-hint karaoke-click-hint"><GameIcon name="bulb" size={13} /> {t('點擊任一句歌詞，YouTube 會立刻跳回該句開頭重播。')}</p>
  </div>;
}
