import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GASSHO_HOUSE } from '@/data/shirakawa/worldProps';
import {
  GABLE_TRIANGLE_MESH,
  GASSHO_GABLE_FRONT,
  GASSHO_ROOF,
  SHRINE_ROOF,
  gableGapAt,
  gableMeshScale,
  gableSealsRoof,
  gableWorldTriangle,
  triangleGable,
  triangleHalfWidthAt,
  type ShirakawaRoofPanel,
} from '@/features/shirakawa/engine/shirakawaRoofProfile';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 以 Three.js 的 TRS 順序模擬三邊柱體山牆網格：先縮放、再繞 X 軸轉 -90°。 */
function meshGableTriangle(centerY: number, scale: readonly [number, number, number]) {
  const corners = [
    { x: 0, z: GABLE_TRIANGLE_MESH.apexOffset },
    { x: GABLE_TRIANGLE_MESH.halfBase, z: -GABLE_TRIANGLE_MESH.baseOffset },
    { x: -GABLE_TRIANGLE_MESH.halfBase, z: -GABLE_TRIANGLE_MESH.baseOffset },
  ];
  const rotated = corners.map((corner) => ({
    x: corner.x * scale[0],
    // 繞 X 軸 -90°：世界高度取 local z、世界厚度取 local y。
    y: centerY + corner.z * scale[2],
  }));
  return { apex: rotated[0], baseRight: rotated[1], baseLeft: rotated[2] };
}

describe('合掌屋三角形山牆零鏤空', () => {
  it('山牆網格的縮放軸向正確：高度放第三軸，厚度放第二軸', () => {
    const scale = gableMeshScale(GASSHO_ROOF.gable);
    assert.deepEqual(scale, [GASSHO_ROOF.gable.scaleX, 1, GASSHO_ROOF.gable.scaleY]);
    const triangle = meshGableTriangle(GASSHO_ROOF.gable.centerY, scale);
    assert.ok(Math.abs(triangle.apex.y - GASSHO_HOUSE.ridgeHeight) < 1e-6, '山牆頂點沒有貼齊屋脊');
    assert.ok(Math.abs(triangle.baseRight.y - GASSHO_HOUSE.eaveHeight) < 1e-6, '山牆底邊沒有坐在屋簷');
    assert.ok(Math.abs(triangle.baseRight.x - GASSHO_HOUSE.width / 2) < 1e-6, '山牆底寬與屋簷寬不符');
  });

  it('舊寫法把高度縮放寫進 y 軸，屋脊下方會破出 2.4m 以上的三角形大洞', () => {
    const legacy = meshGableTriangle(GASSHO_ROOF.gable.centerY, [
      GASSHO_ROOF.gable.scaleX,
      GASSHO_ROOF.gable.scaleY,
      1,
    ]);
    const hole = GASSHO_HOUSE.ridgeHeight - legacy.apex.y;
    assert.ok(hole > 2.4, `舊寫法的鏤空高度只有 ${hole.toFixed(2)}m，測試失去鑑別力`);
    assert.ok(legacy.apex.y - legacy.baseRight.y < 2, '舊寫法的山牆被壓成一小片薄片');
    assert.ok(legacy.baseRight.y > GASSHO_HOUSE.eaveHeight + 1, '舊寫法的山牆底邊浮在屋簷上方');
  });

  it('合掌屋與神社本殿的山牆 100% 封住屋簷到屋脊，取樣高度零縫隙', () => {
    assert.equal(gableSealsRoof(GASSHO_ROOF.gable, GASSHO_ROOF.panels), true);
    assert.equal(gableSealsRoof(SHRINE_ROOF.gable, SHRINE_ROOF.panels, SHRINE_ROOF.gable.centerY, 0.12), true);
    for (let step = 0; step <= 40; step += 1) {
      const y = GASSHO_ROOF.gable.bottomY + (GASSHO_ROOF.gable.height * step) / 40;
      assert.ok(gableGapAt(GASSHO_ROOF.gable, GASSHO_ROOF.panels, y) <= 1e-9, `${y.toFixed(2)}m 高度露出縫隙`);
      const shrineY = SHRINE_ROOF.gable.bottomY + (SHRINE_ROOF.gable.height * step) / 40;
      assert.ok(gableGapAt(SHRINE_ROOF.gable, SHRINE_ROOF.panels, shrineY) <= 1e-9, `神社 ${shrineY.toFixed(2)}m 露出縫隙`);
    }
    const triangle = gableWorldTriangle(GASSHO_ROOF.gable);
    assert.ok(triangle.thickness >= 0.08, '山牆太薄，側看會透光');
    assert.ok(GASSHO_ROOF.gable.bottomY < 2.4 && GASSHO_ROOF.gable.apexY === 7, '山牆必須從一樓屋簷一路封到 7m 屋脊');
  });

  it('所有分區的合掌屋與遠景小屋都掛同一組封閉山牆，元件內不得再寫死縮放', () => {
    const buildings = read('src/components/islands/shirakawa/shirakawaBuildings.tsx');
    assert.match(buildings, /gableMeshScale\(GABLE\)/);
    assert.match(buildings, /gableMeshScale\(SHRINE_ROOF\.gable\)/);
    assert.match(buildings, /<GasshoGable side=\{1\} glow=\{glow\} \/>/);
    assert.match(buildings, /<GasshoGable side=\{-1\} glow=\{glow\} \/>/);
    assert.equal(/scale=\{\[GABLE\.scaleX, GABLE\.scaleY, 1\]\}/.test(buildings), false, '山牆縮放軸向又寫錯');
    const field = read('src/components/islands/shirakawa/ShirakawaPropField.tsx');
    assert.match(field, /case 'gassho':/);
    assert.match(field, /case 'miniature':/);
    assert.match(field, /<GasshoHouse position=\{position\} rotation=\{rotation\} scale=\{prop\.width \/ 6\}/);
    const village = read('src/components/world/ShirakawaVillage.tsx');
    assert.match(village, /scale=\{\[1\.03, 1, gableScaleY\]\}/);
    assert.match(village, /scale=\{\[1\.05, 1, roofScaleY\]\}/);
    assert.equal(/scale=\{\[1\.03, gableScaleY, 1\]\}/.test(village), false, '主島遠景小屋的山牆又被壓扁');
  });
});
