'use client';

/**
 * 選歌大廳：模式選擇、年代／級別篩選、曲目卡與自訂 YouTube 影片。
 * 篩選後的清單由 KaraokeGame 計算後傳入，這裡不保存播放狀態。
 */

import type { CSSProperties } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import {
  KARAOKE_ERAS,
  KARAOKE_LEVELS,
  karaokeSongs,
  type KaraokeEra,
  type KaraokeLevel,
  type KaraokeSong,
} from '../../../data/karaokeSongs';
import type { KaraokeRecordMap } from '../../../utils/karaokeIsland';
import type { PlayMode } from './karaokeTypes';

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
  libraryBaseId,
  onLibraryBaseId,
  libraryUrl,
  onLibraryUrl,
  libraryError,
  onStartCustom,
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
  libraryBaseId: string;
  onLibraryBaseId: (id: string) => void;
  libraryUrl: string;
  onLibraryUrl: (url: string) => void;
  libraryError: string;
  onStartCustom: () => void;
}) {
  return <div className="karaoke-library">
    {notice && <p className="karaoke-notice">{notice}</p>}
    <div className="karaoke-mode-row">
      <button
        type="button"
        className={`karaoke-mode-btn ${mode === 'voice' ? 'active' : ''}`}
        onClick={() => onSwitchMode('voice')}
        disabled={!speechSupported}
      >
        <b className="inline-flex items-center gap-1"><GameIcon name="mic" size={13} />模式 A：跟著原唱唸歌詞</b>
        <span>{speechSupported ? '邊聽原曲邊用日文唸出歌詞，唸對的單字立刻變金色。' : '此裝置／瀏覽器不支援語音辨識，請使用模式 B。'}</span>
      </button>
      <button
        type="button"
        className={`karaoke-mode-btn ${mode === 'rhythm' ? 'active' : ''}`}
        onClick={() => onSwitchMode('rhythm')}
      >
        <b className="inline-flex items-center gap-1"><GameIcon name="music" size={13} />模式 B：下落式歌詞單字音 Game</b>
        <span>靜音也能玩：每句精選 1～2 個核心單字卡，提前 1.8 秒落下，按 D／F／J 或 1／2／3（手機點軌道）打擊，累積 COMBO。</span>
      </button>
    </div>

    <div className="karaoke-filter-group">
      <div className="karaoke-filters" role="group" aria-label="年代篩選">
        {KARAOKE_ERAS.map((era) => <button
          key={era.value}
          type="button"
          className={`karaoke-filter ${eraFilter === era.value ? 'active' : ''}`}
          onClick={() => onEraFilter(era.value)}
        >{era.label}</button>)}
      </div>
      <div className="karaoke-filters" role="group" aria-label="JLPT 級別篩選">
        {KARAOKE_LEVELS.map((level) => <button
          key={level.value}
          type="button"
          className={`karaoke-filter level ${levelFilter === level.value ? 'active' : ''}`}
          onClick={() => onLevelFilter(level.value)}
        >{level.label}</button>)}
      </div>
      <button
        type="button"
        className={`karaoke-filter furigana ${showFurigana ? 'active' : ''}`}
        onClick={onToggleFurigana}
      >{showFurigana ? '隱藏振假名（進階挑戰）' : '顯示振假名'}</button>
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
          <p className="karaoke-song-artist"><GameIcon name="mic" size={12} /> {entry.artist} · {entry.styleLabel}</p>
          <p className="karaoke-song-style">{entry.segmentLabel} · {entry.tempo} BPM</p>
          <p className="karaoke-song-desc">{entry.description}</p>
          <div className="karaoke-song-actions">
            <button type="button" className="karaoke-start" onClick={() => onStartSong(entry, mode)}>
              {mode === 'voice' ? <><GameIcon name="mic" size={13} /> 跟著原唱唸歌詞</> : <><GameIcon name="music" size={13} /> 下落單字音 Game</>}
            </button>
            <a
              className="karaoke-youtube"
              href={`https://www.youtube.com/watch?v=${entry.videoId}`}
              target="_blank"
              rel="noreferrer noopener"
            >▶ 原曲 MV</a>
          </div>
        </article>;
      })}
      {!filteredSongs.length && <p className="karaoke-empty">這個條件組合還沒有練習曲，換個年代或級別看看吧！</p>}
    </div>

    <div className="karaoke-custom-card">
      <div className="karaoke-custom-copy">
        <b className="inline-flex items-center gap-1"><GameIcon name="video" size={13} />用自己的 YouTube 影片練唱</b>
        <p>貼上任何 YouTube 網址（原曲、伴奏、翻唱皆可），沿用所選歌曲的歌詞時間軸；若影片版本不同，進場後用「時間軸校正」微調秒數。</p>
      </div>
      <div className="karaoke-custom-form">
        <select value={libraryBaseId} onChange={(event) => onLibraryBaseId(event.target.value)} aria-label="歌詞對應曲目">
          {karaokeSongs.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}／{entry.artist}</option>)}
        </select>
        <input
          value={libraryUrl}
          onChange={(event) => onLibraryUrl(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="自訂 YouTube 網址"
        />
        <button type="button" onClick={onStartCustom}>▶ 用這支影片練唱</button>
      </div>
      {libraryError && <p className="karaoke-source-error">{libraryError}</p>}
    </div>

    <p className="karaoke-copyright">※ 曲庫以官方 YouTube 原曲同步播放，歌詞僅節錄副歌關鍵詞作為教學切片（不重製完整歌詞）；完整歌詞請點「▶ 原曲 MV」回 YouTube 觀賞。</p>
  </div>;
}
