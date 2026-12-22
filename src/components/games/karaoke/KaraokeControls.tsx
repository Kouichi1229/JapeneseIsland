'use client';

/**
 * 播放與時間軸控制列：桌面播放列、歌詞時間軸微調，
 * 以及手機版工具列與微調抽屜。所有播放動作都由 KaraokeGame 傳入。
 */

import { GameIcon } from '../../ui/GameIcons';
import type { KaraokeSong } from '../../../data/karaokeSongs';
import { formatOffset } from './karaokeChart';
import type { PlayMode } from './karaokeTypes';
import { useI18n } from '../../../i18n';

export function KaraokeNowPlaying({
  song,
  mode,
  onSwitchMode,
  speechSupported,
  onTogglePlayback,
  playing,
  showFurigana,
  onToggleFurigana,
  showPitchAccent,
  onTogglePitchAccent,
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
  showPitchAccent: boolean;
  onTogglePitchAccent: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
  onStop: () => void;
}) {
  const { t } = useI18n();
  return <div className="karaoke-now-playing">
    <div>
      <strong>{song.title}<small>／{song.artist}</small></strong>
      <span>{song.segmentLabel} · {song.levelLabel} · {mode === 'voice' ? t('跟著原唱唸') : t('下落單字音')}</span>
    </div>
    <div className="karaoke-now-actions">
      <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => onSwitchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> {t('朗讀')}</button>
      <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => onSwitchMode('rhythm')}><GameIcon name="music" size={13} /> {t('音遊')}</button>
      <button type="button" onClick={onTogglePlayback}>{playing ? t('⏸ 暫停') : t('▶ 播放')}</button>
      <button type="button" onClick={onToggleFurigana}>{showFurigana ? t('隱藏假名') : t('顯示假名')}</button>
      <button type="button" className={showPitchAccent ? 'is-on' : ''} onClick={onTogglePitchAccent}>{showPitchAccent ? t('重音 ON') : t('重音 OFF')}</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}><GameIcon name="music" size={13} /> {t('內建導唱')}</button>
      <button type="button" onClick={onStop}>{t('⏹ 停止練唱')}</button>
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
  const { t } = useI18n();
  return <div className="karaoke-sync-bar" role="group" aria-label={t('歌詞時間軸微調')}>
    <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />{t('歌詞時間軸微調')}</span>
    <button type="button" onClick={() => onNudgeOffset(-1)} title={t('讓歌詞提前 1 秒出現')}>⏪ {t('歌詞提前 1s')}</button>
    <button type="button" onClick={() => onNudgeOffset(-0.2)} title={t('讓歌詞提前 0.2 秒出現')}>⏪ -0.2s</button>
    <output className="karaoke-sync-value" aria-live="polite">{t('偏移: {value}', { value: formatOffset(offset) })}</output>
    <button type="button" onClick={() => onNudgeOffset(0.2)} title={t('讓歌詞延後 0.2 秒出現')}>+0.2s ⏩</button>
    <button type="button" onClick={() => onNudgeOffset(1)} title={t('讓歌詞延後 1 秒出現')}>{t('歌詞延後 1s')} ⏩</button>
    <button type="button" className="karaoke-sync-reset" onClick={() => onApplyOffset(0)} title={t('偏移歸零')} aria-label={t('偏移歸零')}>↺</button>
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
  const { t } = useI18n();
  return <div className="karaoke-sync-bar" role="group" aria-label={t('歌詞時間軸微調')}>
    <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />{t('時間軸')}</span>
    <button type="button" onClick={() => onNudgeOffset(-1)} title={t('讓歌詞提前 1 秒出現')}>⏪ 1s</button>
    <button type="button" onClick={() => onNudgeOffset(-0.2)} title={t('讓歌詞提前 0.2 秒出現')}>⏪ 0.2s</button>
    <output className="karaoke-sync-value" aria-live="polite">{formatOffset(offset)}</output>
    <button type="button" onClick={() => onNudgeOffset(0.2)} title={t('讓歌詞延後 0.2 秒出現')}>0.2s ⏩</button>
    <button type="button" onClick={() => onNudgeOffset(1)} title={t('讓歌詞延後 1 秒出現')}>1s ⏩</button>
    <button type="button" className="karaoke-sync-reset" onClick={() => onApplyOffset(0)} title={t('偏移歸零')} aria-label={t('偏移歸零')}>↺</button>
  </div>;
}

export function KaraokeMobileToolbar({
  onStop,
  mobilePanel,
  onToggleSync,
  mode,
  onSwitchMode,
  speechSupported,
}: {
  onStop: () => void;
  mobilePanel: 'none' | 'sync';
  onToggleSync: () => void;
  mode: PlayMode;
  onSwitchMode: (mode: PlayMode) => void;
  speechSupported: boolean;
}) {
  const { t } = useI18n();
  return <div className="karaoke-mobile-toolbar">
    <button
      type="button"
      className={`karaoke-mobile-chip ${mobilePanel === 'sync' ? 'is-on' : ''}`}
      aria-expanded={mobilePanel === 'sync'}
      onClick={onToggleSync}
    ><GameIcon name="clock" size={13} /> {t('微調')}</button>
    <div className="karaoke-mobile-modes">
      <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => onSwitchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> {t('朗讀')}</button>
      <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => onSwitchMode('rhythm')}><GameIcon name="music" size={13} /> {t('音遊')}</button>
    </div>
    <button type="button" className="karaoke-mobile-back" onClick={onStop}><GameIcon name="arrowLeft" size={13} /> {t('回到大廳')}</button>
  </div>;
}

export function KaraokeMobileDrawer({
  showFurigana,
  onToggleFurigana,
  showPitchAccent,
  onTogglePitchAccent,
  fallback,
  onToggleFallback,
  onSeekToLine,
  offset,
  onNudgeOffset,
  onApplyOffset,
}: {
  showFurigana: boolean;
  onToggleFurigana: () => void;
  showPitchAccent: boolean;
  onTogglePitchAccent: () => void;
  fallback: boolean;
  onToggleFallback: () => void;
  onSeekToLine: (index: number) => void;
  offset: number;
  onNudgeOffset: (delta: number) => void;
  onApplyOffset: (next: number) => void;
}) {
  const { t } = useI18n();
  return <div className="karaoke-mobile-drawer">
    <KaraokeMobileSyncBar offset={offset} onNudgeOffset={onNudgeOffset} onApplyOffset={onApplyOffset} />
    <div className="karaoke-source-toggles">
      <button type="button" onClick={onToggleFurigana}>{showFurigana ? t('隱藏假名') : t('顯示假名')}</button>
      <button type="button" className={showPitchAccent ? 'is-on' : ''} onClick={onTogglePitchAccent}>{showPitchAccent ? t('重音 ON') : t('重音 OFF')}</button>
      <button type="button" className={fallback ? 'is-on' : ''} onClick={onToggleFallback}><GameIcon name="music" size={13} /> {t('內建導唱')}</button>
      <button type="button" onClick={() => onSeekToLine(0)}>⏪ {t('回到開頭')}</button>
    </div>
  </div>;
}
