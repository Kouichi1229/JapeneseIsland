'use client';

/**
 * 選歌大廳：模式選擇、年代／級別篩選與曲目卡。
 * 篩選後的清單由 KaraokeGame 計算後傳入，這裡不保存播放狀態。
 */

import type { CSSProperties } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import {
  KARAOKE_ERAS,
  KARAOKE_LEVELS,
  type KaraokeEra,
  type KaraokeLevel,
  type KaraokeSong,
} from '../../../data/karaokeSongs';
import type { KaraokeRecordMap } from '../../../utils/karaokeIsland';
import type { PlayMode } from './karaokeTypes';
import { useI18n } from '../../../i18n';

export function KaraokeSongSelect({
  notice,
  mode,
  onSwitchMode,
  speechSupported,
  eraFilter,
  onEraFilter,
  levelFilter,
  onLevelFilter,
  showFurigana,
  onToggleFurigana,
  filteredSongs,
  records,
  onStartSong,
}: {
  notice: string;
  mode: PlayMode;
  onSwitchMode: (mode: PlayMode) => void;
  speechSupported: boolean;
  eraFilter: KaraokeEra | 'all';
  onEraFilter: (era: KaraokeEra | 'all') => void;
  levelFilter: KaraokeLevel | 'all';
  onLevelFilter: (level: KaraokeLevel | 'all') => void;
  showFurigana: boolean;
  onToggleFurigana: () => void;
  filteredSongs: KaraokeSong[];
  records: KaraokeRecordMap;
  onStartSong: (song: KaraokeSong, mode: PlayMode) => void;
}) {
  const { t } = useI18n();
  return <div className="karaoke-library">
    {notice && <p className="karaoke-notice">{notice}</p>}
    <div className="karaoke-mode-row">
      <button
        type="button"
        className={`karaoke-mode-btn ${mode === 'voice' ? 'active' : ''}`}
        onClick={() => onSwitchMode('voice')}
        disabled={!speechSupported}
      >
        <b className="inline-flex items-center gap-1"><GameIcon name="mic" size={13} />{t('模式 A：跟著原唱唸歌詞')}</b>
        <span>{speechSupported ? t('邊聽原曲邊用日文唸出歌詞，唸對的單字立刻變金色。') : t('此裝置／瀏覽器不支援語音辨識，請使用模式 B。')}</span>
      </button>
      <button
        type="button"
        className={`karaoke-mode-btn ${mode === 'rhythm' ? 'active' : ''}`}
        onClick={() => onSwitchMode('rhythm')}
      >
        <b className="inline-flex items-center gap-1"><GameIcon name="music" size={13} />{t('模式 B：下落式歌詞單字音 Game')}</b>
        <span>{t('靜音也能玩：每句精選 1～2 個核心單字卡，提前 1.8 秒落下，按 D／F／J 或 1／2／3（手機點軌道）打擊，累積 COMBO。')}</span>
      </button>
    </div>

    <div className="karaoke-filter-group">
      <div className="karaoke-filters" role="group" aria-label={t('年代篩選')}>
        {KARAOKE_ERAS.map((era) => <button
          key={era.value}
          type="button"
          className={`karaoke-filter ${eraFilter === era.value ? 'active' : ''}`}
          onClick={() => onEraFilter(era.value)}
        >{t(era.label)}</button>)}
      </div>
      <div className="karaoke-filters" role="group" aria-label={t('JLPT 級別篩選')}>
        {KARAOKE_LEVELS.map((level) => <button
          key={level.value}
          type="button"
          className={`karaoke-filter level ${levelFilter === level.value ? 'active' : ''}`}
          onClick={() => onLevelFilter(level.value)}
        >{t(level.label)}</button>)}
      </div>
      <button
        type="button"
        className={`karaoke-filter furigana ${showFurigana ? 'active' : ''}`}
        onClick={onToggleFurigana}
      >{showFurigana ? t('隱藏振假名（進階挑戰）') : t('顯示振假名')}</button>
    </div>

    <div className="karaoke-song-grid">
      {filteredSongs.map((entry) => {
        const best = records[entry.id];
        return <article key={entry.id} className="karaoke-song-card" style={{ '--song-accent': entry.accent } as CSSProperties}>
          <div className="karaoke-song-top">
            <span className="karaoke-song-year">{entry.year}</span>
            <span className={`karaoke-song-level level-${entry.level.toLowerCase()}`}>{entry.levelLabel}</span>
            {best && <span className="karaoke-song-best inline-flex items-center gap-1"><GameIcon name="medal" size={12} />{best.accuracy}%</span>}
          </div>
          <h3>{entry.title}<small>{entry.titleKana}</small></h3>
          <p className="karaoke-song-artist"><GameIcon name="mic" size={12} /> {entry.artist} · {t(entry.styleLabel)}</p>
          {entry.translationStatus === 'pending' && <p className="karaoke-translation-pending">{t('karaoke.translationPending')}</p>}
          <p className="karaoke-song-style">{entry.segmentLabel} · {entry.tempo} BPM</p>
          <p className="karaoke-song-desc">{entry.description}</p>
          <div className="karaoke-song-actions">
            <button type="button" className="karaoke-start" onClick={() => onStartSong(entry, mode)}>
              {mode === 'voice' ? <><GameIcon name="mic" size={13} /> {t('跟著原唱唸歌詞')}</> : <><GameIcon name="music" size={13} /> {t('下落單字音 Game')}</>}
            </button>
            <a
              className="karaoke-youtube"
              href={`https://www.youtube.com/watch?v=${entry.videoId}`}
              target="_blank"
              rel="noreferrer noopener"
            >▶ {t('原曲 MV')}</a>
          </div>
        </article>;
      })}
      {!filteredSongs.length && <p className="karaoke-empty">{t('這個條件組合還沒有練習曲，換個年代或級別看看吧！')}</p>}
    </div>

    <p className="karaoke-copyright">{t('※ 曲庫以官方 YouTube 原曲同步播放，歌詞僅節錄副歌關鍵詞作為教學切片（不重製完整歌詞）；完整歌詞請點「▶ 原曲 MV」回 YouTube 觀賞。')}</p>
  </div>;
}
