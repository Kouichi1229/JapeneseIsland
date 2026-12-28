import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_INN_KEEPSAKE_TIMELINE,
  OKINAWA_INN_KEEPSAKE_TOTAL_MS,
  isOkinawaInnKeepsakeBagVisible,
  isOkinawaInnKeepsakeCaptionVisible,
  okinawaInnKeepsakePhaseAt,
} from '@/features/okinawa/engine/okinawaInnKeepsake';
import { getOkinawaInnCopy } from '@/components/islands/okinawa/shuri/okinawaInnCopy';
import { okinawaInnAct } from '@/data/okinawa/shuriInnStay';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

const HAN_RUN = /[\u3400-\u9fff]+/g;
const KANA = /[\u3040-\u30ff]/;

const NEW_FILES = [
  'src/features/okinawa/engine/okinawaInnKeepsake.ts',
  'src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx',
  'src/components/islands/okinawa/shuri/ShuriInnStayLayer.tsx',
  'src/components/islands/okinawa/shuri/okinawaInnCopy.ts',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
];

const { flyMs, holdMs, stowMs } = OKINAWA_INN_KEEPSAKE_TIMELINE;

describe('第三幕紀念品演出時間軸', () => {
  it('三段演出長度為正，總長等於飛向玩家＋停留＋收進背包', () => {
    assert.ok(flyMs > 0 && holdMs > 0 && stowMs > 0);
    assert.equal(OKINAWA_INN_KEEPSAKE_TOTAL_MS, flyMs + holdMs + stowMs);
  });

  it('依經過時間依序經過 spawn → flying → holding → stowing → done', () => {
    assert.equal(okinawaInnKeepsakePhaseAt(-1), 'spawn');
    assert.equal(okinawaInnKeepsakePhaseAt(0), 'flying');
    assert.equal(okinawaInnKeepsakePhaseAt(flyMs - 1), 'flying');
    assert.equal(okinawaInnKeepsakePhaseAt(flyMs), 'holding');
    assert.equal(okinawaInnKeepsakePhaseAt(flyMs + holdMs - 1), 'holding');
    assert.equal(okinawaInnKeepsakePhaseAt(flyMs + holdMs), 'stowing');
    assert.equal(okinawaInnKeepsakePhaseAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS), 'done');
    assert.equal(okinawaInnKeepsakePhaseAt(Number.NaN), 'done');
  });

  it('字卡在起飛到收納期間可見，背包只在停留與收納期間亮起', () => {
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('spawn'), false);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('flying'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('holding'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('stowing'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('done'), false);

    assert.equal(isOkinawaInnKeepsakeBagVisible('flying'), false);
    assert.equal(isOkinawaInnKeepsakeBagVisible('holding'), true);
    assert.equal(isOkinawaInnKeepsakeBagVisible('stowing'), true);
    assert.equal(isOkinawaInnKeepsakeBagVisible('done'), false);
  });
});

describe('第三幕紀念品演出畫面與文案', () => {
  const css = read('src/styles/okinawaInn.css');
  const ceremony = stripComments(read('src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx'));

  it('書籤依相位飛向玩家、放大停留、再收進背包', () => {
    assert.match(css, /\.okinawa-keepsake\[data-phase='flying'\] \.okinawa-keepsake-icon/);
    assert.match(css, /\.okinawa-keepsake\[data-phase='stowing'\] \.okinawa-keepsake-icon/);
    assert.match(css, /transform: translate\(-14vw, -8vh\) scale\(2\.05\)/, '放大停留位置必須在玩家眼前');
    assert.match(css, /transform: translate\(38vw, 30vh\) scale\(0\.12\)/, '收納終點必須是右下角背包');
    assert.match(ceremony, /data-phase=\{phase\}/);
    assert.match(ceremony, /okinawaInnKeepsakePhaseAt/);
  });

  it('字卡顯示中英「獲得紀念品」並帶出書籤名稱', () => {
    const zh = getOkinawaInnCopy('zh-TW');
    const en = getOkinawaInnCopy('en');
    assert.equal(zh.keepsakeTitle, '獲得紀念品');
    assert.equal(zh.keepsakeSubtitle, 'Keepsake acquired');
    assert.equal(en.keepsakeTitle, 'Keepsake acquired');
    assert.match(ceremony, /copy\.keepsakeTitle/);
    assert.match(ceremony, /copy\.keepsakeSubtitle/);
    assert.match(ceremony, /copy\.keepsakeBag/);
    const reward = okinawaInnAct('farewell').reward;
    assert.ok(reward, '第三幕必須有紀念獎勵');
    assert.match(ceremony, /reward\.nameEn/);
    assert.match(ceremony, /reward\.nameZh/);
  });

  it('英文文案沒有中文殘留', () => {
    const offenders = Object.values(getOkinawaInnCopy('en'))
      .filter((value): value is string => typeof value === 'string')
      .filter((value) => !KANA.test(value))
      .map((value) => value.match(HAN_RUN))
      .filter((han): han is RegExpMatchArray => Boolean(han));
    assert.deepEqual(offenders, []);
  });

  it('演出圖層壓在住宿對話卡之上', () => {
    const overlay = css.match(/\.okinawa-keepsake \{[^}]*z-index:\s*(\d+)/);
    const dock = css.match(/\.okinawa-inn-dock \{[^}]*z-index:\s*(\d+)/);
    assert.ok(overlay && dock);
    assert.ok(Number(overlay[1]) > Number(dock[1]));
  });

  it('第三幕開啟時才掛載演出，且不接觸存檔', () => {
    const layer = stripComments(read('src/components/islands/okinawa/shuri/ShuriInnStayLayer.tsx'));
    assert.match(layer, /<InnKeepsakeCeremony locale=\{locale\} active=\{inn\.actId === 'farewell'\} \/>/);
    assert.equal(/localStorage|sessionStorage/.test(`${layer}${ceremony}`), false);
  });

  it('新增與修改的檔案都在 400 行以內，引擎層不含 React／three', () => {
    for (const path of NEW_FILES) assert.ok(lineCount(path) <= 400, `${path} 超過 400 行`);
    const engine = stripComments(read('src/features/okinawa/engine/okinawaInnKeepsake.ts'));
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(engine), false);
  });
});
