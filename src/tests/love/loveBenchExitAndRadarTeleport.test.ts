import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_BENCH_SPOTS, LOVE_BENCH_SPOT_BY_ID } from '@/data/love/benchSpots';
import { LOVE_NPCS, LOVE_NPC_BY_ID } from '@/data/love/npcs';
import { LOVE_SAND_SURFACE_Y, LOVE_STAGE_PLATFORM } from '@/data/love/island';
import {
  LOVE_BENCH_EXIT_FORWARD,
  loveBenchExit,
  loveBenchForward,
  loveBenchSeat,
} from '@/features/love/engine/loveBench';
import {
  LOVE_NPC_TELEPORT_GAP,
  LOVE_STAGE_FRONT_TARGET,
  loveNpcTeleportTarget,
} from '@/features/love/engine/loveTeleportTargets';
import { LOVE_WALK_SURFACE } from '@/features/love/engine/loveWalkSurface';
import {
  LOVE_LANDMARKS,
  getLoveGroundHeight,
  isLoveBlocked,
  loveTeleportPoint,
} from '@/components/world/love/loveLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const near = (a: number, b: number, epsilon = 1e-6) => Math.abs(a - b) <= epsilon;
const assertResolvable = (fromX: number, fromZ: number, target: { x: number; z: number }) => {
  const next = LOVE_WALK_SURFACE.resolve(fromX, fromZ, target.x, target.z);
  assert.ok(near(next.x, target.x) && near(next.z, target.z), `(${target.x}, ${target.z}) 無法落地`);
};

describe('長椅起身出口：沿正前方退出碰撞箱', () => {
  it('每張長椅的出口都在座面正前方且可站立', () => {
    for (const spot of LOVE_BENCH_SPOTS) {
      const seat = loveBenchSeat(spot);
      const exit = loveBenchExit(spot);
      const forward = loveBenchForward(spot);
      assert.equal(isLoveBlocked(exit.x, exit.z), false, `${spot.id} 起身出口仍在碰撞箱內`);
      const dx = exit.x - seat.x;
      const dz = exit.z - seat.z;
      const distance = Math.hypot(dx, dz);
      assert.ok(distance >= LOVE_BENCH_EXIT_FORWARD - 1e-9, `${spot.id} 出口距離不足 1.2m`);
      assert.ok(near(dx / distance, forward.x, 1e-9) && near(dz / distance, forward.z, 1e-9));
    }
  });

  it('LOVE_WALK_SURFACE.resolve 可從座面直接走到出口，不會被長椅擋住', () => {
    for (const spot of LOVE_BENCH_SPOTS) {
      const seat = loveBenchSeat(spot);
      const exit = loveBenchExit(spot);
      const next = LOVE_WALK_SURFACE.resolve(seat.x, seat.z, exit.x, exit.z);
      assert.ok(near(next.x, exit.x) && near(next.z, exit.z), `${spot.id} 起身後仍被卡住`);
    }
  });

  it('起身流程真的使用 loveBenchExit 並更新 actor 座標', () => {
    const hook = read('src/components/world/love/useLoveBenchSitting.ts');
    assert.match(hook, /loveBenchExit\(spot\)/);
    assert.match(hook, /actor\.current\.set\(exit\.x, y, exit\.z\)/);
    assert.match(hook, /followTarget\.current\.set\(exit\.x, y \+ 1\.0, exit\.z\)/);
  });
});

describe('Haru 咖啡餐車站位與雷達落地點', () => {
  const cart = { x: -44, z: 16, rotation: 0.18 };

  it('Haru 站在餐車窗口正前方 1.4～1.7m，且不在車體碰撞箱內', () => {
    const haru = LOVE_NPC_BY_ID.get('haru');
    assert.ok(haru, '缺少 Haru 角色資料');
    const [x, z] = haru!.position;
    assert.equal(isLoveBlocked(x, z), false, 'Haru 站位仍在碰撞箱內');
    assert.equal(getLoveGroundHeight(x, z), LOVE_SAND_SURFACE_Y);
    assertResolvable(cart.x, cart.z, { x, z });
    const distance = Math.hypot(x - cart.x, z - cart.z);
    assert.ok(distance >= 1.4 && distance <= 1.7, `Haru 距餐車中心 ${distance}m`);
    const forward = { x: Math.sin(cart.rotation), z: Math.cos(cart.rotation) };
    const dot = ((x - cart.x) * forward.x + (z - cart.z) * forward.z) / distance;
    assert.ok(dot > 0.99, 'Haru 沒有站在窗口正前方');
    assert.ok(near(haru!.rotation, Math.PI / 2), 'Haru 應面向木棧道 (+X)');
  });

  it('點擊 Haru 的傳送落地點在 Haru 正前方 1.6m，且回頭面向 Haru', () => {
    const haru = LOVE_NPC_BY_ID.get('haru');
    assert.ok(haru);
    const target = loveNpcTeleportTarget('haru');
    assert.ok(target);
    assert.equal(isLoveBlocked(target!.x, target!.z), false);
    const [hx, hz] = haru!.position;
    assert.ok(near(Math.hypot(target!.x - hx, target!.z - hz), LOVE_NPC_TELEPORT_GAP));
    assertResolvable(hx, hz, target!);
    const toHaru = { x: hx - target!.x, z: hz - target!.z };
    const facing = { x: Math.sin(target!.yaw), z: Math.cos(target!.yaw) };
    assert.ok(near((toHaru.x * facing.x + toHaru.z * facing.z) / LOVE_NPC_TELEPORT_GAP, 1, 1e-6));
  });
});

