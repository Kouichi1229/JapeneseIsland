import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findKaraokeSong, karaokeSongs } from '@/data/karaokeSongs';
import { grammarById } from '@/data/grammarRegistry';
import {
  HIT_LEAD_SECONDS,
  MAX_GAP_SHIFT_SECONDS,
  buildChart,
} from '@/components/games/karaoke/karaokeChart';
import {
  collectPassedGrammarIds,
  createKaraokeLineEvidence,
  recordRhythmLineHit,
} from '@/components/games/karaoke/karaokeGrammar';

/** 字幕逐字時間可能落在句界外幾百毫秒；buildChart 會 clamp 回句內，句界本身不動。 */
const LINE_BOUNDARY_TOLERANCE = 0.5;

const calibratedSongIds = ['toki-no-nagare-ni-mi-wo-makase', 'roleplaying-life'];

const batch2Timelines: Record<string, number[][]> = {
  'chiisana-koi-no-uta': [[71.4, 76.55], [76.7, 80.05], [80.2, 85.75], [85.9, 90]],
  suiheisen: [[67.2, 75.65], [75.8, 82.15], [82.3, 88.85], [89, 96]],
  mabataki: [[242.7, 251.55], [251.7, 257.55], [257.7, 263.55], [263.7, 270]],
  'yume-tourou': [[0.8, 5.15], [5.3, 11.85], [12, 15.75], [15.9, 22]],
};

const batch3Timelines: Record<string, number[][]> = {
  'shitsuren-song-takusan-kiite': [[54.7, 67.05], [67.2, 76.85], [77, 86.65], [86.8, 99]],
  'akai-sweet-pea': [[23.6, 33.75], [33.9, 43.75], [43.9, 52.15], [52.3, 58.05], [58.2, 65.15], [65.3, 73.85], [74, 82]],
  ito: [[166.4, 177.95], [178.1, 187.65], [187.8, 195]],
  'dry-flower': [[15.3, 22.15], [22.3, 32.25], [32.4, 42.85], [43, 56.55], [56.7, 64.35], [64.5, 71.55], [71.7, 82]],
  arigatou: [[1.8, 11.55], [11.7, 22.2], [22.35, 32.15], [32.3, 42]],
};

describe('卡拉 OK 歌曲資料與 hitTime', () => {
  it('曲庫包含 16 首歌與新歌 roleplaying-life', () => {
    assert.equal(karaokeSongs.length, 16);
    assert.ok(findKaraokeSong('roleplaying-life'));
  });

  it('已校準歌曲的每個單字都有 hitTime，且落在所屬句內', () => {
    for (const songId of calibratedSongIds) {
      const song = findKaraokeSong(songId);
      assert.ok(song, `找不到歌曲 ${songId}`);
      song.lines.forEach((line, lineIndex) => {
        for (const word of line.words) {
          assert.equal(typeof word.hitTime, 'number', `${songId} 第 ${lineIndex} 句 ${word.jp} 缺 hitTime`);
          const hitTime = word.hitTime as number;
          assert.ok(Number.isFinite(hitTime));
          assert.ok(
            hitTime >= line.startTime - LINE_BOUNDARY_TOLERANCE &&
              hitTime <= line.endTime + LINE_BOUNDARY_TOLERANCE,
            `${songId} 第 ${lineIndex} 句 ${word.jp} hitTime ${hitTime} 超出 ${line.startTime}–${line.endTime}`,
          );
        }
      });
    }
  });

  it('已校準歌曲的 hitTime 依歌詞順序嚴格遞增', () => {
    for (const songId of calibratedSongIds) {
      const song = findKaraokeSong(songId);
      assert.ok(song);
      const hitTimes = song.lines.flatMap((line) => line.words.map((word) => word.hitTime as number));
      for (let index = 1; index < hitTimes.length; index += 1) {
        assert.ok(
          hitTimes[index] > hitTimes[index - 1],
          `${songId} hitTime 未遞增：${hitTimes[index - 1]} → ${hitTimes[index]}`,
        );
      }
    }
  });

  it('buildChart 的落點仍 clamp 在句內，且優先採用 hitTime', () => {
    for (const songId of calibratedSongIds) {
      const song = findKaraokeSong(songId);
      assert.ok(song);
      for (const note of buildChart(song)) {
        const line = song.lines[note.lineIndex];
        const rawOnset = (line.words[note.wordIndex].hitTime as number) - HIT_LEAD_SECONDS;
        const expected = Math.min(line.endTime - 0.15, Math.max(line.startTime, rawOnset));
        assert.ok(note.hitTime >= line.startTime);
        assert.ok(note.hitTime <= line.endTime - 0.15 + 1e-9);
        assert.ok(Math.abs(note.hitTime - expected) <= MAX_GAP_SHIFT_SECONDS + 1e-9);
      }
    }
  });

  it('新歌的 grammarId 全部存在於 grammars 資料', () => {
    const song = findKaraokeSong('roleplaying-life');
    assert.ok(song);
    const ids = song.lines.flatMap((line) => line.capsules.map((capsule) => capsule.grammarId).filter(Boolean));
    assert.deepEqual(ids, ['particle-1', 'extent-1', 'verb-5', 'voice-1', 'contrast-1', 'particle-4']);
    for (const id of ids) {
      assert.ok(grammarById.has(id as string), `grammarId ${id} 不存在`);
    }
  });

  it('新歌模式 B 通過句會點亮全部對映文法', () => {
    const song = findKaraokeSong('roleplaying-life');
    assert.ok(song);
    const chart = buildChart(song);
    const evidence = createKaraokeLineEvidence();
    song.lines.forEach((_, lineIndex) => recordRhythmLineHit(evidence, lineIndex));
    assert.deepEqual(
      collectPassedGrammarIds(song, chart, evidence, 'rhythm'),
      ['particle-1', 'extent-1', 'verb-5', 'voice-1', 'contrast-1', 'particle-4'],
    );
  });

  it('Lemon 副歌五句以實測人聲 64.28 秒起對齊（開頭靜音 5.616 秒）', () => {
    const song = findKaraokeSong('lemon');
    assert.ok(song);
    assert.equal(song.segmentLabel, '副歌段（約 1:04 起）');
    assert.deepEqual(song.lines.map((line) => [line.startTime, line.endTime]), [
      [64.28, 69.62],
      [69.77, 75.27],
      [75.42, 81.2],
      [81.35, 86.71],
      [86.86, 96.12],
    ]);
  });

  it('新歌逐字時間與句界符合字幕對映', () => {
    const song = findKaraokeSong('roleplaying-life');
    assert.ok(song);
    assert.equal(song.videoId, 'ze8zMuysnJA');
    assert.deepEqual(song.lines.map((line) => [line.startTime, line.endTime]), [
      [47.7, 52.3],
      [52.3, 57.8],
      [59.7, 63.2],
      [63.2, 68.7],
      [68.7, 73.3],
      [73.3, 78.5],
    ]);
    assert.deepEqual(song.lines.flatMap((line) => line.words.map((word) => word.hitTime)), [
      47.72, 49.96, 52.36, 54.04, 59.72, 61.24, 63.24, 64.52, 68.76, 70.04, 73.4, 77,
    ]);
  });
});

