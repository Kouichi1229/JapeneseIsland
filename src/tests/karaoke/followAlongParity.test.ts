import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  followAlongPercent,
  resolveFollowAlongAttempt,
  scoreFollowAlong,
} from '@/features/okinawa/engine/followAlong';
import {
  hiraganaSimilarity,
  levenshtein,
  normalizeHeard,
} from '@/features/karaoke/engine/voiceMatch';
import * as karaokeVoice from '@/components/games/karaoke/karaokeVoice';
import { OKINAWA_LEVELS } from '@/data/okinawa';

const customs = OKINAWA_LEVELS.find((level) => level.id === 'customs');
assert.ok(customs, 'customs 關卡必須存在');
const example = customs.example;

/** 由搬移前的 `components/games/karaoke/karaokeVoice` 產生的 golden 分數。 */
const GOLDEN = [
  { heard: 'かんこうできました', normalized: 'かんこうできました', score: 1, percent: 100, passed: true },
  { heard: '観光できました', normalized: 'かんこうできました', score: 1, percent: 100, passed: true },
  { heard: 'かんこう', normalized: 'かんこう', score: 0.4444, percent: 44, passed: false },
  { heard: 'よやくをおねがいします', normalized: 'よやくをおねがいします', score: 0.1111, percent: 11, passed: false },
  { heard: '', normalized: '', score: 0, percent: 0, passed: false },
  { heard: 'こうできました', normalized: 'こうできました', score: 0.7778, percent: 78, passed: true },
  { heard: 'カンコウデキマシタ', normalized: 'かんこうできました', score: 1, percent: 100, passed: true },
];

describe('沖繩跟讀比對：搬移至 features/karaoke 前後結果一致', () => {
  it('既有跟讀分數與正規化結果逐筆相同', () => {
    for (const expected of GOLDEN) {
      const result = scoreFollowAlong(expected.heard, example);
      assert.equal(result.heard, expected.normalized, `normalized ${expected.heard}`);
      assert.equal(Number(result.score.toFixed(4)), expected.score, `score ${expected.heard}`);
      assert.equal(followAlongPercent(result.score), expected.percent, `percent ${expected.heard}`);
      assert.equal(result.passed, expected.passed, `passed ${expected.heard}`);
    }
  });

  it('features/karaoke 與 components/games/karaoke/karaokeVoice 是同一份函式（re-export 零破壞）', () => {
    assert.equal(karaokeVoice.normalizeHeard, normalizeHeard);
    assert.equal(karaokeVoice.hiraganaSimilarity, hiraganaSimilarity);
    assert.equal(karaokeVoice.levenshtein, levenshtein);
  });

  it('以 65% 門檻判定通過與否，且分數一律夾在 0～1', () => {
    assert.equal(scoreFollowAlong('かんこうで きました', example).passed, true);
    assert.equal(scoreFollowAlong('こうできました', example).passed, true);
    assert.equal(scoreFollowAlong('かんこう', example).passed, false);
    for (const sample of ['', 'てきとう', 'かんこうできました', 'あ'.repeat(400)]) {
      const score = scoreFollowAlong(sample, example).score;
      assert.ok(score >= 0 && score <= 1, `score out of range: ${score}`);
    }
  });

  it('收音失敗與備援流程的判定沒有改變', () => {
    assert.deepEqual(resolveFollowAlongAttempt({ micStatus: 'denied', heard: '', example, failures: 1 }), {
      kind: 'mic-blocked',
      status: 'denied',
    });
    const pass = resolveFollowAlongAttempt({ micStatus: 'listening', heard: 'かんこうできました', example, failures: 0 });
    assert.deepEqual(pass, {
      kind: 'scored',
      result: { heard: 'かんこうできました', score: 1, passed: true },
      failures: 0,
      enterFallback: false,
    });
    const secondFail = resolveFollowAlongAttempt({ micStatus: 'listening', heard: 'よやくをおねがいします', example, failures: 1 });
    assert.equal(secondFail.kind, 'scored');
    if (secondFail.kind === 'scored') {
      assert.equal(secondFail.failures, 2);
      assert.equal(secondFail.enterFallback, true);
    }
  });

  it('features/ 不再反向依賴 components/games/karaoke', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../../features/okinawa/engine/followAlong.ts', import.meta.url), 'utf8');
    assert.equal(source.includes('components/games/karaoke'), false);
  });
});