describe('Reina 與星光舞台的雷達落地點', () => {
  it('舊的舞台後方傳送點確實會卡住，新的舞台前空地安全', () => {
    const oldEncorePoint = { x: 38, z: -29.2 };
    assert.equal(isLoveBlocked(oldEncorePoint.x, oldEncorePoint.z), true, '舊 Reina 傳送點應被舞台背板擋住');
    const target = loveNpcTeleportTarget('reina');
    assert.ok(target);
    assert.equal(isLoveBlocked(target!.x, target!.z), false);
    assertResolvable(oldEncorePoint.x, oldEncorePoint.z, target!);
    assertResolvable(38, -27, target!);
    assert.ok(near(target!.x, LOVE_STAGE_FRONT_TARGET.x));
    assert.ok(near(target!.z, LOVE_STAGE_FRONT_TARGET.z));
    assert.ok(near(target!.yaw, Math.PI));
  });

  it('落地點距舞台前沿 2.5～3.5m，且自動面朝舞台上的 Reina', () => {
    const target = loveNpcTeleportTarget('reina');
    assert.ok(target);
    const frontEdgeZ = LOVE_STAGE_PLATFORM.z + LOVE_STAGE_PLATFORM.radius;
    const gap = target!.z - frontEdgeZ;
    assert.ok(gap >= 2.5 && gap <= 3.5, `距舞台前沿 ${gap}m`);
    const reina = LOVE_NPC_BY_ID.get('reina');
    assert.ok(reina);
    const toReina = { x: reina!.position[0] - target!.x, z: reina!.position[1] - target!.z };
    const length = Math.hypot(toReina.x, toReina.z);
    const facing = { x: Math.sin(target!.yaw), z: Math.cos(target!.yaw) };
    assert.ok(near((toReina.x * facing.x + toReina.z * facing.z) / length, 1, 1e-6));
  });

  it('五大區塊的星光舞台按鈕與 loveTeleportPoint 共用同一個安全落地點', () => {
    const stage = LOVE_LANDMARKS.find((landmark) => landmark.id === 'stage');
    assert.ok(stage);
    assert.equal(isLoveBlocked(stage!.x, stage!.z), false);
    assert.ok(near(stage!.x, LOVE_STAGE_FRONT_TARGET.x));
    assert.ok(near(stage!.z, LOVE_STAGE_FRONT_TARGET.z));
    assert.ok(near(stage!.yaw ?? Number.NaN, Math.PI));
    const point = loveTeleportPoint('stage');
    assert.ok(point && near(point.x, LOVE_STAGE_FRONT_TARGET.x) && near(point.z, LOVE_STAGE_FRONT_TARGET.z));
    assertResolvable(38, -27, point!);
  });
});

describe('雷達所有角色與地標落地點皆落在可站立地面', () => {
  it('六位 NPC 的傳送點都不會被碰撞箱或地形卡住', () => {
    for (const npc of LOVE_NPCS) {
      const target = loveNpcTeleportTarget(npc.id);
      assert.ok(target, `${npc.id} 沒有傳送點`);
      assert.equal(isLoveBlocked(target!.x, target!.z), false, `${npc.id} 傳送點被卡住`);
      assert.ok(Number.isFinite(getLoveGroundHeight(target!.x, target!.z)));
    }
  });

  it('五大區塊快速瞬移點都可站立', () => {
    for (const landmark of LOVE_LANDMARKS) {
      assert.equal(
        isLoveBlocked(landmark.x, landmark.z),
        false,
        `${landmark.id} 快速瞬移點被卡住`,
      );
      assert.ok(LOVE_BENCH_SPOT_BY_ID.size > 0);
    }
  });
});
