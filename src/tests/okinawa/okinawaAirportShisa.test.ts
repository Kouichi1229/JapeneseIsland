import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  SHISA_FACE_FORWARD_Y,
  SHISA_HALF_TURN_Y,
  SHISA_INWARD_TILT_Y,
  shisaFacingVector,
  shisaGateFacing,
  shisaGateStatueRotation,
} from '@/features/okinawa/engine/shisaFacing';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const DEGREE = Math.PI / 180;

const SHISA_GATE = 'src/components/world/scenes/okinawa/ShisaGate.tsx';
const STREET_SCENE = 'src/components/islands/okinawa/OkinawaStreetScene.tsx';
const TSUBOYA = 'src/components/world/scenes/okinawa/landmarks/tsuboya.tsx';
const AIRPORT = 'src/components/world/scenes/okinawa/landmarks/airport.tsx';

/** 取出檔案中唯一一組 `<ShisaGatePair ... />` 的 props 字串。 */
function shisaGateTag(path: string): string {
  const tag = stripComments(read(path)).match(/<ShisaGatePair[^>]*\/>/);
  assert.ok(tag, `${path} 缺少成對門墩`);
  return tag![0];
}

describe('沖繩石獅子朝向', () => {
  it('模型正面建在 local +Z，rotation.y = 0 就是正面迎賓', () => {
    assert.equal(SHISA_FACE_FORWARD_Y, 0);
    assert.ok(Math.abs(SHISA_HALF_TURN_Y - Math.PI) < 1e-12);
    const facing = shisaFacingVector(SHISA_FACE_FORWARD_Y);
    assert.ok(facing.z > 0.999 && Math.abs(facing.x) < 1e-12);
  });

  it('兩尊石獅子向內八微傾 10～15 度且左右對稱', () => {
    const tiltDegrees = SHISA_INWARD_TILT_Y / DEGREE;
    assert.ok(tiltDegrees >= 10 && tiltDegrees <= 15, `內傾角 ${tiltDegrees} 度超出 10～15 度`);
    assert.ok(shisaGateStatueRotation(-1) > 0, '左側（-X）必須朝 +X 內傾');
    assert.ok(shisaGateStatueRotation(1) < 0, '右側（+X）必須朝 -X 內傾');
    assert.ok(Math.abs(shisaGateStatueRotation(-1) + shisaGateStatueRotation(1)) < 1e-12, '左右角度必須對稱');
  });

  it('學習區入口：兩尊石獅子的臉與表情正面朝向步道與玩家（+Z）', () => {
    const tag = shisaGateTag(STREET_SCENE);
    assert.equal(/rotation=\{Math\.PI\}/.test(tag), false, '學習區門墩不可再整組背對玩家');
    assert.ok(/rotation=\{SHISA_FACE_FORWARD_Y\}/.test(tag), '學習區門墩必須明確使用正面朝向常數');
    for (const side of [-1, 1] as const) {
      const facing = shisaGateFacing(side, SHISA_FACE_FORWARD_Y);
      assert.ok(facing.z > 0.9, `side=${side} 必須朝向 +Z 的步道入口，實際 z=${facing.z}`);
    }
  });

  it('主島群島總覽門墩：舊版半圈上再補 180 度，臉轉向 +Z 的鏡頭與步道入口', () => {
    const tag = shisaGateTag(TSUBOYA);
    assert.ok(/SHISA_HALF_TURN_Y/.test(tag), '壺屋通門墩必須保留立面傾角與舊版半圈');
    assert.ok(/Math\.PI/.test(tag), '主島外觀門墩必須再加 180 度修正');
    assert.equal(/rotation=\{0\.1\}/.test(tag), false, '舊的背對玩家角度必須移除');
    const gateRotation = 0.1 + SHISA_HALF_TURN_Y + Math.PI;
    for (const side of [-1, 1] as const) {
      const facing = shisaGateFacing(side, gateRotation);
      assert.ok(facing.z > 0.9, `side=${side} 必須正面朝向 +Z 的鏡頭與步道入口，實際 z=${facing.z}`);
    }
  });

  it('門墩共用同一份朝向計算，沒有殘留硬寫角度或兩根細木條', () => {
    const code = stripComments(read(SHISA_GATE));
    assert.ok(/rotation=\{shisaGateStatueRotation\(side\)\}/.test(code), 'ShisaGatePair 必須呼叫 shisaGateStatueRotation');
    assert.equal(/rotation=\{side < 0 \? 0\.24 : -0\.24\}/.test(code), false, '舊的硬寫角度必須移除');
    assert.equal(/gate-groove/.test(code), false, '石墩側面不應再貼兩根細條');
  });
});

describe('那霸機場・海關入境門口', () => {
  it('航廈右前方不再橫躺白色圓柱（掉落的水管造型已移除）', () => {
    const code = stripComments(read(AIRPORT));
    assert.equal(/rotation=\{\[0, 0, Math\.PI \/ 2\]\}/.test(code), false, '仍有橫躺的圓柱體');
    assert.equal(/#fbfdff/.test(code), false, '白色圓柱機身的材質必須一併移除');
  });

  it('正門加上貼齊牆面的藍白入境自動門，不擋住角色行走', () => {
    const code = stripComments(read(AIRPORT));
    assert.ok(/function ArrivalSlidingDoor\(/.test(code), '缺少入境自動門元件');
    assert.ok(/<ArrivalSlidingDoor \/>/.test(code), '自動門必須裝到航廈正門');

    const group = code.match(/<group position=\{\[0, 0\.12, ([\d.]+)\]\}>/);
    assert.ok(group, '自動門必須有明確的貼牆座標');
    const doorZ = Number(group![1]);
    assert.ok(doorZ > 0.55 && doorZ <= 0.6, `自動門 z=${doorZ} 必須貼合前牆又不突出走道`);
    assert.ok(/#2f6fb0/.test(code) && /#bfe6ff/.test(code), '門框與玻璃必須維持藍白配色');
  });
});

describe('本次施工檔案規模', () => {
  it('修改與新增的檔案全部在 400 行以內', () => {
    const files = [
      SHISA_GATE,
      STREET_SCENE,
      TSUBOYA,
      AIRPORT,
      'src/features/okinawa/engine/shisaFacing.ts',
      'src/tests/okinawa/okinawaAirportShisa.test.ts',
    ];
    const over = files
      .map((path) => ({ path, lines: read(path).replace(/\n$/, '').split('\n').length }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });
});
