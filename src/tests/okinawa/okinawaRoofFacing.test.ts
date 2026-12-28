import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_AIRPORT_ROOF,
  OKINAWA_HOUSE_RIDGE_TOP_Y,
  OKINAWA_HOUSE_ROOF,
  gableRoof,
  gableRoofSoffitY,
  type GableRoofPanel,
} from '@/components/islands/okinawa/okinawaGableRoof';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const MODELS = 'src/components/islands/okinawa/okinawaModels.tsx';
const AIRPORT = 'src/components/world/scenes/okinawa/landmarks/airport.tsx';
const MINSHUKU = 'src/components/world/scenes/okinawa/landmarks/minshuku.tsx';

const HOUSE_HALF_DEPTH = 0.55;
const HOUSE_WALL_TOP = 1.36;
const HOUSE_WALL_FRONT_Z = 0.8;
const AIRPORT_HALF_DEPTH = 0.45;
const AIRPORT_WALL_TOP = 0.98;
const AIRPORT_WALL_FRONT_Z = 0.55;

/** 由斜板中心與傾角推算屋脊側（內緣）與屋簷側（外緣）的座標。 */
function edges(panel: GableRoofPanel, halfDepth: number) {
  const side = Math.sign(panel.position[2]) as -1 | 1;
  const project = (localZ: number) => ({
    z: panel.position[2] + localZ * Math.cos(panel.rotationX),
    y: panel.position[1] - localZ * Math.sin(panel.rotationX),
  });
  return { inner: project(-side * halfDepth), outer: project(side * halfDepth) };
}

describe('沖繩切妻屋頂幾何（Λ 形）', () => {
  const roof = gableRoof({ halfDepth: HOUSE_HALF_DEPTH, thickness: 0.14, tilt: 0.5, ridgeY: 1.96 });
  const [back, front] = roof.panels;

  it('前後斜板傾角相反，屋脊在中央、屋簷在兩側', () => {
    assert.ok(back.rotationX < 0, `-Z 斜板必須以負角抬向屋脊，實際 ${back.rotationX}`);
    assert.ok(front.rotationX > 0, `+Z 斜板必須以正角抬向屋脊，實際 ${front.rotationX}`);
    assert.equal(back.rotationX, -front.rotationX);
    assert.ok(back.position[2] < 0 && front.position[2] > 0);
  });

  it('兩片斜板內緣在中央屋脊相接，且內緣高於屋簷（Λ 形而非 V 形）', () => {
    const backEdges = edges(back, HOUSE_HALF_DEPTH);
    const frontEdges = edges(front, HOUSE_HALF_DEPTH);
    for (const [name, panelEdges] of Object.entries({ back: backEdges, front: frontEdges })) {
      assert.ok(Math.abs(panelEdges.inner.z) < 1e-9, `${name} 內緣必須落在 z=0 屋脊，實際 ${panelEdges.inner.z}`);
      assert.ok(
        panelEdges.inner.y > panelEdges.outer.y + 0.4,
        `${name} 內緣（${panelEdges.inner.y.toFixed(3)}）必須高於屋簷（${panelEdges.outer.y.toFixed(3)}）`,
      );
    }
    assert.ok(Math.abs(backEdges.inner.y - frontEdges.inner.y) < 1e-9, '兩片內緣必須同高');
    assert.ok(Math.abs(backEdges.outer.z + frontEdges.outer.z) < 1e-9, '屋簷必須左右對稱');
    assert.ok(roof.ridgeY > roof.eaveY, '屋脊必須高於屋簷');
  });

  it('屋簷淨空壓在共用屋宅白牆上方，牆角不會穿出屋面', () => {
    const soffit = gableRoofSoffitY(OKINAWA_HOUSE_ROOF, HOUSE_WALL_FRONT_Z);
    assert.ok(soffit > HOUSE_WALL_TOP, `屋宅牆頂 ${HOUSE_WALL_TOP} 高於屋簷底面 ${soffit.toFixed(3)}`);
    assert.ok(OKINAWA_HOUSE_RIDGE_TOP_Y > OKINAWA_HOUSE_ROOF.ridgeY, '屋脊壓條必須高於斜面');
  });

  it('海關航廈藍屋頂同樣是 Λ 形，屋簷壓在白牆上方', () => {
    const [airportBack, airportFront] = OKINAWA_AIRPORT_ROOF.panels;
    assert.ok(airportBack.rotationX < 0 && airportFront.rotationX > 0);
    const backEdges = edges(airportBack, AIRPORT_HALF_DEPTH);
    const frontEdges = edges(airportFront, AIRPORT_HALF_DEPTH);
    assert.ok(Math.abs(backEdges.inner.z) < 1e-9 && Math.abs(frontEdges.inner.z) < 1e-9, '兩片內緣必須在屋脊相接');
    assert.ok(backEdges.inner.y > backEdges.outer.y && frontEdges.inner.y > frontEdges.outer.y);
    const soffit = gableRoofSoffitY(OKINAWA_AIRPORT_ROOF, AIRPORT_WALL_FRONT_Z);
    assert.ok(soffit > AIRPORT_WALL_TOP, `航廈牆頂 ${AIRPORT_WALL_TOP} 高於屋簷底面 ${soffit.toFixed(3)}`);
  });
});

describe('屋頂元件使用共用幾何', () => {
  it('共用屋宅的屋面由同一份幾何產生，舊的反向硬寫角度已移除', () => {
    const code = read(MODELS);
    assert.ok(/OKINAWA_HOUSE_ROOF\.panels\.map/.test(code), '屋面必須由共用幾何產生');
    assert.equal(/rotation=\{\[0\.5, 0, 0\]\}/.test(code), false, '-Z 斜面不再硬寫 +0.5');
    assert.equal(/rotation=\{\[-0\.5, 0, 0\]\}/.test(code), false, '+Z 斜面不再硬寫 -0.5');
    assert.ok(/OKINAWA_HOUSE_ROOF\.panels\.map/.test(code) && /roof-verge/.test(code), '屋脊端收邊需沿斜面收邊');
  });

  it('海關藍屋頂兩片斜板同色且由共用幾何產生', () => {
    const code = read(AIRPORT);
    assert.ok(/OKINAWA_AIRPORT_ROOF\.panels\.map/.test(code), '海關屋面必須由共用幾何產生');
    assert.equal(/rotation=\{\[0\.42, 0, 0\]\}/.test(code), false, '-Z 斜面不再硬寫 +0.42');
    assert.equal(/rotation=\{\[-0\.42, 0, 0\]\}/.test(code), false, '+Z 斜面不再硬寫 -0.42');
    assert.equal(/#3f86c9/.test(code), false, '兩片斜板不可再一深一淺錯位');
  });

  it('民宿屋頂石獅子的高度隨屋脊移動，仍坐在屋脊上', () => {
    const code = read(MINSHUKU);
    assert.ok(/OKINAWA_HOUSE_RIDGE_TOP_Y/.test(code), '石獅子高度必須取自屋脊頂面');
    assert.equal(/position=\{\[0, 1\.5, -0\.35\]\}/.test(code), false, '舊的低矮座標必須移除');
    const shisaY = 0.04 + 0.86 * OKINAWA_HOUSE_RIDGE_TOP_Y;
    assert.ok(shisaY > HOUSE_WALL_TOP + 0.4, `石獅子 y=${shisaY.toFixed(3)} 必須明顯高於牆頂`);
  });
});
