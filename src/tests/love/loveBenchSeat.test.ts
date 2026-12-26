import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_BENCH_SPOTS, LOVE_BENCH_SPOT_BY_ID } from '@/data/love/benchSpots';
import { LOVE_STAGE_BLEACHER } from '@/data/love/stageBleachers';
import {
  LOVE_BENCH_SEAT_CLEARANCE,
  LOVE_BENCH_SEAT_FORWARD,
  LOVE_BENCH_SEAT_TOP,
  LOVE_CHIBI_HIP_HEIGHT,
  LOVE_CHIBI_SIT_DROP,
  loveBenchSeat,
  loveBenchSeatY,
} from '@/features/love/engine/loveBench';
import { getLoveGroundHeight } from '@/components/world/love/loveLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const ZONE_FILES = [
  'src/components/world/love/LoveZoneDockCoast.tsx',
  'src/components/world/love/LoveZoneMarketStage.tsx',
  'src/components/world/love/LoveZoneShrine.tsx',
];

describe('長椅入座座標：髖部剛好落在椅面，不浮空也不穿椅背', () => {
  it('每張長椅的 ID 唯一，且涵蓋五個分區（含星光舞台看台）', () => {
    assert.equal(LOVE_BENCH_SPOT_BY_ID.size, LOVE_BENCH_SPOTS.length);
    const zones = new Set(LOVE_BENCH_SPOTS.map((spot) => spot.zone));
    assert.deepEqual([...zones].sort(), ['coast', 'dock', 'market', 'shrine', 'stage']);
    const bleacher = LOVE_BENCH_SPOTS.filter((spot) => spot.kind === 'bleacher');
    assert.deepEqual(bleacher.map((spot) => spot.id), ['stage-bleacher-front']);
    assert.equal(bleacher[0].zone, 'stage');
    assert.ok((bleacher[0].width ?? 0) > 8, '看台長椅應為橫向長椅');
  });

  it('髖部略高於座面，大腿前伸後剛好貼在椅板上', () => {
    for (const spot of LOVE_BENCH_SPOTS) {
      const seat = loveBenchSeat(spot);
      const hipY = seat.y + LOVE_CHIBI_HIP_HEIGHT - LOVE_CHIBI_SIT_DROP;
      assert.ok(
        Math.abs(hipY - loveBenchSeatY(spot)) < 1e-9,
        `${spot.id} 的髖部 ${hipY} 與座面 ${loveBenchSeatY(spot)} 不合`,
      );
      const seatTop = spot.baseY + LOVE_BENCH_SEAT_TOP[spot.kind];
      assert.ok(hipY > seatTop, `${spot.id} 的髖部陷進椅板`);
      assert.ok(Math.abs(hipY - seatTop - LOVE_BENCH_SEAT_CLEARANCE) < 1e-9);
    }
  });

  it('角色往前坐一點，並面向長椅正面（椅背 -Z、正面 +Z）', () => {
    for (const spot of LOVE_BENCH_SPOTS) {
      const seat = loveBenchSeat(spot);
      assert.equal(seat.yaw, spot.rotation);
      assert.ok(Math.abs(seat.x - (spot.x + Math.sin(spot.rotation) * LOVE_BENCH_SEAT_FORWARD)) < 1e-9);
      assert.ok(Math.abs(seat.z - (spot.z + Math.cos(spot.rotation) * LOVE_BENCH_SEAT_FORWARD)) < 1e-9);
    }
  });

  it('長椅座標貼合各分區地面高度（看台長椅落在台面上）', () => {
    for (const spot of LOVE_BENCH_SPOTS) {
      const ground = getLoveGroundHeight(spot.x, spot.z);
      // 看台第一排長椅立在貼地低台的台面（0.34m）上，不是舞台鋪面。
      const expected = spot.kind === 'bleacher' ? ground + LOVE_STAGE_BLEACHER.front.top : ground;
      assert.ok(
        Math.abs(expected - spot.baseY) < 0.05,
        `${spot.id} 的 baseY=${spot.baseY} 與地形高度不合`,
      );
    }
  });

  it('看台長椅座面與 loveStageBleachers 的 BleacherBench 幾何一致', () => {
    const bleachers = read('src/components/world/love/loveStageBleachers.tsx');
    assert.match(bleachers, /position=\{\[0, seat - 0\.06, 0\]\}/);
    assert.match(bleachers, /<boxGeometry args=\{\[width, 0\.12, 0\.58\]\} \/>/);
    assert.equal(LOVE_BENCH_SEAT_TOP.bleacher, 0.46 + 0.06);
  });

  it('座面高度與 lovePropsCore 的 Bench／ArcBench 幾何一致', () => {
    const props = read('src/components/world/love/lovePropsCore.tsx');
    assert.match(props, /position=\{\[0, 0\.46, 0\]\} castShadow><boxGeometry args=\{\[1\.9, 0\.12, 0\.52\]\}/);
    assert.match(props, /position=\{\[0, 0\.44, z\]\}/);
    assert.equal(LOVE_BENCH_SEAT_TOP.bench, 0.46 + 0.06);
    assert.equal(LOVE_BENCH_SEAT_TOP.arc, 0.44 + 0.03);
  });
});

