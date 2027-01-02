import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { islands } from '@/data/islands';
import { TATEYAMA_BUS, TATEYAMA_SNOW_CORRIDOR, TATEYAMA_TRAILHEAD } from '@/data/world/tateyamaLayout';
import type { Island } from '../../types';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { tateyamaTrailheadParts } from '@/features/world/engine/tateyamaTrailheadParts';
import { tateyamaBusFootprint, tateyamaSnowCorridorParts } from '@/features/world/engine/tateyamaSnowParts';
import {
  tateyamaHutAssemblyAudit,
  tateyamaHutFrame,
  tateyamaHutMetrics,
  tateyamaRoofProfile,
} from '@/features/world/engine/tateyamaTrailheadPlan';
import {
  TATEYAMA_BUS_EXCLUSION_PAD,
  tateyamaSnowCorridorExclusions,
  tateyamaSnowWallHeight,
} from '@/features/world/engine/tateyamaSpawnExclusions';
import {
  insideSpawnExclusion,
  type SpawnExclusion,
} from '@/features/world/engine/npcSafeSpawn';
import { EASTER_EGG_MAX_NPCS, islandEasterEggSpawnPlan, islandSpawnExclusions } from '@/components/world/easterEggSpawnPlan';
import { islandGroundHeight, islandObstacles, islandSpawnPoint } from '@/components/world/islandLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const EPS = 1e-6;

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
    case 'circle': geometry = new THREE.CircleGeometry(args[0], args[1]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type Box = { label: string; color: string; transparent: boolean; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Box[] {
  const boxes: Box[] = [];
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

/** 沒有任何量體浮在地上、也不與其他量體相連（＝沒有浮空碎片）。 */
function floatingFragments(parts: readonly PartGroup[], groundY: number): Box[] {
  const solid = worldBoxes(parts).filter((entry) => !entry.transparent);
  return solid.filter((entry) => {
    if (entry.box.min.y <= groundY + 0.005) return false;
    return !solid.some((other) => {
      if (other === entry) return false;
      if (other.box.max.y < entry.box.min.y - 0.06) return false;
      return other.box.intersectsBox(entry.box);
    });
  });
}

const extentIsland = islands.find((island) => island.id === 'extent-island') as Island;
const corridorSpot = extentIsland.spots.find((spot) => spot.id === 'extent-spot-1')!;

describe('立山室堂山莊一體成型 ＋ 雪之大谷彩蛋 NPC 禁生成區', () => {
  it('山莊由下往上共用一個基準面：基座 −0.05～0.25、牆身 0.20～1.15、屋簷 1.00、屋脊 1.62', () => {
    const frame = tateyamaHutFrame();
    const groundY = TATEYAMA_TRAILHEAD.groundY;
    assert.ok(Math.abs(frame.baseBottomY + 0.05) < EPS, '石砌基座底部不是 −0.05');
    assert.ok(Math.abs(frame.baseTopY - 0.25) < EPS, '石砌基座頂面不是 0.25');
    assert.ok(Math.abs(frame.wallBottomY - 0.2) < EPS, '牆身底部不是 0.20');
    assert.ok(frame.wallTopY - frame.wallBottomY >= TATEYAMA_TRAILHEAD.hut.wallHeight - EPS, '牆身高度不足');
    assert.ok(frame.roofBaseY <= frame.wallTopY - 0.15 + EPS, '屋簷下緣沒有包覆牆頂 0.15');
    assert.ok(Math.abs(frame.ridgeY - 1.62) < 0.02, `屋脊高度異常（${frame.ridgeY.toFixed(3)}）`);
    assert.deepEqual(tateyamaHutAssemblyAudit(), [], '山莊組裝稽核未通過');
    assert.ok(Math.abs(frame.worldBaseBottomY - (groundY - 0.05)) < EPS);
    assert.ok(Math.abs(frame.worldWallTopY - (groundY + frame.wallTopY)) < EPS);
    // 比例：不壓扁、單層建築高寬比落在 0.55～1.15。
    const metrics = tateyamaHutMetrics();
    assert.ok(metrics.aspect >= 0.55 && metrics.aspect <= 1.15, `山莊高寬比失真（${metrics.aspect.toFixed(2)}）`);
    assert.ok(metrics.roofRatio >= 0.45, '斜屋頂太扁');
  });

  it('幾何實測：基座、牆身、屋頂層層相疊、零縫隙、零浮空', () => {
    const site = TATEYAMA_TRAILHEAD;
    const profile = tateyamaRoofProfile();
    const boxes = worldBoxes(tateyamaTrailheadParts());
    const base = boxes.find((entry) => entry.color === site.stoneColor && entry.box.max.x - entry.box.min.x > site.hut.width);
    assert.ok(base, '缺少石砌基座');
    assert.ok(Math.abs(base.box.min.y - (site.groundY - 0.05)) < 0.01, `基座底部在 ${base.box.min.y.toFixed(3)}（應為雪面 −0.05）`);
    assert.ok(Math.abs(base.box.max.y - (site.groundY + 0.25)) < 0.01, `基座頂面在 ${base.box.max.y.toFixed(3)}（應為 0.25）`);
    const wall = boxes.find((entry) => entry.color === site.wallColor);
    assert.ok(wall, '缺少牆身');
    assert.ok(wall.box.min.y < base.box.max.y - 0.04, '牆身與基座之間留有縫隙（會浮空）');
    assert.ok(wall.box.min.y > base.box.max.y - 0.1, '牆身陷進基座太深');
    assert.ok(wall.box.min.y >= site.groundY, '牆身沉進雪面');
    // 屋頂下緣必須壓在牆頂之下，山莊側面不會透空。
    const tiles = boxes.filter((entry) => entry.color === site.roofColor);
    assert.ok(tiles.length > 0, '缺少紅褐色屋瓦');
    const eaveBottom = Math.min(...tiles.map((entry) => entry.box.min.y));
    assert.ok(eaveBottom <= profile.worldWallTopY - 0.15 + 0.02, `屋簷下緣（${eaveBottom.toFixed(3)}）沒有包覆牆頂`);
    // 山牆（實心三角形）與屋瓦、牆身都有實體交疊。
    const gables = boxes.filter((entry) => entry.color === site.gableColor && entry.label.startsWith('cylinder'));
    assert.equal(gables.length, 2, '缺少前後兩片實心三角形山牆');
    for (const gable of gables) {
      assert.ok(gable.box.min.y >= profile.worldRoofBaseY - EPS, '山牆底部低於屋簷');
      assert.ok(gable.box.max.y <= profile.worldRidgeY + 0.02, '山牆穿出屋脊');
    }
    assert.deepEqual(
      floatingFragments(tateyamaTrailheadParts(), site.groundY).map((entry) => `${entry.label}/${entry.color}`),
      [],
      '山莊仍有懸空碎塊',
    );
  });

  it('觀光巴士四顆輪胎分屬前後兩軸，車身沒有任何凸出車身外的擋泥板條', () => {
    const bus = TATEYAMA_BUS;
    const parts = tateyamaSnowCorridorParts();
    const wheels = parts.find((group) => group.material.color === bus.wheelColor);
    assert.ok(wheels && wheels.poses.length === 4, '觀光巴士沒有四顆輪胎');
    const axles = new Set<string>();
    for (const pose of wheels.poses) {
      const matrix = poseMatrix(pose);
      const lateral = (matrix[12] - bus.x) * Math.cos(bus.yaw) + (matrix[14] - bus.z) * Math.sin(bus.yaw);
      const longitudinal = -(matrix[12] - bus.x) * Math.sin(bus.yaw) + (matrix[14] - bus.z) * Math.cos(bus.yaw);
      assert.ok(Math.abs(Math.abs(longitudinal) - bus.axleOffset) < 1e-9, '輪胎不在前後兩軸上（只剩中間兩顆）');
      axles.add(`${lateral > 0 ? 'R' : 'L'}${longitudinal > 0 ? 'F' : 'B'}`);
      // 輪胎內側咬進車身、外側只露出半顆輪胎厚度。
      const innerFace = Math.abs(lateral) - bus.wheelWidth / 2;
      const outerFace = Math.abs(lateral) + bus.wheelWidth / 2;
      assert.ok(bus.width / 2 - innerFace >= 0.02, '輪胎沒有嵌進車身側緣');
      assert.ok(outerFace - bus.width / 2 <= bus.wheelWidth / 2 + 1e-9, '輪胎外側露出超過半顆');
    }
    assert.equal(axles.size, 4, '四顆輪胎必須前後兩軸左右各一顆');
    assert.ok(
      Math.abs(bus.wheelEmbed - bus.wheelWidth * (1 - bus.wheelVisible)) < 1e-9,
      '輪胎咬進車身的深度與外露比例不一致',
    );
    assert.ok(bus.axleOffset > bus.wheelRadius, '前後軸距太短，輪胎會疊在一起');
  });

  it('雪壁狹縫與觀光巴士（含車頂上方）列為禁止生成區', () => {
    const zones = tateyamaSnowCorridorExclusions(corridorSpot.offset[0], corridorSpot.offset[1]);
    assert.deepEqual(zones.map((zone) => zone.label).sort(), ['sightseeing-bus', 'snow-corridor-gap']);
    const roofTop = TATEYAMA_BUS.wheelRadius + TATEYAMA_BUS.bodyHeight;
    for (const zone of zones) {
      assert.ok(zone.minY < 0, '排除區下緣沒有封到雪面以下');
      assert.ok(zone.maxY > roofTop, '排除區上緣沒有封到巴士車頂上方');
      assert.ok(zone.maxY > tateyamaSnowWallHeight(), '排除區上緣沒有封到雪壁頂端');
    }
    const busZone = zones.find((zone) => zone.label === 'sightseeing-bus')!;
    const footprint = tateyamaBusFootprint();
    assert.ok(busZone.minX <= corridorSpot.offset[0] + footprint.minX - TATEYAMA_BUS_EXCLUSION_PAD + EPS);
    assert.ok(busZone.maxX >= corridorSpot.offset[0] + footprint.maxX + TATEYAMA_BUS_EXCLUSION_PAD - EPS);
    // 巴士車頂正上方、峽谷中央一律禁止生成。
    const roofHeight = TATEYAMA_BUS.wheelRadius + TATEYAMA_BUS.bodyHeight + 0.1;
    assert.equal(insideSpawnExclusion(zones, TATEYAMA_BUS.x + corridorSpot.offset[0], TATEYAMA_BUS.z + corridorSpot.offset[1], roofHeight), true, '車頂上方仍可生成 NPC');
    assert.equal(insideSpawnExclusion(zones, corridorSpot.offset[0], corridorSpot.offset[1], 0), true, '峽谷中央仍可生成 NPC');
    // 遠離峽谷的海岸草地則不受影響。
    assert.equal(insideSpawnExclusion(zones, corridorSpot.offset[0] + 6, corridorSpot.offset[1] + 6, 0), false, '排除區範圍過大');
    assert.deepEqual(islandSpawnExclusions(extentIsland), zones, '島嶼沒有把禁生成區接進彩蛋站位計畫');
    assert.deepEqual(islandSpawnExclusions(islands.find((island) => island.id === 'adjective-island') as Island), [], '其他島嶼不該有立山黑部的排除區');
  });

  it('彩蛋 NPC 不會被生在雪壁狹縫或巴士車頂上', () => {
    const zones: SpawnExclusion[] = islandSpawnExclusions(extentIsland);
    const plan = islandEasterEggSpawnPlan(extentIsland, 1);
    assert.equal(plan.points.length, EASTER_EGG_MAX_NPCS, '立山黑部島生不出彩蛋站位');
    for (const point of plan.points) {
      assert.equal(insideSpawnExclusion(zones, point.x, point.z, point.y), false, `彩蛋角色被生在禁生成區（${point.x.toFixed(2)}, ${point.z.toFixed(2)}）`);
      assert.ok(Math.abs(point.y - islandGroundHeight(extentIsland, point.x, point.z)) < EPS, '彩蛋角色沒有貼齊地面');
      for (const obstacle of islandObstacles(extentIsland, true)) {
        const gap = Math.hypot(point.x - obstacle.x, point.z - obstacle.z);
        assert.ok(gap >= obstacle.radius + 1.2 - EPS, '彩蛋角色被壓進障礙物');
      }
    }
    // 全站其他島嶼仍然生得出兩個安全站位（排除區不會讓演算法卡死）。
    for (const island of islands) {
      assert.equal(islandEasterEggSpawnPlan(island, 1).points.length, EASTER_EGG_MAX_NPCS, `${island.id} 生不出彩蛋站位`);
    }
    // 玩家出生點仍在島上、且不在禁生成區內。
    const [spawnX, spawnZ] = islandSpawnPoint(extentIsland.radius ?? 3.5);
    assert.equal(insideSpawnExclusion(zones, spawnX, spawnZ, islandGroundHeight(extentIsland, spawnX, spawnZ)), false, '玩家出生點落在禁生成區');
  });

  it('施工單要求的檔案都在 400 行以內、engine 維持純 TS', () => {
    for (const path of [
      'src/features/world/engine/tateyamaTrailheadPlan.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
      'src/features/world/engine/tateyamaSnowParts.ts',
      'src/features/world/engine/tateyamaSpawnExclusions.ts',
      'src/features/world/engine/npcSafeSpawn.ts',
      'src/data/world/tateyamaLayout.ts',
      'src/components/world/easterEggSpawnPlan.ts',
      'src/tests/world/tateyamaSpawnExclusion.test.ts',
    ]) {
      const count = read(path).replace(/\n$/, '').split('\n').length;
      assert.ok(count <= 400, `${path} 超過 400 行（${count} 行）`);
    }
    for (const path of [
      'src/features/world/engine/tateyamaSpawnExclusions.ts',
      'src/features/world/engine/npcSafeSpawn.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|useFrame|onClick/, `${path} 必須是純 TS`);
    }
    assert.ok(TATEYAMA_SNOW_CORRIDOR.wallInnerX > 0);
  });
});
