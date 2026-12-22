'use client';

import type { KaraokeSong } from '../../../data/karaokeSongs';
import { useI18n } from '../../../i18n';
import { ratioOpeningEstimate, wordKey, type CalibrationMarks, type CalibrationStartDeltas } from './CalibrateData';

function fmt(seconds: number) {
  return `${seconds.toFixed(3)}s`;
}

export function CalibrateLineList({
  song,
  currentLineIndex,
  marks,
  startDeltas,
  onSeekLine,
  onAdjustStart,
  onMarkWord,
}: {
  song: KaraokeSong;
  currentLineIndex: number;
  marks: CalibrationMarks;
  startDeltas: CalibrationStartDeltas;
  onSeekLine: (lineIndex: number) => void;
  onAdjustStart: (lineIndex: number, delta: number) => void;
  onMarkWord: (lineIndex: number, wordIndex: number) => void;
}) {
  const { t, locale } = useI18n();
  return (
    <div className="calibrate-lines">
      {song.lines.map((line, lineIndex) => {
        const delta = startDeltas[lineIndex] ?? 0;
        const start = line.startTime + delta;
        return (
          <article
            key={lineIndex}
            className={`calibrate-line ${lineIndex === currentLineIndex ? 'is-current' : ''}`}
          >
            <header className="calibrate-line-head">
              <button type="button" className="calibrate-line-seek" onClick={() => onSeekLine(lineIndex)}>
                第 {lineIndex + 1} 句 · {start.toFixed(2)}s
                {delta !== 0 && <span className="calibrate-delta">{delta > 0 ? '+' : ''}{delta.toFixed(2)}s</span>}
              </button>
              <div className="calibrate-start-tools" aria-label={`第 ${lineIndex + 1} 句句首微調`}>
                <button type="button" onClick={() => onAdjustStart(lineIndex, -0.1)} aria-label="句首提前 0.1 秒">−0.1</button>
                <button type="button" onClick={() => onAdjustStart(lineIndex, -0.05)} aria-label="句首提前 0.05 秒">−0.05</button>
                <button type="button" onClick={() => onAdjustStart(lineIndex, 0.05)} aria-label="句首延後 0.05 秒">+0.05</button>
                <button type="button" onClick={() => onAdjustStart(lineIndex, 0.1)} aria-label="句首延後 0.1 秒">+0.1</button>
              </div>
            </header>
            <p className="calibrate-line-text" lang="ja">{line.jp}</p>
            <p className="calibrate-line-zh">{locale === 'en' ? t('karaoke.translationPendingShort') : line.zh}</p>
            <div className="calibrate-chips">
              {line.words.map((word, wordIndex) => {
                const key = wordKey(lineIndex, wordIndex);
                const marked = marks[key];
                const estimate = ratioOpeningEstimate(line, wordIndex);
                const isMarked = typeof marked === 'number' && Number.isFinite(marked);
                return (
                  <button
                    key={key}
                    type="button"
                    className={`calibrate-chip ${isMarked ? 'is-marked' : ''}`}
                    onClick={() => onMarkWord(lineIndex, wordIndex)}
                    title={isMarked ? '點擊可用目前播放時間重新標記' : '點擊以目前播放時間標記'}
                  >
                    <b lang="ja">{word.jp}</b>
                    <small>{word.kana}</small>
                    <span>
                      {isMarked
                        ? fmt(marked as number)
                        : estimate == null ? '未校準（無 ratio）' : `未校準 · 推估 ${fmt(estimate)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  );
}
