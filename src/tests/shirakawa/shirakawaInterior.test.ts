import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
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
import { shirakawaInteriorResolve, shirakawaInteriorSpawn } from '@/features/shirakawa/engine/shirakawaInteriorWalk';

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

  it('進屋落點在鏡頭看得到的座敷走道、面向圍爐裏，不會被坐墊推開', () => {
    assert.ok(Math.abs(SHIRAKAWA_INTERIOR_ENTRY.x) < 1.2);
    assert.ok(SHIRAKAWA_INTERIOR_ENTRY.z < SHIRAKAWA_ROOM.depth / 2);
    assert.ok(SHIRAKAWA_INTERIOR_ENTRY.z > 0.6);
    const spawn = shirakawaInteriorSpawn();
    assert.ok(Math.hypot(spawn.x - SHIRAKAWA_INTERIOR_ENTRY.x, spawn.z - SHIRAKAWA_INTERIOR_ENTRY.z) < 1e-9);
    // 站在落點上看得到腳底：垂直視角要落在機位的視野內。
    const [camX, camY, camZ] = SHIRAKAWA_INTERIOR_CAMERA.position;
    const [tx, ty, tz] = SHIRAKAWA_INTERIOR_CAMERA.target;
    const viewYaw = Math.atan2(tx - camX, tz - camZ);
    const yaw = Math.atan2(SHIRAKAWA_INTERIOR_ENTRY.x - camX, SHIRAKAWA_INTERIOR_ENTRY.z - camZ);
    const yawDelta = Math.atan2(Math.sin(yaw - viewYaw), Math.cos(yaw - viewYaw));
    assert.ok(Math.abs(yawDelta) < Math.PI / 4, '進屋落點掉出室內機位的水平視野');
    const distance = Math.hypot(SHIRAKAWA_INTERIOR_ENTRY.x - camX, SHIRAKAWA_INTERIOR_ENTRY.z - camZ);
    assert.ok(distance > 1.2, '進屋落點離鏡頭太近，角色會貼在畫面上');
    assert.equal(ty < camY, true);
    assert.equal(shirakawaInteriorCameraSafe([0, 2.3, 3.4]), true);
    assert.equal(shirakawaInteriorCameraSafe([0, 2.3, 3.5]), false);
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
