import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import {
  ISLAND_SURFACE_Y,
  islandGroundHeight,
  islandObstacles,
  resolveIslandPosition,
} from '@/components/world/islandLayout';
import {
  SENAGA_CLUSTER,
  SENAGA_DECK,
  SENAGA_PARAPET,
} from '@/data/okinawa/senagaTerrace';
import { SENAGA_TERRACE_COLLISION_BOXES } from '@/data/okinawa/senagaCollision';
import { TAKETOMI_BRIDGE_RAIL_BOXES } from '@/data/okinawa/taketomiBridge';
import {
  createOkinawaSceneWalkSurface,
  isOkinawaSceneBlocked,
  okinawaSceneHeightAt,
  okinawaSceneObstacleBoxes,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import { OKINAWA_TAKETOMI_BRIDGE } from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  SENAGA_DECK_CENTER,
  senagaLevelCenterPoint,
  senagaStepCenter,
} from '@/features/okinawa/engine/okinawaSenagaTerrace';
import { OKINAWA_WALK_TERRACE_RAIL_OBSTACLES } from '@/features/okinawa/engine/okinawaWalkTerraceRails';

function walk(
  resolve: (fromX: number, fromZ: number, toX: number, toZ: number) => { x: number; z: number },
  start: { x: number; z: number },
  step: { x: number; z: number },
  count: number,
) {
  let current = { ...start };
  for (let index = 0; index < count; index += 1) {
    current = resolve(current.x, current.z, current.x + step.x, current.z + step.z);
  }
  return current;
}

describe('瀬長島白色建築外牆、女兒牆與屋頂邊緣碰撞', () => {
  it('外牆、每層女兒牆與頂樓三面女兒牆都登記成碰撞箱', () => {
    const ids = SENAGA_TERRACE_COLLISION_BOXES.map((box) => box.id);
    assert.ok(ids.includes('senaga-terrace-wall-west'));
    assert.ok(ids.includes('senaga-terrace-wall-east'));
    for (const level of [1, 2, 3]) {
      assert.ok(ids.includes(`senaga-terrace-parapet-level${level}-west`));
      assert.ok(ids.includes(`senaga-terrace-parapet-level${level}-east`));
    }
    assert.deepEqual(
      ids.filter((id) => id.startsWith('senaga-deck-parapet-')).sort(),
      ['senaga-deck-parapet-east', 'senaga-deck-parapet-sea', 'senaga-deck-parapet-west'].sort(),
    );
    assert.ok(SENAGA_PARAPET.wallHeight + SENAGA_PARAPET.capHeight <= 1.05);
  });

  it('玩家在平台往側面走會被女兒牆擋住，不會穿牆或站到牆頂', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    const center = senagaLevelCenterPoint(1);
    const final = walk(
      (fromX, fromZ, toX, toZ) => surface.resolve(fromX, fromZ, toX, toZ),
      { x: center.x, z: center.z },
      { x: 0.1, z: 0 },
      40,
    );
    assert.ok(
      final.x <= SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth - 0.4,
      `玩家走到 x=${final.x.toFixed(2)}，穿出了女兒牆`,
    );
    assert.ok(final.x > SENAGA_CLUSTER.centerX + 1.5, '玩家沒有走到平台側緣');
    assert.equal(okinawaSceneHeightAt('senaga-resort', final.x, final.z), 1);
  });

  it('頂樓平台往海側走會被女兒牆擋住，屋頂邊緣不能跨出', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    const final = walk(
      (fromX, fromZ, toX, toZ) => surface.resolve(fromX, fromZ, toX, toZ),
      { x: SENAGA_DECK_CENTER.x, z: SENAGA_DECK_CENTER.z },
      { x: 0, z: -0.1 },
      40,
    );
    const deckMinZ = SENAGA_DECK.z - SENAGA_DECK.depth / 2;
    assert.ok(final.z >= deckMinZ + 0.35, `玩家走到 z=${final.z.toFixed(2)}，穿出了海側女兒牆`);
    assert.equal(okinawaSceneHeightAt('senaga-resort', final.x, final.z), SENAGA_DECK.y);
  });

  it('中央石階、各層平台與頂樓平台仍可正常行走', () => {
    for (let index = 0; index < 12; index += 1) {
      const step = senagaStepCenter(index);
      assert.equal(isOkinawaSceneBlocked('senaga-resort', step.x, step.z), false);
    }
    for (const level of [1, 2, 3] as const) {
      const point = senagaLevelCenterPoint(level);
      assert.equal(isOkinawaSceneBlocked('senaga-resort', point.x, point.z), false);
    }
    assert.equal(isOkinawaSceneBlocked('senaga-resort', SENAGA_DECK_CENTER.x, SENAGA_DECK_CENTER.z), false);
  });
});

