import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findNearest, walkDistance, type WalkTarget } from '@/features/world/engine/walkSurface';
import { OKINAWA_SANDBOX_RADIUS, OKINAWA_WALK_SURFACE, resolveOkinawaWalk } from '@/features/okinawa/engine/okinawaWalkSurface';
import { LOVE_WALK_SURFACE } from '@/features/love/engine/loveWalkSurface';
import { getLoveGroundHeight } from '@/features/love/selectors/loveTerrainHeights';

describe('findNearest 共用感應判定', () => {
  it('空清單回傳 null', () => {
    assert.equal(findNearest({ x: 0, z: 0 }, []), null);
  });

  it('剛好落在感應半徑邊界上不算進入範圍（嚴格小於）', () => {
    const target: WalkTarget = { id: 'npc', x: 3, z: 4, radius: 5 };
    assert.equal(walkDistance(0, 0, 3, 4), 5);
    assert.equal(findNearest({ x: 0, z: 0 }, [target]), null);
    const justInside: WalkTarget = { id: 'npc', x: 3, z: 4, radius: 5.0001 };
    assert.equal(findNearest({ x: 0, z: 0 }, [justInside])?.id, 'npc');
  });

  it('多個目標同時在範圍內時取最近者', () => {
    const targets: WalkTarget[] = [
      { id: 'far', x: 0, z: 4.5, radius: 6 },
      { id: 'near', x: 0, z: 1.2, radius: 6 },
      { id: 'middle', x: 2, z: 0, radius: 6 },
    ];
    assert.equal(findNearest({ x: 0, z: 0 }, targets)?.id, 'near');
  });

  it('只挑在感應半徑內的目標，範圍外不列候選', () => {
    const targets: WalkTarget[] = [
      { id: 'tiny-radius', x: 0, z: 1, radius: 0.5 },
      { id: 'in-range', x: 0, z: 3, radius: 3.5 },
    ];
    assert.equal(findNearest({ x: 0, z: 0 }, targets)?.id, 'in-range');
  });

  it('同距離時保留清單中先出現的目標，與各島原本的掃描順序一致', () => {
    const targets: WalkTarget[] = [
      { id: 'first', x: 0, z: 2, radius: 5 },
      { id: 'second', x: 0, z: -2, radius: 5 },
    ];
    assert.equal(findNearest({ x: 0, z: 0 }, targets)?.id, 'first');
    assert.equal(findNearest({ x: 0, z: 0 }, [...targets].reverse())?.id, 'second');
  });

  it('各目標可用自己的感應半徑（戀愛島 NPC 2.9m、漂流瓶 2.2m）', () => {
    const targets: WalkTarget[] = [
      { id: 'npc', x: 0, z: 2.5, radius: 2.9 },
      { id: 'bottle', x: 0, z: 1.0, radius: 2.2 },
    ];
    assert.equal(findNearest({ x: 0, z: 0 }, targets)?.id, 'bottle');
    assert.equal(findNearest({ x: 0, z: 2.4 }, targets)?.id, 'npc');
  });
});

describe('各島 WalkSurface 實作', () => {
  it('沖繩島是固定高度的平面沙盒，圓形邊界把座標投影回圓周', () => {
    assert.equal(OKINAWA_WALK_SURFACE.heightAt(3, -4), 0);
    assert.deepEqual(resolveOkinawaWalk(0, 0, 3, 4), { x: 3, z: 4 });
    const clamped = resolveOkinawaWalk(0, 0, 0, 20);
    assert.equal(clamped.x, 0);
    assert.equal(Number(clamped.z.toFixed(6)), OKINAWA_SANDBOX_RADIUS);
    const diagonal = resolveOkinawaWalk(0, 0, 30, 40);
    assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - OKINAWA_SANDBOX_RADIUS) < 1e-9);
    assert.ok(diagonal.x > 0 && diagonal.z > 0);
  });

  it('戀愛島地形資料沒有被合併進共用介面，仍各自回傳自己的高度', () => {
    assert.equal(LOVE_WALK_SURFACE.heightAt(0, 48), getLoveGroundHeight(0, 48));
    assert.ok(LOVE_WALK_SURFACE.heightAt(0, -32) > 5.9);
    assert.equal(OKINAWA_WALK_SURFACE.heightAt(0, -32), 0);
  });
});
