import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SENAGA_CLUSTER,
  SENAGA_DECK,
  SENAGA_DECK_BINOCULAR,
  SENAGA_PARAPET,
} from '@/data/okinawa/senagaTerrace';
import {
  OKINAWA_CAMERA,
  okinawaCameraClearDistance,
} from '@/features/okinawa/engine/okinawaFollowCamera';
import { isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';

const read = (path: string) => readFileSync(path, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

const deckMinX = SENAGA_CLUSTER.centerX - SENAGA_DECK.halfWidth;
const deckMaxX = SENAGA_CLUSTER.centerX + SENAGA_DECK.halfWidth;
const deckMinZ = SENAGA_DECK.z - SENAGA_DECK.depth / 2;
const deckMaxZ = SENAGA_DECK.z + SENAGA_DECK.depth / 2;

describe('瀬長島頂樓觀景平台：望遠鏡落地、女兒牆圍合、鏡頭不穿牆', () => {
  it('投幣望遠鏡站在平台地面上，不是浮空', () => {
    assert.equal(SENAGA_DECK_BINOCULAR.y, SENAGA_DECK.y, '望遠鏡底座必須與平台地面同高');
    const component = read('src/components/islands/okinawa/zones/senaga/SenagaCoinBinocular.tsx');
    assert.match(component, /position=\{\[0, 0\.02, 0\]\}/, '望遠鏡要有貼地底座');
    assert.equal(/y = 1|y = 2/.test(component), false, '望遠鏡不可自帶抬升高度');
  });

  it('望遠鏡完全落在平台內，離女兒牆還有 0.5m 以上', () => {
    const margin = 0.5;
    assert.ok(SENAGA_DECK_BINOCULAR.x > deckMinX + margin, '望遠鏡太靠西側女兒牆');
    assert.ok(SENAGA_DECK_BINOCULAR.x < deckMaxX - margin, '望遠鏡太靠東側女兒牆');
    assert.ok(SENAGA_DECK_BINOCULAR.z > deckMinZ + margin, '望遠鏡太靠海側女兒牆');
    assert.ok(SENAGA_DECK_BINOCULAR.z < deckMaxZ - margin, '望遠鏡太靠平台後側');
  });

  it('女兒牆總高約 1.0m：遮到胸口、不會切掉 NPC 的頭', () => {
    const total = SENAGA_PARAPET.wallHeight + SENAGA_PARAPET.capHeight;
    assert.ok(total >= 0.9 && total <= 1.05, `女兒牆總高 ${total}m 不在 0.9～1.05m`);
    assert.ok(total < 1.35, '女兒牆太高會擋住人物上半身');
  });

  it('女兒牆圍合海側與左右兩側，第四面留給三樓平台的出入口', () => {
    const deck = read('src/components/islands/okinawa/zones/senaga/SenagaTopDeck.tsx');
    const parapets = deck.match(/<SenagaParapet/g) ?? [];
    assert.equal(parapets.length, 3, '女兒牆必須有三段：海側＋左右兩側');
    assert.match(deck, /z - depth \/ 2 \+ inset/, '海側女兒牆沒有貼齊平台外緣');
    assert.match(deck, /centerX - halfWidth \+ inset/, '西側女兒牆沒有貼齊平台邊緣');
    assert.match(deck, /centerX \+ halfWidth - inset/, '東側女兒牆沒有貼齊平台邊緣');
    const sideLength = deck.match(/length=\{depth\}/g) ?? [];
    assert.equal(sideLength.length, 2, '左右兩側女兒牆必須等於平台進深，角落不能留缺口');
  });

  it('平台只留望遠鏡，沒有棚架、木柱欄杆或屋頂棕櫚樹', () => {
    const deck = read('src/components/islands/okinawa/zones/senaga/SenagaTopDeck.tsx');
    for (const banned of ['PalmTree', 'roof', 'beam', 'post', 'rail']) {
      assert.equal(new RegExp(banned, 'i').test(deck), false, `平台不該再有 ${banned}`);
    }
    assert.match(deck, /<SenagaCoinBinocular/, '平台要有投幣望遠鏡');
  });

  it('站在平台上時鏡頭不會穿進三樓店家，開闊處也不會被牆遮住', () => {
    const blocked = (x: number, z: number, radius: number) => isOkinawaSceneBlocked('senaga-resort', x, z, radius);
    const deckSouthZ = deckMaxZ - 0.1;
    const cafeClear = okinawaCameraClearDistance(-16.1, deckSouthZ, 0, 1, OKINAWA_CAMERA.maxDistance, blocked);
    assert.ok(
      cafeClear <= 1.5,
      `在三樓咖啡店正後方，鏡頭應收在三樓平台上（實際 ${cafeClear.toFixed(2)}m），否則會穿進店家屋頂`,
    );
    const openClear = okinawaCameraClearDistance(
      SENAGA_CLUSTER.centerX,
      deckSouthZ,
      0,
      1,
      OKINAWA_CAMERA.maxDistance,
      blocked,
    );
    assert.equal(openClear, OKINAWA_CAMERA.maxDistance, '平台中央往後是開闊天空，不該被收鏡');
    const cameraY = SENAGA_DECK.y + OKINAWA_CAMERA.focusHeight
      + Math.sin(OKINAWA_CAMERA.defaultPitch) * OKINAWA_CAMERA.defaultDistance;
    assert.ok(cameraY > SENAGA_DECK.y + 3.5, '鏡頭高度必須高過三樓店家屋頂');
  });
});
