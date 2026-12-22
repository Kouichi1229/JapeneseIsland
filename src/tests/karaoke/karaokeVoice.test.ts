import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { KaraokeLine } from '@/data/karaokeSongs';
import {
  VOICE_BRAKE_GAP,
  VOICE_TAIL_SECONDS,
  brakeTimeFor,
} from '@/components/games/karaoke/karaokeVoice';

function makeLine(overrides: Partial<KaraokeLine> = {}): KaraokeLine {
  return {
    startTime: 4,
    endTime: 10,
    jp: 'あ',
    kana: 'あ',
    zh: '',
    beats: 1,
    words: [],
    capsules: [],
    ...overrides,
  };
}

function assertTime(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
}

describe('朗讀模式煞車點 brakeTimeFor', () => {
  it('句間 gap 0 秒：下一句前 1.1 秒煞車，不拖到下一句開唱', () => {
    const line = makeLine();
    const next = makeLine({ startTime: 10, endTime: 16 });
    assert.equal(VOICE_BRAKE_GAP, 1.1);
    assert.equal(VOICE_TAIL_SECONDS, 0.3);
    assertTime(brakeTimeFor(line, next), 8.9);
  });

  it('句間 gap 0.1 秒：下一句前 1.1 秒煞車', () => {
    const line = makeLine();
    const next = makeLine({ startTime: 10.1, endTime: 16 });
    assertTime(brakeTimeFor(line, next), 9);
  });

  it('句間 gap 0.4 秒：仍採下一句前 1.1 秒煞車，比句尾加尾音更早', () => {
    const line = makeLine();
    const next = makeLine({ startTime: 10.4, endTime: 16 });
    assertTime(brakeTimeFor(line, next), 9.3);
  });

  it('句間 gap 大於 1.4 秒時：採 endTime + 尾音，不提前打斷尾韻', () => {
    const line = makeLine();
    const next = makeLine({ startTime: 11.5, endTime: 16 });
    assertTime(brakeTimeFor(line, next), 10.3);
  });

  it('沒有下一句：最後一句維持 endTime + 尾音', () => {
    assertTime(brakeTimeFor(makeLine()), 10.3);
    assertTime(brakeTimeFor(makeLine(), null), 10.3);
  });
});
