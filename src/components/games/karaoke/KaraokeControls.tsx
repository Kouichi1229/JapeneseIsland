'use client';

/**
 * 播放控制列：桌面播放列、手機版工具列與工具抽屜。
 * 所有播放動作都由 KaraokeGame 傳入。
 */

import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeSong } from '../../../data/karaokeSongs';
import type { PlayMode } from './karaokeTypes';

export function KaraokeNowPlaying({
  song,
  mode,
  onSwitchMode,
  speechSupported,
  onTogglePlayback,
  playing,
  showFurigana,
  onToggleFurigana,
  fallback,
  onToggleFallback,
  onStop,
}: {
  song: KaraokeSong;
  mode: PlayMode;
  onSwitchMode: (mode: PlayMode) => void;
  speechSupported: boolean;
  onTogglePlayback: () => void;
  playing: boolean;
  showFurigana: boolean;
  onToggleFurigana: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
  onStop: () => void;
}) {
  return <div className="karaoke-now-playing">
    <div>
      <strong>{song.title}<small>／{song.artist}</small></strong>
      <span>{song.segmentLabel} · {song.levelLabel} · {mode === 'voice' ? '跟著原唱唸' : '下落單字音'}</span>
    </div>
    <div className="karaoke-now-actions">
      <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => onSwitchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> 朗讀</button>
      <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => onSwitchMode('rhythm')}><GameIcon name="music" size={13} /> 音遊</button>
      <button type="button" onClick={onTogglePlayback}>{playing ? '⏸ 暫停' : '▶ 播放'}</button>
      <button type="button" onClick={onToggleFurigana}>{showFurigana ? '隱藏假名' : '顯示假名'}</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}><GameIcon name="music" size={13} /> 內建導唱</button>
      <button type="button" onClick={onStop}>⏹ 停止練唱</button>
    </div>
  </div>;
}

export function KaraokeMobileToolbar({
  onStop,
  mobilePanel,
  onToggleSync,
  mode,
  onSwitchMode,
  speechSupported,
  onClose,
}: {
  onStop: () => void;
  mobilePanel: 'none' | 'sync';
  onToggleSync: () => void;
  mode: PlayMode;
  onSwitchMode: (mode: PlayMode) => void;
  speechSupported: boolean;
  onClose: () => void;
}) {
  return <div className="karaoke-mobile-toolbar">
    <button type="button" className="karaoke-mobile-chip" onClick={onStop}><GameIcon name="music" size={13} /> 換歌</button>
    <button
      type="button"
      className={`karaoke-mobile-chip ${mobilePanel === 'sync' ? 'is-on' : ''}`}
      aria-expanded={mobilePanel === 'sync'}
      onClick={onToggleSync}
    ><GameIcon name="clock" size={13} /> 工具</button>
    <div className="karaoke-mobile-modes">
      <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => onSwitchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> 朗讀</button>
      <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => onSwitchMode('rhythm')}><GameIcon name="music" size={13} /> 音遊</button>
    </div>
    <button type="button" className="karaoke-mobile-close" onClick={onClose} aria-label="關閉卡拉 OK">×</button>
  </div>;
}

export function KaraokeMobileDrawer({
  showFurigana,
  onToggleFurigana,
  fallback,
  onToggleFallback,
  onSeekToLine,
}: {
  showFurigana: boolean;
  onToggleFurigana: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
  onSeekToLine: (index: number) => void;
}) {
  return <div className="karaoke-mobile-drawer">
    <div className="karaoke-source-toggles">
      <button type="button" onClick={onToggleFurigana}>{showFurigana ? '隱藏假名' : '顯示假名'}</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}><GameIcon name="music" size={13} /> 內建導唱</button>
      <button type="button" onClick={() => onSeekToLine(0)}>⏪ 回到開頭</button>
    </div>
  </div>;
}
