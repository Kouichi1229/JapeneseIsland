import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_INTERIOR_EXIT } from '@/data/shirakawa/portal';

const INTERIOR_SCENE = readFileSync(
  join(__dirname, '../../components/islands/shirakawa/ShirakawaInterior.tsx'),
  'utf8',
);
import {
  SHIRAKAWA_INTERIOR_CAMERA,
  SHIRAKAWA_INTERIOR_ENTRY,
  SHIRAKAWA_INTERIOR_SEATS,
  SHIRAKAWA_IRORI,
  SHIRAKAWA_ROOM,
  shirakawaInteriorCameraSafe,
  shirakawaInteriorClearances,
  shirakawaInteriorTargetInsideRoom,
} from '@/features/shirakawa/engine/shirakawaInterior';
import { shirakawaNpcsForSpace } from '@/features/shirakawa/engine/shirakawaNpcPlacement';
import {
  shirakawaInteriorCameraLook,
  shirakawaInteriorResolve,
  shirakawaInteriorSpawn,
} from '@/features/shirakawa/engine/shirakawaInteriorWalk';

describe('和田家室內圍爐裏機位安全', () => {
  it('室內相機與四面牆、天花板都保留 0.55m 以上淨距', () => {
    const clearance = shirakawaInteriorClearances();
    for (const [side, value] of Object.entries(clearance)) {
      assert.ok(value >= SHIRAKAWA_ROOM.cameraClearance, `${side} 淨距只有 ${value}m`);
    }
    assert.equal(shirakawaInteriorCameraSafe(), true);
  });

  it('相機視線落點仍在房間內，不會穿牆看向屋外', () => {
    assert.equal(shirakawaInteriorTargetInsideRoom(), true);
  });

  it('機位高於玩家、低於天花板，並看向圍爐裏', () => {
    const [x, y, z] = SHIRAKAWA_INTERIOR_CAMERA.position;
    assert.ok(y > 1.6 && y < SHIRAKAWA_ROOM.height);
    assert.ok(Math.abs(x) < 1.5);
    assert.ok(z > 0);
    const target = SHIRAKAWA_INTERIOR_CAMERA.target;
    assert.ok(Math.abs(target[0] - SHIRAKAWA_IRORI.x) < 1.6);
    assert.ok(Math.abs(target[2] - SHIRAKAWA_IRORI.z) < 1.8);
  });

  it('圍爐裏與坐墊都完整落在房間內', () => {
    const halfSize = SHIRAKAWA_IRORI.size / 2;
    assert.ok(Math.abs(SHIRAKAWA_IRORI.x) + halfSize < SHIRAKAWA_ROOM.width / 2);
    assert.ok(Math.abs(SHIRAKAWA_IRORI.z) + halfSize < SHIRAKAWA_ROOM.depth / 2);
    assert.equal(SHIRAKAWA_INTERIOR_SEATS.length, 4);
    for (const seat of SHIRAKAWA_INTERIOR_SEATS) {
      assert.ok(Math.abs(seat.x) < SHIRAKAWA_ROOM.width / 2);
      assert.ok(Math.abs(seat.z) < SHIRAKAWA_ROOM.depth / 2);
    }
  });

  it('進屋落點在門口出口光圈正前方內側，正面朝向圍爐裏與對面的女將', () => {
    const spawn = shirakawaInteriorSpawn();
    const exit = SHIRAKAWA_INTERIOR_EXIT;
    const gap = Math.hypot(spawn.x - exit.x, spawn.z - exit.z);
    assert.ok(gap > 0.6 && gap < 1.2, `進屋落點離門口 ${gap.toFixed(2)}m`);
    assert.ok(Math.abs(spawn.x - exit.x) < 0.05, '進屋落點沒有對準門口');
    // 面向 +z（弧度 0）：圍爐裏與女將都在正前方，出口光圈留在背後。
    assert.equal(SHIRAKAWA_INTERIOR_ENTRY.yaw, 0);
    assert.ok(Math.cos(SHIRAKAWA_INTERIOR_ENTRY.yaw) > 0.9, '玩家沒有面向房間中央');
    assert.ok(exit.z < spawn.z, '出口光圈必須在玩家背後');
    assert.ok(SHIRAKAWA_IRORI.z > spawn.z, '進屋落點必須在圍爐裏的門口這一側');
    // 進屋落點與機位的水平視野對齊，角色不會生在畫面外。
    const [camX, camY, camZ] = SHIRAKAWA_INTERIOR_CAMERA.position;
    const [tx, , tz] = SHIRAKAWA_INTERIOR_CAMERA.target;
    const viewYaw = Math.atan2(tx - camX, tz - camZ);
    const yaw = Math.atan2(spawn.x - camX, spawn.z - camZ);
    const yawDelta = Math.atan2(Math.sin(yaw - viewYaw), Math.cos(yaw - viewYaw));
    assert.ok(Math.abs(yawDelta) < Math.PI / 4, '進屋落點掉出室內機位的水平視野');
    assert.ok(Math.hypot(spawn.x - camX, spawn.z - camZ) > 1.2, '進屋落點離鏡頭太近，角色會貼在畫面上');
    assert.ok(camY > SHIRAKAWA_IRORI.rimHeight);
    assert.equal(shirakawaInteriorCameraSafe([0, 2.3, 3.4]), true);
    assert.equal(shirakawaInteriorCameraSafe([0, 2.3, 3.5]), false);
  });

  it('第一秒預設畫面同時看得見女將、圍爐裏與門口的出口光圈', () => {
    const spawn = shirakawaInteriorSpawn();
    const [camX, , camZ] = SHIRAKAWA_INTERIOR_CAMERA.position;
    const [lookX, , lookZ] = shirakawaInteriorCameraLook(spawn.x, SHIRAKAWA_ROOM.floorY, spawn.z);
    const viewYaw = Math.atan2(lookX - camX, lookZ - camZ);
    const angleOf = (x: number, z: number) => {
      const delta = Math.atan2(x - camX, z - camZ) - viewYaw;
      return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) * 180 / Math.PI;
    };
    const distanceOf = (x: number, z: number) => Math.hypot(x - camX, z - camZ);
    const hostess = shirakawaNpcsForSpace('interior')[0];
    assert.ok(hostess, '和田家室內缺少女將');
    const hostAngle = angleOf(hostess.x, hostess.z);
    const iroriAngle = angleOf(SHIRAKAWA_IRORI.x, SHIRAKAWA_IRORI.z);
    assert.ok(hostAngle < 32, `女將偏離畫面中心 ${hostAngle.toFixed(1)}°`);
    assert.ok(iroriAngle < 32, `圍爐裏偏離畫面中心 ${iroriAngle.toFixed(1)}°`);
    assert.ok(angleOf(SHIRAKAWA_INTERIOR_EXIT.x, SHIRAKAWA_INTERIOR_EXIT.z) < 32, '出口光圈不在預設畫面內');
    assert.ok(distanceOf(hostess.x, hostess.z) > 2.8, '女將離鏡頭太近，會糊在畫面上');
    assert.ok(Math.abs(hostAngle - iroriAngle) > 6, '女將擋住圍爐裏');
    // 女將站在圍爐裏另一側（與門口相對），正面朝著進門的玩家。
    const exit = SHIRAKAWA_INTERIOR_EXIT;
    const toDoor = [exit.x - SHIRAKAWA_IRORI.x, exit.z - SHIRAKAWA_IRORI.z];
    const toHostess = [hostess.x - SHIRAKAWA_IRORI.x, hostess.z - SHIRAKAWA_IRORI.z];
    assert.ok(toDoor[0] * toHostess[0] + toDoor[1] * toHostess[1] < 0, '女將站在門口這一側');
    const facing = [Math.sin(hostess.facing), Math.cos(hostess.facing)];
    const toSpawn = [spawn.x - hostess.x, spawn.z - hostess.z];
    const length = Math.hypot(toSpawn[0], toSpawn[1]);
    const towardPlayer = (facing[0] * toSpawn[0] + facing[1] * toSpawn[1]) / length;
    assert.ok(towardPlayer > 0.85, `女將沒有正面迎接玩家（${towardPlayer.toFixed(2)}）`);
  });

  it('圍爐裏與坐墊會把玩家推開，玩家不會站在炭火裡', () => {
    const pushed = shirakawaInteriorResolve(SHIRAKAWA_IRORI.x, SHIRAKAWA_IRORI.z);
    const firePit = SHIRAKAWA_IRORI.size / 2;
    assert.ok(
      Math.abs(pushed.x - SHIRAKAWA_IRORI.x) > firePit || Math.abs(pushed.z - SHIRAKAWA_IRORI.z) > firePit,
      '玩家被留在圍爐裏的炭火裡',
    );
    const seat = SHIRAKAWA_INTERIOR_SEATS[0];
    const fromSeat = shirakawaInteriorResolve(seat.x, seat.z);
    assert.ok(Math.hypot(fromSeat.x - seat.x, fromSeat.z - seat.z) > 0.3, '玩家被留在坐墊上');
  });
});

describe('和田家室內土間門口', () => {
  it('門口開在出口光圈正後方，玩家一回頭就看得見回程', () => {
    assert.match(INTERIOR_SCENE, /土間門口/);
    assert.match(INTERIOR_SCENE, /position=\{\[0, 0, -HALF_D \+ 0\.11\]\}/, '門口沒有對準房間中線');
    assert.equal(SHIRAKAWA_INTERIOR_EXIT.x, 0, '出口光圈沒有對準門口');
    // 出口光圈落在房內、門與進屋落點之間，不會埋進牆裡。
    assert.ok(SHIRAKAWA_INTERIOR_EXIT.z < SHIRAKAWA_INTERIOR_ENTRY.z);
    assert.ok(SHIRAKAWA_INTERIOR_EXIT.z > -SHIRAKAWA_ROOM.depth / 2 + SHIRAKAWA_INTERIOR_EXIT.triggerRadius);
  });
});
