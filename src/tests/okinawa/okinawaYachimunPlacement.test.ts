import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SHURI_STREET_PROPS,
  SHURI_YACHIMUN_WORKSHOP,
} from '@/data/okinawa/worldProps';
import { SHURI_MINSHUKU, SHURI_MINSHUKU_OBSTACLE } from '@/data/okinawa/shuriMinshuku';
import { OKINAWA_RAIL_STATIONS } from '@/data/okinawa/railStations';
import { OKINAWA_RAIL_PATH } from '@/features/okinawa/engine/okinawaYuiRailPath';
import {
  railStationFrame,
  railStationStairFoot,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import {
  isOkinawaSceneBlocked,
  okinawaSceneHeightAt,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import { isOkinawaWalkable } from '@/features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_SHURI_HILL } from '@/features/okinawa/engine/okinawaWorldLayout';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { meadowScatterPositions } from '@/features/okinawa/engine/okinawaGroundBlend';
import { distanceToSenagaCoastBoardwalk, SENAGA_COAST_BOARDWALK_SAMPLES } from '@/features/okinawa/engine/okinawaSenagaBoardwalk';
import {
  RESORT_MEADOW_AVOID,
  SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS,
} from '@/features/okinawa/engine/okinawaResortMeadow';
import { SENAGA_COAST_BOARDWALK_WIDTH } from '@/data/okinawa/senagaPlazaAvenue';

const read = (path: string) => readFileSync(path, 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

function distanceToBox(
  x: number,
  z: number,
  box: { minX: number; maxX: number; minZ: number; maxZ: number },
) {
  const dx = x < box.minX ? box.minX - x : x > box.maxX ? x - box.maxX : 0;
  const dz = z < box.minZ ? box.minZ - z : z > box.maxZ ? z - box.maxZ : 0;
  return Math.hypot(dx, dz);
}

/** 整條ゆいレール走廊（軌道＋三座月台＋階梯口）的取樣點。 */
function railCorridor(): { x: number; z: number }[] {
  const points: { x: number; z: number }[] = OKINAWA_RAIL_PATH.map(({ x, z }) => ({ x, z }));
  for (const station of OKINAWA_RAIL_STATIONS) {
    const frame = railStationFrame(station.id);
    for (let u = -station.platformLength / 2; u <= station.platformLength / 2; u += 0.25) {
      for (let v = station.platformInset; v <= station.platformInset + station.platformWidth; v += 0.25) {
        points.push(railStationWorldPoint(frame, u, v));
      }
    }
    points.push(railStationStairFoot(station.id));
  }
  return points;
}

describe('やちむん工坊：民宿與首里站之間的開闊草地、面海、師父貼齊木地板', () => {
  const workshop = SHURI_YACHIMUN_WORKSHOP;
  const { centerX, centerZ, width, depth } = workshop.local;
  const station = OKINAWA_RAIL_STATIONS.find((entry) => entry.id === 'shuri')!;
  const cos = Math.cos(workshop.rotation);
  const sin = Math.sin(workshop.rotation);
  const world = (lx: number, lz: number) => ({
    x: workshop.origin.x + workshop.scale * (lx * cos + lz * sin),
    z: workshop.origin.z + workshop.scale * (-lx * sin + lz * cos),
  });
  /** 工坊含屋簷與展示架的整體外框（本地尺度）。 */
  const corners = [
    world(-1.35, -1.0),
    world(1.65, -1.0),
    world(-1.35, 3.05),
    world(1.65, 3.05),
  ];
  const shedMaxX = Math.max(...corners.map((point) => point.x));
  const shedMinZ = Math.min(...corners.map((point) => point.z));
  const shedFrontZ = Math.max(...corners.map((point) => point.z));

  it('搬到民宿與首里站之間的開闊草地中央，整座外框都在平地', () => {
    assert.equal(workshop.rotation, 0);
    assert.equal(SHURI_STREET_PROPS.tsuboya.x, workshop.origin.x);
    assert.equal(SHURI_STREET_PROPS.tsuboya.z, workshop.origin.z);
    assert.ok(workshop.origin.x > station.stop.x && workshop.origin.x < SHURI_MINSHUKU.x, '工坊不在民宿與車站之間');
    assert.ok(workshop.origin.z > station.stop.z && workshop.origin.z < SHURI_MINSHUKU.z, '工坊不在民宿與車站之間');
    for (const corner of corners) {
      assert.equal(okinawaSceneHeightAt('shuri-oldtown', corner.x, corner.z), 0, '工坊有一角浮空或陷進坡面');
      assert.equal(isOkinawaWalkable(corner.x, corner.z), true);
      assert.equal(isOkinawaSceneBlocked('shuri-oldtown', corner.x, corner.z), false);
    }
    assert.ok(shedMinZ > OKINAWA_SHURI_HILL.rampUpStartZ + 0.8, '工坊壓到首里丘陵的坡腳');
    const gapToMinshuku = distanceToBox(workshop.origin.x, workshop.origin.z, SHURI_MINSHUKU_OBSTACLE);
    assert.ok(gapToMinshuku >= 0.6, '工坊貼在民宿牆面上，沒有留出草地');
    assert.ok(gapToMinshuku <= 3, '工坊離民宿太遠，不在兩棟建築之間的草地上');
    assert.ok(shedMaxX < SHURI_MINSHUKU_OBSTACLE.minX, '工坊外框壓進民宿碰撞箱');
  });

  it('與ゆいレール保持至少一個建築寬度', () => {
    const buildingWidth = width * workshop.scale;
    let nearest = Infinity;
    for (const point of railCorridor()) {
      nearest = Math.min(nearest, Math.hypot(point.x - workshop.origin.x, point.z - workshop.origin.z));
    }
    assert.ok(nearest >= buildingWidth, `工坊距離軌道只有 ${nearest.toFixed(2)}m`);

    const gapToRail = nearest;
    const gapToMinshuku = distanceToBox(workshop.origin.x, workshop.origin.z, SHURI_MINSHUKU_OBSTACLE);
    assert.ok(Math.abs(gapToRail - gapToMinshuku) <= 2.2, '工坊沒有落草地中央，偏靠其中一側');
  });

  it('正面朝 +z 的外海，門口前方是沒有障礙的平地草地', () => {
    // 工坊正面（門柱石獅子與拉坯工坊）朝 +z，走過去就是南側的開闊草地與海岸。
    for (let dz = 0.4; dz <= 3; dz += 0.2) {
      for (let dx = -1.2; dx <= 1.2; dx += 0.2) {
        const x = workshop.origin.x + dx;
        const z = shedFrontZ + dz;
        assert.equal(isOkinawaWalkable(x, z), true, `工坊正前方 z=${z.toFixed(2)} 走出島外`);
        assert.equal(okinawaSceneHeightAt('shuri-oldtown', x, z), 0, '工坊門口前方不是平地');
        assert.equal(isOkinawaSceneBlocked('shuri-oldtown', x, z), false, '工坊門口被建築擋住');
      }
    }
    let coastZ = shedFrontZ;
    while (coastZ < 30 && isOkinawaWalkable(workshop.origin.x, coastZ)) coastZ += 0.1;
    assert.ok(coastZ - shedFrontZ >= 10, '工坊正前方沒有足夠的草地面向海岸');
  });

  it('師父站在木地板上，腳底與板面齊平，不陷不浮', () => {
    assert.equal(workshop.deck.topY, workshop.deck.topLocalY * workshop.scale);
    assert.ok(workshop.deck.topY > 0.1, '木地板高度不合理');
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), 0);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), false);
    const potter = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter');
    assert.ok(potter);
    assert.deepEqual(potter.position, [workshop.masterStand.x, workshop.masterStand.z]);
    assert.equal(potter.standY, workshop.deck.topY);

    const workshopSource = stripComments(read('src/components/world/scenes/okinawa/landmarks/tsuboya.tsx'));
    assert.match(workshopSource, /deck\.topLocalY - deck\.thickness \/ 2/, '木地板沒有依板面高度組裝');
    assert.match(workshopSource, /baseY=\{deck\.topLocalY\}/, '拉坯台與陶器架沒有踩在木地板上');
    const npcSource = stripComments(read('src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx'));
    assert.match(npcSource, /npc\.standY/, 'NPC 站位沒有套用板面高度');
  });

  it('師父的位置仍在木柱內、陶器架與拉坯台不穿出工坊', () => {
    const dx = (workshop.masterStand.x - workshop.origin.x) / workshop.scale;
    const dz = (workshop.masterStand.z - workshop.origin.z) / workshop.scale;
    const localX = dx * cos - dz * sin;
    const localZ = dx * sin + dz * cos;
    assert.ok(localX >= centerX - width / 2 && localX <= centerX + width / 2);
    assert.ok(localZ >= centerZ - depth / 2 && localZ <= centerZ + depth / 2);

    const rackX = workshop.local.rackLocal.x - centerX;
    const rackZ = workshop.local.rackLocal.z - centerZ;
    assert.ok(Math.abs(rackX) + 0.81 <= width / 2 - 0.1);
    assert.ok(Math.abs(rackZ) + 0.32 <= depth / 2 - 0.1);
    const wheelX = workshop.local.wheelLocal.x - centerX;
    const wheelZ = workshop.local.wheelLocal.z - centerZ;
    assert.ok(Math.abs(wheelX) + 0.21 <= width / 2 - 0.1);
    assert.ok(Math.abs(wheelZ) + 0.21 <= depth / 2 - 0.1);
  });

  it('門口只留一塊やちむん木牌，且木牌不在民宿碰撞箱內', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((sign) => sign.text === 'やちむん');
    assert.equal(signs.length, 1);
    const [sign] = signs;
    const entranceDistance = Math.hypot(sign.x - workshop.entrance.x, sign.z - workshop.entrance.z);
    assert.ok(entranceDistance <= 2.0, '木牌不在工坊門口');
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', sign.x, sign.z), false);
    assert.ok(distanceToBox(sign.x, sign.z, SHURI_MINSHUKU_OBSTACLE) > 0, '木牌壓在民宿牆上');
  });
});