describe('瀬長島到星砂之濱木橋：可走上跨越、欄杆不可穿出', () => {
  const bridge = OKINAWA_TAKETOMI_BRIDGE;
  const mid = (bridge.nearZ + bridge.farZ) / 2;

  it('木橋在度假區地圖有行走面，中段抬高而不是貼在 y = 0', () => {
    const height = okinawaSceneHeightAt('senaga-resort', 0, mid);
    assert.ok(height > 0.4, `橋面中段高度 ${height.toFixed(2)} 太低`);
    assert.ok(Math.abs(okinawaSceneHeightAt('senaga-resort', 0, bridge.nearZ)) < 1e-9);
    assert.ok(Math.abs(okinawaSceneHeightAt('senaga-resort', 0, bridge.farZ)) < 1e-9);
  });

  it('角色可以從主島沿橋走到星砂沙洲，每一步都踩在橋面上', () => {
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    let current = { x: 0, z: bridge.nearZ + 0.25 };
    for (let index = 0; index < 60; index += 1) {
      const next = surface.resolve(current.x, current.z, 0, current.z - 0.1);
      assert.ok(next.z < current.z, `z=${current.z.toFixed(2)} 過橋被擋住`);
      assert.equal(next.x, 0);
      current = next;
      if (current.z <= bridge.farZ - 0.3) break;
    }
    assert.ok(current.z <= bridge.farZ - 0.25, '沒有走完整座木橋');
    assert.ok(okinawaSceneHeightAt('senaga-resort', current.x, current.z) <= 0.05);
  });

  it('橋面兩側欄杆有碰撞，角色無法從側面跨出落水', () => {
    assert.equal(TAKETOMI_BRIDGE_RAIL_BOXES.length, 2);
    const boxes = okinawaSceneObstacleBoxes('senaga-resort');
    for (const rail of TAKETOMI_BRIDGE_RAIL_BOXES) {
      assert.ok(boxes.some((box) => box.id === rail.id), `${rail.id} 沒有進入度假區碰撞清冊`);
    }
    const surface = createOkinawaSceneWalkSurface('senaga-resort');
    const sideways = surface.resolve(0, mid, 2.2, mid);
    assert.ok(Math.abs(sideways.x) < bridge.halfWidth - 0.3, `角色跨出欄杆到 x=${sideways.x.toFixed(2)}`);
    const fromEdge = surface.resolve(bridge.halfWidth - 0.35, mid, bridge.halfWidth + 0.5, mid);
    assert.ok(Math.abs(fromEdge.x) <= bridge.halfWidth - 0.3);
  });
});

describe('同類白色建築：單島箱庭的露台欄杆', () => {
  const okinawa = islands.find((island) => island.id === 'okinawa-island')!;
  const railCount = OKINAWA_WALK_TERRACE_RAIL_OBSTACLES.length;

  it('石階兩側、平台兩側與後側欄杆都已登記', () => {
    assert.ok(railCount >= 30, `欄杆碰撞點只有 ${railCount} 個`);
    const all = islandObstacles(okinawa, true, true);
    assert.ok(all.length >= railCount);
  });

  it('從平台側面接近會被欄杆擋住，不會沿側面爬上露台', () => {
    let current = { x: 3.2, z: -8.5 };
    for (let index = 0; index < 20; index += 1) {
      current = resolveIslandPosition(okinawa, current.x - 0.1, current.z, {
        includeSpots: true,
        walkMode: true,
        move: { x: -0.1, z: 0 },
      });
    }
    assert.ok(current.x >= 2.6, `角色從側面鑽進露台到 x=${current.x.toFixed(2)}`);
    assert.equal(islandGroundHeight(okinawa, current.x, current.z), ISLAND_SURFACE_Y);
  });

  it('正面石階入口保持暢通，可以直接走上第一階', () => {
    let current = { x: 0, z: -7.0 };
    for (let index = 0; index < 12; index += 1) {
      current = resolveIslandPosition(okinawa, current.x, current.z - 0.1, {
        includeSpots: true,
        walkMode: true,
        move: { x: 0, z: -0.1 },
      });
    }
    assert.ok(current.z <= -7.7, `石階入口被擋住，停在 z=${current.z.toFixed(2)}`);
    assert.ok(islandGroundHeight(okinawa, current.x, current.z) > ISLAND_SURFACE_Y);
  });
});
