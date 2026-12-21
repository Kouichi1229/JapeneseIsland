/**
 * 卡拉 OK 校準工具的純資料轉換：標記選擇、ratio 推估值與匯出 JSON。
 * 不碰 React 或播放器，方便單獨驗證匯出格式。
 */

import type { KaraokeLine, KaraokeSong } from '../../../data/karaokeSongs';
import { HIT_LEAD_SECONDS, wordKanaStartRatio } from './karaokeChart';

export type CalibrationMarks = Record<string, number>;
export type CalibrationStartDeltas = Record<number, number>;

export type CalibrationWordEntry = {
  wordIndex: number;
  jp: string;
  kana: string;
  /** 人工標記的開口秒數；null 代表尚未校準 */
  hitTime: number | null;
};

export type CalibrationLineEntry = {
  lineIndex: number;
  /** 已套用句首微調的絕對秒數 */
  startTime: number;
  endTime: number;
  startDelta: number;
  words: CalibrationWordEntry[];
};

export type CalibrationExport = {
  songId: string;
  title: string;
  videoId: string;
  lines: CalibrationLineEntry[];
};

export type CalibrationTarget = { lineIndex: number; wordIndex: number };

export function wordKey(lineIndex: number, wordIndex: number) {
  return `${lineIndex}-${wordIndex}`;
}

/** 單字若照「整句等速」推估，歌手開口會落在這個秒數（不含 HIT_LEAD 提前量） */
export function ratioOpeningEstimate(line: KaraokeLine, wordIndex: number): number | null {
  const word = line.words[wordIndex];
  if (!word) return null;
  const ratio = wordKanaStartRatio(line.kana, word.kana);
  if (ratio == null) return null;
  const span = Math.max(0.8, line.endTime - line.startTime);
  return line.startTime + ratio * span;
}

/** 校準工具顯示用的推估落點（buildChart 會再扣掉 HIT_LEAD_SECONDS） */
export function ratioOnsetEstimate(line: KaraokeLine, wordIndex: number): number | null {
  const opening = ratioOpeningEstimate(line, wordIndex);
  return opening == null ? null : opening - HIT_LEAD_SECONDS;
}

/** 從目前句往後找下一個尚未標記的單字；全部標完回傳 null */
export function nextUnmarkedTarget(
  song: KaraokeSong,
  marks: CalibrationMarks,
  currentLineIndex: number,
): CalibrationTarget | null {
  const start = Math.max(0, currentLineIndex);
  for (let lineIndex = start; lineIndex < song.lines.length; lineIndex += 1) {
    const words = song.lines[lineIndex].words;
    for (let wordIndex = 0; wordIndex < words.length; wordIndex += 1) {
      if (marks[wordKey(lineIndex, wordIndex)] == null) return { lineIndex, wordIndex };
    }
  }
  return null;
}

/** 既有 hitTime 預填：站上已校準的單字一開啟工具就顯示為已校準 */
export function initialMarks(song: KaraokeSong | null): CalibrationMarks {
  if (!song) return {};
  const marks: CalibrationMarks = {};
  song.lines.forEach((line, lineIndex) => {
    line.words.forEach((word, wordIndex) => {
      if (typeof word.hitTime === 'number' && Number.isFinite(word.hitTime)) {
        marks[wordKey(lineIndex, wordIndex)] = word.hitTime;
      }
    });
  });
  return marks;
}

function round3(value: number) {
  return Math.round(value * 1000) / 1000;
}

export function buildCalibrationExport(
  song: KaraokeSong | null,
  marks: CalibrationMarks,
  startDeltas: CalibrationStartDeltas,
): CalibrationExport | null {
  if (!song) return null;
  return {
    songId: song.id,
    title: song.title,
    videoId: song.videoId,
    lines: song.lines.map((line, lineIndex) => {
      const startDelta = startDeltas[lineIndex] ?? 0;
      return {
        lineIndex,
        startTime: round3(line.startTime + startDelta),
        endTime: line.endTime,
        startDelta: round3(startDelta),
        words: line.words.map((word, wordIndex) => {
          const marked = marks[wordKey(lineIndex, wordIndex)];
          const hitTime = typeof marked === 'number' && Number.isFinite(marked) ? round3(marked) : null;
          return { wordIndex, jp: word.jp, kana: word.kana, hitTime };
        }),
      };
    }),
  };
}
