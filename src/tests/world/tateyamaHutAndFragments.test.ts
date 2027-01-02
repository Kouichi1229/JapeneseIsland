import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { TATEYAMA_TRAILHEAD } from '@/data/world/tateyamaLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { closedGableRoofParts } from '@/features/world/engine/wafuRoofParts';
import { kurobeDamParts } from '@/features/world/engine/tateyamaDamParts';
import { mikurigaikeParts } from '@/features/world/engine/tateyamaLakeParts';
import { tateyamaSnowCorridorParts } from '@/features/world/engine/tateyamaSnowParts';
import { tateyamaTrailheadParts } from '@/features/world/engine/tateyamaTrailheadParts';
import {
  tateyamaHutMetrics,
  tateyamaHutSignFrame,
  tateyamaRoofInput,
  tateyamaRoofProfile,
  tateyamaRoofSnowPlacements,
  tateyamaRoofSnowPoses,
} from '@/features/world/engine/tateyamaTrailheadPlan';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const EPS = 1e-6;
/** 屋瓦與地表的接觸容差：低於此高度的量體一律視為「貼地」（車道線、水面、浪花圈）。 */
const GROUNDED_Y = 0.16;
const SUPPORT_TOLERANCE = 0.06;
const TOUCH_TOLERANCE = 0.03;

const geometries = new Map<string, THREE.BufferGeometry>();

function geometryFor(key: string): THREE.BufferGeometry | null {
  const cached = geometries.get(key);
  if (cached) return cached;
  const [type, ...raw] = key.split('|');
  const args = raw.map(Number);
  let geometry: THREE.BufferGeometry;
  switch (type) {
    case 'box': geometry = new THREE.BoxGeometry(args[0], args[1], args[2]); break;
    case 'cylinder': geometry = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]); break;
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'dodecahedron': geometry = new THREE.DodecahedronGeometry(args[0], args[1] ?? 0); break;
    case 'icosahedron': geometry = new THREE.IcosahedronGeometry(args[0], args[1] ?? 0); break;
    case 'circle': geometry = new THREE.CircleGeometry(args[0], args[1]); break;
    case 'plane': geometry = new THREE.PlaneGeometry(args[0], args[1]); break;
    case 'torus': geometry = new THREE.TorusGeometry(args[0], args[1], args[2], args[3]); break;
    case 'torusArc': geometry = new THREE.TorusGeometry(args[0], args[1], args[2], args[3], args[4]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type WorldBox = { label: string; color: string; transparent: boolean; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): WorldBox[] {
  const boxes: WorldBox[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (!box) continue;
      boxes.push({
        label: group.geometry,
        color: group.material.color,
        transparent: Boolean(group.material.transparent),
        box,
      });
    }
  }
  return boxes;
}

/**
 * 無重力碎塊稽核：離地的量體必須和另一個實體量體「黏在一起」，
 * 完全沒有任何實體接觸的孤立量體就是懸空碎塊。
 * 透明量體（彩虹光帶、水柱水霧）是光學特效，不列入實體檢查。
 */
function floatingFragments(parts: readonly PartGroup[]): WorldBox[] {
  const solid = worldBoxes(parts).filter((entry) => !entry.transparent);
  return solid.filter((entry) => {
    if (entry.box.min.y <= GROUNDED_Y) return false;
    return !solid.some((other) => {
      if (other === entry) return false;
      if (other.box.max.y < entry.box.min.y - SUPPORT_TOLERANCE) return false;
      return other.box.intersectsBox(entry.box);
    });
  });
}

/** 世界矩陣的三軸長度（＝實際縮放）。 */
function matrixScale(matrix: readonly number[]): [number, number, number] {
  return [
    Math.hypot(matrix[0], matrix[1], matrix[2]),
    Math.hypot(matrix[4], matrix[5], matrix[6]),
    Math.hypot(matrix[8], matrix[9], matrix[10]),
  ];
}

/** 從世界矩陣取出「長軸」的仰角（＝量體相對水平面的傾角）。 */
function longAxisTilt(matrix: readonly number[]): number {
  return Math.atan2(matrix[1], Math.hypot(matrix[0], matrix[2]));
}