describe('瀬長島海岸木棧道：板面與淨空帶不得長出花草', () => {
  const deckHalfWidth = SENAGA_COAST_BOARDWALK_WIDTH / 2;

  it('度假區草地散佈完全避開木棧道板面', () => {
    const points = meadowScatterPositions(517, 22, 10, 21, RESORT_MEADOW_AVOID);
    assert.equal(points.length, 22, '避讓圈吃掉了整片草地');
    for (const point of points) {
      assert.ok(
        distanceToSenagaCoastBoardwalk(point.x, point.z) >= deckHalfWidth,
        `花草（${point.kind}）長在木棧道板面上：${point.x.toFixed(2)}, ${point.z.toFixed(2)}`,
      );
      assert.ok(distanceToSenagaCoastBoardwalk(point.x, point.z) >= SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS - 1e-6);
    }
  });

  it('避讓圈沿整條弧線取樣，沒有留下任何空隙', () => {
    const corridors = RESORT_MEADOW_AVOID.filter((circle) => circle.radius === SENAGA_BOARDWALK_MEADOW_CLEAR_RADIUS);
    const samples = SENAGA_COAST_BOARDWALK_SAMPLES;
    assert.ok(corridors.length >= samples.length, '木棧道的避讓圈少於弧線取樣點');
    // 每兩個相鄰取樣點的中點也要落在避讓圈內，弧線才不會漏出花草。
    for (let index = 0; index < samples.length - 1; index += 2) {
      const midpoint = {
        x: (samples[index].x + samples[index + 1].x) / 2,
        z: (samples[index].z + samples[index + 1].z) / 2,
      };
      const covered = corridors.some((circle) => (
        Math.hypot(midpoint.x - circle.x, midpoint.z - circle.z) <= circle.radius
      ));
      assert.equal(covered, true, `木棧道中段 ${midpoint.x.toFixed(2)}, ${midpoint.z.toFixed(2)} 沒有避讓圈`);
    }
  });

  it('3D 地表散佈直接使用這份避讓清單', () => {
    const ground = stripComments(read('src/components/islands/okinawa/zones/okinawaMapGround.tsx'));
    assert.match(ground, /RESORT_MEADOW_AVOID/);
    assert.match(ground, /ScatterMeadow/);
  });
});
