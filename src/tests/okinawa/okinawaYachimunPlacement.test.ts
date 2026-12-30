import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SHURI_STREET_PROPS,
  SHURI_YACHIMUN_WORKSHOP,
} from '@/data/okinawa/worldProps';
import { SHURI_MINSHUKU, SHURI_MINSHUKU_OBSTACLE } from '@/data/okinawa/shuriMinshuku';
import { SHURI_CASTLE } from '@/data/okinawa/shuriCastle';
import { OKINAWA_RAIL_STATIONS } from '@/data/okinawa/railStations';
import { OKINAWA_RAIL_PATH } from '@/features/okinawa/engine/okinawaYuiRailPath';
import {
  railStationFrame,
  railStationStairFoot,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import {
  isOkinawaSceneBlocked,
  isPointInOkinawaSceneMap,
  okinawaSceneHeightAt,
  okinawaSceneMap,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import { isOkinawaWalkable } from '@/features/okinawa/engine/okinawaWalkSurface';
import { distanceToKinjoStonePath } from '@/features/okinawa/engine/kinjoStonePath';
import { nearestOkinawaZone } from '@/features/okinawa/engine/okinawaWorldLayout';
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

function overlaps(
  a: { minX: number; maxX: number; minZ: number; maxZ: number },
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
) {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxZ < b.minZ || a.minZ > b.maxZ);
}

/** 首里地圖實際會渲染的軌道與首里站月台（其他站屬於別張地圖，不在這裡）。 */
function railCorridor(): { x: number; z: number }[] {
  const points: { x: number; z: number }[] = OKINAWA_RAIL_PATH
    .filter((sample) => isPointInOkinawaSceneMap('shuri-oldtown', sample.x, sample.z))
    .map(({ x, z }) => ({ x, z }));
  const station = OKINAWA_RAIL_STATIONS.find((entry) => entry.id === 'shuri')!;
  const frame = railStationFrame(station.id);
  for (let u = -station.platformLength / 2; u <= station.platformLength / 2; u += 0.25) {
    for (let v = station.platformInset; v <= station.platformInset + station.platformWidth; v += 0.25) {
      points.push(railStationWorldPoint(frame, u, v));
    }
  }
  points.push(railStationStairFoot(station.id));
  return points;
}

/** 守禮門門柱的碰撞外框。 */
const GATE_BOXES = [
  { id: 'gate-west', minX: 10.0, maxX: 10.4, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
  { id: 'gate-east', minX: 13.6, maxX: 14.0, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
];

describe('やちむん工坊：往左移到石疊道與輕軌之間的開闊草地，正面對準輕軌', () => {
  const workshop = SHURI_YACHIMUN_WORKSHOP;
  const { centerX, centerZ, width, depth } = workshop.local;
  const station = OKINAWA_RAIL_STATIONS.find((entry) => entry.id === 'shuri')!;
  const cos = Math.cos(workshop.rotation);
  const sin = Math.sin(workshop.rotation);
  const world = (lx: number, lz: number) => ({
    x: workshop.origin.x + workshop.scale * (lx * cos + lz * sin),
    z: workshop.origin.z + workshop.scale * (-lx * sin + lz * cos),
  });
  /** 工坊含屋簷與展示架的整體外框（與資料層共用同一份本地邊界）。 */
  const bounds = workshop.boundsLocal;
  const corners = [
    world(bounds.minX, bounds.minZ),
    world(bounds.maxX, bounds.minZ),
    world(bounds.minX, bounds.maxZ),
    world(bounds.maxX, bounds.maxZ),
  ];
  const workshopBox = {
    minX: Math.min(...corners.map((point) => point.x)),
    maxX: Math.max(...corners.map((point) => point.x)),
    minZ: Math.min(...corners.map((point) => point.z)),
    maxZ: Math.max(...corners.map((point) => point.z)),
  };

  it('與古民家民宿「美ら島の宿」中心距離 >= 18m，包圍盒完全分開', () => {
    const distance = Math.hypot(workshop.origin.x - SHURI_MINSHUKU.x, workshop.origin.z - SHURI_MINSHUKU.z);
    assert.ok(distance >= 18, `工坊離民宿只有 ${distance.toFixed(2)}m`);
    assert.equal(overlaps(workshopBox, SHURI_MINSHUKU_OBSTACLE), false, '工坊外框壓進民宿');
    assert.ok(distanceToBox(workshop.origin.x, workshop.origin.z, SHURI_MINSHUKU_OBSTACLE) >= 12);
    for (const point of corners) {
      assert.ok(distanceToBox(point.x, point.z, SHURI_MINSHUKU_OBSTACLE) >= 8, '工坊一角貼近民宿');
    }
  });

  it('整組位在輕軌高架軌道西側（月台另一側）的開闊草地中央', () => {
    const frame = railStationFrame('shuri');
    const local = {
      u: (workshop.origin.x - frame.x) * Math.sin(frame.heading) + (workshop.origin.z - frame.z) * Math.cos(frame.heading),
      v: (workshop.origin.x - frame.x) * frame.normalX + (workshop.origin.z - frame.z) * frame.normalZ,
    };
    assert.ok(local.v <= -3.5, `工坊在月台同一側（v=${local.v.toFixed(2)}）`);
    assert.equal(SHURI_STREET_PROPS.tsuboya.x, workshop.origin.x);
    assert.equal(SHURI_STREET_PROPS.tsuboya.z, workshop.origin.z);
    assert.ok(Math.hypot(workshop.origin.x - station.stop.x, workshop.origin.z - station.stop.z) >= 10);
  });

  it('與輕軌軌道／月台保留 4m ~ 14m 的淨空，外框不穿模', () => {
    const corridor = railCorridor();
    const centerDistance = Math.min(...corridor.map((point) => (
      Math.hypot(point.x - workshop.origin.x, point.z - workshop.origin.z)
    )));
    assert.ok(centerDistance >= 5, `工坊離軌道只有 ${centerDistance.toFixed(2)}m`);
    assert.ok(centerDistance <= 14, `工坊離軌道 ${centerDistance.toFixed(2)}m，已經離開車站後方的空地`);
    let nearestFootprint = Infinity;
    for (const point of corners) {
      nearestFootprint = Math.min(nearestFootprint, ...corridor.map((rail) => Math.hypot(point.x - rail.x, point.z - rail.z)));
    }
    assert.ok(nearestFootprint >= 4, `工坊外框離軌道/月台只有 ${nearestFootprint.toFixed(2)}m`);
    const stairFoot = railStationStairFoot('shuri');
    const stairDistance = Math.hypot(workshop.origin.x - stairFoot.x, workshop.origin.z - stairFoot.z);
    assert.ok(stairDistance >= 6, `工坊離月台階梯只有 ${stairDistance.toFixed(2)}m，會擋住上下月台`);
  });

  it('整座外框都在平地、可走，也不壓進守禮門門柱', () => {
    for (const corner of corners) {
      assert.equal(okinawaSceneHeightAt('shuri-oldtown', corner.x, corner.z), 0, '工坊有一角浮空或陷進坡面');
      assert.equal(isOkinawaWalkable(corner.x, corner.z), true);
      assert.equal(isOkinawaSceneBlocked('shuri-oldtown', corner.x, corner.z), false);
    }
    for (const box of GATE_BOXES) {
      assert.equal(overlaps(workshopBox, box), false, `工坊壓進 ${box.id}`);
    }
  });

  it('整組往內陸草地移進 4.5m、從 0.8 基準放大 1.45 倍，落在地圖草地內側不貼沙灘線', () => {
    const map = okinawaSceneMap('shuri-oldtown');
    const grassRadius = map.radius - 0.9;
    const originDistance = Math.hypot(workshop.origin.x - map.center.x, workshop.origin.z - map.center.z);
    assert.ok(originDistance <= grassRadius - 2, `工坊中心離草地邊緣只剩 ${(grassRadius - originDistance).toFixed(2)}m`);
    for (const point of corners) {
      const distance = Math.hypot(point.x - map.center.x, point.z - map.center.z);
      assert.ok(distance <= grassRadius - 0.5, `工坊一角離沙灘線只剩 ${(grassRadius - distance).toFixed(2)}m`);
      assert.equal(isPointInOkinawaSceneMap('shuri-oldtown', point.x, point.z), true);
    }
    const moved = Math.hypot(workshop.origin.x - (-6.7), workshop.origin.z - (-4.3));
    assert.ok(moved >= 4 && moved <= 5, `工坊只移動了 ${moved.toFixed(2)}m，不是約 4.5m`);
    assert.ok(Math.abs(workshop.scale - 1.16) < 1e-9, `工坊縮放為 ${workshop.scale}，不是放大後的 1.45 倍`);
    assert.ok(Math.abs(workshop.scale / 0.8 - 1.45) < 1e-9, '工坊沒有等比放大 1.45 倍');
    assert.ok(Math.abs(workshop.enlargement - 1.45) < 1e-9);
    assert.ok(Math.abs(workshop.local.width / 2.6 - 1.45) < 0.03, '工坊面寬沒有同步擴建到約 1.45 倍');
    assert.ok(Math.abs(workshop.local.depth / 1.7 - 1.45) < 0.03, '工坊進深沒有同步擴建到約 1.45 倍');
    assert.equal(SHURI_STREET_PROPS.tsuboya.scale, workshop.scale);
  });

  it('工坊正面與やちむん木牌正對輕軌，師父面向拉坯機，門口前方是沒有障礙的平地草地', () => {
    const corridor = railCorridor();
    let nearest = corridor[0];
    let nearestDistance = Infinity;
    for (const point of corridor) {
      const distance = Math.hypot(point.x - workshop.origin.x, point.z - workshop.origin.z);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = point;
      }
    }
    const toRail = {
      x: (nearest.x - workshop.origin.x) / nearestDistance,
      z: (nearest.z - workshop.origin.z) / nearestDistance,
    };
    const front = { x: sin, z: cos };
    assert.ok(
      front.x * toRail.x + front.z * toRail.z >= 0.999,
      `工坊正面沒有對準輕軌：dot=${(front.x * toRail.x + front.z * toRail.z).toFixed(3)}`,
    );
    const [sign] = SHURI_STREET_PROPS.signs.filter((entry) => entry.text === 'やちむん');
    assert.ok(sign.rotation !== undefined, 'やちむん木牌沒有指定朝向');
    assert.ok(
      Math.sin(sign.rotation) * toRail.x + Math.cos(sign.rotation) * toRail.z >= 0.999,
      'やちむん木牌沒有正對輕軌',
    );
    const potter = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter')!;
    const nearestWheel = workshop.wheelStands
      .map((stand) => ({ stand, distance: Math.hypot(stand.x - workshop.masterStand.x, stand.z - workshop.masterStand.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    const toWheel = {
      x: (nearestWheel.stand.x - workshop.masterStand.x) / nearestWheel.distance,
      z: (nearestWheel.stand.z - workshop.masterStand.z) / nearestWheel.distance,
    };
    assert.equal(potter.facing, workshop.masterFacing);
    assert.ok(
      Math.sin(potter.facing) * toWheel.x + Math.cos(potter.facing) * toWheel.z >= 0.999,
      '陶藝師父沒有面向新拉坯機工作站',
    );

    const maxFront = Math.max(...corners.map((corner) => (
      (corner.x - workshop.origin.x) * front.x + (corner.z - workshop.origin.z) * front.z
    )));
    for (let depth = maxFront + 0.6; depth <= maxFront + 2.4; depth += 0.2) {
      for (let side = -1.0; side <= 1.0; side += 0.2) {
        const x = workshop.origin.x + front.x * depth + cos * side;
        const z = workshop.origin.z + front.z * depth - sin * side;
        assert.equal(isOkinawaWalkable(x, z), true, `工坊正前方 ${x.toFixed(2)}, ${z.toFixed(2)} 走出島外`);
        assert.equal(okinawaSceneHeightAt('shuri-oldtown', x, z), 0, '工坊門口前方不是平地');
        assert.equal(isOkinawaSceneBlocked('shuri-oldtown', x, z), false, '工坊門口被建築擋住');
      }
    }
  });

  it('師父站在木地板上，腳底與板面齊平，且仍歸在首里觀光區', () => {
    assert.equal(workshop.deck.topY, workshop.deck.topLocalY * workshop.scale);
    assert.ok(workshop.deck.topY > 0.1, '木地板高度不合理');
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), 0);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), false);
    const potter = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter');
    assert.ok(potter);
    assert.deepEqual(potter.position, [workshop.masterStand.x, workshop.masterStand.z]);
    assert.equal(potter.standY, workshop.deck.topY);
    assert.equal(potter.nearRadius, 2.4, '師父的對話感應半徑沒有跟著新站位更新');
    assert.ok(Math.hypot(potter.position[0] - workshop.origin.x, potter.position[1] - workshop.origin.z) + 0.3 <= 4.0);
    assert.equal(nearestOkinawaZone(workshop.origin.x, workshop.origin.z).id, 'shuri-street');
    assert.equal(nearestOkinawaZone(potter.position[0], potter.position[1]).id, 'shuri-street');

    const workshopSource = stripComments(read('src/components/world/scenes/okinawa/landmarks/tsuboya.tsx'));
    assert.match(workshopSource, /deck\.topLocalY - deck\.thickness \/ 2/, '木地板沒有依板面高度組裝');
    assert.match(workshopSource, /baseY=\{deck\.topLocalY\}/, '拉坯台與陶器架沒有踩在木地板上');
    const npcSource = stripComments(read('src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx'));
    assert.match(npcSource, /npc\.standY/, 'NPC 站位沒有套用板面高度');
  });

  it('師父的位置仍在木柱內，三台拉坯機與兩座展示架都不穿出工坊', () => {
    const dx = (workshop.masterStand.x - workshop.origin.x) / workshop.scale;
    const dz = (workshop.masterStand.z - workshop.origin.z) / workshop.scale;
    const localX = dx * cos - dz * sin;
    const localZ = dx * sin + dz * cos;
    assert.ok(localX >= centerX - width / 2 && localX <= centerX + width / 2);
    assert.ok(localZ >= centerZ - depth / 2 && localZ <= centerZ + depth / 2);

    assert.equal(workshop.local.wheelStations.length, 3, '拉坯機工作站不是 3 組');
    for (const station of workshop.local.wheelStations) {
      assert.ok(Math.abs(station.x - centerX) + 0.35 <= width / 2 - 0.1);
      assert.ok(Math.abs(station.z - centerZ) + 0.35 <= depth / 2 - 0.1);
      assert.ok(Math.hypot(station.x - localX, station.z - localZ) >= 0.55, '師父站進拉坯機裡');
    }
    const nearestWheel = Math.min(...workshop.local.wheelStations.map((station) => (
      Math.hypot(station.x - localX, station.z - localZ)
    )));
    assert.ok(nearestWheel >= 0.7 && nearestWheel <= 1.3, `師父離拉坯機 ${nearestWheel.toFixed(2)}m，不是站在旁邊`);
    for (const station of workshop.local.wheelStations) {
      const stool = { x: station.x, z: station.z - 0.62 };
      assert.ok(Math.hypot(stool.x - localX, stool.z - localZ) >= 0.55, '師父站進木圓凳裡');
    }
    for (const rack of workshop.local.racks) {
      assert.ok(Math.abs(rack.x - centerX) + rack.width / 2 <= width / 2 - 0.1);
      assert.ok(Math.abs(rack.z - centerZ) + rack.depth / 2 <= depth / 2 - 0.1);
    }
    assert.equal(workshop.local.racks.length, 2, '陰乾展示架不是兩座');
  });

  it('門口只留一塊やちむん木牌，木牌站在工坊正前方且與民宿、石疊道保持距離', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((sign) => sign.text === 'やちむん');
    assert.equal(signs.length, 1);
    const [sign] = signs;
    const front = { x: sin, z: cos };
    const projection = (sign.x - workshop.origin.x) * front.x + (sign.z - workshop.origin.z) * front.z;
    const maxFront = Math.max(...corners.map((corner) => (
      (corner.x - workshop.origin.x) * front.x + (corner.z - workshop.origin.z) * front.z
    )));
    assert.ok(projection >= maxFront - 0.05, '木牌沒有站在工坊正面');
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', sign.x, sign.z), false);
    assert.ok(distanceToBox(sign.x, sign.z, SHURI_MINSHUKU_OBSTACLE) >= 10, '木牌還留在民宿旁邊');
    assert.ok(distanceToKinjoStonePath(sign.x, sign.z) >= 3.5, '木牌貼到金城町石疊道');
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
