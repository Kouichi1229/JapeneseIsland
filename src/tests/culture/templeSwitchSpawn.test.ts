import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  TEMPLE_ENTRANCE_CAMERA,
  TEMPLE_SPAWN_FACING,
  normalizeTempleAngle,
  templeEntranceView,
  templeSpawnPose,
} from '../../features/culture/temple/engine/templeEntranceView';
import {
  TEMPLE_SPAWN,
  templeIslandHeightAt,
  templeIslandWalkable,
} from '../../features/culture/temple/engine/templeIslandWalk';
import { TEMPLE_RESIDENT_NPCS } from '../../features/culture/temple/engine/templeResidentNpcs';
import { NPC_BODY_RADIUS } from '../../features/world/engine/npcCollision';
import { TEMPLE_NOKYOSHO } from '../../data/culture/templeIsland';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('換古剎就回到入口山門起點', () => {
  it('登島起點姿勢固定在山門前的石板參道口，面向參道', () => {
    const pose = templeSpawnPose();
    assert.equal(pose.x, TEMPLE_SPAWN[0]);
    assert.equal(pose.z, TEMPLE_SPAWN[1]);
    assert.equal(pose.y, templeIslandHeightAt(TEMPLE_SPAWN[0], TEMPLE_SPAWN[1]));
    assert.equal(pose.facing, TEMPLE_SPAWN_FACING);
    // +X 方向（雷門與仲見世通）＝方位角 π／2。
    assert.ok(Math.abs(pose.facing - Math.PI / 2) < 1e-9);
  });

  it('登島起點站得住：在島台內且不壓任何建築碰撞箱', () => {
    assert.equal(templeIslandWalkable(TEMPLE_SPAWN[0], TEMPLE_SPAWN[1]), true);
  });

  it('入口鏡頭站在角色背後，正對參道', () => {
    const view = templeEntranceView(false);
    assert.equal(view.yaw, normalizeTempleAngle(TEMPLE_SPAWN_FACING + Math.PI));
    assert.ok(Math.abs(view.yaw + Math.PI / 2) < 1e-9, '鏡頭要在角色的西側（-X）');
    assert.equal(view.pitch, TEMPLE_ENTRANCE_CAMERA.pitch);
    assert.equal(view.distance, TEMPLE_ENTRANCE_CAMERA.distance);

    // 由 yaw 反推鏡頭水平位移：必須落在角色的 -X 側才看得到參道。
    const offsetX = Math.sin(view.yaw) * Math.cos(view.pitch);
    const offsetZ = Math.cos(view.yaw) * Math.cos(view.pitch);
    assert.ok(offsetX < 0, '鏡頭要退到登島口西側');
    assert.ok(Math.abs(offsetZ) < 1e-9, '鏡頭與參道在中軸線上');
  });

  it('手機橫屏鏡頭再退遠一點，視角角度不變', () => {
    const desktop = templeEntranceView(false);
    const mobile = templeEntranceView(true);
    assert.equal(mobile.yaw, desktop.yaw);
    assert.equal(mobile.pitch, desktop.pitch);
    assert.ok(mobile.distance > desktop.distance);
  });

  it('角度收斂到 (-π, π]，換廟後鏡頭不會繞遠路', () => {
    assert.ok(Math.abs(normalizeTempleAngle(Math.PI * 3 / 2) + Math.PI / 2) < 1e-9);
    assert.ok(Math.abs(normalizeTempleAngle(-Math.PI * 2.5) + Math.PI / 2) < 1e-9);
  });

  it('步行控制器與鏡頭都吃 templeId：換古剎即回到山門起點', () => {
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    assert.match(walker, /resetKey/);
    assert.match(walker, /TEMPLE_SPAWN_FACING/);
    assert.match(walker, /\}, \[spawn, stopWalking, resetKey\]\)/);
    const contents = stripComments(read('src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx'));
    assert.match(contents, /resetKey: templeId/);
    assert.match(contents, /<TempleCameraRig[^>]*resetKey=\{templeId\}/);
    const rig = stripComments(read('src/components/islands/temple-joya/scenes/templeCameraRig.tsx'));
    assert.match(rig, /templeEntranceView/);
    assert.match(rig, /\}, \[mobile, resetKey\]\)/);
  });

  it('駐守僧侶有實體圓形碰撞，玩家不會走穿 NPC', () => {
    assert.equal(TEMPLE_RESIDENT_NPCS.length, 1);
    const [monk] = TEMPLE_RESIDENT_NPCS;
    assert.equal(monk.x, TEMPLE_NOKYOSHO.monk.x);
    assert.equal(monk.z, TEMPLE_NOKYOSHO.monk.z);
    assert.equal(monk.radius, NPC_BODY_RADIUS);
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    assert.match(walker, /pushActorOutOfCircles/);
    assert.match(walker, /avoidNpcs/);
  });
});
