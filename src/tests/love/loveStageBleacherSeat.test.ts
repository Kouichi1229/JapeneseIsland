import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_BENCH_SPOT_BY_ID } from '@/data/love/benchSpots';
import { LOVE_STAGE_BLEACHER, LOVE_STAGE_BLEACHER_TOPS } from '@/data/love/stageBleachers';
import {
  LOVE_BENCH_EXIT_FORWARD,
  LOVE_BENCH_SEAT_CLEARANCE,
  LOVE_BENCH_SEAT_TOP,
  LOVE_CHIBI_HEIGHT,
  LOVE_CHIBI_HIP_RATIO,
  LOVE_CHIBI_SIT_DROP,
  loveBenchExit,
  loveBenchForward,
  loveBenchSeat,
  loveBenchSeatY,
} from '@/features/love/engine/loveBench';
import { LOVE_INTERACT_RADIUS } from '@/features/love/engine/loveInteractTargets';
import { LOVE_STAGE_FRONT_TARGET } from '@/features/love/engine/loveTeleportTargets';
import { LOVE_WALK_SURFACE } from '@/features/love/engine/loveWalkSurface';
import { getLoveGroundHeight, isLoveBlocked } from '@/components/world/love/loveLayout';
import { LOVE_BLEACHER_BASE_SINK, loveBleacherBaseExtent } from '@/features/love/engine/loveStageBleachers';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const near = (a: number, b: number, epsilon = 1e-6) => Math.abs(a - b) <= epsilon;

describe('夜海舞台看台資料：兩階實體木棧、後排墊高且落地', () => {
  it('只有前後兩階，後排比前排高一階且兩階都有實體厚度（不懸空）', () => {
    assert.ok(LOVE_STAGE_BLEACHER.back.top > LOVE_STAGE_BLEACHER.front.top);
    assert.ok(LOVE_STAGE_BLEACHER.front.top > 0);
    assert.ok(LOVE_STAGE_BLEACHER.back.top > 0);
    // 兩階前後相鄰、沒有縫隙：前排後緣剛好接上後排前緣。
    const frontBackEdge = LOVE_STAGE_BLEACHER.front.z + LOVE_STAGE_BLEACHER.front.depth / 2;
    const backFrontEdge = LOVE_STAGE_BLEACHER.back.z - LOVE_STAGE_BLEACHER.back.depth / 2;
    assert.ok(near(frontBackEdge, backFrontEdge, 0.05), '兩階之間有縫隙');
  });

  it('台面高度＝地面＋階高，前排座椅與後排座椅都落在實體台面上', () => {
    assert.equal(LOVE_STAGE_BLEACHER_TOPS.front, LOVE_STAGE_BLEACHER.groundY + LOVE_STAGE_BLEACHER.front.top);
    assert.equal(LOVE_STAGE_BLEACHER_TOPS.back, LOVE_STAGE_BLEACHER.groundY + LOVE_STAGE_BLEACHER.back.top);
  });

  it('底座一路封到該階下方最低的地面：前排貼在鋪面、後排封板落地', () => {
    const frontGround = Math.min(
      LOVE_STAGE_BLEACHER.groundY,
      getLoveGroundHeight(LOVE_STAGE_BLEACHER.centerX, LOVE_STAGE_BLEACHER.front.z + LOVE_STAGE_BLEACHER.front.depth / 2),
    );
    const backGround = Math.min(
      LOVE_STAGE_BLEACHER.groundY,
      getLoveGroundHeight(LOVE_STAGE_BLEACHER.centerX, LOVE_STAGE_BLEACHER.back.z + LOVE_STAGE_BLEACHER.back.depth / 2),
    );
    assert.equal(frontGround, LOVE_STAGE_BLEACHER.groundY);
    assert.ok(backGround < LOVE_STAGE_BLEACHER.groundY, '後排下方地面應比舞台鋪面低');

    const frontBase = loveBleacherBaseExtent(LOVE_STAGE_BLEACHER.groundY, LOVE_STAGE_BLEACHER.front.top, frontGround);
    assert.ok(frontBase.bottom <= 0);
    assert.ok(near(frontBase.height, LOVE_STAGE_BLEACHER.front.top - frontBase.bottom));

    const backBase = loveBleacherBaseExtent(LOVE_STAGE_BLEACHER.groundY, LOVE_STAGE_BLEACHER.back.top, backGround);
    assert.ok(backBase.bottom < 0, '後排底座應往下延伸，不能懸空');
    // 底座底面埋進實際地面，沒有懸空縫隙（埋 0.12m 避免與地形共面）。
    assert.ok(LOVE_STAGE_BLEACHER.groundY + backBase.bottom < backGround);
    assert.ok(near(backGround - (LOVE_STAGE_BLEACHER.groundY + backBase.bottom), LOVE_BLEACHER_BASE_SINK));
    assert.ok(near(backBase.height, LOVE_STAGE_BLEACHER.back.top - backBase.bottom));
    assert.ok(near(backBase.centerY, (LOVE_STAGE_BLEACHER.back.top + backBase.bottom) / 2));
  });

  it('舊的三層懸空長椅與細木棍已移除', () => {
    const stageProps = read('src/components/world/love/lovePropsStage.tsx');
    assert.equal(stageProps.includes('AudienceBenches'), false);
    assert.equal(stageProps.includes('13 - tier * 1.2'), false);
    assert.equal(stageProps.includes('0.1, 0.5, 0.1'), false);
    const bleachers = read('src/components/world/love/loveStageBleachers.tsx');
    assert.match(bleachers, /return \[tier\(0, B\.front\), tier\(B\.back\.z - B\.front\.z, B\.back\)\];/);
  });
});

