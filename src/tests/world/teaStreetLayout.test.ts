import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MACHIYA_ROW,
  REVETMENT,
  TEA_STREET,
  TEA_STREET_CAMERA_VIEWS,
  TEA_STREET_RETURN_PORTAL,
  TEA_STREET_SPAWN,
  TEA_STREET_STATIONS,
  TEA_STREET_TREES,
  boxesIntersect,
  clampTeaStreet,
  parseTeaStreetCameraView,
  plantBox,
  plantBuildingIntersections,
  plantsInWalkCorridor,
  resolveTeaStreetPosition,
  teaStreetCameraSetup,
} from '@/features/world/engine/teaStreetLayout';

describe('金澤茶屋街沙盒布局', () => {
  it('街道長 50m、寬 5m，町家屋深 6m、屋脊 7m 釘死', () => {
    assert.equal(TEA_STREET.length, 50);
    assert.equal(TEA_STREET.width, 5);
    assert.equal(MACHIYA_ROW.depth, 6);
    assert.equal(MACHIYA_ROW.ridgeHeight, 7);
    assert.ok(Math.abs((MACHIYA_ROW.backX - MACHIYA_ROW.facadeX) - MACHIYA_ROW.depth) < 1e-9);
  });

  it('右側町家與左側護岸分別位在 X=+2.2 與 X=-2.2', () => {
    assert.equal(MACHIYA_ROW.facadeX, 2.2);
    assert.equal(REVETMENT.innerX, -2.2);
    assert.equal(REVETMENT.topY, 0.95);
  });

  it('五個站點位置固定，依序為 +12、+4、-4、-12、-18', () => {
    assert.deepEqual(TEA_STREET_STATIONS.map((station) => station.z), [12, 4, -4, -12, -18]);
    assert.deepEqual(TEA_STREET_STATIONS.map((station) => station.id), ['wagashi', 'tea-house', 'inn', 'meeting', 'board']);
    for (const station of TEA_STREET_STATIONS) {
      assert.ok(station.nameZh.length > 0);
      assert.ok(station.nameEn.length > 0);
      assert.ok(station.nameJa.length > 0);
      assert.ok(station.nameRomaji.length > 0);
    }
  });

  it('植物碰撞盒與所有建築量體交集為 0（自動掃描）', () => {
    assert.deepEqual(plantBuildingIntersections(), []);
  });

  it('街道走廊與兩側 0.5m 內沒有植物', () => {
    assert.deepEqual(plantsInWalkCorridor(), []);
    for (const tree of TEA_STREET_TREES) {
      assert.ok(plantBox(tree).maxX <= TEA_STREET.walkMinX - 1.15);
    }
  });

  it('玩家位置一律夾回石板走廊，不會走進排水溝或護岸', () => {
    const points: [number, number][] = [[0, 0], [9, 0], [-9, 0], [0, 99], [0, -99], [5, -40]];
    for (const [x, z] of points) {
      const [nextX, nextZ] = clampTeaStreet(x, z);
      assert.ok(nextX >= TEA_STREET.walkMinX && nextX <= TEA_STREET.walkMaxX);
      assert.ok(nextZ >= TEA_STREET.walkMinZ && nextZ <= TEA_STREET.walkMaxZ);
    }
    const [px, pz] = resolveTeaStreetPosition(-1.4, -17.9);
    const board = Math.hypot(px + 1.55, pz + 18);
    assert.ok(board > 0.49, '河岸佈告板碰撞應把玩家推出');
    const [wx, wz] = resolveTeaStreetPosition(2.05, 12);
    assert.deepEqual([wx, wz], [1.85, 12], '街上已無店面擺設，只有走廊邊界');
  });

  it('出生點與返回點都在可行走範圍內，且返回點在出生點後方', () => {
    for (const [x, z] of [TEA_STREET_SPAWN, TEA_STREET_RETURN_PORTAL]) {
      assert.ok(x >= TEA_STREET.walkMinX && x <= TEA_STREET.walkMaxX);
      assert.ok(z >= TEA_STREET.walkMinZ && z <= TEA_STREET.walkMaxZ);
    }
    assert.ok(TEA_STREET_RETURN_PORTAL[1] > TEA_STREET_SPAWN[1]);
  });

  it('街景與店面室內截圖機位都存在，俯視機位高於整條街', () => {
    assert.deepEqual(TEA_STREET_CAMERA_VIEWS, [
      'panorama', 'facade', 'station1', 'station2', 'station3', 'station4', 'station5', 'backdrop', 'top',
      'shop1', 'shop2', 'shop3', 'shop4',
    ]);
    for (const view of TEA_STREET_CAMERA_VIEWS) {
      const setup = teaStreetCameraSetup(view);
      assert.equal(setup.position.length, 3);
      assert.equal(setup.target.length, 3);
      assert.ok(setup.position.every(Number.isFinite));
      assert.ok(setup.target.every(Number.isFinite));
    }
    assert.ok(teaStreetCameraSetup('top').position[1] > TEA_STREET.length);
    assert.equal(parseTeaStreetCameraView('station5'), 'station5');
    assert.equal(parseTeaStreetCameraView('shop5'), null, '第五站沒有室內機位');
    assert.equal(parseTeaStreetCameraView('bridge'), null, '縮小版白橋機位已移除');
    assert.equal(parseTeaStreetCameraView('nope'), null);
  });

  it('矩形交集判定只在真正重疊時成立，貼邊不算交集', () => {
    const a = { minX: 0, maxX: 1, minZ: 0, maxZ: 1 };
    assert.equal(boxesIntersect(a, { minX: 1, maxX: 2, minZ: 0, maxZ: 1 }), false);
    assert.equal(boxesIntersect(a, { minX: 0.5, maxX: 2, minZ: 0.5, maxZ: 2 }), true);
  });
});
