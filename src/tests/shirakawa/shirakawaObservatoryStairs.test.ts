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
import {
  SHIRAKAWA_PLATFORM_WALK_RADIUS,
  SHIRAKAWA_STAIR_LANE_HALF_WIDTH,
  SHIRAKAWA_STAIR_WALL_HALF_WIDTH,
  shirakawaObservatoryResolve,
  shirakawaObservatoryStand,
  shirakawaStairLaneCovers,
} from '@/features/shirakawa/engine/shirakawaObservatoryWalk';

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

describe('展望台高台與木棧雪階的實體碰撞', () => {
  const CENTER = { x: SHIRAKAWA_OBSERVATORY.x, z: SHIRAKAWA_OBSERVATORY.z };
  const heightAt = (x: number, z: number) => shirakawaWalkHeight('bus_observatory', x, z);
  /** 從 from 走一步（dx, dz）後被夾回的合法位置。 */
  const step = (from: { x: number; z: number }, dx: number, dz: number) =>
    shirakawaObservatoryResolve(from.x + dx, from.z + dz, from);

  it('高台四周是實體圍欄：任何方向都滑不下去', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
      const start = {
        x: CENTER.x + Math.cos(angle) * (SHIRAKAWA_PLATFORM_WALK_RADIUS - 0.2),
        z: CENTER.z + Math.sin(angle) * (SHIRAKAWA_PLATFORM_WALK_RADIUS - 0.2),
      };
      if (shirakawaObservatoryStand(start.x, start.z) !== 'platform') continue;
      // 每步 0.2m（實際移動上限）連續往外走 12 步，模擬玩家硬要走出平台邊緣。
      let point = start;
      for (let index = 0; index < 12; index += 1) {
        point = step(point, Math.cos(angle) * 0.2, Math.sin(angle) * 0.2);
      }
      const stand = shirakawaObservatoryStand(point.x, point.z);
      assert.notEqual(stand, 'ground', `角度 ${angle.toFixed(2)} 的玩家從高台邊緣滑落到地面`);
      const distance = Math.hypot(point.x - CENTER.x, point.z - CENTER.z);
      assert.ok(distance <= SHIRAKAWA_PLATFORM_WALK_RADIUS + 1e-6, '玩家被推出高台圍欄');
      // 除了階梯口（唯一的連接處）以外，高台高度一律不變。
      if (stand === 'platform') {
        assert.ok(heightAt(point.x, point.z) > SHIRAKAWA_OBSERVATORY.height - 1e-9, '高台邊緣出現高度落差');
      } else {
        assert.ok(shirakawaStairLaneCovers(point.x, point.z), '只有階梯走道能離開高台');
      }
    }
  });

  it('地面無法從沒有階梯的坡面爬上高台', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
      const start = {
        x: CENTER.x + Math.cos(angle) * (SHIRAKAWA_OBSERVATORY.radius + 1.2),
        z: CENTER.z + Math.sin(angle) * (SHIRAKAWA_OBSERVATORY.radius + 1.2),
      };
      if (shirakawaObservatoryStand(start.x, start.z) !== 'ground') continue;
      const moved = step(start, -Math.cos(angle) * 2.4, -Math.sin(angle) * 2.4);
      assert.equal(shirakawaObservatoryStand(moved.x, moved.z), 'ground', `角度 ${angle.toFixed(2)} 的玩家爬上了高台`);
      assert.equal(heightAt(moved.x, moved.z), 0, '地面玩家被抬到高台上');
    }
  });

  it('木棧階梯左右兩側是實體扶手牆：不能從側面切入，也不能從側面跳下', () => {
    const midZ = (SHIRAKAWA_OBSERVATORY_STAIR.footZ + SHIRAKAWA_OBSERVATORY_STAIR.topZ) / 2;
    for (const side of [-1, 1]) {
      const beside = { x: CENTER.x + side * (SHIRAKAWA_STAIR_WALL_HALF_WIDTH + 0.8), z: midZ };
      assert.equal(shirakawaObservatoryStand(beside.x, beside.z), 'ground');
      const pushed = step(beside, -side * 2.2, 0);
      assert.ok(
        Math.abs(pushed.x - CENTER.x) >= SHIRAKAWA_STAIR_WALL_HALF_WIDTH - 1e-6,
        '玩家從階梯側面硬擠上樓梯',
      );
      assert.equal(heightAt(pushed.x, pushed.z), 0, '玩家從階梯側面被瞬移上樓');
    }
    // 站在階梯上往側面走：會被扶手牆夾回走道，不會掉下斜坡。
    const onStairs = { x: CENTER.x, z: midZ };
    assert.equal(shirakawaObservatoryStand(onStairs.x, onStairs.z), 'stairs');
    for (const side of [-1, 1]) {
      const clamped = step(onStairs, side * 2.4, 0);
      assert.ok(Math.abs(clamped.x - CENTER.x) <= SHIRAKAWA_STAIR_LANE_HALF_WIDTH + 1e-6, '階梯上跨出扶手牆');
      assert.ok(Math.abs(heightAt(clamped.x, clamped.z) - observatoryStairHeight(midZ)) < 1e-9, '階梯側面出現墜落');
    }
  });

  it('階梯正面入口是唯一通道：沿坡度依序上下，不會跳階或墜落', () => {
    let point: { x: number; z: number } = { x: CENTER.x, z: SHIRAKAWA_OBSERVATORY_STAIR.footZ + 1.2 };
    assert.equal(shirakawaObservatoryStand(point.x, point.z), 'ground');
    let previous = heightAt(point.x, point.z);
    for (let index = 0; index < 80; index += 1) {
      point = step(point, 0, -0.2);
      const height = heightAt(point.x, point.z);
      assert.ok(height >= previous - 1e-9, '上樓時高度倒退');
      assert.ok(height - previous < 0.35, '上樓時出現跳階');
      previous = height;
      if (shirakawaObservatoryStand(point.x, point.z) === 'platform') break;
    }
    assert.equal(shirakawaObservatoryStand(point.x, point.z), 'platform', '沿階梯走不到高台');
    assert.ok(Math.abs(heightAt(point.x, point.z) - SHIRAKAWA_OBSERVATORY.height) < 1e-9);
    // 下樓：從高台走回階梯，再從最底端出口回到地面。
    for (let index = 0; index < 80; index += 1) {
      point = step(point, 0, 0.2);
      if (shirakawaObservatoryStand(point.x, point.z) === 'ground') break;
    }
    assert.equal(shirakawaObservatoryStand(point.x, point.z), 'ground', '走不回地面');
    assert.ok(point.z > SHIRAKAWA_OBSERVATORY_STAIR.footZ, '玩家不是從階梯最底端出口下樓');
    assert.equal(heightAt(point.x, point.z), 0);
  });

  it('階梯走道只認正面入口，平台邊緣與走道在同一條高度曲線上', () => {
    assert.equal(shirakawaStairLaneCovers(0, SHIRAKAWA_OBSERVATORY_STAIR.footZ), true);
    assert.equal(shirakawaStairLaneCovers(0, SHIRAKAWA_OBSERVATORY_STAIR.footZ + 0.3), false);
    assert.equal(shirakawaStairLaneCovers(SHIRAKAWA_STAIR_LANE_HALF_WIDTH + 0.1, -7.6), false);
    // 階梯頂與平台邊緣重疊：走面上來不會出現 0.1m 的落差。
    const edge = shirakawaWalkHeight('bus_observatory', 0, SHIRAKAWA_OBSERVATORY_STAIR.topZ);
    assert.ok(Math.abs(edge - SHIRAKAWA_OBSERVATORY.height) < 1e-9);
    assert.equal(shirakawaObservatoryStand(0, SHIRAKAWA_OBSERVATORY_STAIR.topZ - 0.3), 'stairs');
  });

  it('3D 階梯兩側補上連續低矮木扶手，與走面扶手牆同源', () => {
    const zone = read('src/components/islands/shirakawa/zones/BusObservatoryZone.tsx');
    assert.match(zone, /StairHandrails/);
    assert.match(zone, /stair-handrail-\$\{side\}/);
    assert.match(zone, /SHIRAKAWA_OBSERVATORY_STAIR/);
    assert.match(zone, /rotation=\{\[tilt, 0, 0\]\}/);
    assert.equal(/height \+ 0\.55/.test(zone), false, '扶手仍是高過頭的木樁');
  });
});
