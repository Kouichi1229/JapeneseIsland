import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TAKETOMI_BUFFALO_SIGN,
  TAKETOMI_BUFFALO_SIGN_FACING_OFFSET,
  buffaloSignFrontDirection,
} from '@/data/okinawa/buffaloSign';
import { TAKETOMI_PROPS } from '@/data/okinawa/worldProps';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const SIGN_FILE = 'src/components/world/scenes/okinawa/landmarks/taketomi/buffaloCartSign.tsx';
const BOARD_FILE = 'src/components/world/scenes/okinawa/landmarks/taketomi/buffaloCart.tsx';

describe('竹富島「水牛車 のりば」乘車處看板升級', () => {
  it('沿用指定配色：漂流木、琉球石灰岩、赤瓦、麻繩、正背面木色', () => {
    const { palette } = TAKETOMI_BUFFALO_SIGN;
    assert.equal(palette.driftwood, '#7A5638');
    assert.equal(palette.limestone, '#C8C2B6');
    assert.equal(palette.roofTile, '#B8523A');
    assert.equal(palette.rope, '#C2A675');
    assert.equal(palette.frontPlank, '#DFC7A7');
    assert.equal(palette.frame, '#5C3D24');
    assert.equal(palette.backPlank, '#6E4E34');
  });

  it('整座看板再轉 180°，印字正面朝向沙灘走道、木背板朝後方大海', () => {
    assert.ok(Math.abs(TAKETOMI_BUFFALO_SIGN_FACING_OFFSET - Math.PI) < 1e-9);
    const front = buffaloSignFrontDirection(TAKETOMI_PROPS.buffaloSign.rotation);
    assert.ok(front.z > 0.8, `正面應朝向 +z 的沙灘走道，實際 z=${front.z.toFixed(2)}`);
    const sign = stripComments(read(SIGN_FILE));
    assert.match(sign, /rotation=\{\[0, rotation \+ TAKETOMI_BUFFALO_SIGN_FACING_OFFSET, 0\]\}/);
  });

  it('牌面與外框掛在兩根木柱前方，文字左右留白加大', () => {
    const { board, post, canvas } = TAKETOMI_BUFFALO_SIGN;
    assert.ok(
      board.z + board.depth / 2 < -(post.radiusBottom + 0.01),
      '牌面背側必須完全落在柱面之前，不能嵌在雙柱中間',
    );
    assert.ok(canvas.paddingX >= 100, '左右留白不足，字會貼到立柱');
    assert.ok(canvas.titleFontSize <= 48, '字級必須縮小，讓五個字完整露出');
  });

  it('原本的世界座標、旋轉與佔地保持不變', () => {
    assert.deepEqual(TAKETOMI_PROPS.buffaloSign, { x: -1.4, z: -30.2, rotation: -0.4 });
    assert.ok(TAKETOMI_BUFFALO_SIGN.post.spacing === 0.6);
    assert.ok(TAKETOMI_BUFFALO_SIGN.board.width <= 0.9);
  });

  it('正面與背面是兩張獨立材質，背面完全沒有文字', () => {
    const sign = stripComments(read(SIGN_FILE));
    const frontStart = sign.indexOf('function createFrontTexture');
    const backStart = sign.indexOf('function createBackTexture');
    const driftwoodStart = sign.indexOf('function createDriftwoodTexture');
    assert.ok(frontStart > -1 && backStart > frontStart && driftwoodStart > backStart);

    const frontBody = sign.slice(frontStart, backStart);
    const backBody = sign.slice(backStart, driftwoodStart);
    assert.match(frontBody, /fillText\('水牛車 のりば'/);
    assert.equal(/fillText/.test(backBody), false, '背面仍有文字');
    assert.equal(/strokeText/.test(backBody), false, '背面仍有文字描邊');

    assert.match(sign, /attach="material-4" map=\{textures\.back/);
    assert.match(sign, /attach="material-5" map=\{textures\.front/);
    assert.notEqual(
      sign.match(/material-4[^\n]*textures\.(\w+)/)?.[1],
      sign.match(/material-5[^\n]*textures\.(\w+)/)?.[1],
    );
  });

  it('正面字級會依左右留白自動縮小，避免文字被邊框裁切', () => {
    const sign = stripComments(read(SIGN_FILE));
    assert.match(sign, /paddingX/);
    assert.match(sign, /measureText\('水牛車 のりば'\)/);
    assert.match(sign, /width - paddingX \* 2/);
  });

  it('雙柱、石灰岩基座、赤瓦屋頂與麻繩結都使用指定材質', () => {
    const sign = stripComments(read(SIGN_FILE));
    assert.match(sign, /PALETTE\.driftwood/);
    assert.match(sign, /dodecahedronGeometry/);
    assert.match(sign, /PALETTE\.roofTile/);
    assert.match(sign, /PALETTE\.rope/);
    assert.match(sign, /torusGeometry/);
  });

  it('舊的單張雙面文字貼圖已從水牛車元件移除', () => {
    const cart = stripComments(read(BOARD_FILE));
    assert.equal(/CanvasTexture/.test(cart), false);
    assert.equal(/BuffaloCartSign/.test(cart), false);
  });

  it('新增與修改的檔案都在 400 行以內', () => {
    for (const path of [
      SIGN_FILE,
      BOARD_FILE,
      'src/data/okinawa/buffaloSign.ts',
      'src/components/islands/okinawa/zones/TaketomiBeachZone.tsx',
      'src/components/world/scenes/okinawa/landmarks/taketomiBeach.tsx',
    ]) {
      const lines = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });
});
