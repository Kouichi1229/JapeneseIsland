import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHIRAKAWA_PROPS, shirakawaPropsForZone } from '@/data/shirakawa/worldProps';
import {
  SHIRAKAWA_WOOD_SIGN,
  shirakawaSignMetrics,
  shirakawaSignPostOffset,
} from '@/features/shirakawa/engine/shirakawaSignLayout';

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
