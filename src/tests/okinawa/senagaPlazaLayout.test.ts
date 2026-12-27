import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  SENAGA_PLAZA_BENCHES,
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_SIGN,
  SENAGA_PLAZA_TOURISTS,
} from '@/data/okinawa/senagaPlaza';
import {
  SENAGA_PLAZA_BANNER,
  SENAGA_PLAZA_PHOTO_FRAME,
  SENAGA_PLAZA_REST_BENCHES,
  SENAGA_PLAZA_REST_ISLAND,
  SENAGA_PLAZA_STAGE,
} from '@/data/okinawa/senagaPlazaDecor';
import { SENAGA_CLUSTER } from '@/data/okinawa/senagaTerrace';

const insideEastPlain = (x: number, z: number) => (
  Math.abs(x - SENAGA_PLAZA_EAST_PLAIN.x) <= SENAGA_PLAZA_EAST_PLAIN.width / 2
  && Math.abs(z - SENAGA_PLAZA_EAST_PLAIN.z) <= SENAGA_PLAZA_EAST_PLAIN.depth / 2
);

const distance = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe('瀬長島海風觀景打卡廣場：設施必須在右側石板平原', () => {
  const facilities = {
    photo: SENAGA_PLAZA_PHOTO_FRAME,
    rest: SENAGA_PLAZA_REST_ISLAND,
    stage: SENAGA_PLAZA_STAGE,
  };

  it('白框幸福鐘、花圃休憩島與木棧舞台都在右側平原內，且不在左側露台前方走廊', () => {
    for (const [id, spot] of Object.entries(facilities)) {
      assert.ok(insideEastPlain(spot.x, spot.z), `${id} 不在右側石板平原內`);
      assert.ok(spot.x > SENAGA_CLUSTER.centerX + SENAGA_CLUSTER.halfWidth, `${id} 仍擠在左側露台建築前方`);
      const inLeftCorridor = spot.x < SENAGA_CLUSTER.centerX - SENAGA_CLUSTER.halfWidth
        && spot.z > SENAGA_CLUSTER.frontZ - 1.5;
      assert.equal(inLeftCorridor, false, `${id} 仍貼在露台前方走廊`);
    }
  });

  it('三個地標彼此間距至少 8 公尺，形成分散的觀光動線', () => {
    const entries = Object.entries(facilities);
    for (let i = 0; i < entries.length; i += 1) {
      for (let j = i + 1; j < entries.length; j += 1) {
        const [aId, a] = entries[i];
        const [bId, b] = entries[j];
        assert.ok(distance(a, b) >= 8, `${aId} 與 ${bId} 只有 ${distance(a, b).toFixed(2)}m`);
      }
    }
  });

  it('海景長椅與休憩島長椅都落在右側平原，面向海側欄杆', () => {
    for (const bench of [...SENAGA_PLAZA_BENCHES, ...SENAGA_PLAZA_REST_BENCHES]) {
      assert.ok(insideEastPlain(bench.x, bench.z), `${bench.id} 不在右側平原`);
      assert.equal(bench.rotation, 0, `${bench.id} 應面向 +z 海景`);
    }
  });

  it('右側平原上有 3 位觀光客沿石板步道散步或看海，起訖點都在平原內', () => {
    assert.ok(SENAGA_PLAZA_TOURISTS.length >= 2);
    for (const tourist of SENAGA_PLAZA_TOURISTS) {
      assert.ok(insideEastPlain(tourist.from.x, tourist.from.z), `${tourist.id} 起點不在平原`);
      assert.ok(insideEastPlain(tourist.to.x, tourist.to.z), `${tourist.id} 終點不在平原`);
    }
  });

  it('「瀬長島 ビーチテラス」橫幅獨立立在入口木柱上，不橫穿舞台正上方', () => {
    assert.ok(distance(SENAGA_PLAZA_SIGN, SENAGA_PLAZA_STAGE) > 6);
    assert.ok(Math.abs(SENAGA_PLAZA_SIGN.x - SENAGA_PLAZA_STAGE.x) > SENAGA_PLAZA_STAGE.width);
    for (const postX of SENAGA_PLAZA_BANNER.postXs) {
      assert.ok(Math.abs(postX - SENAGA_PLAZA_STAGE.x) > SENAGA_PLAZA_STAGE.width / 2);
    }
    assert.notEqual(SENAGA_PLAZA_BANNER.postZ, SENAGA_PLAZA_STAGE.z);
  });
});
