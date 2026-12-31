import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHIRAKAWA_NPCS } from '@/data/shirakawa/npcs';
import { SHIRAKAWA_PLAYER } from '@/data/shirakawa/player';
import {
  SHIRAKAWA_BRIDGE_DECK_Y,
  GASSHO_HOUSE,
} from '@/data/shirakawa/worldProps';
import { SHIRAKAWA_OBSERVATORY, SHIRAKAWA_ZONES } from '@/data/shirakawa/zones';
import { shirakawaFollowCameraPose, shirakawaFollowTarget } from '@/features/shirakawa/engine/shirakawaFollowCamera';
import { pointInRect, propRect } from '@/features/shirakawa/engine/shirakawaGeometry';
import { shirakawaInteriorResolve, shirakawaInteriorSpawn } from '@/features/shirakawa/engine/shirakawaInteriorWalk';
import { shirakawaZoneObstacles, shirakawaZoneProps } from '@/features/shirakawa/engine/shirakawaSceneMaps';
import { shirakawaMoveIntent, shirakawaStepToward } from '@/features/shirakawa/engine/shirakawaWalkMotion';
import {
  SHIRAKAWA_BRIDGE_WALK,
  SHIRAKAWA_RIVER_BAND,
  shirakawaBridgeDeckHeight,
  shirakawaResolveWalkPosition,
  shirakawaTalkStandPoint,
  shirakawaWalkHeight,
  shirakawaWalkObstacles,
  shirakawaWalkSpawn,
} from '@/features/shirakawa/engine/shirakawaWalkSurface';

const PLAYER_RADIUS = SHIRAKAWA_PLAYER.radius;

function insideAnyObstacle(zoneId: Parameters<typeof shirakawaWalkObstacles>[0], x: number, z: number): string | null {
  for (const prop of shirakawaWalkObstacles(zoneId)) {
    if (pointInRect(x, z, propRect(prop), PLAYER_RADIUS - 0.02)) return prop.id;
  }
  return null;
}

describe('白川鄉玩家走面（雪地、雪階、橋面）', () => {
  it('城跡展望台的木棧雪階是連續斜坡，走上去不會彈起或墜落', () => {
    const { stairFromZ, stairToZ, height } = SHIRAKAWA_OBSERVATORY;
    assert.equal(shirakawaWalkHeight('bus_observatory', 0, stairFromZ), 0);
    assert.ok(Math.abs(shirakawaWalkHeight('bus_observatory', 0, stairToZ) - height) < 1e-9);
    let previous = -1;
    for (let step = 0; step <= 10; step += 1) {
      const z = stairFromZ + ((stairToZ - stairFromZ) * step) / 10;
      const current = shirakawaWalkHeight('bus_observatory', 0, z);
      assert.ok(current >= previous - 1e-9, '雪階高度必須單調上升');
      previous = current;
    }
    assert.equal(shirakawaWalkHeight('bus_observatory', SHIRAKAWA_OBSERVATORY.x, SHIRAKAWA_OBSERVATORY.z), height);
    assert.equal(shirakawaWalkHeight('bus_observatory', 0, 8), 0);
  });

  it('相逢橋橋面可以走上去，兩端各有緩坡銜接雪地', () => {
    assert.ok(Math.abs(shirakawaWalkHeight('deai_bridge', 0, 0) - SHIRAKAWA_BRIDGE_DECK_Y) < 1e-9);
    assert.equal(shirakawaBridgeDeckHeight(0, SHIRAKAWA_BRIDGE_WALK.halfLength), 0);
    const ramp = shirakawaBridgeDeckHeight(0, SHIRAKAWA_BRIDGE_WALK.halfLength - 0.2);
    assert.ok(ramp > 0 && ramp < SHIRAKAWA_BRIDGE_DECK_Y, '橋端緩坡高度不連續');
    assert.equal(shirakawaBridgeDeckHeight(SHIRAKAWA_BRIDGE_WALK.halfWidth + 0.2, 0), 0);
    assert.equal(shirakawaWalkHeight('wada_village', 0, 0), 0);
    assert.equal(shirakawaWalkHeight('shrine_three_houses', 4, 4), 0);
  });

  it('四個分區的出生點都站得住，不會生在建築裡', () => {
    for (const zone of SHIRAKAWA_ZONES) {
      const spawn = shirakawaWalkSpawn(zone.id);
      assert.ok(Math.hypot(spawn.x - zone.arrival.x, spawn.z - zone.arrival.z) < 1.6, `${zone.id} 出生點偏離下車點`);
      assert.equal(insideAnyObstacle(zone.id, spawn.x, spawn.z), null, `${zone.id} 出生點卡在建築裡`);
    }
  });

  it('合掌屋與候車亭會把玩家推開，不會穿牆走進屋內', () => {
    for (const zone of SHIRAKAWA_ZONES) {
      for (const prop of shirakawaZoneProps(zone.id)) {
        if (prop.kind !== 'gassho' && prop.kind !== 'shelter' && prop.kind !== 'shrine-hall') continue;
        const resolved = shirakawaResolveWalkPosition(zone.id, prop.x, prop.z);
        assert.equal(
          pointInRect(resolved.x, resolved.z, propRect(prop), PLAYER_RADIUS - 0.02),
          false,
          `${zone.id} 的 ${prop.id} 沒有擋住玩家`,
        );
        const edge = shirakawaResolveWalkPosition(zone.id, prop.x + GASSHO_HOUSE.width, prop.z);
        assert.ok(Number.isFinite(edge.x) && Number.isFinite(edge.z));
      }
    }
  });

  it('相逢橋是可走表面而不是障礙物，橋邊朋友站在橋中央', () => {
    const bridge = shirakawaZoneObstacles('deai_bridge').filter((prop) => prop.kind === 'bridge');
    assert.equal(bridge.length, 1);
    assert.equal(shirakawaWalkObstacles('deai_bridge').some((prop) => prop.kind === 'bridge'), false);
    const friend = SHIRAKAWA_NPCS.find((npc) => npc.id === 'd-bridge-friend');
    assert.ok(friend);
    const standing = shirakawaResolveWalkPosition('deai_bridge', friend.x, friend.z);
    assert.ok(Math.hypot(standing.x - friend.x, standing.z - friend.z) < 1e-6);
    assert.ok(Math.abs(shirakawaWalkHeight('deai_bridge', friend.x, friend.z) - SHIRAKAWA_BRIDGE_DECK_Y) < 1e-9);
  });

  it('莊川水面不能直接走過去，只能走橋面走廊', () => {
    const blocked = shirakawaResolveWalkPosition('deai_bridge', 10, 0);
    assert.ok(Math.abs(blocked.z) >= 4.4, '玩家走進了河裡');
    const onBridge = shirakawaResolveWalkPosition('deai_bridge', 0.4, 0);
    assert.ok(Math.abs(onBridge.x - 0.4) < 1e-6 && Math.abs(onBridge.z) < 1e-6, '橋面走廊被擋住');
    const railing = shirakawaResolveWalkPosition('deai_bridge', 2.4, 0, { x: 1.2, z: 0 });
    assert.ok(Math.abs(railing.x - SHIRAKAWA_RIVER_BAND.bridgeHalfWidth) < 1e-6, '橋上跨出欄杆時要留在橋面');
    const backToBank = shirakawaResolveWalkPosition('deai_bridge', 8, 4.2, { x: 8, z: 5.2 });
    assert.ok(Math.abs(backToBank.z - 4.5) < 1e-6, '從河岸踏進水面要退回原岸');
  });

  it('分區雪地外緣會把玩家擋住，不會走出地圖', () => {
    for (const zone of SHIRAKAWA_ZONES) {
      const resolved = shirakawaResolveWalkPosition(zone.id, 200, 200);
      const distance = Math.hypot(resolved.x, resolved.z);
      assert.ok(distance <= zone.radius - SHIRAKAWA_PLAYER.edgeMargin + 1e-6, `${zone.id} 的玩家走出邊界`);
    }
  });

  it('7 位 NPC 前面都有站得住的搭話雪地', () => {
    for (const npc of SHIRAKAWA_NPCS) {
      if (npc.space !== 'zone') continue;
      const stand = shirakawaTalkStandPoint(npc);
      const resolved = shirakawaResolveWalkPosition(npc.zoneId, stand.x, stand.z);
      const reach = Math.hypot(resolved.x - npc.x, resolved.z - npc.z);
      const limit = npc.hostPropId ? 2.8 : 1.5;
      assert.ok(reach <= limit, `${npc.id} 前的搭話位置太遠（${reach.toFixed(2)}m）`);
      assert.equal(insideAnyObstacle(npc.zoneId, resolved.x, resolved.z), null, `${npc.id} 前的搭話位置卡在建築裡`);
    }
  });

  it('和田家室內走道：玩家被牆、圍爐裏與坐墊夾住', () => {
    const spawn = shirakawaInteriorSpawn();
    assert.ok(Math.abs(spawn.x) < 5 && Math.abs(spawn.z) < 4);
    const corner = shirakawaInteriorResolve(30, 30);
    assert.ok(Math.abs(corner.x) <= 5 && Math.abs(corner.z) <= 4);
  });
});

