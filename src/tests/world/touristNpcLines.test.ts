import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  COMMON_TOURIST_LINES,
  TOURIST_ISLAND_LINES,
  TOURIST_REGION_LINES,
  type TouristLine,
} from '@/data/touristNpcLines';
import {
  pickTouristLine,
  touristLinePoolFor,
  touristLinePoolsFor,
  touristLineText,
} from '@/features/world/selectors/touristLines';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

const ISLAND_LINES = Object.values(TOURIST_ISLAND_LINES).flat();
const REGION_LINES = Object.values(TOURIST_REGION_LINES).flat();
const ALL_LINES: TouristLine[] = [...COMMON_TOURIST_LINES, ...REGION_LINES, ...ISLAND_LINES];

describe('探索版觀光 NPC 台詞分池', () => {
  it('每句都有日文、繁中與英文，英文不含中日韓文字', () => {
    for (const line of ALL_LINES) {
      assert.match(line.ja, KANA, `缺少假名：${line.ja}`);
      assert.match(line.zh, HAN, `缺少中文：${line.zh}`);
      assert.ok(line.en.trim().length > 0, `缺少英文：${line.ja}`);
      assert.equal(CJK.test(line.en), false, `英文殘留中日韓文字：${line.en}`);
    }
  });

  it('沖繩專屬池有海、首里城、めんそーれ、ゴーヤー等在地台詞', () => {
    const pool = TOURIST_ISLAND_LINES['okinawa-island'] ?? [];
    assert.ok(pool.length >= 5, '沖繩專屬台詞太少');
    const joined = pool.map((line) => `${line.ja}\n${line.zh}\n${line.en}`).join('\n');
    for (const keyword of ['海', '首里城', 'めんそーれ', 'ゴーヤー']) {
      assert.ok(joined.includes(keyword), `沖繩池缺少 ${keyword}`);
    }
    for (const line of pool) {
      assert.ok(line.zh.length > 0 && line.en.length > 0);
    }
  });

  it('富士山台詞只出現在富士山線', () => {
    const fujiPools = Object.entries(TOURIST_ISLAND_LINES)
      .filter(([, lines]) => lines.some((line) => /富士山|Mount Fuji/.test(`${line.ja}\n${line.zh}\n${line.en}`)))
      .map(([id]) => id);
    assert.deepEqual(fujiPools, ['n1-challenge-island']);
    assert.ok(TOURIST_ISLAND_LINES['n1-challenge-island'].some((line) => line.ja.includes('富士山')));

    const nonFuji = [
      ...COMMON_TOURIST_LINES,
      ...REGION_LINES,
      ...Object.entries(TOURIST_ISLAND_LINES)
        .filter(([id]) => id !== 'n1-challenge-island')
        .flatMap(([, lines]) => lines),
    ];
    assert.equal(
      nonFuji.some((line) => /富士山|Mount Fuji/.test(`${line.ja}\n${line.zh}\n${line.en}`)),
      false,
      '富士山台詞外流到其他島嶼或通用池',
    );
  });

  it('島嶼專屬池優先，其次區域池，最後通用招呼池', () => {
    const okinawaPools = touristLinePoolsFor('okinawa-island', 'secret');
    assert.equal(okinawaPools.island.length, TOURIST_ISLAND_LINES['okinawa-island'].length);
    assert.equal(pickTouristLine('okinawa-island', 'secret', () => 0), okinawaPools.island[0]);

    assert.equal(
      pickTouristLine('n1-challenge-island', 'semantic', () => 0),
      TOURIST_ISLAND_LINES['n1-challenge-island'][0],
    );

    const kanaPools = touristLinePoolsFor('kana-island', 'foundation');
    assert.equal(kanaPools.island.length, 0);
    assert.equal(pickTouristLine('kana-island', 'foundation', () => 0), kanaPools.region[0]);
  });

  it('通用招呼池保留，合併池以島嶼專屬台詞開頭', () => {
    assert.ok(COMMON_TOURIST_LINES.length >= 4, '通用招呼池被刪掉了');
    const pool = touristLinePoolFor('okinawa-island', 'secret');
    assert.deepEqual(
      pool.slice(0, TOURIST_ISLAND_LINES['okinawa-island'].length),
      TOURIST_ISLAND_LINES['okinawa-island'],
    );
    assert.deepEqual(pool.slice(-COMMON_TOURIST_LINES.length), COMMON_TOURIST_LINES);
  });

  it('英文模式只回傳英文，中文模式回傳繁中', () => {
    for (const line of ALL_LINES) {
      assert.equal(touristLineText(line, 'en'), line.en);
      assert.equal(touristLineText(line, 'zh-TW'), line.zh);
      assert.equal(CJK.test(touristLineText(line, 'en')), false);
    }
  });

  it('觀光 NPC 從所在島嶼抽句，不再共用全站台詞陣列', () => {
    const tourist = readFileSync(join(ROOT, 'src/components/world/tourists/TouristNpcs.tsx'), 'utf8');
    assert.match(tourist, /pickTouristLine\(island\.id, island\.region\)/);
    assert.match(tourist, /locale === 'en'/);
    assert.match(tourist, /bubble\.en/);
    assert.doesNotMatch(tourist, /TOURIST_LINES/);

    const walk = readFileSync(join(ROOT, 'src/components/world/IslandWalkScene.tsx'), 'utf8');
    assert.doesNotMatch(walk, /TOURIST_LINES/);
  });

  it('新增與修改的檔案維持在 400 行以內', () => {
    const files = [
      'src/data/touristNpcLines.ts',
      'src/features/world/selectors/touristLines.ts',
      'src/components/world/tourists/TouristNpcs.tsx',
      'src/tests/world/touristNpcLines.test.ts',
    ];
    for (const path of files) {
      const lines = readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 目前 ${lines} 行`);
    }
  });
});
