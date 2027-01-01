import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  NPC_BODY_RADIUS,
  NPC_STEP_LIMIT,
  npcRoamStep,
  npcStepAllowed,
  pushActorOutOfCircles,
  pushCircleOutOfCircle,
  type NpcCircle,
} from '../../features/world/engine/npcCollision';
import { islands } from '../../data/islands';
import {
  ACTOR_RADIUS,
  islandGroundHeight,
  islandNpcPosition,
  resolveIslandPosition,
} from '../../components/world/islandLayout';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('玩家 ↔ NPC 實體圓形碰撞', () => {
  it('走進 NPC 身體就推到「玩家半徑 + NPC 半徑」的圓周上', () => {
    const npc: NpcCircle = { x: 0, z: 0, radius: NPC_BODY_RADIUS };
    const pushed = pushCircleOutOfCircle(0.1, 0, npc, ACTOR_RADIUS);
    assert.equal(pushed.pushed, true);
    assert.ok(Math.hypot(pushed.x, pushed.z) >= NPC_BODY_RADIUS + ACTOR_RADIUS);
    assert.ok(pushed.x > 0 && Math.abs(pushed.z) < 1e-6, '沿著碰撞法線推出，不會甩到側面');
  });

  it('沒碰到就不動，兩圓心重合時仍推得出去', () => {
    const npc: NpcCircle = { x: 0, z: 0, radius: NPC_BODY_RADIUS };
    const far = pushCircleOutOfCircle(2, 0, npc, ACTOR_RADIUS);
    assert.deepEqual(far, { x: 2, z: 0, pushed: false });
    const overlap = pushCircleOutOfCircle(0, 0, npc, ACTOR_RADIUS);
    assert.equal(overlap.pushed, true);
    assert.ok(Math.hypot(overlap.x, overlap.z) >= NPC_BODY_RADIUS + ACTOR_RADIUS);
  });

  it('被一群 NPC 夾住也一定分得開（多輪推出）', () => {
    const crowd: NpcCircle[] = [
      { x: 0, z: 0, radius: NPC_BODY_RADIUS },
      { x: 0.4, z: 0.1, radius: NPC_BODY_RADIUS },
      { x: -0.3, z: 0.35, radius: NPC_BODY_RADIUS },
      { x: 0.1, z: -0.45, radius: NPC_BODY_RADIUS },
    ];
    const pushed = pushActorOutOfCircles({ x: 0.05, z: 0.05 }, crowd, ACTOR_RADIUS);
    assert.equal(pushed.hit, true);
    for (const npc of crowd) {
      assert.ok(
        Math.hypot(pushed.x - npc.x, pushed.z - npc.z) >= npc.radius + ACTOR_RADIUS - 1e-3,
        '玩家不可能與任何一位 NPC 重疊',
      );
    }
  });

  it('島上通行解析吃得到 NPC 登記表：玩家會停在 NPC 身旁對話', () => {
    const scene = stripComments(read('src/components/world/IslandWalkScene.tsx'));
    assert.match(scene, /useIslandNpcCircles/);
    assert.match(scene, /npcCollision\.pushOut\(/);
    assert.match(scene, /circlesRef=\{npcCollision\.registry\}/);
    const registry = stripComments(read('src/components/world/npcCircles.ts'));
    assert.match(registry, /pushActorOutOfCircles/);
    assert.match(registry, /NPC_BODY_RADIUS/);
    const tourists = stripComments(read('src/components/world/tourists/TouristNpcs.tsx'));
    assert.match(tourists, /circlesRef/);
    assert.match(tourists, /NPC_BODY_RADIUS/);
  });
});

describe('路人 NPC 的地形與建築碰撞', () => {
  it('一步的高低差超過上限就當作高台邊緣，原地退回', () => {
    assert.equal(npcStepAllowed(0.56, 0.56 + NPC_STEP_LIMIT * 0.5), true);
    assert.equal(npcStepAllowed(0.56, 1.56), false);
    const result = npcRoamStep({
      from: { x: 0, z: 0, y: 1.56 },
      to: { x: 0.2, z: 0 },
      heightAt: () => 0.56,
    });
    assert.equal(result.blocked, true);
    assert.equal(result.moved, false);
    assert.deepEqual({ x: result.x, z: result.z, y: result.y }, { x: 0, z: 0, y: 1.56 });
  });

  it('建築碰撞先套用：牆面推回來的點才是路人真正站的位置', () => {
    const result = npcRoamStep({
      from: { x: 0, z: 0, y: 0.56 },
      to: { x: 1, z: 0 },
      heightAt: () => 0.56,
      resolve: () => ({ x: 0.25, z: 0 }),
    });
    assert.equal(result.blocked, false);
    assert.equal(result.moved, true);
    assert.equal(result.x, 0.25);
  });

  it('平坦廣場內自由散步，被牆完全卡住就回報沒有前進', () => {
    const free = npcRoamStep({ from: { x: 0, z: 0, y: 0.56 }, to: { x: 0.2, z: 0.1 }, heightAt: () => 0.56 });
    assert.equal(free.moved, true);
    const stuck = npcRoamStep({
      from: { x: 0, z: 0, y: 0.56 },
      to: { x: 0.2, z: 0.1 },
      heightAt: () => 0.56,
      resolve: () => ({ x: 0, z: 0 }),
    });
    assert.equal(stuck.moved, false);
    assert.equal(stuck.blocked, false);
  });

  it('真實島台：導覽人偶站在平台上不會一步走下高台', () => {
    const shrine = islands.find((island) => island.landmarkType === 'shrine-goshuin');
    assert.ok(shrine, '找不到神社島');
    const [npcX, npcZ] = islandNpcPosition(shrine.radius ?? 3.5, shrine);
    const plateauY = islandGroundHeight(shrine, 0, -1.2);
    const lawnY = islandGroundHeight(shrine, 0, 4.5);
    assert.ok(plateauY - lawnY > NPC_STEP_LIMIT, '神社島上層平台與草地要有明顯高低差');
    const step = npcRoamStep({
      from: { x: 0, z: -1.2, y: plateauY },
      to: { x: npcX, z: lawnY ? 4.5 : 4.5 },
      heightAt: (x, z) => islandGroundHeight(shrine, x, z),
      resolve: (x, z) => resolveIslandPosition(shrine, x, z, { includeSpots: true }),
    });
    assert.equal(step.blocked, true, '路人 NPC 不得從平台邊緣走下無階梯的高台');
  });

  it('路人漫遊與玩家共用同一條建築碰撞規則', () => {
    const tourists = stripComments(read('src/components/world/tourists/TouristNpcs.tsx'));
    assert.match(tourists, /npcRoamStep/);
    assert.match(tourists, /resolveIslandPosition/);
    assert.match(tourists, /heightAt: \(localX, localZ\) => islandGroundHeight/);
    const walk = stripComments(read('src/components/world/IslandWalkScene.tsx'));
    assert.match(walk, /resolveIslandPosition/);
  });
});
