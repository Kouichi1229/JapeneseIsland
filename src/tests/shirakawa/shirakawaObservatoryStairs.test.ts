import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_INTERACTIONS } from '@/data/shirakawa/interactions';
import { SHIRAKAWA_PROPS } from '@/data/shirakawa/worldProps';
import { SHIRAKAWA_OBSERVATORY } from '@/data/shirakawa/zones';
import {
  SHIRAKAWA_OBSERVATORY_STAIR,
  observatoryClimbWaypoints,
  observatoryStairCovers,
  observatoryStairFacesBusStop,
  observatoryStairHeight,
  observatoryStairSteps,
} from '@/features/shirakawa/engine/shirakawaObservatoryStairs';
import { shirakawaWalkHeight } from '@/features/shirakawa/engine/shirakawaWalkSurface';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('荻町城跡展望台・正面木棧雪階', () => {
  it('階梯長在展望台正面，直接朝向巴士總站與玩家出生點', () => {
    assert.equal(observatoryStairFacesBusStop(), true);
    assert.ok(SHIRAKAWA_OBSERVATORY_STAIR.footZ > SHIRAKAWA_OBSERVATORY.z, '階梯腳跑到展望台後方');
    assert.ok(SHIRAKAWA_OBSERVATORY_STAIR.topZ > SHIRAKAWA_OBSERVATORY.z, '階梯頂跑到展望台後方');
    // 巴士站與出生點都在 +z，階梯腳必須比平台中心更靠近它們。
    assert.ok(SHIRAKAWA_OBSERVATORY_STAIR.footZ > SHIRAKAWA_OBSERVATORY.z + 5, '階梯離平台中心不夠遠，看不到斜坡');
  });

  it('八階雪階由階梯腳連續爬到平台邊緣，階與階之間不留縫', () => {
    const steps = observatoryStairSteps();
    assert.equal(steps.length, SHIRAKAWA_OBSERVATORY_STAIR.steps);
    assert.ok(steps[0].z < SHIRAKAWA_OBSERVATORY_STAIR.footZ);
    assert.ok(steps[steps.length - 1].z > SHIRAKAWA_OBSERVATORY_STAIR.topZ);
    for (let index = 1; index < steps.length; index += 1) {
      assert.ok(steps[index].z < steps[index - 1].z, '階梯必須由南往北依序爬升');
      assert.ok(steps[index].height > steps[index - 1].height, '階梯高度必須單調上升');
      const gap = steps[index - 1].z - steps[index].z - steps[index].depth;
      assert.ok(gap < 0, `第 ${index} 階與前一階之間露出 ${gap.toFixed(2)}m 縫隙`);
    }
    assert.ok(Math.abs(steps[steps.length - 1].height - SHIRAKAWA_OBSERVATORY.height) < 1e-9);
    for (const step of steps) {
      assert.equal(step.x, SHIRAKAWA_OBSERVATORY.x);
      assert.ok(step.z < 0, '階梯跑到巴士站後面去了');
    }
  });

  it('走面斜坡與 3D 階梯同一組座標：階梯腳 0m、階梯頂等於平台高度', () => {
    assert.equal(shirakawaWalkHeight('bus_observatory', 0, SHIRAKAWA_OBSERVATORY_STAIR.footZ), 0);
    assert.ok(Math.abs(
      shirakawaWalkHeight('bus_observatory', 0, SHIRAKAWA_OBSERVATORY_STAIR.topZ) - SHIRAKAWA_OBSERVATORY.height,
    ) < 1e-9);
    let previous = -1;
    for (let step = 0; step <= 12; step += 1) {
      const z = SHIRAKAWA_OBSERVATORY_STAIR.footZ
        + ((SHIRAKAWA_OBSERVATORY_STAIR.topZ - SHIRAKAWA_OBSERVATORY_STAIR.footZ) * step) / 12;
      const height = observatoryStairHeight(z);
      assert.ok(height >= previous - 1e-9, '雪階高度必須單調上升');
      previous = height;
    }
    assert.equal(observatoryStairCovers(0, SHIRAKAWA_OBSERVATORY_STAIR.footZ), true);
    assert.equal(observatoryStairCovers(0, SHIRAKAWA_OBSERVATORY_STAIR.footZ + 0.5), false);
    assert.equal(observatoryStairCovers(SHIRAKAWA_OBSERVATORY_STAIR.width, 0,), false);
    // 平台中心仍是平台高度，走面上平台不會突然掉下去。
    assert.equal(shirakawaWalkHeight('bus_observatory', 0, SHIRAKAWA_OBSERVATORY.z), SHIRAKAWA_OBSERVATORY.height);
  });

  it('HUD 的「走上展望台」先走階梯腳再爬平台，不會從側坡硬爬', () => {
    const [foot, platform] = observatoryClimbWaypoints();
    assert.equal(platform.x, SHIRAKAWA_OBSERVATORY.x);
    assert.equal(platform.z, SHIRAKAWA_OBSERVATORY.z);
    assert.ok(foot.z > SHIRAKAWA_OBSERVATORY_STAIR.footZ, '路徑點必須站在階梯腳前的雪地');
    assert.ok(Math.abs(foot.x) <= SHIRAKAWA_OBSERVATORY_STAIR.width / 2, '路徑點必須對準階梯中線');
    const scene = read('src/components/islands/shirakawa/ShirakawaScene.tsx');
    assert.match(scene, /observatoryClimbWaypoints/);
    assert.match(scene, /walkTo\(foot\.x, foot\.z, \(\) => walkTo\(platform\.x, platform\.z\)\)/);
  });

  it('3D 分區元件用世界座標擺階梯，不再把階梯塞進平台群組而跑到背面', () => {
    const zone = read('src/components/islands/shirakawa/zones/BusObservatoryZone.tsx');
    assert.match(zone, /observatoryStairSteps\(\)/);
    const platformStart = zone.indexOf('<group position={[SHIRAKAWA_OBSERVATORY.x, 0, SHIRAKAWA_OBSERVATORY.z]}>');
    const platformEnd = zone.indexOf('</group>', platformStart);
    assert.ok(platformStart >= 0 && platformEnd > platformStart, '找不到展望台平台群組');
    assert.equal(
      zone.slice(platformStart, platformEnd).includes('snow-step'),
      false,
      '階梯又被塞回平台群組，世界座標會再往北偏移一次',
    );
    assert.match(zone, /position=\{\[step\.x, step\.height \/ 2, step\.z\]\}/);
    // 資料層的樓梯量體與互動熱點也要跟著搬到正面。
    const stairs = SHIRAKAWA_PROPS.find((prop) => prop.id === 'a-stairs');
    assert.ok(stairs);
    assert.ok(stairs.z > SHIRAKAWA_OBSERVATORY.z, '樓梯量體還在展望台後方');
    assert.ok(stairs.z > SHIRAKAWA_OBSERVATORY_STAIR.topZ && stairs.z < SHIRAKAWA_OBSERVATORY_STAIR.footZ);
    const climb = SHIRAKAWA_INTERACTIONS.find((entry) => entry.id === 'a-climb');
    assert.ok(climb);
    assert.ok(Math.abs(climb.z - SHIRAKAWA_OBSERVATORY_STAIR.footZ) < 2, '爬升熱點不在階梯腳');
  });
});
