import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { KaraokeCapsule, KaraokeSong } from '@/data/karaokeSongs';
import { buildChart } from '@/components/games/karaoke/karaokeChart';
import {
  buildGrammarHighlights,
  collectPassedGrammarIds,
  createKaraokeLineEvidence,
  isRhythmLinePassed,
  isVoiceScorePassed,
  recordRhythmLineHit,
  recordVoiceLinePass,
  resolvePassedLines,
  type GrammarLookup,
} from '@/components/games/karaoke/karaokeGrammar';
import { createDefaultProgress } from '@/features/progress/persistence/progressMigration';
import { applyGrammarCompletion } from '@/features/progress/selectors/progressSelectors';

function capsule(term: string, grammarId?: string): KaraokeCapsule {
  return { term, reading: term, level: 'N5', explanation: '', grammarId };
}

const song: KaraokeSong = {
  id: 'test-song',
  title: '測試曲',
  titleKana: 'てすと',
  artist: '測試',
  artistKana: 'てすと',
  era: '2020s',
  year: 2024,
  level: 'N5',
  levelLabel: 'N5',
  style: 'jpop',
  styleLabel: 'J-POP',
  tempo: 100,
  accent: '#fff',
  description: '',
  videoId: 'test',
  videoTitle: '',
  channel: '',
  segmentLabel: '',
  lines: [
    {
      startTime: 0,
      endTime: 8,
      jp: 'あ',
      kana: 'あ',
      zh: '',
      beats: 4,
      words: [
        { jp: 'あ', kana: 'あ', meaningZh: '', hitTime: 1 },
        { jp: 'い', kana: 'い', meaningZh: '', hitTime: 5 },
      ],
      capsules: [capsule('〜に', 'particle-3'), capsule('未對映')],
    },
    {
      startTime: 8,
      endTime: 16,
      jp: 'う',
      kana: 'う',
      zh: '',
      beats: 4,
      words: [{ jp: 'う', kana: 'う', meaningZh: '', hitTime: 9 }],
      capsules: [capsule('〜て', 'verb-4')],
    },
    {
      startTime: 16,
      endTime: 24,
      jp: 'え',
      kana: 'え',
      zh: '',
      beats: 4,
      words: [{ jp: 'え', kana: 'え', meaningZh: '', hitTime: 17 }],
      capsules: [capsule('未對映句')],
    },
  ],
};

const chart = buildChart(song);

describe('逐句通過判定', () => {
  it('模式 A：句分 0.65 通過，0.649 不通過', () => {
    assert.equal(isVoiceScorePassed(0.65), true);
    assert.equal(isVoiceScorePassed(0.6500001), true);
    assert.equal(isVoiceScorePassed(0.649), false);
    assert.equal(isVoiceScorePassed(0), false);
  });

  it('模式 B：擊中率 50% 通過，低於 50% 不通過', () => {
    assert.equal(isRhythmLinePassed(1, 2), true);
    assert.equal(isRhythmLinePassed(2, 3), true);
    assert.equal(isRhythmLinePassed(1, 3), false);
    assert.equal(isRhythmLinePassed(0, 2), false);
    assert.equal(isRhythmLinePassed(0, 0), false);
  });

  it('模式 A 只回傳已達門檻的句子', () => {
    const evidence = createKaraokeLineEvidence();
    recordVoiceLinePass(evidence, 1);
    assert.deepEqual(resolvePassedLines(song, chart, evidence, 'voice'), [1]);
    assert.deepEqual(collectPassedGrammarIds(song, chart, evidence, 'voice'), ['verb-4']);
  });

  it('模式 B 以譜面卡擊中率歸句，未達 50% 的句子不回寫', () => {
    const evidence = createKaraokeLineEvidence();
    recordRhythmLineHit(evidence, 0); // 1 / 2 = 50%
    assert.deepEqual(resolvePassedLines(song, chart, evidence, 'rhythm'), [0]);
    assert.deepEqual(collectPassedGrammarIds(song, chart, evidence, 'rhythm'), ['particle-3']);
  });

  it('0 分整場不點亮任何文法', () => {
    const evidence = createKaraokeLineEvidence();
    assert.deepEqual(resolvePassedLines(song, chart, evidence, 'rhythm'), []);
    assert.deepEqual(collectPassedGrammarIds(song, chart, evidence, 'rhythm'), []);
    assert.deepEqual(resolvePassedLines(song, chart, evidence, 'voice'), []);
    assert.deepEqual(collectPassedGrammarIds(song, chart, evidence, 'voice'), []);
  });

  it('同一文法出現在多句時只回寫一次', () => {
    const duplicated: KaraokeSong = {
      ...song,
      lines: [
        { ...song.lines[0], capsules: [capsule('〜ても', 'contrast-3')] },
        { ...song.lines[1], capsules: [capsule('〜たって', 'contrast-3')] },
      ],
    };
    const evidence = createKaraokeLineEvidence();
    recordVoiceLinePass(evidence, 0);
    recordVoiceLinePass(evidence, 1);
    assert.deepEqual(
      collectPassedGrammarIds(duplicated, buildChart(duplicated), evidence, 'voice'),
      ['contrast-3'],
    );
  });
});

describe('文法回寫集合', () => {
  it('只把通過句的對映文法寫入 completedGrammarIds，重打不重複計數', () => {
    const evidence = createKaraokeLineEvidence();
    recordRhythmLineHit(evidence, 0);
    recordRhythmLineHit(evidence, 0); // 2 / 2
    recordRhythmLineHit(evidence, 1); // 1 / 1
    const passedGrammarIds = collectPassedGrammarIds(song, chart, evidence, 'rhythm');
    assert.deepEqual(passedGrammarIds, ['particle-3', 'verb-4']);

    let progress = createDefaultProgress();
    for (const id of passedGrammarIds) progress = applyGrammarCompletion(progress, id);
    assert.deepEqual(progress.completedGrammarIds, ['particle-3', 'verb-4']);

    for (const id of passedGrammarIds) progress = applyGrammarCompletion(progress, id);
    assert.deepEqual(progress.completedGrammarIds, ['particle-3', 'verb-4']);
  });

  it('結算標記新點亮與已點亮', () => {
    const lookup: GrammarLookup = (id) => {
      if (id === 'particle-3') return { pattern: 'に／で', islandId: 'particle-island', islandName: '助詞航道島' };
      if (id === 'verb-4') return { pattern: '〜て形', islandId: 'verb-island', islandName: '動詞鍛造島' };
      return undefined;
    };
    const highlights = buildGrammarHighlights(['particle-3', 'verb-4', 'missing'], ['particle-3'], lookup);
    assert.deepEqual(highlights, [
      { id: 'particle-3', pattern: 'に／で', islandId: 'particle-island', islandName: '助詞航道島', newlyLit: false },
      { id: 'verb-4', pattern: '〜て形', islandId: 'verb-island', islandName: '動詞鍛造島', newlyLit: true },
    ]);
  });
});
