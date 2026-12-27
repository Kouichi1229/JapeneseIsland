import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_BENCH_SPOTS,
  OKINAWA_CHIBI_HIP_HEIGHT,
  OKINAWA_CHIBI_SIT_DROP,
  OKINAWA_BENCH_SEAT_CLEARANCE,
  nearestOkinawaBench,
  nextOkinawaBenchId,
  okinawaBenchExit,
  okinawaBenchForward,
  okinawaBenchSeatPose,
  okinawaBenchSpotById,
} from '@/features/okinawa/engine/okinawaBenchSeat';
import {
  isOkinawaSceneBlocked,
  sceneMapForZone,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import { SENAGA_PLAZA_BENCHES } from '@/data/okinawa/senagaPlaza';
import { SENAGA_PLAZA_REST_BENCHES } from '@/data/okinawa/senagaPlazaDecor';

const FORWARD = { x: 0, z: 1 };

describe('沖繩長椅坐下互動', () => {
  it('收錄瀬長島、國際通與三座月台的長椅，ID 不重複且都在各自地圖上', () => {
    const ids = OKINAWA_BENCH_SPOTS.map((spot) => spot.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const bench of SENAGA_PLAZA_BENCHES) assert.ok(ids.includes(bench.id));
    for (const bench of SENAGA_PLAZA_REST_BENCHES) assert.ok(ids.includes(bench.id));
    assert.ok(ids.includes('kokusai-bench-west'));
    for (const station of ['naha_airport', 'makishi', 'shuri']) {
      const spot = okinawaBenchSpotById(`rail-bench-${station}`);
      assert.ok(spot);
      assert.equal(spot?.kind, 'platform');
      assert.ok(sceneMapForZone(spot!.zoneId));
    }
  });

  it('靠近長椅才回報最近的一張，離開互動半徑後回傳 null', () => {
    const bench = SENAGA_PLAZA_BENCHES[0];
    const near = nearestOkinawaBench('senaga-resort', bench.x, bench.z + 1.0);
    assert.equal(near?.id, bench.id);
    assert.equal(nearestOkinawaBench('senaga-resort', 30, 30), null);
    assert.equal(nearestOkinawaBench('makishi-dori', bench.x, bench.z), null);
  });

  it('座面高度讓髖部略高於椅面，並往椅前 12cm 落座', () => {
    const spot = okinawaBenchSpotById('senaga-seaside-bench-west');
    assert.ok(spot);
    const pose = okinawaBenchSeatPose(spot!);
    const expectedY = spot!.seatTop + OKINAWA_BENCH_SEAT_CLEARANCE - (OKINAWA_CHIBI_HIP_HEIGHT - OKINAWA_CHIBI_SIT_DROP);
    assert.ok(Math.abs(pose.y - expectedY) < 1e-9);
    const forward = okinawaBenchForward(spot!);
    assert.ok(Math.abs(forward.x - FORWARD.x) < 1e-9);
    assert.ok(Math.abs(forward.z - FORWARD.z) < 1e-9);
    assert.ok(pose.z > spot!.z);
    assert.ok(Math.abs(pose.x - spot!.x) < 1e-9);
  });

  it('坐下狀態機：坐下、移動自動起身、按鈕起身都能回到自由移動', () => {
    const benchId = 'kokusai-bench-west';
    assert.equal(nextOkinawaBenchId(null, { type: 'sit', benchId }), benchId);
    assert.equal(nextOkinawaBenchId(benchId, { type: 'move' }), null);
    assert.equal(nextOkinawaBenchId(benchId, { type: 'stand' }), null);
    assert.equal(nextOkinawaBenchId(benchId, { type: 'sit', benchId: 'missing-bench' }), benchId);
  });

  it('海景長椅起身出口繞過海側欄杆，落在安全地面', () => {
    for (const spot of OKINAWA_BENCH_SPOTS) {
      const mapId = sceneMapForZone(spot.zoneId);
      const seat = okinawaBenchSeatPose(spot);
      const exit = okinawaBenchExit(spot, (x, z) => isOkinawaSceneBlocked(mapId, x, z, 0.32));
      assert.equal(isOkinawaSceneBlocked(mapId, exit.x, exit.z, 0.32), false, `${spot.id} 起身點被阻擋`);
      assert.ok(Math.hypot(exit.x - seat.x, exit.z - seat.z) >= 1.1);
    }
    const seaside = okinawaBenchSpotById('senaga-seaside-bench-west');
    assert.ok(seaside);
    const exit = okinawaBenchExit(seaside!, (x, z) => isOkinawaSceneBlocked('senaga-resort', x, z, 0.32));
    assert.ok(exit.z < seaside!.z, '面海長椅應往內陸退出，不穿過欄杆');
  });

  it('坐下時角色仍把手上的刨冰帶在身上（來源檢查）', () => {
    const rig = readFileSync(join(process.cwd(), 'src/components/islands/okinawa/okinawaPlayerRig.tsx'), 'utf8');
    assert.match(rig, /heldShavedIce=\{heldShavedIce\}/);
    assert.match(rig, /pose=\{bench\.sittingSpot \? 'sit' : 'none'\}/);
  });
});
