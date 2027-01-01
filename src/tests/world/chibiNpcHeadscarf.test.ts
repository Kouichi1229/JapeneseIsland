import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { getShopInterior, SHOP_INTERIOR_IDS } from '@/features/world/engine/teaStreetShopInteriors';
import {
  CHIBI_HEAD_LOCAL_RADIUS,
  CHIBI_NPC_EYE_TOP_Y,
  CHIBI_NPC_HAIRLINE_Y,
  CHIBI_NPC_HEAD_SCARF,
  CHIBI_NPC_HEAD_SCARF_BAND_Y,
  CHIBI_NPC_HEAD_SCARF_EDGE_Y,
} from '@/features/world/engine/chibiNpcHeadwearFit';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('和菓子店主頭巾：露出可愛五官', () => {
  it('布帽下緣停在髮際線之上，眼睛不會被布邊吃掉', () => {
    assert.ok(CHIBI_NPC_HEAD_SCARF_EDGE_Y > CHIBI_NPC_HAIRLINE_Y, `帽緣 ${CHIBI_NPC_HEAD_SCARF_EDGE_Y.toFixed(3)} 壓到髮際線`);
    assert.ok(CHIBI_NPC_HEAD_SCARF_EDGE_Y > CHIBI_NPC_EYE_TOP_Y + 0.05, '帽緣離眼睛太近');
    assert.ok(CHIBI_NPC_HAIRLINE_Y > CHIBI_NPC_EYE_TOP_Y, '髮際線必須高於眼睛');
    // 帽緣高度落在頭頂與髮際線之間，布料才會像包在頭上而不是罩住整張臉。
    assert.ok(CHIBI_NPC_HEAD_SCARF_EDGE_Y < CHIBI_HEAD_LOCAL_RADIUS, '帽緣不能高過頭頂');
  });

  it('布帽貼著頭型：半徑略大於頭殼，球心與頭心同高', () => {
    assert.ok(CHIBI_NPC_HEAD_SCARF.radius > CHIBI_HEAD_LOCAL_RADIUS, '布帽必須包在頭殼外層');
    assert.ok(CHIBI_NPC_HEAD_SCARF.radius - CHIBI_HEAD_LOCAL_RADIUS < 0.08, '布帽不能浮在頭頂上');
    assert.equal(CHIBI_NPC_HEAD_SCARF.centerY, 0);
    assert.ok(CHIBI_NPC_HEAD_SCARF.polarLength < Math.PI * 0.45, '球冠張角太大會蓋回眼睛');
  });

  it('額前布帶壓在帽緣、後腦小結留在後方', () => {
    assert.ok(Math.abs(CHIBI_NPC_HEAD_SCARF_BAND_Y - CHIBI_NPC_HEAD_SCARF_EDGE_Y) < 1e-9, '布帶要與帽緣齊平');
    assert.ok(CHIBI_NPC_HEAD_SCARF.bandRadius >= CHIBI_HEAD_LOCAL_RADIUS, '布帶要繞在頭殼外圈');
    assert.ok(CHIBI_NPC_HEAD_SCARF.knotZ < -0.3, '小結要留在後腦');
    assert.ok(CHIBI_NPC_HEAD_SCARF.knotY > 0, '小結不可以垂到臉上');
  });

  it('只有和菓子店主配戴頭巾，3D 元件讀同一份配戴高度', () => {
    const withScarf = SHOP_INTERIOR_IDS.map((id) => getShopInterior(id))
      .filter((shop) => shop.npc.outfit.headscarf);
    assert.equal(withScarf.length, 1);
    assert.equal(withScarf[0].id, 'wagashi');
    const headwear = read('src/components/world/character/ChibiNpcHeadwear.tsx');
    assert.match(headwear, /CHIBI_NPC_HEAD_SCARF/);
    assert.match(headwear, /CHIBI_NPC_HEAD_SCARF_BAND_Y/);
    assert.equal(/position=\{\[0, 0\.16, 0\]\}/.test(headwear), false, '頭巾仍是舊版的低位配戴高度');
    assert.equal(/Math\.PI \* 0\.6\)/.test(headwear), false, '頭巾仍包到整張臉');
  });
});
