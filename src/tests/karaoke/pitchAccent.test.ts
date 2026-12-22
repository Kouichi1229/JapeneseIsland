import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { karaokeSongs } from '@/data/karaokeSongs';
import { PITCH_ACCENT_ENTRIES } from '@/data/pitchAccent';
import {
  accentNucleusToHighLow,
  classifyPitchAccent,
  describePitchAccent,
  findPitchAccent,
  normalizePitchReading,
  pitchAccentHighLow,
  splitMorae,
} from '@/features/karaoke/engine/pitchAccent';

describe('pitch accent：重音核 → 高低序列', () => {
  it('平板型（0 型）：低＋高…高', () => {
    assert.deepEqual(accentNucleusToHighLow(0, 4), [false, true, true, true]);
    assert.equal(classifyPitchAccent(0, 4), 'heiban');
  });

  it('頭高型（1 型）：高＋低…低', () => {
    assert.deepEqual(accentNucleusToHighLow(1, 4), [true, false, false, false]);
    assert.equal(classifyPitchAccent(1, 4), 'atamadaka');
  });

  it('中高型（2 型）：低＋高＋低…低', () => {
    assert.deepEqual(accentNucleusToHighLow(2, 4), [false, true, false, false]);
    assert.equal(classifyPitchAccent(2, 4), 'nakadaka');
  });

  it('尾高型（N 型）：詞內同平板，但型別為尾高', () => {
    assert.deepEqual(accentNucleusToHighLow(4, 4), [false, true, true, true]);
    assert.equal(classifyPitchAccent(4, 4), 'odaka');
    assert.notEqual(classifyPitchAccent(4, 4), classifyPitchAccent(0, 4));
  });

  it('一拍詞以頭高型優先，重音核超出拍數時 clamp', () => {
    assert.equal(classifyPitchAccent(1, 1), 'atamadaka');
    assert.deepEqual(accentNucleusToHighLow(9, 3), [false, true, true]);
    assert.deepEqual(accentNucleusToHighLow(0, 0), []);
  });
});

describe('pitch accent：讀音拍數切分', () => {
  it('拗音合併為一拍，長音、促音、撥音各算一拍', () => {
    assert.deepEqual(splitMorae('きょう'), ['きょ', 'う']);
    assert.deepEqual(splitMorae('ふれーばー'), ['ふ', 'れ', 'ー', 'ば', 'ー']);
    assert.deepEqual(splitMorae('がっこう'), ['が', 'っ', 'こ', 'う']);
    assert.deepEqual(splitMorae('しんぶん'), ['し', 'ん', 'ぶ', 'ん']);
  });

  it('片假名與標點正規化', () => {
    assert.equal(normalizePitchReading('キス'), 'きす');
    assert.equal(normalizePitchReading('ながれ。'), 'ながれ');
  });
});

describe('pitch accent：歌詞詞條查詢', () => {
  it('流れ（尾高型）', () => {
    const entry = findPitchAccent('流れ', 'ながれ');
    assert.ok(entry);
    assert.equal(entry.accentNucleus, 3);
    assert.equal(entry.accentKind, 'odaka');
    assert.equal(entry.moraCount, 3);
    assert.deepEqual(pitchAccentHighLow(entry), [false, true, true]);
  });

  it('人生（頭高型）', () => {
    const entry = findPitchAccent('人生', 'じんせい');
    assert.ok(entry);
    assert.equal(entry.accentNucleus, 1);
    assert.equal(entry.accentKind, 'atamadaka');
    assert.deepEqual(pitchAccentHighLow(entry), [true, false, false, false]);
  });

  it('色（尾高型）與片假名詞條キス', () => {
    const iro = findPitchAccent('色', 'いろ');
    assert.ok(iro);
    assert.equal(iro.accentKind, 'odaka');
    assert.deepEqual(pitchAccentHighLow(iro), [false, true]);

    const kiss = findPitchAccent('キス', 'きす');
    assert.ok(kiss);
    assert.equal(kiss.accentNucleus, 1);
    assert.equal(kiss.accentKind, 'atamadaka');
  });

  it('查不到的詞條留空，不以讀音猜測', () => {
    const missing = findPitchAccent('ありがとう', 'ありがとう');
    assert.ok(missing);
    assert.equal(missing.accentNucleus, null);
    assert.equal(missing.accentKind, null);
    assert.equal(pitchAccentHighLow(missing), null);
    assert.equal(describePitchAccent(missing), '');
  });

  it('所有有資料的詞條，拍數都與讀音切分一致', () => {
    for (const entry of PITCH_ACCENT_ENTRIES) {
      if (entry.accentNucleus === null) continue;
      assert.notEqual(entry.accentKind, null, `${entry.word} 缺高低型別`);
      assert.equal(
        splitMorae(entry.reading).length,
        entry.moraCount,
        `${entry.word}（${entry.reading}）拍數不一致`,
      );
      assert.ok(describePitchAccent(entry).includes('：'));
    }
  });

  it('每句歌詞的核心詞都有對應的詞條紀錄（查不到者為 null，不省略）', () => {
    for (const song of karaokeSongs) {
      for (const line of song.lines) {
        for (const word of line.words) {
          const entry = findPitchAccent(word.jp, word.kana);
          assert.ok(entry, `${song.id}／${word.jp} 沒有詞條紀錄`);
        }
      }
    }
  });
});
