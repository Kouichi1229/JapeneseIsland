import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  KINJO_STONE_PATH,
  KINJO_STONE_PATH_LANE,
  KINJO_STONE_PATH_PALETTE,
} from '@/data/okinawa/kinjoStonePath';
import { distanceToKinjoStonePath } from '@/features/okinawa/engine/kinjoStonePath';
import {
  KINJO_STONE_PATH_ENTRANCE_SIGN,
  KINJO_STONE_PATH_FENCE_PARTS,
  KINJO_STONE_PATH_ISHIGANTO,
  KINJO_STONE_PATH_IVY_CLUSTERS,
  KINJO_STONE_PATH_WALL_SEGMENTS,
} from '@/features/okinawa/engine/kinjoStonePathLane';
import {
  KINJO_STONE_PATH_RUN_FRAMES,
  KINJO_STONE_PATH_START,
} from '@/features/okinawa/engine/kinjoStonePathProfile';
import { SHURI_STREET_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats/zoneShuri';
import { OKINAWA_NPC_POSITIONS } from '@/data/okinawaRoute';
import { SHURI_MINSHUKU_FRONT_Z, SHURI_MINSHUKU_GARDEN } from '@/data/okinawa/shuriMinshuku';
import { OKINAWA_INN_ENTRANCE } from '@/data/okinawa/shuriInnStay';
import { SHURI_STREET_PROPS } from '@/data/okinawa/worldProps';
import { okinawaCasualNpcRadius } from '@/features/okinawa/travelChats/casualNpcProximity';
import { okinawaHeightAt, isOkinawaWalkable, OKINAWA_SHURI_HILL } from '@/features/okinawa/engine/okinawaWalkSurface';
import { isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';

const ROOT = process.cwd();

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

describe('金城町石疊道：兩側夾道景觀', () => {
  it('色票符合指定石灰岩、青苔、白灰泥、紅瓦、石敢當、垂藤與原木色', () => {
    assert.deepEqual(KINJO_STONE_PATH_PALETTE, {
      limestoneWarm: '#C8C2B6',
      limestoneWeathered: '#B5ADA0',
      limestoneTeal: '#A6A9A2',
      moss: '#4A5D3B',
      plaster: '#F2EFE9',
      tileRed: '#B8523A',
      ishiganto: '#484643',
      ivyDeep: '#3B532F',
      ivyMid: '#526E3E',
      ivyShadow: '#2D4024',
      fenceWood: '#7A5638',
      signWood: '#8C735B',
    });
  });

  it('左右兩側各有兩段石牆，入口與轉角留出開口且不壓在鋪面上', () => {
    const segments = KINJO_STONE_PATH_WALL_SEGMENTS;
    assert.equal(segments.length, KINJO_STONE_PATH_RUN_FRAMES.length * 2);
    assert.equal(segments.filter((segment) => segment.kind === 'plaster').length, 2, '左側紅瓦白漆石垣必須分兩段');
    assert.equal(segments.filter((segment) => segment.kind === 'ivy').length, 2, '右側垂藤石牆必須分兩段');
    for (const segment of segments) {
      assert.ok(segment.length >= 2.5, `${segment.id} 太短，夾不住步道`);
      const distance = distanceToKinjoStonePath(segment.x, segment.z);
      assert.ok(
        Math.abs(distance - KINJO_STONE_PATH_LANE.offset) < 0.05,
        `${segment.id} 沒有貼著步道外緣（${distance.toFixed(2)}m）`,
      );
      assert.ok(distance > KINJO_STONE_PATH.width / 2 + 0.3, `${segment.id} 壓在石板鋪面上`);
    }
    const [first, second] = KINJO_STONE_PATH_RUN_FRAMES;
    const firstRunPlaster = segments.find((segment) => segment.id === 'kinjo-wall-0-left')!;
    const secondRunPlaster = segments.find((segment) => segment.id === 'kinjo-wall-1-left')!;
    assert.ok(firstRunPlaster.startS - first.startS >= KINJO_STONE_PATH_LANE.entranceGap - 1e-9, '入口被石垣封住');
    assert.ok(first.startS + first.length - firstRunPlaster.endS >= KINJO_STONE_PATH_LANE.cornerGap - 1e-9);
    assert.ok(secondRunPlaster.startS - second.startS >= KINJO_STONE_PATH_LANE.cornerGap - 1e-9);
    assert.ok(second.startS + second.length - secondRunPlaster.endS >= KINJO_STONE_PATH_LANE.entranceGap - 1e-9);
  });

  it('L 型轉角的牆段不會交叉成 X 型，內側牆在轉角接成乾淨直角', () => {
    const endpoints = KINJO_STONE_PATH_WALL_SEGMENTS.map((segment) => {
      const half = segment.length / 2;
      return {
        id: segment.id,
        a: {
          x: segment.x - Math.sin(segment.yaw) * half,
          z: segment.z - Math.cos(segment.yaw) * half,
        },
        b: {
          x: segment.x + Math.sin(segment.yaw) * half,
          z: segment.z + Math.cos(segment.yaw) * half,
        },
      };
    });
    const cross = (o: { x: number; z: number }, p: { x: number; z: number }, q: { x: number; z: number }) => (
      (p.x - o.x) * (q.z - o.z) - (p.z - o.z) * (q.x - o.x)
    );
    for (let i = 0; i < endpoints.length; i += 1) {
      for (let j = i + 1; j < endpoints.length; j += 1) {
        const first = endpoints[i];
        const second = endpoints[j];
        const d1 = cross(first.a, first.b, second.a);
        const d2 = cross(first.a, first.b, second.b);
        const d3 = cross(second.a, second.b, first.a);
        const d4 = cross(second.a, second.b, first.b);
        const intersects = ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
        assert.equal(intersects, false, `${first.id} 與 ${second.id} 在轉角交叉`);
      }
    }
    const innerLeft = endpoints.find((entry) => entry.id === 'kinjo-wall-0-left')!;
    const innerTurn = endpoints.find((entry) => entry.id === 'kinjo-wall-1-left')!;
    const gap = Math.hypot(innerLeft.b.x - innerTurn.a.x, innerLeft.b.z - innerTurn.a.z);
    assert.ok(gap < 0.5, `轉角內側牆沒有接起來（缺口 ${gap.toFixed(2)}m）`);
  });

  it('垂藤葉簇貼在右側石牆面、三種綠色交錯，並以 InstancedMesh 批次繪製', () => {
    assert.ok(KINJO_STONE_PATH_IVY_CLUSTERS.length >= 20, '藤蔓太稀疏');
    const tones = new Set(KINJO_STONE_PATH_IVY_CLUSTERS.map((cluster) => cluster.tone));
    assert.deepEqual([...tones].sort(), [0, 1, 2], '藤蔓必須用三種深淺綠色');
    for (const cluster of KINJO_STONE_PATH_IVY_CLUSTERS) {
      const distance = distanceToKinjoStonePath(cluster.x, cluster.z);
      assert.ok(distance > KINJO_STONE_PATH.width / 2 + 0.2, '藤蔓長到石板鋪面上了');
      assert.ok(distance < KINJO_STONE_PATH_LANE.offset + 0.1, '藤蔓飄離石牆');
      assert.ok(cluster.y > 0.1 && cluster.y < KINJO_STONE_PATH_LANE.right.baseHeight, '藤蔓高度超出石牆');
      assert.ok(cluster.scale >= KINJO_STONE_PATH_LANE.ivy.minScale - 1e-9);
      assert.ok(cluster.scale <= KINJO_STONE_PATH_LANE.ivy.maxScale + 1e-9);
    }
    const lane = stripComments(read('src/components/islands/okinawa/zones/shuri/kinjo/kinjoLane.tsx'));
    assert.match(lane, /instancedMesh|KinjoInstances/);
    assert.match(lane, /KINJO_MATS\.ivy\[tone\]/);
    assert.match(lane, /KINJO_MATS\.plaster/);
    assert.match(lane, /KINJO_MATS\.tile/);
  });

  it('原木柵欄搭在第二段步道右側石牆前，立柱與直立木板都不壓到石板', () => {
    const parts = KINJO_STONE_PATH_FENCE_PARTS;
    assert.ok(parts.length >= 10, '木柵欄太稀疏');
    assert.ok(parts.some((part) => part.kind === 'post'));
    assert.ok(parts.filter((part) => part.kind === 'plank').length >= 8);
    const secondRun = KINJO_STONE_PATH_RUN_FRAMES[KINJO_STONE_PATH_LANE.fence.runIndex];
    for (const part of parts) {
      const distance = distanceToKinjoStonePath(part.x, part.z);
      assert.ok(distance > KINJO_STONE_PATH.width / 2 + 0.12, '木柵欄插在石板鋪面上');
      assert.ok(distance < KINJO_STONE_PATH_LANE.offset, '木柵欄跑到石牆後面了');
      assert.ok(okinawaHeightAt(part.x, part.z) === 0, '木柵欄立在坡面上');
    }
    const fenceSpan = Math.abs(parts[0].x - parts[parts.length - 1].x)
      + Math.abs(parts[0].z - parts[parts.length - 1].z);
    assert.ok(fenceSpan > 1, '木柵欄沒有沿著步道展開');
    assert.ok(secondRun.length > KINJO_STONE_PATH_LANE.fence.length);
  });

  it('石敢當立在左側石垣靠入口的牆角，深灰岩且不在鋪面上', () => {
    const stone = KINJO_STONE_PATH_ISHIGANTO;
    assert.ok(stone.height >= 0.8, '石敢當太矮');
    const distance = distanceToKinjoStonePath(stone.x, stone.z);
    assert.ok(distance > KINJO_STONE_PATH.width / 2 + 0.4, '石敢當立在步道中央');
    assert.ok(distance < KINJO_STONE_PATH_LANE.offset + 0.6, '石敢當離石垣太遠');
    const leftWall = KINJO_STONE_PATH_WALL_SEGMENTS.find((segment) => segment.id === 'kinjo-wall-0-left')!;
    const wallStart = {
      x: leftWall.x - Math.sin(leftWall.yaw) * (leftWall.length / 2),
      z: leftWall.z - Math.cos(leftWall.yaw) * (leftWall.length / 2),
    };
    assert.ok(
      Math.hypot(stone.x - wallStart.x, stone.z - wallStart.z) < 1.2,
      '石敢當不在石垣入口牆角',
    );
    const source = stripComments(read('src/components/islands/okinawa/zones/shuri/kinjo/kinjoStoneMark.tsx'));
    assert.match(source, /KINJO_STONE_PATH_PALETTE as P/);
    assert.match(source, /createVerticalTextTexture/);
    assert.match(source, /LANE\.ishiganto\.text/);
  });

  it('入口地標立牌立在步道右側草叢旁，正面朝向步道口並直排四個字行', () => {
    const sign = KINJO_STONE_PATH_ENTRANCE_SIGN;
    const distance = distanceToKinjoStonePath(sign.x, sign.z);
    assert.ok(distance > KINJO_STONE_PATH.width / 2 + 0.4, '立牌插在石板鋪面上');
    assert.ok(distance < 3.0, '立牌離步道太遠，不像入口地標');
    assert.ok(Math.hypot(sign.x - KINJO_STONE_PATH_START.x, sign.z - KINJO_STONE_PATH_START.z) < 3.2);
    assert.equal(okinawaHeightAt(sign.x, sign.z), 0, '立牌必須立在平地');
    const forwardX = Math.sin(sign.yaw);
    const forwardZ = Math.cos(sign.yaw);
    const toStartX = KINJO_STONE_PATH_START.x - sign.x;
    const toStartZ = KINJO_STONE_PATH_START.z - sign.z;
    const alignment = (forwardX * toStartX + forwardZ * toStartZ)
      / Math.hypot(toStartX, toStartZ);
    assert.ok(alignment > 0.99, '立牌沒有正對步道入口');
    assert.deepEqual([...sign.lines], ['県指定', '名勝', '金城町石畳道', '入口']);
    const source = stripComments(read('src/components/islands/okinawa/zones/shuri/kinjo/kinjoEntranceSign.tsx'));
    assert.match(source, /createVerticalTextTexture/);
    assert.match(source, /KINJO_STONE_PATH_ENTRANCE_SIGN/);
    assert.match(source, /sign\.lines|SIGN\.lines/);
  });
});

describe('首里 NPC 站位與對話感應半徑', () => {
  const byId = new Map(SHURI_STREET_CASUAL_NPCS.map((npc) => [npc.id, npc]));

  it('首里老奶奶搬到入口立牌旁平地、面向道路入口，高度貼地不穿模', () => {
    const grandma = byId.get('shuri-grandma')!;
    const [x, z] = grandma.position;
    assert.ok(Math.hypot(x - KINJO_STONE_PATH_ENTRANCE_SIGN.x, z - KINJO_STONE_PATH_ENTRANCE_SIGN.z) < 2.4);
    assert.ok(Math.hypot(x - KINJO_STONE_PATH_ENTRANCE_SIGN.x, z - KINJO_STONE_PATH_ENTRANCE_SIGN.z) > 1.0);
    assert.equal(okinawaHeightAt(x, z), 0, '老奶奶懸空或站在坡上');
    assert.equal(isOkinawaWalkable(x, z), true);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', x, z), false);
    assert.ok(distanceToKinjoStonePath(x, z) > KINJO_STONE_PATH.width / 2 + 0.4, '老奶奶站在石板上');
    const forwardX = Math.sin(grandma.facing);
    const forwardZ = Math.cos(grandma.facing);
    const toEntrance = { x: KINJO_STONE_PATH_START.x - x, z: KINJO_STONE_PATH_START.z - z };
    const alignment = (forwardX * toEntrance.x + forwardZ * toEntrance.z)
      / Math.hypot(toEntrance.x, toEntrance.z);
    assert.ok(alignment > 0.98, '老奶奶沒有朝向道路入口');
  });

  it('民宿小幫手站在赤瓦古民家民宿門口左側，與主線民宿奶奶左右分開', () => {
    const helper = byId.get('minshuku-helper')!;
    const [x, z] = helper.position;
    assert.ok(x < OKINAWA_INN_ENTRANCE.doorX - 1.5, '小幫手不在門口左側');
    assert.ok(x > SHURI_MINSHUKU_GARDEN.tree.x + 1.5, '小幫手跑到庭院外');
    assert.ok(z - SHURI_MINSHUKU_FRONT_Z > 1.0 && z - SHURI_MINSHUKU_FRONT_Z < 2.4, '小幫手離門口太遠');
    assert.equal(isOkinawaWalkable(x, z), true);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', x, z), false);
    const [mainX, mainZ] = OKINAWA_NPC_POSITIONS.minshuku;
    assert.ok(mainX > OKINAWA_INN_ENTRANCE.doorX, '主線民宿奶奶應該在門口右側');
    assert.ok(Math.hypot(x - mainX, z - mainZ) >= 2.4, '民宿小幫手與主線民宿奶奶太近');
    const facingX = Math.sin(helper.facing);
    const facingZ = Math.cos(helper.facing);
    const toGarden = {
      x: SHURI_MINSHUKU_GARDEN.table.x - x,
      z: SHURI_MINSHUKU_GARDEN.table.z - z,
    };
    const alignment = (facingX * toGarden.x + facingZ * toGarden.z) / Math.hypot(toGarden.x, toGarden.z);
    assert.ok(alignment > 0.98, '小幫手沒有面向庭院招呼客人');
  });

  it('兩位 NPC 的對話感應半徑收窄到 2.0m，不會與鄰近主線 NPC 重疊', () => {
    const grandma = byId.get('shuri-grandma')!;
    const helper = byId.get('minshuku-helper')!;
    assert.equal(okinawaCasualNpcRadius(grandma), 2.0);
    assert.equal(okinawaCasualNpcRadius(helper), 2.0);
    assert.ok(grandma.nearRadius! + helper.nearRadius! < 8);
    for (const npc of [grandma, helper]) {
      for (const [id, [x, z]] of Object.entries(OKINAWA_NPC_POSITIONS)) {
        const distance = Math.hypot(npc.position[0] - x, npc.position[1] - z);
        assert.ok(distance > okinawaCasualNpcRadius(npc) + 1.0, `${npc.id} 的感應圈會蓋到 ${id}`);
      }
      for (const other of SHURI_STREET_CASUAL_NPCS) {
        if (other.id === npc.id) continue;
        const distance = Math.hypot(npc.position[0] - other.position[0], npc.position[1] - other.position[1]);
        assert.ok(distance > okinawaCasualNpcRadius(npc) + 1.0, `${npc.id} 的感應圈會蓋到 ${other.id}`);
      }
    }
  });

  it('往首里城的石疊階梯表面不再長出紅花灌木', () => {
    const hill = OKINAWA_SHURI_HILL;
    const staircase = SHURI_STREET_PROPS.hibiscus.filter((prop) => (
      prop.x >= hill.minX && prop.x <= hill.maxX
      && prop.z <= hill.plateauEndZ && prop.z >= hill.rampDownEndZ
    ));
    assert.deepEqual(staircase, [], '石疊階梯上還有紅花灌木');
    const stairs = SHURI_STREET_PROPS.hibiscus.filter((prop) => (
      prop.x >= hill.minX && prop.x <= hill.maxX
      && prop.z <= hill.plateauStartZ && prop.z >= hill.rampUpStartZ
    ));
    assert.deepEqual(stairs, [], '上坡石階上還有紅花灌木');
    assert.ok(SHURI_STREET_PROPS.hibiscus.length >= 2, '首里仍要保留草地上的扶桑花');
  });
});
