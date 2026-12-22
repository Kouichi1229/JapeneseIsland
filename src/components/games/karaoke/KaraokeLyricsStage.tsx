'use client';

/**
 * 歌詞舞台：目前句自動置中的歌詞列表、振假名顯示、單字鍍金與文法膠囊。
 * 只負責呈現，播放時間與判定結果由 KaraokeGame 傳入。
 */

import type { CSSProperties, RefObject } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { parseFurigana, toHiragana, type KaraokeLine, type KaraokeSong } from '../../../data/karaokeSongs';
import { clamp, formatTime } from './karaokeChart';
import { KaraokePitchGuide } from './KaraokePitchAccent';
import type { NoteBurst } from './karaokeTypes';
import { useI18n } from '../../../i18n';

function LyricsLine({
  line,
  index,
  active,
  progress,
  showFurigana,
  showPitchAccent,
  matched,
  expanded,
  onToggleCapsule,
  onSeek,
  bursts,
  activeRef,
}: {
  line: KaraokeLine;
  index: number;
  active: boolean;
  progress: number;
  showFurigana: boolean;
  showPitchAccent: boolean;
  matched: number[];
  expanded: string | null;
  onToggleCapsule: (key: string) => void;
  onSeek: (index: number) => void;
  bursts: NoteBurst[];
  activeRef: RefObject<HTMLElement>;
}) {
  const segments = parseFurigana(line.jp);
  return <article
    ref={active ? activeRef : undefined}
    className={`karaoke-line ${active ? 'active' : ''} ${matched.length === line.words.length ? 'sung' : ''}`}
    onClick={() => onSeek(index)}
    role="button"
    tabIndex={0}
    onKeyDown={(event) => {
      if (event.key === 'Enter') onSeek(index);
    }}
    aria-label={`第 ${index + 1} 句，點擊重聽：${line.zh}`}
  >
    <div className="karaoke-line-head">
      <span className="karaoke-line-time">▶ {formatTime(line.startTime)}</span>
      {active && <span className="karaoke-line-now">NOW</span>}
    </div>
    <div className="karaoke-line-text">
      {(() => {
        const totalChars = segments.reduce((sum, segment) => sum + segment.text.length, 0) || 1;
        let seenChars = 0;
        return segments.map((segment, segmentIndex) => {
          const segmentStart = seenChars / totalChars;
          seenChars += segment.text.length;
          const segmentEnd = seenChars / totalChars;
          const localFill = active
            ? Math.round(clamp((progress - segmentStart) / Math.max(segmentEnd - segmentStart, 0.0001)) * 100)
            : 0;
          const style = { '--karaoke-fill': `${localFill}%` } as CSSProperties;
          return segment.ruby && showFurigana
            ? <ruby key={segmentIndex} className="karaoke-fill-segment" style={style}>{segment.text}<rt>{segment.ruby}</rt></ruby>
            : <span key={segmentIndex} className="karaoke-fill-segment" style={style}>{segment.text}</span>;
        });
      })()}
    </div>
    <KaraokePitchGuide line={line} showPitchAccent={showPitchAccent} />
    {active && <div
      className={`karaoke-line-progress ${progress >= 0.8 ? 'is-gold' : ''}`}
      aria-hidden="true"
    >
      <i style={{ width: `${Math.round(clamp(progress) * 100)}%` }} />
    </div>}
    <p className="karaoke-line-zh">{line.zh}</p>
    <div className="karaoke-word-row">
      {line.words.map((word, wordIndex) => {
        const showReading = toHiragana(word.jp) !== word.kana;
        return <span
          key={`${word.jp}-${wordIndex}`}
          className={`karaoke-word font-jp ${matched.includes(wordIndex) ? 'is-gold' : ''}`}
          lang="ja"
        >
          {matched.includes(wordIndex) ? <GameIcon name="sparkle" size={11} /> : null}
          {showReading
            ? <ruby>{word.jp}<rt>{word.kana}</rt></ruby>
            : word.jp}
        </span>;
      })}
      {bursts.filter((burst) => burst.line === index).map((burst) => <span
        key={burst.id}
        className="karaoke-note-burst"
        style={{ left: `${8 + (burst.word % 6) * 14}%` }}
      >{burst.char}</span>)}
    </div>
    <div className="karaoke-capsule-row">
      {line.capsules.map((capsule, capsuleIndex) => {
        const key = `${index}-${capsuleIndex}`;
        return <div key={key} className={`karaoke-capsule ${expanded === key ? 'open' : ''}`}>
          <button type="button" onClick={(event) => { event.stopPropagation(); onToggleCapsule(key); }}>
            <span className={`karaoke-capsule-level level-${capsule.level.toLowerCase()}`}>{capsule.level}</span>
            <b lang="ja" className="font-jp">{capsule.term}</b>
          </button>
          {expanded === key && <p>
            <span className="karaoke-capsule-reading">読み：<span className="font-jp" lang="ja">{capsule.reading}</span></span>
            {capsule.explanation}
          </p>}
        </div>;
      })}
    </div>
  </article>;
}

export function FuriganaText({ line, showFurigana }: { line: KaraokeLine; showFurigana: boolean }) {
  return <>{parseFurigana(line.jp).map((segment, index) => (segment.ruby && showFurigana
    ? <ruby key={index}>{segment.text}<rt>{segment.ruby}</rt></ruby>
    : <span key={index}>{segment.text}</span>))}</>;
}

/** 歌詞欄：整首進度條 + 可點擊重播的歌詞列表 */
export function KaraokeLyricsStage({
  song,
  activeIndex,
  lineProgress,
  showFurigana,
  showPitchAccent,
  matchedWords,
  expanded,
  onToggleCapsule,
  onSeek,
  bursts,
  activeRef,
  currentTime,
  offset,
  combo,
  segmentProgress,
}: {
  song: KaraokeSong;
  activeIndex: number;
  lineProgress: number;
  showFurigana: boolean;
  showPitchAccent: boolean;
  matchedWords: Record<number, number[]>;
  expanded: string | null;
  onToggleCapsule: (key: string) => void;
  onSeek: (index: number) => void;
  bursts: NoteBurst[];
  activeRef: RefObject<HTMLElement>;
  currentTime: number;
  offset: number;
  combo: number;
  segmentProgress: number;
}) {
  const { t } = useI18n();
  return <div className="karaoke-lyrics-column">
    <div className="karaoke-progress">
      <div className="karaoke-progress-track">
        <i style={{ width: `${Math.round(segmentProgress * 100)}%` }} />
      </div>
      <span>
        {t('第 {current} / {total} 句 · COMBO {combo}', { current: activeIndex + 1 > 0 ? activeIndex + 1 : '–', total: song.lines.length, combo })}
        {' · '}{formatTime(currentTime + offset)} / {formatTime(song.lines[song.lines.length - 1].endTime)}
      </span>
      {showPitchAccent && <span className="karaoke-pitch-legend">{t('重音：上線＝高音・下線＝低音')}</span>}
    </div>
    <div className="karaoke-lyrics">
      {song.lines.map((entry, index) => <LyricsLine
        key={`${song.id}-${index}`}
        line={entry}
        index={index}
        active={index === activeIndex}
        progress={lineProgress}
        showFurigana={showFurigana}
        showPitchAccent={showPitchAccent}
        matched={matchedWords[index] ?? []}
        expanded={expanded}
        onToggleCapsule={onToggleCapsule}
        onSeek={onSeek}
        bursts={bursts}
        activeRef={activeRef}
      />)}
    </div>
  </div>;
}
