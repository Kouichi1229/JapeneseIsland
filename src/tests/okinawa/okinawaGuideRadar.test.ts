import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OKINAWA_LEVELS, findOkinawaLevel, type OkinawaLevelId } from '@/data/okinawa';
import { OKINAWA_TOUR_ZONES } from '@/data/okinawa/tourZones';
import { OKINAWA_NPC_POSITIONS } from '@/data/okinawaRoute';
import {
  OKINAWA_NPC_TELEPORTS,
  OKINAWA_ZONE_TELEPORTS,
  OKINAWA_ZONE_TELEPORT_BY_ID,
  isSafeOkinawaTeleport,
  okinawaNpcTeleport,
} from '@/features/okinawa/engine/okinawaRadarTargets';
import { OKINAWA_ZONE_BY_ID } from '@/features/okinawa/engine/okinawaWorldLayout';
import { okinawaHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';
import { SENAGA_CLUSTER } from '@/data/okinawa/senagaTerrace';

function facingVector(yaw: number) {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

describe('沖繩觀光導覽雷達：五大觀光區', () => {
  it('五大觀光區都有對應的傳送空地，且與顯示資料一一對應', () => {
    assert.equal(OKINAWA_ZONE_TELEPORTS.length, 5);
    assert.equal(OKINAWA_TOUR_ZONES.length, 5);
    for (const zone of OKINAWA_TOUR_ZONES) {
      assert.ok(OKINAWA_ZONE_TELEPORT_BY_ID.has(zone.id), `${zone.id} 缺少傳送點`);
      assert.ok(OKINAWA_ZONE_BY_ID.has(zone.id), `${zone.id} 缺少世界佈局`);
    }
  });

  it('每一個觀光區傳送點都位於無碰撞的可行走空地', () => {
    for (const target of OKINAWA_ZONE_TELEPORTS) {
      assert.equal(isSafeOkinawaTeleport(target.x, target.z), true, `${target.id} 傳送點不安全`);
      const zone = OKINAWA_ZONE_BY_ID.get(target.id)!;
      const distance = Math.hypot(target.x - zone.center.x, target.z - zone.center.z);
      assert.ok(distance <= zone.radius, `${target.id} 傳送點離景點太遠（${distance.toFixed(1)}m）`);
      assert.ok(okinawaHeightAt(target.x, target.z) >= 0);
    }
  });

  it('瀨長島傳送點站在露台正前方的平地，不會直接生成在階梯上', () => {
    const target = OKINAWA_ZONE_TELEPORT_BY_ID.get('senagajima')!;
    assert.equal(okinawaHeightAt(target.x, target.z), 0);
    const facing = facingVector(target.yaw);
    const toTerrace = { x: SENAGA_CLUSTER.centerX - target.x, z: SENAGA_CLUSTER.frontZ - target.z };
    const length = Math.hypot(toTerrace.x, toTerrace.z);
    const dot = (facing.x * toTerrace.x + facing.z * toTerrace.z) / length;
    assert.ok(dot > 0.9, '必須面向白色階梯');
  });
});

describe('沖繩觀光導覽雷達：八個主線任務 NPC', () => {
  it('八關都有傳送點，且都在 NPC 前方 2.6m 內', () => {
    assert.equal(Object.keys(OKINAWA_NPC_TELEPORTS).length, 8);
    for (const level of OKINAWA_LEVELS) {
      const target = okinawaNpcTeleport(level.id);
      const [nx, nz] = OKINAWA_NPC_POSITIONS[level.id];
      const distance = Math.hypot(target.x - nx, target.z - nz);
      assert.ok(distance > 1.0, `${level.id} 傳送點與 NPC 重疊`);
      assert.ok(distance <= 2.6, `${level.id} 傳送點離 NPC 太遠（${distance.toFixed(2)}m）`);
    }
  });

  it('每一個 NPC 傳送點都在無碰撞的可行走區域，且面朝村民', () => {
    for (const level of OKINAWA_LEVELS) {
      const target = okinawaNpcTeleport(level.id);
      assert.equal(isSafeOkinawaTeleport(target.x, target.z), true, `${level.id} 傳送點不安全`);
      const [nx, nz] = OKINAWA_NPC_POSITIONS[level.id];
      const facing = facingVector(target.yaw);
      const toNpc = { x: nx - target.x, z: nz - target.z };
      const length = Math.hypot(toNpc.x, toNpc.z);
      const dot = (facing.x * toNpc.x + facing.z * toNpc.z) / length;
      assert.ok(dot > 0.99, `${level.id} 傳送後沒有面向村民（dot=${dot.toFixed(2)}）`);
    }
  });

  it('傳送點的站立高度等於 NPC 所在的地形高度（首里民宿在 1m 平台上）', () => {
    const minshuku = okinawaNpcTeleport('minshuku');
    const [nx, nz] = OKINAWA_NPC_POSITIONS.minshuku;
    assert.equal(okinawaHeightAt(nx, nz), 1);
    assert.ok(okinawaHeightAt(minshuku.x, minshuku.z) > 0.8);
    assert.ok(okinawaHeightAt(minshuku.x, minshuku.z) <= 1);
  });

  it('關卡 ID 與既有八關完全一致，沒有新增或改名', () => {
    const ids: OkinawaLevelId[] = OKINAWA_LEVELS.map((level) => level.id);
    assert.deepEqual(Object.keys(OKINAWA_NPC_TELEPORTS).sort(), [...ids].sort());
    for (const id of ids) assert.ok(findOkinawaLevel(id));
  });
});
