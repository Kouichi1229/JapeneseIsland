'use client';

/**
 * 播放與時間軸控制列：桌面播放列、歌詞時間軸微調、影片來源面板，
 * 以及手機版工具列與微調抽屜。所有播放動作都由 KaraokeGame 傳入。
 */

import type { FormEvent } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeSong } from '../../../data/karaokeSongs';
import { formatOffset } from './karaokeChart';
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
      <button type="button" onClick={onStop}>⏹ 停止練唱</button>
    </div>
  </div>;
}

export function KaraokeSyncBar({
  offset,
  onNudgeOffset,
  onApplyOffset,
}: {
  offset: number;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
}) {
  return <div className="karaoke-sync-bar" role="group" aria-label="歌詞時間軸微調">
    <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />歌詞時間軸微調</span>
    <button type="button" onClick={() => onNudgeOffset(-1)} title="讓歌詞提前 1 秒出現">⏪ 歌詞提前 1s</button>
    <button type="button" onClick={() => onNudgeOffset(-0.2)} title="讓歌詞提前 0.2 秒出現">⏪ -0.2s</button>
    <output className="karaoke-sync-value" aria-live="polite">偏移: {formatOffset(offset)}</output>
    <button type="button" onClick={() => onNudgeOffset(0.2)} title="讓歌詞延後 0.2 秒出現">+0.2s ⏩</button>
    <button type="button" onClick={() => onNudgeOffset(1)} title="讓歌詞延後 1 秒出現">歌詞延後 1s ⏩</button>
    <button type="button" className="karaoke-sync-reset" onClick={() => onApplyOffset(0)} title="偏移歸零" aria-label="偏移歸零">↺</button>
  </div>;
}

export function KaraokeMobileSyncBar({
  offset,
  onNudgeOffset,
  onApplyOffset,
}: {
  offset: number;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
}) {
  return <div className="karaoke-sync-bar" role="group" aria-label="歌詞時間軸微調">
    <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />時間軸</span>
    <button type="button" onClick={() => onNudgeOffset(-1)} title="讓歌詞提前 1 秒出現">⏪ 1s</button>
    <button type="button" onClick={() => onNudgeOffset(-0.2)} title="讓歌詞提前 0.2 秒出現">⏪ 0.2s</button>
    <output className="karaoke-sync-value" aria-live="polite">{formatOffset(offset)}</output>
    <button type="button" onClick={() => onNudgeOffset(0.2)} title="讓歌詞延後 0.2 秒出現">0.2s ⏩</button>
    <button type="button" onClick={() => onNudgeOffset(1)} title="讓歌詞延後 1 秒出現">1s ⏩</button>
    <button type="button" className="karaoke-sync-reset" onClick={() => onApplyOffset(0)} title="偏移歸零" aria-label="偏移歸零">↺</button>
  </div>;
}

export function KaraokeSourcePanel({
  open,
  onToggle,
  onSubmit,
  customInput,
  onCustomInput,
  customError,
  onSeekToLine,
  onAlignToFirstLine,
  fallback,
  onToggleFallback,
}: {
  open: boolean;
  onToggle: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  customInput: string;
  onCustomInput: (value: string) => void;
  customError: string;
  onSeekToLine: (index: number) => void;
  onAlignToFirstLine: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
}) {
  return <details
    className="karaoke-source-panel"
    open={open}
    onToggle={(event) => onToggle(event.currentTarget.open)}
  >
    <summary className="inline-flex items-center gap-1"><GameIcon name="gear" size={13} />更換影片 ID／貼上自訂 YouTube 網址</summary>
    <form className="karaoke-source-form" onSubmit={onSubmit}>
      <input
        value={customInput}
        onChange={(event) => onCustomInput(event.target.value)}
        placeholder="https://www.youtube.com/watch?v=... 或 11 碼 Video ID"
        aria-label="自訂 YouTube 影片網址"
      />
      <button type="submit">套用</button>
    </form>
    {customError && <p className="karaoke-source-error">{customError}</p>}
    <div className="karaoke-source-toggles">
      <button type="button" onClick={() => onSeekToLine(0)}>⏪ 回到教學段開頭</button>
      <button type="button" onClick={onAlignToFirstLine}><GameIcon name="target" size={13} /> 以目前播放時間對齊第一句</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}>
        <GameIcon name="music" size={13} /> 內建旋律導唱 {fallback ? '開' : '關'}
      </button>
    </div>
    <p className="karaoke-source-note">時間軸以內建影片的官方字幕／同步歌詞標記；換成其他版本或翻唱時，播到副歌第一句的瞬間按「對齊第一句」，或用上方「歌詞時間軸微調」逐格校正，校準值會自動記住。</p>
  </details>;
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
    ><GameIcon name="clock" size={13} /> 微調</button>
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
  offset,
  onNudgeOffset,
  onApplyOffset,
}: {
  showFurigana: boolean;
  onToggleFurigana: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
  onSeekToLine: (index: number) => void;
  offset: number;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
}) {
  return <div className="karaoke-mobile-drawer">
    <KaraokeMobileSyncBar offset={offset} onNudgeOffset={onNudgeOffset} onApplyOffset={onApplyOffset} />
    <div className="karaoke-source-toggles">
      <button type="button" onClick={onToggleFurigana}>{showFurigana ? '隱藏假名' : '顯示假名'}</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}><GameIcon name="music" size={13} /> 內建導唱</button>
      <button type="button" onClick={() => onSeekToLine(0)}>⏪ 回到開頭</button>
    </div>
  </div>;
}