describe('白川鄉玩家移動意圖與跟隨鏡頭', () => {
  it('搖桿往前＝往鏡頭正前方走，往右＝往鏡頭右手邊走', () => {
    const forward = { x: 0, z: -1 };
    const push = shirakawaMoveIntent({ x: 0, y: -1 }, forward);
    assert.ok(Math.abs(push.z + 1) < 1e-9 && Math.abs(push.x) < 1e-9);
    assert.equal(push.thrust, 1);
    const right = shirakawaMoveIntent({ x: 1, y: 0 }, forward);
    assert.ok(Math.abs(right.x - 1) < 1e-9 && Math.abs(right.z) < 1e-9);
    assert.equal(shirakawaMoveIntent({ x: 0, y: 0 }, forward).thrust, 0);
  });

  it('點擊雪地走位：不會走過頭，抵達後停下', () => {
    const step = shirakawaStepToward({ x: 0, z: 0 }, { x: 0, z: 3 }, SHIRAKAWA_PLAYER.autoWalkSpeed, 0.4);
    assert.ok(step.moving);
    assert.ok(Math.abs(step.direction) < 1e-9, '面向要朝 +z（atan2 的 0 弧度）');
    const arrived = shirakawaStepToward({ x: 0, z: 2.9 }, { x: 0, z: 3 }, SHIRAKAWA_PLAYER.autoWalkSpeed, 0.4);
    assert.equal(arrived.arrived, true);
    assert.ok(arrived.z <= 3 + 1e-9, '玩家走過頭');
  });

  it('過肩跟隨鏡頭站在角色後上方，注視角色胸口', () => {
    const pose = shirakawaFollowCameraPose(1, 0, 2);
    const target = shirakawaFollowTarget(1, 0, 2);
    assert.ok(Math.abs(target[1] - 1.05) < 1e-9, '注視點要落在角色胸口');
    assert.ok(pose.position[1] > target[1], '鏡頭必須高於注視點');
    assert.ok(pose.position[2] > 2, '鏡頭必須站在角色後方');
  });
});
