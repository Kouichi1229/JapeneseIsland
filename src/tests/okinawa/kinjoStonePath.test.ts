import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KINJO_STONE_PATH } from '@/data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_END,
  KINJO_STONE_PATH_SLABS,
  KINJO_STONE_PATH_START,
} from '@/features/okinawa/engine/kinjoStonePath';
import { SHURI_STREET_PROPS } from '@/data/okinawa/worldProps';
import {
  OKINAWA_SHURI_HILL,
  OKINAWA_SHURI_SLOPE_STEPS,
} from '@/features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_MAX_STEP_RISE, shuriHillHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';


const read = (path: string) => readFileSync(path, 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

describe('金城町石畳道：告示牌旁的石板步道本體', () => {
  const sign = SHURI_STREET_PROPS.signs.find((entry) => entry.text === KINJO_STONE_PATH.signText)!;

  it('告示牌只有一塊，而且步道起點就鋪在它旁邊', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((entry) => entry.text === KINJO_STONE_PATH.signText);
    assert.equal(signs.length, 1);
    assert.ok(sign, '找不到金城町石畳道告示牌');
    const distance = Math.hypot(
      KINJO_STONE_PATH_START.x - sign.x,
      KINJO_STONE_PATH_START.z - sign.z,
    );
    assert.ok(distance <= 1.2, `步道起點離告示牌 ${distance.toFixed(2)}m，不算在牌子旁邊`);
  });

  it('步道是有厚度的石板本體，不是只有一塊牌子', () => {
    assert.ok(KINJO_STONE_PATH_SLABS.length >= 40, '石板數量太少，鋪不出步道');
    assert.ok(KINJO_STONE_PATH.slabThickness >= 0.08, '石板太薄，看不出是步道本體');
    assert.ok(KINJO_STONE_PATH.width >= 1.6, '步道太窄，不是可走的石板路');
    const tones = new Set(KINJO_STONE_PATH_SLABS.map((slab) => slab.tone));
    assert.ok(tones.size >= 2, '整條步道只有一種石材色，看不出石板拼接');
  });

  it('每一塊石板的板面都貼著地形，不浮空也不陷進土裡', () => {
    for (const slab of KINJO_STONE_PATH_SLABS) {
      const ground = shuriHillHeightAt(slab.x, slab.z);
      assert.ok(
        Math.abs(slab.topY - ground - KINJO_STONE_PATH.topLift) < 1e-9,
        `石板 ${slab.x.toFixed(2)}, ${slab.z.toFixed(2)} 沒有貼著坡面`,
      );
      assert.ok(slab.topY - ground > 0.03, '石板與既有石疊坡面共面，會閃爍');
      assert.ok(slab.topY - KINJO_STONE_PATH.slabThickness < ground, '石板下緣浮在地表上');
    }
  });

  it('從坡腳一路爬升到丘陵平台北緣，途中每一階都在可跨越高度內', () => {
    assert.ok(Math.abs(KINJO_STONE_PATH_START.topY - 0.045) < 1e-6, '前庭沒有貼在平地');
    assert.ok(
      Math.abs(KINJO_STONE_PATH_END.topY - (OKINAWA_SHURI_HILL.topY + KINJO_STONE_PATH.topLift)) < 1e-6,
      '步道終點沒有鋪上丘陵平台',
    );
    assert.ok(KINJO_STONE_PATH_END.z > OKINAWA_SHURI_HILL.plateauEndZ, '步道終點沒有走到平台');

    const lane = [...new Set(
      KINJO_STONE_PATH_SLABS
        .filter((slab) => slab.z > OKINAWA_SHURI_HILL.rampDownEndZ)
        .map((slab) => Number(slab.z.toFixed(4))),
    )].sort((a, b) => a - b);
    assert.ok(lane.length >= 12, '坡道上沒有連續鋪石');

    const heights = lane.map((z) => shuriHillHeightAt(KINJO_STONE_PATH_END.x - 1, z));
    for (let index = 1; index < heights.length; index += 1) {
      assert.ok(
        Math.abs(heights[index] - heights[index - 1]) <= OKINAWA_MAX_STEP_RISE,
        `步道第 ${index} 階高差超過可跨越高度`,
      );
    }
    assert.ok(Math.max(...heights) >= OKINAWA_SHURI_HILL.topY, '步道沒有真的爬上平台');
  });

  it('石板都落在首里丘陵與前庭範圍內，不壓到守禮門門柱', () => {
    const gatePosts = [
      { minX: 10.0, maxX: 10.4, minZ: -16.2, maxZ: -15.8 },
      { minX: 13.6, maxX: 14.0, minZ: -16.2, maxZ: -15.8 },
    ];
    for (const slab of KINJO_STONE_PATH_SLABS) {
      const halfX = Math.abs(Math.cos(slab.yaw)) * slab.width / 2 + Math.abs(Math.sin(slab.yaw)) * slab.depth / 2;
      const halfZ = Math.abs(Math.sin(slab.yaw)) * slab.width / 2 + Math.abs(Math.cos(slab.yaw)) * slab.depth / 2;
      if (slab.z > OKINAWA_SHURI_HILL.rampDownEndZ) {
        assert.ok(slab.x - halfX >= OKINAWA_SHURI_HILL.minX - 0.02, '石板掉出丘陵西側斷崖');
        assert.ok(slab.x + halfX <= OKINAWA_SHURI_HILL.maxX - 0.1, '石板伸進丘陵東側');
      }
      for (const post of gatePosts) {
        const overlap = slab.x + halfX > post.minX && slab.x - halfX < post.maxX
          && slab.z + halfZ > post.minZ && slab.z - halfZ < post.maxZ;
        assert.equal(overlap, false, '石板壓進守禮門門柱');
      }
    }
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

  it('3D 場景真的把步道鋪出來，而不是只擺告示牌', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/ShuriStreetZone.tsx'));
    assert.match(zone, /<KinjoStonePath \/>/);
    const path = stripComments(read('src/components/islands/okinawa/zones/shuri/KinjoStonePath.tsx'));
    assert.match(path, /KINJO_STONE_PATH_SLABS/);
    assert.match(path, /<boxGeometry args=\{\[slab\.width, thickness, slab\.depth\]\} \/>/);
    assert.equal(KINJO_STONE_PATH.runs.length >= 2, true, '步道沒有從前庭接上坡道');
    assert.ok(OKINAWA_SHURI_SLOPE_STEPS >= 5);
  });
});