describe('卡拉 OK 第二批新歌資料', () => {
  it('五首新歌各四句，且每句只放 1～2 個核心詞', () => {
    for (const songId of Object.keys(batch2Timelines)) {
      const song = findKaraokeSong(songId);
      assert.ok(song, `找不到歌曲 ${songId}`);
      assert.equal(song.lines.length, 4, `${songId} 句數`);
      song.lines.forEach((line, lineIndex) => {
        assert.ok(
          line.words.length >= 1 && line.words.length <= 2,
          `${songId} 第 ${lineIndex} 句核心詞數量 ${line.words.length}`,
        );
        for (const word of line.words) {
          assert.ok(
            line.kana.includes(word.kana),
            `${songId} 第 ${lineIndex} 句找不到核心詞讀音 ${word.kana}`,
          );
        }
      });
    }
  });

  it('句首秒數符合字幕實測，句尾為下一句前 0.15 秒', () => {
    for (const [songId, timeline] of Object.entries(batch2Timelines)) {
      const song = findKaraokeSong(songId);
      assert.ok(song, `找不到歌曲 ${songId}`);
      assert.deepEqual(song.lines.map((line) => [line.startTime, line.endTime]), timeline, songId);

      song.lines.forEach((line, lineIndex) => {
        assert.ok(line.endTime > line.startTime, `${songId} 第 ${lineIndex} 句時間非遞增`);
        if (lineIndex === 0) return;
        const previous = song.lines[lineIndex - 1];
        assert.ok(line.startTime > previous.startTime, `${songId} 第 ${lineIndex} 句句首未遞增`);
        assert.ok(
          previous.endTime <= line.startTime - 0.15 + 1e-9,
          `${songId} 第 ${lineIndex - 1} 句句尾未收在下一句前至少 0.15 秒`,
        );
      });
    }
  });
});

describe('卡拉 OK 第三批新歌資料', () => {
  it('五首新歌句數正確，且每句只放 1～2 個核心詞、不填 hitTime', () => {
    const expectedLineCounts: Record<string, number> = {
      'shitsuren-song-takusan-kiite': 4,
      'akai-sweet-pea': 7,
      ito: 3,
      'dry-flower': 7,
      arigatou: 4,
    };

    for (const [songId, lineCount] of Object.entries(expectedLineCounts)) {
      const song = findKaraokeSong(songId);
      assert.ok(song, `找不到歌曲 ${songId}`);
      assert.equal(song.lines.length, lineCount, `${songId} 句數`);
      song.lines.forEach((line, lineIndex) => {
        assert.ok(
          line.words.length >= 1 && line.words.length <= 2,
          `${songId} 第 ${lineIndex} 句核心詞數量 ${line.words.length}`,
        );
        for (const word of line.words) {
          assert.equal(word.hitTime, undefined, `${songId} 第 ${lineIndex} 句 ${word.jp} 不應填 hitTime`);
          assert.ok(
            line.kana.includes(word.kana),
            `${songId} 第 ${lineIndex} 句找不到核心詞讀音 ${word.kana}`,
          );
        }
      });
    }
  });

  it('句首秒數符合字幕實測，句尾為下一句前 0.15 秒', () => {
    for (const [songId, timeline] of Object.entries(batch3Timelines)) {
      const song = findKaraokeSong(songId);
      assert.ok(song, `找不到歌曲 ${songId}`);
      assert.deepEqual(song.lines.map((line) => [line.startTime, line.endTime]), timeline, songId);

      song.lines.forEach((line, lineIndex) => {
        assert.ok(line.endTime > line.startTime, `${songId} 第 ${lineIndex} 句時間非遞增`);
        if (lineIndex === 0) return;
        const previous = song.lines[lineIndex - 1];
        assert.ok(line.startTime > previous.startTime, `${songId} 第 ${lineIndex} 句句首未遞增`);
        assert.ok(
          previous.endTime <= line.startTime - 0.15 + 1e-9,
          `${songId} 第 ${lineIndex - 1} 句句尾未收在下一句前至少 0.15 秒`,
        );
      });
    }
  });
});