describe('看台碰撞箱與入座／起身安全座標', () => {
  const spot = LOVE_BENCH_SPOT_BY_ID.get('stage-bleacher-front');

  it('第一排長椅存在於舞台分區，座面高度與看台台面一致', () => {
    assert.ok(spot);
    assert.equal(spot!.zone, 'stage');
    assert.equal(spot!.kind, 'bleacher');
    assert.equal(spot!.baseY, LOVE_STAGE_BLEACHER_TOPS.front);
    assert.equal(LOVE_BENCH_SEAT_TOP.bleacher, 0.52);
    assert.equal(loveBenchSeatY(spot!), spot!.baseY + LOVE_BENCH_SEAT_TOP.bleacher + LOVE_BENCH_SEAT_CLEARANCE);
  });

  it('看台兩階與燈柱都是實體碰撞，玩家不會走進看台裡', () => {
    assert.equal(isLoveBlocked(LOVE_STAGE_BLEACHER.centerX, LOVE_STAGE_BLEACHER.front.z), true);
    assert.equal(isLoveBlocked(LOVE_STAGE_BLEACHER.centerX, LOVE_STAGE_BLEACHER.back.z), true);
    assert.equal(
      isLoveBlocked(LOVE_STAGE_BLEACHER.centerX - LOVE_STAGE_BLEACHER.postOffsetX, LOVE_STAGE_BLEACHER.front.z),
      true,
    );
    assert.equal(
      isLoveBlocked(LOVE_STAGE_BLEACHER.centerX + LOVE_STAGE_BLEACHER.postOffsetX, LOVE_STAGE_BLEACHER.front.z),
      true,
    );
    // 舞台前空地仍可自由站立與走動（看台沒有堵住觀眾入口）。
    assert.equal(isLoveBlocked(LOVE_STAGE_FRONT_TARGET.x, LOVE_STAGE_FRONT_TARGET.z), false);
    const outsidePlatform = LOVE_STAGE_BLEACHER.front.z - LOVE_STAGE_BLEACHER.front.depth / 2 - 0.6;
    assert.equal(isLoveBlocked(LOVE_STAGE_BLEACHER.centerX, outsidePlatform), false);
  });

  it('坐姿髖部略高於座面，不會陷進椅板或浮空', () => {
    const seat = loveBenchSeat(spot!);
    const hipY = seat.y + LOVE_CHIBI_HEIGHT * LOVE_CHIBI_HIP_RATIO - LOVE_CHIBI_SIT_DROP;
    assert.ok(near(hipY, loveBenchSeatY(spot!)));
    assert.ok(hipY > spot!.baseY + LOVE_BENCH_SEAT_TOP.bleacher);
  });

  it('起身沿看台正前方退出碰撞箱，落地點可站立也可直接走過去', () => {
    const seat = loveBenchSeat(spot!);
    const exit = loveBenchExit(spot!);
    const forward = loveBenchForward(spot!);
    assert.equal(isLoveBlocked(exit.x, exit.z), false, '起身出口仍在看台碰撞箱內');
    const distance = Math.hypot(exit.x - seat.x, exit.z - seat.z);
    assert.ok(distance >= LOVE_BENCH_EXIT_FORWARD - 1e-9);
    assert.ok(near((exit.x - seat.x) / distance, forward.x, 1e-9));
    assert.ok(near((exit.z - seat.z) / distance, forward.z, 1e-9));
    const next = LOVE_WALK_SURFACE.resolve(seat.x, seat.z, exit.x, exit.z);
    assert.ok(near(next.x, exit.x) && near(next.z, exit.z), '起身後仍被卡住');
    // 出口站在舞台鋪面上，與坐著時的關節高度不會互相穿模。
    assert.equal(getLoveGroundHeight(exit.x, exit.z), 0.5);
  });

  it('入座熱點從舞台前空地就能觸發（座面前方 2.5m 內）', () => {
    const radius = LOVE_INTERACT_RADIUS.bench;
    const stand = { x: spot!.x, z: spot!.z - radius + 0.05 };
    assert.equal(isLoveBlocked(stand.x, stand.z), false);
    assert.ok(Math.hypot(stand.x - spot!.x, stand.z - spot!.z) < radius);
  });
});