describe('坐姿由獨立幾何部件旋轉呈現', () => {
  it('站起與坐下共用 pose="sit"：大腿前轉 90°、膝蓋再彎折 90°、手臂前傾 0.35', () => {
    const model = read('src/components/world/CharacterModel.tsx');
    const body = read('src/components/world/character/ChibiBody.tsx');
    assert.match(body, /targetX = -Math\.PI \/ 2;/);
    assert.match(body, /targetZ = limb\.side \* 0\.05;/);
    assert.match(body, /kneeTargetX = Math\.PI \/ 2;/);
    assert.match(body, /limb\.knee\.rotation\.x/);
    assert.match(body, /targetX = -0\.35;/);
    assert.match(model, /const targetY = \(pose === 'sit' \? -0\.3 : 0\)/);
  });

  it('玩家小人偶在入座時套用坐姿並固定面向長椅前方', () => {
    const actor = read('src/components/world/love/LovePlayerActor.tsx');
    assert.match(actor, /pose=\{sitting \? 'sit' : 'none'\}/);
    assert.match(actor, /moving\.current \|\| cutsceneFacing \|\| sitting \|\| forcedFacing/);
    assert.match(actor, /facingOverride/);
  });

  it('方向鍵／WASD／點擊地面都會先起身（walker 監聽 onStandUp）', () => {
    const walker = read('src/components/world/love/useLoveWalker.ts');
    assert.match(walker, /if \(sitting\) \{/);
    assert.match(walker, /onStandUp\?\.\(\);/);
    const scene = read('src/components/world/love/LoveIslandScene.tsx');
    assert.match(scene, /sitting: Boolean\(sittingSpot\)/);
    assert.match(scene, /onStandUp: standUp/);
    assert.match(scene, /sitting=\{Boolean\(sittingSpot\)\}/);
  });
});

describe('場景長椅全部走 LoveBench 互動元件', () => {
  it('三個分區都掛上 LoveBench，且沒有殘留不可互動的舊長椅', () => {
    for (const file of ZONE_FILES) {
      const source = read(file);
      assert.match(source, /LoveBench/, `${file} 沒有使用 LoveBench`);
      assert.doesNotMatch(source, /<Bench position=/, `${file} 仍殘留不可互動的舊長椅`);
    }
    const dock = read(ZONE_FILES[0]);
    assert.match(dock, /dock-bench-\$\{index\}/);
    assert.match(dock, /spotId="coast-bench"/);
    const market = read(ZONE_FILES[1]);
    assert.match(market, /spotId="market-bench-1"/);
    assert.match(market, /spotId="market-bench-2"/);
    const shrine = read(ZONE_FILES[2]);
    assert.match(shrine, /spotId="shrine-bench-1"/);
    assert.match(shrine, /spotId="shrine-bench-2"/);
  });

  it('入座與起身提示使用原創 SVG 圖標，且文字沒有 emoji', () => {
    const targets = read('src/components/world/love/useLoveInteractTargets.ts');
    assert.match(targets, /bench: t\('坐下休息'\)/);
    assert.match(targets, /ema: t\('繪馬祈願'\)/);
    const scene = read('src/components/world/love/LoveIslandScene.tsx');
    assert.match(scene, /t\('起身離開'\)/);
    const chrome = read('src/components/world/love/LoveIslandChrome.tsx');
    assert.match(chrome, /<LoveSitBenchIcon size=\{17\} \/>/);
    assert.match(chrome, /<LoveStandIcon size=\{17\} \/>/);
    assert.match(chrome, /<LoveEmaIcon size=\{17\} \/>/);
    const icons = read('src/components/world/love/LoveInteractionIcons.tsx');
    assert.match(icons, /<svg/);
    assert.doesNotMatch(icons, /\p{Extended_Pictographic}/u, '圖標檔不應含有 emoji');
    for (const label of ['坐下休息', '起身離開', '繪馬祈願']) {
      assert.doesNotMatch(label, /\p{Extended_Pictographic}/u);
    }
  });
});
