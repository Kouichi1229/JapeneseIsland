import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_GRANDMA_CG_SCRIPT,
  OKINAWA_GRANDMA_CG_VOICE_IDS,
  okinawaGrandmaCgAudioSrc,
  okinawaGrandmaCgVoiceTable,
} from '@/data/okinawa/travelCasualChats';
import { mp3DurationSeconds } from '@/features/okinawa/engine/okinawaBroadcastAudioLength';
import {
  advanceOkinawaGrandmaCg,
  chooseOkinawaGrandmaCg,
  currentOkinawaGrandmaCgBeat,
  okinawaGrandmaCgProgress,
  okinawaGrandmaCgVoiceAt,
  restartOkinawaGrandmaCg,
  startOkinawaGrandmaCg,
} from '@/features/okinawa/travelChats/grandmaCgFlow';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/okinawa.css');

function ruleBody(css: string, selector: string): string {
  const match = css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : '';
}

function publicFile(src: string): string {
  return join(ROOT, 'public', src.replace(/^\//, ''));
}

describe('沖繩老奶奶彩蛋 CG：台詞與語音接線', () => {
  it('開場 2 句、提問 1 句、教她 4 句、婉拒 1 句，語音順序完全對齊', () => {
    const script = OKINAWA_GRANDMA_CG_SCRIPT;
    assert.equal(script.intro.length, 2);
    assert.equal(script.help.length, 4);
    assert.equal(script.decline.length, 1);
    assert.deepEqual(script.intro.map((beat) => beat.voice), [
      'pokago-grandma_line-01',
      'pokago-grandma_line-02',
    ]);
    assert.equal(script.question.voice, 'pokago-grandma_question');
    assert.equal(script.decline[0].voice, 'pokago-grandma_decline-reply');
    assert.equal(script.help[0].voice, 'pokago-grandma_help-ending');
    assert.deepEqual(script.help.slice(1).map((beat) => beat.voice), [
      'pokago-grandma_line-03',
      'pokago-grandma_line-04',
      'pokago-grandma_line-05',
    ]);
  });

  it('每一句都有日文主行與中／英翻譯，且台詞 ID 不重複', () => {
    const beats = [
      ...OKINAWA_GRANDMA_CG_SCRIPT.intro,
      OKINAWA_GRANDMA_CG_SCRIPT.question,
      ...OKINAWA_GRANDMA_CG_SCRIPT.help,
      ...OKINAWA_GRANDMA_CG_SCRIPT.decline,
    ];
    assert.equal(new Set(beats.map((beat) => beat.id)).size, beats.length);
    for (const beat of beats) {
      assert.ok(beat.line.jp.length > 0, `${beat.id} 缺少日文`);
      assert.ok(beat.line.zh.length > 0, `${beat.id} 缺少中文`);
      assert.ok(beat.line.en.length > 0, `${beat.id} 缺少英文`);
      assert.ok(/[\u3041-\u3096]/.test(beat.line.kana), `${beat.id} 的 kana 必須是平假名`);
    }
  });

  it('8 個語音檔全部存在、可解析長度，且接線表沒有重複或缺漏', () => {
    const table = okinawaGrandmaCgVoiceTable();
    assert.equal(table.length, 8);
    assert.deepEqual([...new Set(table.map((row) => row.voice))].sort(), [...OKINAWA_GRANDMA_CG_VOICE_IDS].sort());
    for (const row of table) {
      assert.equal(row.audioSrc, okinawaGrandmaCgAudioSrc(row.voice));
      const path = publicFile(row.audioSrc);
      assert.ok(existsSync(path), `缺少語音檔 ${path}`);
      const seconds = mp3DurationSeconds(new Uint8Array(readFileSync(path)));
      assert.ok(seconds > 1, `${row.voice} 音檔長度異常（${seconds} 秒）`);
    }
    const files = readdirSync(join(ROOT, 'public/audio/okinawa'))
      .filter((name) => name.startsWith('pokago-grandma') && name.endsWith('.mp3'));
    assert.deepEqual(files.sort(), OKINAWA_GRANDMA_CG_VOICE_IDS.map((voice) => `${voice}.mp3`).sort());
  });
});

describe('沖繩老奶奶彩蛋 CG：逐句推進狀態機', () => {
  it('開始後依序播放 line-01 → line-02 → 提問，再進入選項', () => {
    const script = OKINAWA_GRANDMA_CG_SCRIPT;
    let state = startOkinawaGrandmaCg();
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_line-01');
    assert.equal(okinawaGrandmaCgProgress(state, script)?.index, 0);

    state = advanceOkinawaGrandmaCg(state, script);
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_line-02');
    assert.equal(okinawaGrandmaCgProgress(state, script)?.index, 1);

    state = advanceOkinawaGrandmaCg(state, script);
    assert.equal(state.stage, 'question');
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_question');
    assert.equal(okinawaGrandmaCgProgress(state, script)?.index, 2);

    state = advanceOkinawaGrandmaCg(state, script);
    assert.equal(state.stage, 'choice');
    assert.equal(currentOkinawaGrandmaCgBeat(state, script), null);
  });

  it('溫柔教她：help-ending 後接 line-03～05，最後停在成就收尾', () => {
    const script = OKINAWA_GRANDMA_CG_SCRIPT;
    let state = chooseOkinawaGrandmaCg('help');
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_help-ending');
    assert.equal(okinawaGrandmaCgProgress(state, script)?.total, 4);

    const voices = [okinawaGrandmaCgVoiceAt(state, script)];
    for (let step = 0; step < 3; step += 1) {
      state = advanceOkinawaGrandmaCg(state, script);
      voices.push(okinawaGrandmaCgVoiceAt(state, script));
    }
    assert.deepEqual(voices, [
      'pokago-grandma_help-ending',
      'pokago-grandma_line-03',
      'pokago-grandma_line-04',
      'pokago-grandma_line-05',
    ]);

    state = advanceOkinawaGrandmaCg(state, script);
    assert.equal(state.stage, 'help-done');
    assert.equal(currentOkinawaGrandmaCgBeat(state, script), null);
  });

  it('禮貌婉拒：只播 decline-reply，且可以重新回到提問', () => {
    const script = OKINAWA_GRANDMA_CG_SCRIPT;
    let state = chooseOkinawaGrandmaCg('decline');
    assert.equal(state.stage, 'decline');
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_decline-reply');
    assert.equal(okinawaGrandmaCgProgress(state, script)?.total, 1);

    state = advanceOkinawaGrandmaCg(state, script);
    assert.equal(state.stage, 'decline-done');

    state = restartOkinawaGrandmaCg();
    assert.equal(state.stage, 'question');
    assert.equal(okinawaGrandmaCgVoiceAt(state, script), 'pokago-grandma_question');
  });
});

describe('沖繩老奶奶彩蛋 CG：全屏版面與商標守門', () => {
  it('CG 鋪滿固定視窗，對話框上限 40dvh 且不允許捲動', () => {
    const root = ruleBody(CSS, '.okinawa-grandma-cg');
    assert.match(root, /position:\s*fixed/);
    assert.match(root, /inset:\s*0/);
    assert.match(root, /overflow:\s*hidden/);

    const panel = ruleBody(CSS, '.okinawa-grandma-cg-panel');
    assert.match(panel, /max-height:\s*40dvh/);
    assert.match(panel, /overflow:\s*hidden/);
    assert.equal(/overflow-y:\s*(auto|scroll)/.test(panel), false, '對話框不可出現捲動');

    const photo = ruleBody(CSS, '.okinawa-grandma-cg-photo');
    assert.match(photo, /object-fit:\s*cover/);
    assert.match(photo, /width:\s*100%/);
    assert.match(photo, /height:\s*100%/);
  });

  it('手機橫式（高度 ≤540px）有專屬壓縮規則，仍守住 40dvh', () => {
    const landscape = CSS.match(/@media \(orientation: landscape\) and \(max-height: 540px\)[^{]*\{([\s\S]*?)\n\}/);
    assert.ok(landscape, '缺少手機橫式媒體查詢');
    assert.match(landscape[1], /\.okinawa-grandma-cg-panel/);
    assert.match(landscape[1], /\.okinawa-grandma-cg-jp/);
    assert.match(landscape[1], /\.okinawa-choice-layer--grandma-cg/);
    assert.match(landscape[1], /\.okinawa-choice-option-sub/);
  });

  it('老奶奶彩蛋相關檔案不出現 Pokémon／寶可夢／精靈球等商標字眼', () => {
    const sources = [
      'src/data/okinawa/travelCasualChats/grandmaEncounter.ts',
      'src/data/okinawa/travelCasualChats/grandmaCgScript.ts',
      'src/data/okinawa/travelCasualChats/zoneKokusaiDori.ts',
      'src/components/islands/okinawa/casual/okinawaCasualCopy.ts',
      'src/components/islands/okinawa/casual/OkinawaGrandmaTalk.tsx',
      'src/components/islands/okinawa/casual/OkinawaGrandmaCgPanel.tsx',
    ].map(read).join('\n');
    const banned = /Pokémon|Pokemon|Poké|寶可夢|精靈球|精靈寶可夢/;
    const match = sources.match(banned);
    assert.equal(match, null, `發現商標字眼：${match?.[0]}`);
  });
});
