'use client';

/**
 * 歌詞高低音標示：以每拍的上線（高音）／下線（低音）呈現重音核走向。
 * 只讀取詞條＋讀音完全相符的資料；查不到就不顯示，不以讀音猜測。
 */

import type { KaraokeLine } from '../../../data/karaokeSongs';
import type { PitchAccentEntry } from '../../../data/pitchAccent';
import {
  PITCH_ACCENT_KIND_LABELS,
  accentNucleusToHighLow,
  describePitchAccent,
  findPitchAccent,
  splitMorae,
} from '../../../features/karaoke/engine/pitchAccent';

export function PitchAccentReading({
  entry,
  compact = false,
}: {
  entry: PitchAccentEntry;
  compact?: boolean;
}) {
  if (entry.accentNucleus === null || entry.moraCount === null) return null;
  const morae = splitMorae(entry.reading);
  const highLow = accentNucleusToHighLow(entry.accentNucleus, entry.moraCount);
  const description = describePitchAccent(entry);
  return <span
    className={`karaoke-pitch-reading ${compact ? 'is-compact' : ''}`}
    role="img"
    aria-label={description}
    title={description}
  >
    {morae.map((mora, index) => <span
      key={`${mora}-${index}`}
      className={`karaoke-pitch-mora ${highLow[index] ? 'is-high' : 'is-low'}`}
    >{mora}</span>)}
  </span>;
}

export function KaraokePitchGuide({
  line,
  showPitchAccent,
  compact = false,
  showLegend = false,
}: {
  line: KaraokeLine | null;
  showPitchAccent: boolean;
  compact?: boolean;
  showLegend?: boolean;
}) {
  if (!showPitchAccent || !line) return null;
  const items = line.words.flatMap((word, index) => {
    const entry = findPitchAccent(word.jp, word.kana);
    return entry && entry.accentNucleus !== null ? [{ word, index, entry }] : [];
  });
  if (items.length === 0) return null;
  return <div
    className={`karaoke-pitch-guide ${compact ? 'is-compact' : ''}`}
    role="group"
    aria-label="詞語高低音：上線為高音、下線為低音"
  >
    {items.map(({ word, index, entry }) => <span className="karaoke-pitch-item" key={`${word.jp}-${index}`}>
      <span className="karaoke-pitch-word" lang="ja">{word.jp}</span>
      <PitchAccentReading entry={entry} compact={compact} />
      <span className="karaoke-pitch-kind">
        {entry.accentKind ? PITCH_ACCENT_KIND_LABELS[entry.accentKind] : ''}
        {entry.accentNucleus ? ` ${entry.accentNucleus}型` : ''}
      </span>
    </span>)}
    {showLegend && <span className="karaoke-pitch-legend">上線＝高音・下線＝低音</span>}
  </div>;
}
