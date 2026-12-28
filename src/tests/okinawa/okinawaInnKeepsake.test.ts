import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_INN_KEEPSAKE_PEAK_SCALE,
  OKINAWA_INN_KEEPSAKE_TIMELINE,
  OKINAWA_INN_KEEPSAKE_TOTAL_MS,
  isOkinawaInnKeepsakeCaptionVisible,
  isOkinawaInnKeepsakeHeldAt,
  okinawaInnKeepsakeLiftAt,
  okinawaInnKeepsakePhaseAt,
  okinawaInnKeepsakeScaleAt,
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
  'src/components/avatar/sanshinBookmarkProp.ts',
  'src/components/islands/okinawa/shuri/InnBookmarkAcquisition.tsx',
  'src/components/islands/okinawa/shuri/InnGuestFigure.tsx',
  'src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx',
  'src/components/islands/okinawa/shuri/ShuriInnInteriorStage.tsx',
  'src/components/islands/okinawa/shuri/ShuriInnStayLayer.tsx',
  'src/components/islands/okinawa/shuri/okinawaInnCopy.ts',
];

const { riseMs, holdMs, stowMs } = OKINAWA_INN_KEEPSAKE_TIMELINE;

describe('第三幕書籤獲得演出時間軸', () => {
  it('升起、置中展示 1.5 秒、收進口袋，總長等於三段相加', () => {
    assert.ok(riseMs > 0 && holdMs > 0 && stowMs > 0);
    assert.equal(holdMs, 1500, '書籤必須在玩家頭頂停留 1.5 秒');
    assert.equal(OKINAWA_INN_KEEPSAKE_TOTAL_MS, riseMs + holdMs + stowMs);
  });

  it('依經過時間依序經過 rising → holding → stowing → done', () => {
    assert.equal(okinawaInnKeepsakePhaseAt(-1), 'hidden');
    assert.equal(okinawaInnKeepsakePhaseAt(Number.NaN), 'hidden');
    assert.equal(okinawaInnKeepsakePhaseAt(0), 'rising');
    assert.equal(okinawaInnKeepsakePhaseAt(riseMs - 1), 'rising');
    assert.equal(okinawaInnKeepsakePhaseAt(riseMs), 'holding');
    assert.equal(okinawaInnKeepsakePhaseAt(riseMs + holdMs - 1), 'holding');
    assert.equal(okinawaInnKeepsakePhaseAt(riseMs + holdMs), 'stowing');
    assert.equal(okinawaInnKeepsakePhaseAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS), 'done');
  });

  it('書籤升起時放大到峰值，停留期間保持，收納時縮到口袋大小', () => {
    assert.ok(okinawaInnKeepsakeScaleAt(0) > 0);
    assert.ok(okinawaInnKeepsakeScaleAt(riseMs) >= OKINAWA_INN_KEEPSAKE_PEAK_SCALE - 1e-9);
    assert.equal(okinawaInnKeepsakeScaleAt(riseMs + holdMs / 2), OKINAWA_INN_KEEPSAKE_PEAK_SCALE);
    const stowed = okinawaInnKeepsakeScaleAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS - 1);
    assert.ok(stowed < 0.2, `收納時仍有 ${stowed}x`);
    assert.equal(okinawaInnKeepsakeScaleAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS), 0);
  });

  it('書籤從玩家胸前升到頭頂（上浮 0.35m），收納時回到胸口', () => {
    assert.equal(okinawaInnKeepsakeLiftAt(0), 0);
    assert.ok(Math.abs(okinawaInnKeepsakeLiftAt(riseMs) - 0.35) < 1e-9);
    assert.ok(Math.abs(okinawaInnKeepsakeLiftAt(riseMs + holdMs / 2) - 0.35) < 1e-9);
    assert.ok(okinawaInnKeepsakeLiftAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS - 1) < 0.01);
  });

  it('字卡在演出期間可見，演出結束才把書籤掛到手上', () => {
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('hidden'), false);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('rising'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('holding'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('stowing'), true);
    assert.equal(isOkinawaInnKeepsakeCaptionVisible('done'), false);
    assert.equal(isOkinawaInnKeepsakeHeldAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS - 1), false);
    assert.equal(isOkinawaInnKeepsakeHeldAt(OKINAWA_INN_KEEPSAKE_TOTAL_MS), true);
  });
});

