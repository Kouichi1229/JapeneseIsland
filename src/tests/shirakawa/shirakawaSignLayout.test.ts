import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHIRAKAWA_PROPS, shirakawaPropsForZone } from '@/data/shirakawa/worldProps';
import {
  SHIRAKAWA_SIGN_AUTOFIT,
  SHIRAKAWA_SIGN_TEXT,
  SHIRAKAWA_WOOD_SIGN,
  shirakawaSignAutoWidth,
  shirakawaSignFontSize,
  shirakawaSignMetrics,
  shirakawaSignPostOffset,
  shirakawaSignTextWidth,
  shirakawaSignTextureSpec,
} from '@/features/shirakawa/engine/shirakawaSignLayout';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SIGNS = SHIRAKAWA_PROPS.filter((prop) => prop.kind === 'sign');

describe('白川鄉雙柱木牌的支柱與牌面', () => {
  it('支柱頂端止於牌框下緣，絕不貫穿牌面', () => {
    assert.ok(SIGNS.length >= 8, '木牌數量太少，測試不完整');
    for (const sign of SIGNS) {
      const metrics = shirakawaSignMetrics(sign.height);
      assert.ok(
        Math.abs(metrics.postTopY - metrics.boardBottomY) < 1e-9,
        `${sign.id} 的支柱貫穿牌面（柱頂 ${metrics.postTopY}m、牌框下緣 ${metrics.boardBottomY}m）`,
      );
      assert.ok(metrics.postHeight <= metrics.boardBottomY + 1e-9, `${sign.id} 的支柱比牌框下緣還高`);
      assert.ok(metrics.postHeight > 0.4, `${sign.id} 的支柱太短`);
      assert.ok(metrics.boardBottomY > metrics.postHeight - 1e-9);
      assert.ok(metrics.boardCenterY > metrics.postTopY, `${sign.id} 的牌面沒有高過支柱`);
      assert.ok(metrics.snowY > metrics.boardTopY, `${sign.id} 的積雪帽沒有壓在牌頂`);
      assert.ok(sign.height > metrics.postHeight, `${sign.id} 的支柱高度不合理`);
    }
  });

  it('牌面中心與積雪帽高度由牌框尺寸換算，不寫死數字', () => {
    const metrics = shirakawaSignMetrics(2.3);
    assert.ok(Math.abs(metrics.boardTopY - (2.3 - SHIRAKAWA_WOOD_SIGN.boardTopMargin)) < 1e-9);
    assert.ok(Math.abs(metrics.boardBottomY - (metrics.boardTopY - SHIRAKAWA_WOOD_SIGN.boardHeight)) < 1e-9);
    assert.ok(Math.abs(metrics.boardCenterY - (metrics.boardTopY + metrics.boardBottomY) / 2) < 1e-9);
    assert.ok(Math.abs(metrics.postCenterY - metrics.boardBottomY / 2) < 1e-9);
    assert.equal(shirakawaSignMetrics(3).postTopY > shirakawaSignMetrics(2).postTopY, true);
  });

  it('兩根支柱不會互相交叉，也不會超出牌框左右邊緣', () => {
    for (const sign of SIGNS) {
      const postX = shirakawaSignPostOffset(sign.width);
      assert.ok(postX >= SHIRAKAWA_WOOD_SIGN.postThickness * 0.85, `${sign.id} 的兩根支柱太近`);
      assert.ok(postX < sign.width / 2, `${sign.id} 的支柱超出牌框`);
    }
  });

  it('路牌文字正確：分區 2 是「和田家・合掌集落」、分區 3 神社旁是「白川八幡神社」', () => {
    const wadaSign = shirakawaPropsForZone('wada_village').find((prop) => prop.id === 'b-village-sign');
    assert.equal(wadaSign?.labelJa, '和田家・合掌集落');
    const shrineSign = shirakawaPropsForZone('shrine_three_houses').find((prop) => prop.id === 'c-shrine-sign');
    assert.equal(shrineSign?.labelJa, '白川八幡神社');
    assert.equal(shrineSign?.labelZh, '白川八幡神社');
    const busSign = shirakawaPropsForZone('bus_observatory').find((prop) => prop.id === 'a-bus-stop-sign');
    assert.equal(busSign?.labelJa, '白川郷バスターミナル');
  });
});

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 施工單指定的五塊木牌：字體、內距與支柱全部統一。 */
const SIGN_LABELS = ['白川郷バスターミナル', '荻町城跡展望台', '和田家・合掌集落', '白川八幡神社', '撮影スポット'];

