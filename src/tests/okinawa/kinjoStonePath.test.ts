import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KINJO_STONE_PATH } from '@/data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_END,
  KINJO_STONE_PATH_LANTERNS,
  KINJO_STONE_PATH_LENGTH,
  KINJO_STONE_PATH_SLABS,
  KINJO_STONE_PATH_START,
  KINJO_STONE_PATH_WALLS,
  distanceToKinjoStonePath,
  kinjoStonePathBounds,
} from '@/features/okinawa/engine/kinjoStonePath';
import { SHURI_STREET_PROPS, SHURI_YACHIMUN_WORKSHOP } from '@/data/okinawa/worldProps';
import { SHURI_MINSHUKU_OBSTACLE } from '@/data/okinawa/shuriMinshuku';
import { SHURI_CASTLE } from '@/data/okinawa/shuriCastle';
import { shuriHillHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';
import { okinawaSceneHeightAt } from '@/features/okinawa/engine/okinawaSceneMaps';


const read = (path: string) => readFileSync(path, 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

/** 守禮門兩根朱紅門柱的碰撞外框。 */
const GATE_POST_BOXES = [
  { minX: SHURI_CASTLE.gate.x - SHURI_CASTLE.gate.halfWidth, maxX: SHURI_CASTLE.gate.x - SHURI_CASTLE.gate.postInset + 0.2, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
  { minX: SHURI_CASTLE.gate.x + SHURI_CASTLE.gate.postInset - 0.2, maxX: SHURI_CASTLE.gate.x + SHURI_CASTLE.gate.halfWidth, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
];

function overlaps(
  a: { minX: number; maxX: number; minZ: number; maxZ: number },
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
) {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxZ < b.minZ || a.minZ > b.maxZ);
}

function runVector(run: readonly { x: number; z: number }[]) {
  const from = run[0];
  const to = run[run.length - 1];
  return { x: to.x - from.x, z: to.z - from.z, length: Math.hypot(to.x - from.x, to.z - from.z) };
}

describe('金城町石畳道：木牌旁 3.0m 寬的 L 型琉球石灰岩古道', () => {
  const sign = SHURI_STREET_PROPS.signs.find((entry) => entry.text === KINJO_STONE_PATH.signText)!;
  const bounds = kinjoStonePathBounds();
  const [firstRun, secondRun] = KINJO_STONE_PATH.runs;

  it('木牌只有一塊，而且就立在步道起點旁的草地上（沒有壓在石板上）', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((entry) => entry.text === KINJO_STONE_PATH.signText);
    assert.equal(signs.length, 1);
    assert.ok(sign, '找不到金城町石畳道木牌');
    const distance = distanceToKinjoStonePath(sign.x, sign.z);
    assert.ok(distance <= 2.2, `木牌離步道 ${distance.toFixed(2)}m，不算在步道口旁`);
    assert.ok(distance > KINJO_STONE_PATH.width / 2, '木牌插在石板中央');
    const startDistance = Math.hypot(KINJO_STONE_PATH_START.x - sign.x, KINJO_STONE_PATH_START.z - sign.z);
    assert.ok(startDistance <= 3.2, `步道起點離木牌 ${startDistance.toFixed(2)}m`);
  });

  it('L 型結構：兩段直角相接，第二段長 6m～8m、等寬 3.0m', () => {
    assert.equal(KINJO_STONE_PATH.runs.length, 2, '步道必須由兩段組成 L 型');
    assert.equal(firstRun.length, 2);
    assert.equal(secondRun.length, 2);
    assert.deepEqual(secondRun[0], firstRun[firstRun.length - 1], '兩段沒有在轉角相接');
    const a = runVector(firstRun);
    const b = runVector(secondRun);
    const dot = (a.x * b.x + a.z * b.z) / (a.length * b.length);
    assert.ok(Math.abs(dot) < 0.02, `轉角不是直角（dot=${dot.toFixed(3)}）`);
    assert.ok(b.length >= 6 && b.length <= 8, `第二段長 ${b.length.toFixed(2)}m，不在 6～8m`);
    assert.ok(KINJO_STONE_PATH_LENGTH >= 14 && KINJO_STONE_PATH_LENGTH <= 16, `總長 ${KINJO_STONE_PATH_LENGTH.toFixed(2)}m`);
    assert.equal(KINJO_STONE_PATH.width, 3.0);
    // 第二段往西（x 變小）延伸，遠離守禮門與城牆。
    assert.ok(secondRun[1].x < secondRun[0].x, '第二段沒有往西側草地轉彎');
  });

  it('石板只有兩種朝向（兩段各一），每一列總寬都是 3.0m', () => {
    const yaws = new Set(KINJO_STONE_PATH_SLABS.map((slab) => slab.yaw.toFixed(6)));
    assert.equal(yaws.size, 2, '石板朝向不是剛好兩段直角');
    for (let row = 0; row < KINJO_STONE_PATH_SLABS.length / 3; row += 1) {
      const slabs = KINJO_STONE_PATH_SLABS.slice(row * 3, row * 3 + 3);
      const total = slabs.reduce((sum, slab) => sum + slab.width, 0) + KINJO_STONE_PATH.jointGap * 2;
      assert.ok(Math.abs(total - 3.0) < 1e-6, `第 ${row} 列總寬 ${total.toFixed(2)}m`);
    }
  });

  it('石板貼齊地面 y = 0.02，不浮空也不閃爍', () => {
    for (const slab of KINJO_STONE_PATH_SLABS) {
      const ground = shuriHillHeightAt(slab.x, slab.z);
      assert.equal(ground, 0, `石板 ${slab.x.toFixed(2)}, ${slab.z.toFixed(2)} 不在平地`);
      assert.ok(Math.abs(slab.topY - 0.02) < 1e-9, '板面沒有貼在 0.02m');
      assert.ok(slab.topY - KINJO_STONE_PATH.slabThickness < ground, '石板下緣浮在地表上');
      assert.equal(okinawaSceneHeightAt('shuri-oldtown', slab.x, slab.z), 0);
    }
  });

  it('石板整齊拼貼：列與列之間沒有縫隙，石材至少兩種色階', () => {
    const rows = KINJO_STONE_PATH_SLABS.length / 3;
    assert.ok(KINJO_STONE_PATH_SLABS.length >= 80, '石板數量太少，鋪不出 L 型古道');
    const rowGap = KINJO_STONE_PATH_LENGTH / rows;
    assert.ok(Math.abs(rowGap - KINJO_STONE_PATH.slabDepth) < 0.02, '列與列之間有縫隙');
    const tones = new Set(KINJO_STONE_PATH_SLABS.map((slab) => slab.tone));
    assert.ok(tones.size >= 2, '整條步道只有一種石材色');
    // 轉角後往內陸草地延伸：終點比轉角更北，起點則在東側靠近木牌。
    const corner = firstRun[firstRun.length - 1];
    assert.ok(KINJO_STONE_PATH_END.z > corner.z, '第二段沒有往內陸草地延伸');
    assert.ok(KINJO_STONE_PATH_START.x > KINJO_STONE_PATH_END.x, 'L 型沒有往西展開');
  });

  it('兩段步道都有低矮石垣與石燈籠，且整齊收在石板外側', () => {
    assert.equal(KINJO_STONE_PATH_WALLS.length, 4, '兩段各需左右兩道石垣');
    assert.equal(KINJO_STONE_PATH_LANTERNS.length, 4, '兩段各需兩座石燈籠');
    for (const wall of KINJO_STONE_PATH_WALLS) {
      assert.ok(wall.height <= 0.6, '石垣太高，擋住古道視線');
      const distance = distanceToKinjoStonePath(wall.x, wall.z);
      assert.ok(distance >= KINJO_STONE_PATH.width / 2 + wall.width / 2, '石垣壓在石板上');
      assert.equal(shuriHillHeightAt(wall.x, wall.z), 0);
    }
    for (const lantern of KINJO_STONE_PATH_LANTERNS) {
      assert.ok(distanceToKinjoStonePath(lantern.x, lantern.z) >= KINJO_STONE_PATH.width / 2 + 0.5);
      assert.ok(Math.hypot(lantern.x, lantern.z) <= 22, '石燈籠立到海岸線外');
      assert.ok(Math.hypot(lantern.x - sign.x, lantern.z - sign.z) >= 1.2, '石燈籠撞到木牌');
    }
  });

  it('包圍盒不碰守禮門門柱與民宿，也不和陶藝工坊穿模', () => {
    const workshop = SHURI_YACHIMUN_WORKSHOP.origin;
    const nearest = Math.min(...KINJO_STONE_PATH_SLABS.map((slab) => Math.hypot(slab.x - workshop.x, slab.z - workshop.z)));
    assert.ok(nearest >= 8, `步道離工坊只有 ${nearest.toFixed(2)}m`);
    for (const post of GATE_POST_BOXES) {
      assert.equal(overlaps(bounds, post), false, '步道壓進守禮門門柱');
    }
    assert.equal(overlaps(bounds, SHURI_MINSHUKU_OBSTACLE), false, '步道壓進民宿');
  });

  it('花草與棕櫚都讓開石板步道，不會從石板中間長出來', () => {
    const props = [
      ...SHURI_STREET_PROPS.hibiscus.map((prop) => ({ ...prop, kind: 'hibiscus' })),
      ...SHURI_STREET_PROPS.palms.map((prop) => ({ ...prop, kind: 'palm' })),
    ];
    for (const prop of props) {
      const nearest = Math.min(...KINJO_STONE_PATH_SLABS.map((slab) => {
        const halfX = Math.abs(Math.cos(slab.yaw)) * slab.width / 2 + Math.abs(Math.sin(slab.yaw)) * slab.depth / 2;
        const halfZ = Math.abs(Math.sin(slab.yaw)) * slab.width / 2 + Math.abs(Math.cos(slab.yaw)) * slab.depth / 2;
        const dx = Math.max(Math.abs(prop.x - slab.x) - halfX, 0);
        const dz = Math.max(Math.abs(prop.z - slab.z) - halfZ, 0);
        return Math.hypot(dx, dz);
      }));
      assert.ok(nearest >= 0.2, `${prop.kind}（${prop.x}, ${prop.z}）長在石板步道上`);
    }
  });

  it('3D 場景真的把兩段石板、石垣與石燈籠鋪出來', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/ShuriStreetZone.tsx'));
    assert.match(zone, /<KinjoStonePath \/>/);
    const path = stripComments(read('src/components/islands/okinawa/zones/shuri/KinjoStonePath.tsx'));
    assert.match(path, /KINJO_STONE_PATH_SLABS/);
    assert.match(path, /KINJO_STONE_PATH_WALLS/);
    assert.match(path, /KINJO_STONE_PATH_LANTERNS/);
    assert.match(path, /<boxGeometry args=\{\[slab\.width, thickness, slab\.depth\]\} \/>/);
  });
});