describe('第三幕書籤字卡與 3D 演出', () => {
  const ceremony = stripComments(read('src/components/islands/okinawa/shuri/InnKeepsakeCeremony.tsx'));
  const acquisition = stripComments(read('src/components/islands/okinawa/shuri/InnBookmarkAcquisition.tsx'));

  it('字卡顯示中英「獲得三味線書籤／Get sanshin bookmark」', () => {
    const zh = getOkinawaInnCopy('zh-TW');
    const en = getOkinawaInnCopy('en');
    assert.equal(zh.keepsakeTitle, '獲得三味線書籤');
    assert.equal(zh.keepsakeSubtitle, 'Get sanshin bookmark');
    assert.equal(en.keepsakeTitle, 'Get sanshin bookmark');
    assert.match(ceremony, /copy\.keepsakeTitle/);
    assert.match(ceremony, /copy\.keepsakeSubtitle/);
    assert.match(ceremony, /data-phase=\{phase\}/);
    const reward = okinawaInnAct('farewell').reward;
    assert.ok(reward);
    assert.match(ceremony, /reward\.nameZh/);
  });

  it('書籤懸在玩家頭頂正中央，用 3D 模型放大停留後收進口袋', () => {
    assert.match(acquisition, /PLAYER_POSITION = \{ x: -1\.2, z: 1\.45 \}/);
    assert.match(acquisition, /createSanshinBookmarkProp/);
    assert.match(acquisition, /okinawaInnKeepsakeScaleAt/);
    assert.match(acquisition, /okinawaInnKeepsakeLiftAt/);
    assert.match(acquisition, /group\.position\.set\(PLAYER_POSITION\.x/);
  });

  it('演出開始時播放 WebAudio 上升琶音', () => {
    assert.match(acquisition, /playKeepsakeFanfare/);
    const sfx = read('src/utils/soundEffects.ts');
    assert.match(sfx, /export function playKeepsakeFanfare/);
    assert.match(sfx, /\[523\.25, 659\.25, 783\.99, 1046\.5, 1318\.51\]/, '琶音必須持續上升');
  });

  it('玩家角色在第三幕轉身面向鏡頭，演出後書籤變成右手手提物', () => {
    const guest = stripComments(read('src/components/islands/okinawa/shuri/InnGuestFigure.tsx'));
    assert.match(guest, /FACING_CAMERA = 0/);
    assert.match(guest, /faceCamera \? FACING_CAMERA : FACING_INN/);
    assert.match(guest, /heldBookmark=\{heldBookmark\}/);
    const stage = stripComments(read('src/components/islands/okinawa/shuri/ShuriInnInteriorStage.tsx'));
    assert.match(stage, /<InnBookmarkAcquisition active=\{actId === 'farewell'\}/);
    assert.match(stage, /faceCamera=\{actId === 'farewell'\}/);
    const chibi = stripComments(read('src/components/world/character/ChibiBody.tsx'));
    assert.match(chibi, /createSanshinBookmarkProp/);
    assert.match(chibi, /handItemObject = shavedIceObject \?\? bookmarkObject \?\? handPropObject/);
    const model = stripComments(read('src/components/world/CharacterModel.tsx'));
    assert.match(model, /heldBookmark=\{heldBookmark\}/);
  });

  it('英文文案沒有中文殘留', () => {
    const offenders = Object.values(getOkinawaInnCopy('en'))
      .filter((value): value is string => typeof value === 'string')
      .filter((value) => !KANA.test(value))
      .map((value) => value.match(HAN_RUN))
      .filter((han): han is RegExpMatchArray => Boolean(han));
    assert.deepEqual(offenders, []);
  });

  it('字卡圖層壓在住宿對話卡之上，且不接觸存檔', () => {
    const css = read('src/styles/okinawaInn.css');
    const overlay = css.match(/\.okinawa-keepsake \{[^}]*z-index:\s*(\d+)/);
    const dock = css.match(/\.okinawa-inn-dock \{[^}]*z-index:\s*(\d+)/);
    assert.ok(overlay && dock);
    assert.ok(Number(overlay[1]) > Number(dock[1]));
    const layer = stripComments(read('src/components/islands/okinawa/shuri/ShuriInnStayLayer.tsx'));
    assert.equal(/localStorage|sessionStorage/.test(`${layer}${ceremony}${acquisition}`), false);
  });

  it('新增與修改的檔案都在 400 行以內，引擎層不含 React／three', () => {
    for (const path of NEW_FILES) assert.ok(lineCount(path) <= 400, `${path} 超過 400 行`);
    const engine = stripComments(read('src/features/okinawa/engine/okinawaInnKeepsake.ts'));
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage|window\./.test(engine), false);
  });
});