describe('立山黑部・島心「立山室堂山莊」與全場景零漂浮碎片', () => {
  it('屋瓦殘雪與左右斜瓦面完全平行（不再出現斜插出屋頂的白棍）', () => {
    const profile = tateyamaRoofProfile();
    const snow = tateyamaRoofSnowPlacements();
    assert.equal(snow.length, 2, '屋瓦殘雪必須左右各一片');
    // 斜瓦板的傾角直接取自 `closedGableRoofParts` 實算的斜板姿態。
    const thickness = tateyamaRoofInput().thickness;
    const tiles = closedGableRoofParts(tateyamaRoofInput())
      .filter((group) => group.geometry.startsWith('box')
        && group.poses.length === 2
        && Number(group.geometry.split('|')[2]) === thickness
        && group.poses.every((pose) => Boolean(pose.rotation)))
      .flatMap((group) => group.poses.map((pose) => ({
        x: (pose.position as readonly number[])[0],
        tilt: ((pose.rotation ?? [0, 0, 0]) as readonly number[])[2],
      })));
    assert.equal(tiles.length, 2, '找不到左右斜瓦板');
    const left = tiles.find((tile) => tile.x < 0)!;
    const right = tiles.find((tile) => tile.x > 0)!;

    for (const slab of snow) {
      const tile = slab.side < 0 ? left : right;
      // 斜瓦板的旋轉就是 ±slope；殘雪的傾角必須完全相同（不是反向、也不是垂直）。
      assert.ok(Math.abs(slab.rotationZ - tile.tilt) < EPS, `殘雪傾角與斜瓦面相反（${slab.rotationZ.toFixed(3)} vs ${tile.tilt.toFixed(3)}）`);
      assert.ok(Math.abs(Math.abs(slab.rotationZ) - profile.slope) < EPS, '殘雪傾角沒有貼合斜屋頂');
      assert.ok(Math.abs(slab.rotationZ) < Math.PI / 3, '殘雪變成豎立的白色斜棍');
    }
    // 世界矩陣的長軸仰角同樣必須等於斜瓦面傾角（左右各一次）。
    const poses = tateyamaRoofSnowPoses();
    assert.equal(poses.length, 2);
    const tilts = poses.map((pose) => longAxisTilt(pose.matrix as readonly number[])).sort((a, b) => a - b);
    assert.ok(Math.abs(tilts[0] + profile.slope) < 1e-5, `左坡殘雪仰角錯誤（${tilts[0].toFixed(4)}）`);
    assert.ok(Math.abs(tilts[1] - profile.slope) < 1e-5, `右坡殘雪仰角錯誤（${tilts[1].toFixed(4)}）`);
  });

  it('殘雪平鋪貼在瓦面上、略內縮於屋簷，不浮空也不穿出屋頂', () => {
    const profile = tateyamaRoofProfile();
    const hut = TATEYAMA_TRAILHEAD.hut;
    const snow = TATEYAMA_TRAILHEAD.snow;
    const sin = Math.sin(profile.slope);
    const cos = Math.cos(profile.slope);
    const normalOffset = (hut.tileThickness + snow.thickness) / 2;
    for (const slab of tateyamaRoofSnowPlacements()) {
      // 殘雪中心到斜瓦面（通過斜瓦板中心、法向量 (-side·sinθ, cosθ)）的距離。
      const dx = slab.localX - slab.side * profile.slabCenterX;
      const dy = slab.localY - profile.slabCenterY;
      const distance = dx * (-slab.side * sin) + dy * cos;
      assert.ok(Math.abs(distance - normalOffset) < EPS, '殘雪沒有貼著瓦面鋪');
      // 殘雪底面正好落在瓦面上（半個瓦厚 ＋ 半個雪厚）。
      assert.ok(distance - snow.thickness / 2 >= hut.tileThickness / 2 - EPS, '殘雪陷進瓦片裡');
      // 外緣內縮：殘雪外端不得超出屋簷最外緣。
      const outerEdge = Math.abs(slab.localX) + (slab.length / 2) * cos;
      assert.ok(outerEdge <= profile.eaveTipX - 0.02, `殘雪超出屋簷（${outerEdge.toFixed(3)} > ${profile.eaveTipX.toFixed(3)}）`);
      // 前後也留出內縮，雪層不會從山牆兩側露出來。
      assert.ok(slab.depth <= profile.roofDepth - 0.1, '殘雪深度超出屋簷前後');
      assert.ok(slab.depth > profile.roofDepth * 0.8, '殘雪覆蓋面積太小，屋頂看起來沒有積雪');
    }
  });

  it('島心地標接上室堂山莊：WorldLandmarks 不再有白方塊與懸空灰薄板', () => {
    const worldLandmarks = read('src/components/world/scenes/WorldLandmarks.tsx');
    assert.doesNotMatch(worldLandmarks, /case 'snow-corridor': return <group>[\s\S]{0,600}boxGeometry/, '舊的抽象方塊地標必須拆除');
    assert.match(worldLandmarks, /case 'snow-corridor':[\s\S]{0,320}<TateyamaTrailheadLandmark/);
    const landmark = read('src/components/world/scenes/landmarks/tateyama.tsx');
    assert.match(landmark, /tateyamaTrailheadParts\(\{ night \}\)/, '地標沒有渲染室堂山莊幾何');
    assert.match(landmark, /<TateyamaHutBoard \/>/, '地標缺少正面看板牌面');
  });

  it('山莊重塑為室堂山莊：石砌基座＋暖白外牆＋紅褐切妻屋頂＋封閉山牆＋木框窗', () => {
    const parts = tateyamaTrailheadParts();
    const colors = new Set(parts.map((group) => group.material.color));
    for (const color of [
      TATEYAMA_TRAILHEAD.stoneColor,
      TATEYAMA_TRAILHEAD.wallColor,
      TATEYAMA_TRAILHEAD.roofColor,
      TATEYAMA_TRAILHEAD.gableColor,
      TATEYAMA_TRAILHEAD.windowColor,
      TATEYAMA_TRAILHEAD.snowColor,
    ]) {
      assert.ok(colors.has(color), `山莊缺少 ${color} 量體`);
    }
    // 紅褐色屋頂（R > G > B），不是灰鐵皮。
    const roof = TATEYAMA_TRAILHEAD.roofColor.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((index) => parseInt(roof.slice(index, index + 2), 16));
    assert.ok(r > g && g > b, '屋瓦不是紅褐色');
    // 封閉三角形山牆：三稜柱山牆左右各一，且高度與屋頂同高。
    const gables = parts.filter((group) => group.geometry === 'cylinder|1|1|1|3');
    assert.ok(gables.length === 1 && gables[0].poses.length === 2, '山莊缺少前後封閉山牆');
    // 三稜柱山牆的高度存在 Z 軸（三角形立在 XY 平面），實際高度＝scale.z × 1.5。
    const gableScale = matrixScale(poseMatrix(gables[0].poses[0]));
    assert.ok(gableScale[2] * 1.5 >= TATEYAMA_TRAILHEAD.hut.roofHeight * 0.9, '山牆沒有填滿屋頂三角形');
    // 溼壁比例：牆身與斜屋頂都不被壓扁。
    const metrics = tateyamaHutMetrics();
    assert.ok(metrics.wallRatio >= 0.55, '山莊牆身被壓扁');
    assert.ok(metrics.roofRatio >= 0.5, '山莊斜屋頂太扁');
    assert.ok(metrics.aspect >= 0.55 && metrics.aspect <= 1.15, '山莊整體比例失真');
    // 石砌基座比牆體寬，牆體確實站在基座上。
    const base = parts.find((group) => group.material.color === TATEYAMA_TRAILHEAD.stoneColor);
    assert.ok(base, '缺少石砌基座');
    const baseScale = matrixScale(poseMatrix(base.poses[0]));
    assert.ok(baseScale[0] > TATEYAMA_TRAILHEAD.hut.width && baseScale[2] > TATEYAMA_TRAILHEAD.hut.depth, '石砌基座沒有比牆體寬');
    // 全部量體都貼地或互相支撐（沒有任何飄浮）。廣場邊緣的乾砌石塊本來就半埋進地裡，
    // 只容許這層 0.09 的埋深，其餘量體不得沉到地面以下。
    for (const entry of worldBoxes(parts)) {
      assert.ok(entry.box.min.y >= -0.09, `${entry.label} 沉到地面以下（${entry.box.min.y.toFixed(3)}）`);
    }
  });

  it('室堂山莊整體抬升到雪面：門框、窗戶與一樓牆身完整露出、基座仍微微入地', () => {
    const site = TATEYAMA_TRAILHEAD;
    const hut = site.hut;
    const profile = tateyamaRoofProfile();
    const parts = tateyamaTrailheadParts();
    assert.ok(site.groundY > 0.5, '山莊沒有抬到島面高度');
    assert.equal(profile.groundY, site.groundY, '屋頂剖面沒有跟著雪面抬升');
    const boxes = worldBoxes(parts);
    // 石砌基座：底部微微深入雪面（0～0.1），頂面在雪面之上 → 不是浮空也不會半身陷雪。
    const base = boxes.find((entry) => entry.color === site.stoneColor && entry.box.max.x - entry.box.min.x > hut.width);
    assert.ok(base, '缺少石砌基座');
    assert.ok(base.box.min.y <= site.groundY - 0.004, '基座底部浮在雪面上');
    assert.ok(base.box.min.y >= site.groundY - 0.1, '基座埋進雪裡太深');
    // 牆身、窗戶與看板全部在雪面之上。
    const walls = boxes.filter((entry) => entry.color === site.wallColor);
    assert.ok(walls.length > 0, '缺少牆身');
    for (const wall of walls) {
      assert.ok(wall.box.min.y >= site.groundY - 0.01, `牆身沉進雪裡（${wall.box.min.y.toFixed(3)}）`);
    }
    for (const window of boxes.filter((entry) => entry.color === site.windowColor)) {
      assert.ok(window.box.min.y >= site.groundY + 0.2, '窗戶被雪埋住');
    }
    const sign = tateyamaHutSignFrame();
    // 看板的兩根立柱：柱腳正好踩在雪面上（不是插在半空、也不是沉進雪裡）。
    const posts = boxes.filter((entry) => entry.color === site.woodColor
      && Math.abs(entry.box.min.y - sign.baseY) < 0.02);
    assert.ok(posts.length >= 2, `看板立柱沒有踩在雪面上（${posts.length} 根）`);
    // 量測高度不含地面偏移（避免抬升後把牆身比例算壞）。
    const metrics = tateyamaHutMetrics();
    assert.ok(metrics.totalHeight <= hut.baseHeight + hut.wallHeight + hut.roofHeight + 0.2, '山莊高度被地面偏移污染');
  });

  it('正面看板在門口旁，支柱頂端嚴格止於牌框下緣、不貫穿牌面', () => {
    const hut = TATEYAMA_TRAILHEAD.hut;
    const sign = tateyamaHutSignFrame();
    // 看板在正面（＋Z 一側）而不是屋頂上方，也不是斜插進屋瓦。
    const localZ = sign.z - hut.z;
    const localX = sign.x - hut.x;
    assert.ok(localZ > hut.depth / 2, '看板沒有立在正面門口旁');
    assert.ok(Math.abs(localX) > hut.width * 0.2, '看板擋住門口');
    assert.ok(Math.abs(localX) < hut.width / 2 + 0.5, '看板離門口太遠');
    // 柱頂＝牌框下緣（容差 2mm），木柱不會穿出牌面。
    const postTop = sign.postHeight;
    assert.ok(postTop <= sign.boardBottomY + 0.02, '看板支柱頂端穿出牌框下緣');
    assert.ok(postTop >= sign.boardBottomY - 0.02, '看板支柱沒有頂到牌框下緣（牌面懸空）');
    assert.ok(sign.boardWidth > sign.postSpan, '看板比兩根柱子還窄');
    assert.ok(sign.boardBottomY > sign.postSize, '看板太低，支柱被牌面吃掉');
  });

  it('全場景零漂浮碎塊：沒有任何 minY > 0 的無重力三角錐殘留', () => {
    const scenes: Array<[string, PartGroup[]]> = [
      ['雪之大谷', tateyamaSnowCorridorParts()],
      ['黑部水壩', kurobeDamParts()],
      ['室堂平', mikurigaikeParts()],
      ['立山室堂山莊', tateyamaTrailheadParts()],
    ];
    for (const [label, parts] of scenes) {
      const orphans = floatingFragments(parts);
      assert.deepEqual(
        orphans.map((entry) => `${entry.label}/${entry.color}@${entry.box.min.y.toFixed(2)}`),
        [],
        `${label} 仍有懸空碎塊`,
      );
    }
  });

  it('高空不再有灰色三角錐碎片：場景已移除灰錐造型的遠景鳥群', () => {
    for (const path of [
      'src/components/world/WorldScene.tsx',
      'src/components/world/IslandWalkScene.tsx',
      'src/components/world/CanalIslandWalkScene.tsx',
    ]) {
      assert.doesNotMatch(read(path), /<Birds\s*\/>/, `${path} 仍渲染灰色三角錐鳥群`);
    }
    const environment = read('src/components/world/scenes/WorldEnvironment.tsx');
    assert.doesNotMatch(environment, /export function Birds/, '灰色三角錐鳥群幾何沒有刪除');
    assert.doesNotMatch(environment, /coneGeometry args=\{\[0\.08, 0\.34, 4\]\}/, '灰色三角錐碎片仍在');
  });

  it('新增／修改的檔案都在 400 行以內，engine 維持純 TS', () => {
    for (const path of [
      'src/features/world/engine/tateyamaTrailheadPlan.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
      'src/features/world/engine/tateyamaDamParts.ts',
      'src/data/world/tateyamaLayout.ts',
      'src/components/world/districts/tateyamaSign.tsx',
      'src/components/world/scenes/landmarks/tateyama.tsx',
      'src/tests/world/tateyamaHutAndFragments.test.ts',
    ]) {
      assert.ok(read(path).replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
    }
    for (const path of [
      'src/features/world/engine/tateyamaTrailheadPlan.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|onClick|useFrame/, `${path} 必須是純 TS`);
    }
  });
});
