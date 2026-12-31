import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GASSHO_HOUSE } from '@/data/shirakawa/worldProps';
import {
  GASSHO_GABLE_FRONT,
  GASSHO_ROOF,
  SHRINE_ROOF,
  triangleGable,
  triangleHalfWidthAt,
  type ShirakawaRoofPanel,
} from '@/features/shirakawa/engine/shirakawaRoofProfile';

/** 斜板在 x 處的表面高度（沿板中心線線性內插）。 */
function panelHeightAt(panel: ShirakawaRoofPanel, x: number): number {
  const ratio = (Math.abs(x) - Math.abs(panel.ridgeX)) / Math.abs(panel.eaveX - panel.ridgeX);
  return panel.ridgeY + (panel.eaveY - panel.ridgeY) * ratio;
}

function assertInvertedVRoof(panels: readonly ShirakawaRoofPanel[], name: string) {
  assert.equal(panels.length, 2, `${name} 必須是兩片斜板`);
  const [left, right] = panels;
  assert.equal(left.side, -1);
  assert.equal(right.side, 1);
  // 左板正轉、右板負轉＝中央高兩側低的人字屋頂；寫反就變成 V 型溝槽。
  assert.ok(left.rotationZ > 0, `${name} 左板角度寫反，屋頂會凹成 V 型`);
  assert.ok(right.rotationZ < 0, `${name} 右板角度寫反，屋頂會凹成 V 型`);
  assert.ok(Math.abs(left.rotationZ + right.rotationZ) < 1e-12, `${name} 兩片斜板角度不對稱`);
  assert.ok(left.x < 0 && right.x > 0, `${name} 兩片斜板必須分居屋脊兩側`);
  assert.equal(left.ridgeX, 0);
  assert.equal(right.ridgeX, 0);
  assert.ok(Math.abs(left.ridgeY - right.ridgeY) < 1e-12, `${name} 兩片斜板的屋脊高度必須一致`);
  assert.ok(left.ridgeY > left.eaveY, `${name} 屋脊必須高於屋簷`);
  const midWidth = Math.abs(left.eaveX) / 2;
  assert.ok(panelHeightAt(left, 0) > panelHeightAt(left, midWidth), `${name} 左板必須向屋簷斜下`);
  assert.ok(panelHeightAt(left, midWidth) > panelHeightAt(left, left.eaveX), `${name} 左板必須向屋簷斜下`);
  assert.ok(panelHeightAt(right, 0) > panelHeightAt(right, midWidth), `${name} 右板必須向屋簷斜下`);
  assert.ok(panelHeightAt(right, midWidth) > panelHeightAt(right, right.eaveX), `${name} 右板必須向屋簷斜下`);
  // 積雪層沿板面法線外推，永遠在板的外側。
  assert.ok(left.snowX < left.x && left.snowY > left.y, `${name} 左側積雪沒有貼在屋頂外側`);
  assert.ok(right.snowX > right.x && right.snowY > right.y, `${name} 右側積雪沒有貼在屋頂外側`);
}

describe('合掌屋與神社本殿的人字屋頂', () => {
  it('合掌屋是倒 V 人字屋頂，兩片斜板在屋脊交會', () => {
    assertInvertedVRoof(GASSHO_ROOF.panels, '合掌屋');
    assert.equal(GASSHO_ROOF.ridgeY, GASSHO_HOUSE.ridgeHeight);
    assert.ok(Math.abs(GASSHO_ROOF.eaveY - GASSHO_HOUSE.eaveHeight) < 1e-9);
    assert.ok(Math.abs(Math.abs(GASSHO_ROOF.panels[0].eaveX) - GASSHO_HOUSE.width / 2) < 1e-9);
    const angle = Math.abs(GASSHO_ROOF.panels[0].rotationZ);
    assert.ok(Math.abs((angle * 180) / Math.PI - GASSHO_HOUSE.roofAngleDeg) < 1e-6, '屋頂角度必須維持 60 度');
  });

  it('神社本殿屋頂是倒 V 人字屋頂，不是中間凹下去的 V 型溝槽', () => {
    assertInvertedVRoof(SHRINE_ROOF.panels, '神社本殿');
    assert.ok(SHRINE_ROOF.ridgeY > SHRINE_ROOF.eaveY);
    // 屋脊（x=0）是整片屋頂最高處，向兩側斜下到屋簷。
    const ridge = panelHeightAt(SHRINE_ROOF.panels[0], 0);
    const eave = panelHeightAt(SHRINE_ROOF.panels[0], SHRINE_ROOF.halfWidth);
    assert.ok(Math.abs(ridge - SHRINE_ROOF.ridgeY) < 1e-9);
    assert.ok(Math.abs(eave - SHRINE_ROOF.eaveY) < 1e-9);
    assert.ok(ridge - eave > 1, '屋脊與屋簷的高差太小，屋頂會像平的');
  });

  it('三角形山牆與屋頂斜角嚴絲合縫：底寬＝屋簷寬、頂點貼齊屋脊', () => {
    const gable = GASSHO_ROOF.gable;
    assert.ok(Math.abs(gable.baseWidth - GASSHO_HOUSE.width) < 1e-9);
    assert.ok(Math.abs(gable.apexY - GASSHO_HOUSE.ridgeHeight) < 1e-9);
    assert.ok(Math.abs(gable.bottomY - GASSHO_HOUSE.eaveHeight) < 1e-9);
    assert.ok(Math.abs(triangleHalfWidthAt(gable, gable.bottomY) - GASSHO_HOUSE.width / 2) < 1e-9);
    assert.ok(triangleHalfWidthAt(gable, gable.apexY) < 1e-9);
    const shrineGable = SHRINE_ROOF.gable;
    assert.ok(Math.abs(shrineGable.apexY - SHRINE_ROOF.ridgeY) < 1e-9);
    assert.ok(Math.abs(shrineGable.bottomY - SHRINE_ROOF.eaveY) < 1e-9);
    const custom = triangleGable(4, 2, 1);
    assert.equal(custom.bottomY, 1);
    assert.equal(custom.apexY, 3);
  });

  it('閣樓木樑與暖窗都落在山牆三角形內，不會凸出屋頂', () => {
    const gable = GASSHO_ROOF.gable;
    const windowY = GASSHO_ROOF.eaveY + GASSHO_ROOF.rise * GASSHO_GABLE_FRONT.windowRatio;
    for (const x of GASSHO_GABLE_FRONT.windowOffsets) {
      const halfWidth = triangleHalfWidthAt(gable, windowY);
      assert.ok(
        Math.abs(x) + GASSHO_GABLE_FRONT.windowWidth / 2 < halfWidth,
        `閣樓窗 ${x}m 凸出山牆斜邊`,
      );
    }
    for (const ratio of GASSHO_GABLE_FRONT.beamRatios) {
      const y = GASSHO_ROOF.eaveY + GASSHO_ROOF.rise * ratio;
      assert.ok(triangleHalfWidthAt(gable, y) > 0.2, '橫樑高度超出山牆範圍');
    }
    assert.equal(GASSHO_GABLE_FRONT.windowOffsets.length, 2, '山牆要有兩扇閣樓窗');
    assert.equal(GASSHO_GABLE_FRONT.beamRatios.length, 2, '山牆要有兩條橫向木樑');
    assert.equal(GASSHO_GABLE_FRONT.wood, '#3B2820');
    assert.equal(GASSHO_GABLE_FRONT.windowGlow, '#FFB84D');
  });
});
