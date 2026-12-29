import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { splitOkinawaFurigana } from '@/features/okinawa/travelChats/furigana';

const stripReadings = (source: string) => source.replace(/[（(][\u3041-\u3096\u30fc]+[）)]/g, '');

describe('沖繩自由對話振り仮名：括號改成 ruby', () => {
  it('讀音只包住括號前最後一段含漢字的詞', () => {
    const segments = splitOkinawaFurigana(
      'マンゴースムージーは、沖縄産(おきなわさん)の完熟(かんじゅく)マンゴーを使っています(つかっています)よ。',
    );
    assert.deepEqual(segments, [
      { text: 'マンゴースムージーは、' },
      { text: '沖縄産', reading: 'おきなわさん' },
      { text: 'の' },
      { text: '完熟', reading: 'かんじゅく' },
      { text: 'マンゴーを' },
      { text: '使っています', reading: 'つかっています' },
      { text: 'よ。' },
    ]);
  });

  it('お／ご 這類前綴會一起包進 ruby', () => {
    const segments = splitOkinawaFurigana('ご飯(ごはん)の上(うえ)に、お席(おせき)をご案内(ごあんない)します。');
    assert.deepEqual(
      segments.filter((segment) => segment.reading).map((segment) => [segment.text, segment.reading]),
      [['ご飯', 'ごはん'], ['上', 'うえ'], ['お席', 'おせき'], ['ご案内', 'ごあんない']],
    );
  });

  it('全部 60 句都能切乾淨，不留下任何括號', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      for (const line of npc.lines) {
        const segments = splitOkinawaFurigana(line.jp);
        assert.ok(segments.some((segment) => segment.reading), `${npc.id} 缺少讀音片段`);
        assert.equal(segments.map((segment) => segment.text).join(''), stripReadings(line.jp));
        for (const segment of segments) {
          assert.ok(!/[（(）)]/.test(segment.text), `${npc.id} 仍殘留括號：${segment.text}`);
          if (segment.reading) assert.match(segment.reading, /^[\u3041-\u3096\u30fc]+$/);
        }
      }
    }
  });
});
