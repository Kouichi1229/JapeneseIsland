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

describe('卡拉 OK 歌曲資料與 hitTime', () => {
  it('曲庫包含 7 首歌與新歌 roleplaying-life', () => {
    assert.equal(karaokeSongs.length, 7);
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
      [52.3, 59.7],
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