describe('看台 3D 幾何與場景接線', () => {
  const bleachers = read('src/components/world/love/loveStageBleachers.tsx');
  const zone = read('src/components/world/love/LoveZoneMarketStage.tsx');
  const collision = read('src/features/love/selectors/loveCollision.ts');
  const scene = read('src/components/world/love/LoveIslandScene.tsx');
  const bench = read('src/components/world/love/LoveBench.tsx');

  it('兩階底座都是從地面長出的實體，且側面有完整木圍板', () => {
    assert.match(bleachers, /loveBleacherBaseExtent\(B\.groundY, source\.top, ground\)/);
    assert.match(bleachers, /position=\{\[0, tier\.base\.centerY, tier\.z\]\}/);
    assert.match(bleachers, /<boxGeometry args=\{\[tier\.width, tier\.base\.height, tier\.depth\]\} \/>/);
    assert.match(bleachers, /side \* \(tier\.width \/ 2 \+ 0\.04\), tier\.base\.centerY, z/);
  });

  it('粉櫻色與海藍色坐墊相間鋪在兩排長椅上', () => {
    assert.match(bleachers, /pink: '#F9A8D4', blue: '#7DD3FC'/);
    assert.match(bleachers, /const pink = \(index \+ tierIndex\) % 2 === 0;/);
    assert.match(bleachers, /tier\.top \+ B\.seatTop \+ 0\.04/);
  });

  it('長椅是整片椅背＋實木側板，沒有細木棍穿插', () => {
    assert.match(bleachers, /<boxGeometry args=\{\[width, 0\.6, 0\.1\]\} \/>/);
    // 兩排長椅都面向 -Z 的舞台：椅背一律在 +Z 側。
    assert.match(bleachers, /rotationY\?: number;/);
    assert.match(bleachers, /rotation=\{\[0, rotationY, 0\]\}/);
    assert.match(bleachers, /rotationY=\{Math\.PI\}/);
    assert.match(bleachers, /position=\{\[side \* \(width \/ 2 - 0\.17\)/);
    assert.equal(/boxGeometry args=\{\[0\.1, 0\.5, 0\.1\]\}/.test(bleachers), false);
  });

  it('兩側星光燈柱用 emissive 燈籠＋GlowOrb，不新增 PointLight', () => {
    assert.match(bleachers, /\{\[-1, 1\]\.map\(\(side\) => <group key=\{`post-\$\{side\}`\}/);
    assert.match(bleachers, /emissive: night \? LANTERN_GLOW : '#000000'/);
    assert.match(bleachers, /<GlowOrb position=\{\[0, B\.postHeight \+ 0\.17, 0\]\}/);
    assert.equal(/<pointLight|<spotLight/.test(bleachers), false);
    assert.match(bleachers, /dispose=\{null\}/);
  });

  it('舞台分區掛上看台與可入座長椅，場景把入座回呼接進去', () => {
    assert.match(zone, /<AudienceBleachers position=\{\[38, 0\.5, -15\.5\]\} night=\{night\} \/>/);
    assert.match(zone, /<LoveBench spotId="stage-bleacher-front" onActivate=\{onSitBench\} \/>/);
    assert.match(scene, /<LoveStageZone night=\{night\} live=\{Boolean\(livePerform\)\} onSitBench=\{activateBench\} \/>/);
    assert.match(bench, /spot\.kind === 'bleacher'/);
    assert.match(bench, /<BleacherBench position=\{\[0, 0, 0\]\} width=\{spot\.width\}/);
  });

  it('碰撞箱直接由看台資料換算，沒有殘留舊的三層長椅座標', () => {
    assert.match(collision, /import \{ LOVE_STAGE_BLEACHER \} from '\.\.\/\.\.\/\.\.\/data\/love\/stageBleachers';/);
    assert.match(collision, /halfW: LOVE_STAGE_BLEACHER\.front\.width \/ 2 \+ 0\.15/);
    assert.match(collision, /halfD: LOVE_STAGE_BLEACHER\.back\.depth \/ 2 \+ 0\.2/);
    assert.equal(collision.includes("z: -10.3, halfW: 5.4"), false);
  });

  it('新增與修改的看台檔案都在 400 行以內', () => {
    for (const path of [
      'src/components/world/love/loveStageBleachers.tsx',
      'src/components/world/love/LoveZoneMarketStage.tsx',
      'src/components/world/love/LoveBench.tsx',
      'src/components/world/love/lovePropsStage.tsx',
      'src/features/love/selectors/loveCollision.ts',
      'src/data/love/stageBleachers.ts',
      'src/data/love/benchSpots.ts',
    ]) {
      const lines = read(path).split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });
});