describe('白川鄉木造路牌與站牌的字體、內距與邊框', () => {
  it('全村木牌一律和風明朝體（Serif），不再混用現代黑體', () => {
    assert.match(SHIRAKAWA_SIGN_TEXT.fontFamily, /serif$/);
    assert.match(SHIRAKAWA_SIGN_TEXT.fontFamily, /Mincho|Serif|Songti/);
    assert.equal(/sans-serif|Klee One|Zen Maru Gothic/.test(SHIRAKAWA_SIGN_TEXT.fontFamily), false, '字族仍混到黑體');
    const nature = read('src/components/islands/shirakawa/shirakawaNature.tsx');
    assert.match(nature, /shirakawaSignTextureSpec/);
    assert.equal(/Klee One|Zen Maru Gothic|sans-serif/.test(nature), false, '元件仍寫死黑體字族');
    assert.equal(/62px/.test(nature), false, '元件仍寫死字級');
  });

  it('五塊指定木牌的文字都塞得進左右安全內距，不會貼邊或超出牌框', () => {
    for (const label of SIGN_LABELS) {
      const spec = shirakawaSignTextureSpec(label, { width: 1.7, background: '#f6f2e6', foreground: '#1f5c3a' });
      assert.ok(spec.sideInset >= SHIRAKAWA_SIGN_TEXT.minSideInset, `${label} 沒有左右安全內距`);
      assert.ok(spec.maxTextWidth <= spec.width - spec.sideInset * 2 + 1e-9, `${label} 的可用字寬算錯`);
      const textWidth = shirakawaSignTextWidth(label, spec.fontSize);
      assert.ok(textWidth <= spec.maxTextWidth + 1e-9, `${label} 的文字 ${textWidth.toFixed(1)}px 超出 ${spec.maxTextWidth}px`);
      assert.ok(spec.fontSize >= SHIRAKAWA_SIGN_TEXT.minFontSize, `${label} 的字太小`);
      assert.ok(spec.fontSize <= SHIRAKAWA_SIGN_TEXT.maxFontSize, `${label} 的字太大`);
      // 文字中心點就是牌面中心，左右留白對稱。
      assert.equal(spec.textX, spec.width / 2);
      assert.equal(spec.textY, spec.height / 2);
    }
    // 字數多又窄的牌（荻町城跡展望台）一定要自動縮字，不能沿用最大字級。
    const longest = shirakawaSignTextureSpec('荻町城跡展望台', { width: 1.2, background: '#e9e2d2', foreground: '#3a3026' });
    assert.ok(longest.fontSize < SHIRAKAWA_SIGN_TEXT.maxFontSize, '長牌沒有自動縮字');
    assert.ok(shirakawaSignTextWidth('荻町城跡展望台', longest.fontSize) <= longest.maxTextWidth + 1e-9);
  });

  it('牌面是雙線深綠／深棕和風邊框，內外框不會互相覆蓋', () => {
    for (const label of SIGN_LABELS) {
      const spec = shirakawaSignTextureSpec(label, { width: 1.7, background: '#f6f2e6', foreground: '#1f5c3a' });
      assert.ok(spec.outerInset < spec.innerInset, '外框必須在內框外側');
      assert.ok(spec.innerInset + spec.innerLineWidth / 2 < spec.height / 2, '內框吃掉了牌面高度');
      assert.ok(spec.outerLineWidth > spec.innerLineWidth, '外框必須比內框粗');
      assert.match(spec.frame, /^#(1F5C3A|1f5c3a|2b2118|3a3026|3B2820)$/i);
    }
    const photo = shirakawaSignTextureSpec('撮影スポット', { width: 2.2, background: '#c9a06a', foreground: '#2b2118' });
    assert.equal(photo.frame, '#2b2118', '拍照點木牌要用深棕和風邊框');
  });

  it('牌面貼圖長寬比跟著牌框走，窄牌的字不會被拉扁', () => {
    const wide = shirakawaSignTextureSpec('白川郷バスターミナル', { width: 2.2, background: '#f6f2e6', foreground: '#1f5c3a' });
    const narrow = shirakawaSignTextureSpec('ライトアップ', { width: 0.5, background: '#182635', foreground: '#ffcf7a' });
    assert.ok(wide.width > narrow.width, '牌面寬度沒有跟著牌框比例走');
    for (const spec of [wide, narrow]) {
      const aspect = (spec.width / spec.height);
      const boardAspect = spec === wide ? 2.2 : 0.5;
      const expected = boardAspect / SHIRAKAWA_WOOD_SIGN.textureHeight;
      assert.ok(Math.abs(aspect - expected) < 0.05, '牌面貼圖比例與牌框不符，字會被拉扁');
    }
    assert.equal(shirakawaSignFontSize('', 400), SHIRAKAWA_SIGN_TEXT.maxFontSize);
  });

  it('資料層五塊木牌文字齊備，支柱一律止於牌框下緣', () => {
    for (const label of SIGN_LABELS) {
      assert.ok(SIGNS.some((sign) => sign.labelJa === label), `缺少木牌 ${label}`);
    }
    for (const sign of SIGNS) {
      const metrics = shirakawaSignMetrics(sign.height);
      const spec = shirakawaSignTextureSpec(sign.labelJa ?? '', {
        width: sign.width,
        background: '#f6f2e6',
        foreground: '#1f5c3a',
      });
      assert.ok(spec.fontSize > 0);
      assert.ok(metrics.postTopY <= metrics.boardBottomY + 1e-9, `${sign.id} 的支柱穿出牌框`);
    }
  });

  it('窄牌 autoFit 自動加寬：相逢橋告示牌文字完整置中、左右留白不切邊', () => {
    const illumination = SHIRAKAWA_PROPS.find((prop) => prop.id === 'd-illumination-post');
    assert.ok(illumination);
    assert.equal(illumination.labelJa, 'ライトアップ');
    const boardWidth = shirakawaSignAutoWidth(illumination.labelJa, illumination.width);
    assert.ok(boardWidth >= illumination.width, 'autoFit 不可以把牌面縮小');
    const spec = shirakawaSignTextureSpec(illumination.labelJa, {
      width: boardWidth,
      background: '#182635',
      foreground: '#ffcf7a',
    });
    assert.equal(spec.textX, spec.width / 2, '牌面文字必須置中');
    assert.ok(spec.sideInset >= SHIRAKAWA_SIGN_TEXT.minSideInset, '左右安全內距不足');
    assert.ok(
      shirakawaSignTextWidth(illumination.labelJa, spec.fontSize) <= spec.maxTextWidth + 1e-9,
      '告示牌文字仍會超出安全內距被裁切',
    );
    assert.ok(spec.fontSize >= SHIRAKAWA_SIGN_AUTOFIT.comfortableFontSize, '告示牌字級仍被壓得過小');
    // 全村每一塊牌都吃同一條 autoFit：加寬後字級都落在舒適門檻之上。
    for (const sign of SIGNS) {
      const fitted = shirakawaSignAutoWidth(sign.labelJa ?? '', sign.width);
      const fittedSpec = shirakawaSignTextureSpec(sign.labelJa ?? '', {
        width: fitted,
        background: '#f6f2e6',
        foreground: '#1f5c3a',
      });
      assert.ok(
        shirakawaSignTextWidth(sign.labelJa ?? '', fittedSpec.fontSize) <= fittedSpec.maxTextWidth + 1e-9,
        `${sign.id} 加寬後仍會切邊`,
      );
    }
    // 空字串不會被無限加寬。
    assert.equal(shirakawaSignAutoWidth('', 1.2), 1.2);
  });
});
