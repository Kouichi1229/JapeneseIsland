import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { TEMPLE_PILGRIMAGE_STEPS, TEMPLE_STEP_ANCHORS, type TempleStepId } from '@/data/culture/templePilgrimage';
import { TEMPLE_ISLAND } from '@/data/culture/templeIsland';
import { insideTempleIsland, templeIslandWalkable } from '@/features/culture/temple/engine/templeIslandWalk';
import { templeRouteClear } from '@/features/culture/temple/engine/templeWalkRoute';
import {
  TEMPLE_GESTURE_SHOTS,
  templeGestureShot,
  templeShotCameraBlockers,
  templeShotCameraOnIsland,
  templeShotDistance,
  templeShotLookAt,
  templeShotOccluders,
  templeShotProblems,
  templeShotSightBlockers,
  type TempleGestureShot,
} from '@/features/culture/temple/engine/templeGestureCamera';

const ROOT = join(__dirname, '../../..');

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** 角度差（弧度，取最短方向）。 */
function angleDelta(from: number, to: number): number {
  const wrapped = ((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return Math.abs(wrapped);
}

const STEPS = TEMPLE_PILGRIMAGE_STEPS.map((step) => step.id);

describe('古寺特寫機位：五站開闊無遮擋', () => {
  it('第 1～5 站各有一組專屬的相機座標與角色站位', () => {
    const cameras = new Set<string>();
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      assert.equal(shot.step, stepId, `${stepId} 的機位資料掛錯站`);
      cameras.add(`${shot.cameraPos.x}/${shot.cameraPos.y}/${shot.cameraPos.z}`);
    }
    assert.equal(cameras.size, STEPS.length, '五站的相機座標不能重複');
    assert.equal(Object.keys(TEMPLE_GESTURE_SHOTS).length, STEPS.length);
  });

  it('相機高度照規格：山門 1.55、常香爐 1.55、鐘樓 1.8、大本堂 1.75', () => {
    assert.equal(templeGestureShot('sanmon').cameraPos.y, 1.55);
    assert.equal(templeGestureShot('censer').cameraPos.y, 1.55);
    assert.equal(templeGestureShot('bellTower').cameraPos.y, 1.8);
    assert.equal(templeGestureShot('hondo').cameraPos.y, 1.75);
    assert.ok(templeGestureShot('nokyosho').cameraPos.y >= 1.4 && templeGestureShot('nokyosho').cameraPos.y <= 1.8);
  });

  it('角色站位與該站感應圈落點重合，而且踩得到、走得到', () => {
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      const anchor = TEMPLE_STEP_ANCHORS[stepId];
      const offset = Math.hypot(shot.actorPos.x - anchor.x, shot.actorPos.z - anchor.z);
      assert.ok(offset <= 1.2, `${stepId} 的站位離感應圈太遠`);
      assert.equal(templeIslandWalkable(shot.actorPos.x, shot.actorPos.z), true, `${stepId} 的站位站不住`);
      assert.ok(insideTempleIsland(shot.actorPos.x, shot.actorPos.z), `${stepId} 的站位跑到島外`);
      assert.equal(
        templeRouteClear(anchor, shot.actorPos) || offset < 0.05,
        true,
        `${stepId} 的站位與感應圈之間被建築擋住`,
      );
    }
  });

  it('相機站在島台內、沒有陷進任何量體', () => {
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      assert.equal(templeShotCameraOnIsland(shot), true, `${stepId} 的相機跑到海上`);
      assert.ok(shot.cameraPos.x > TEMPLE_ISLAND.minX && shot.cameraPos.x < TEMPLE_ISLAND.maxX);
      assert.deepEqual(templeShotCameraBlockers(shot), [], `${stepId} 的相機陷在量體裡`);
    }
  });

  it('鏡頭到角色胸口與頭部之間沒有任何建築、木柱、爐體或木牌擋住', () => {
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      assert.deepEqual(templeShotSightBlockers(shot, shot.lookHeight), [], `${stepId} 胸口視線被擋`);
      assert.deepEqual(templeShotSightBlockers(shot, shot.headHeight), [], `${stepId} 頭部視線被擋`);
      assert.deepEqual(templeShotProblems(shot), [], `${stepId} 的機位不合格`);
    }
  });

  it('特寫距離落在看得清楚全身的範圍', () => {
    for (const stepId of STEPS) {
      const distance = templeShotDistance(templeGestureShot(stepId));
      assert.ok(distance >= 1.6, `${stepId} 的鏡頭太近（${distance.toFixed(2)}m）`);
      assert.ok(distance <= 6, `${stepId} 的鏡頭太遠（${distance.toFixed(2)}m）`);
    }
  });

  it('鏡頭的 lookAt 對準角色胸口高度', () => {
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      const look = templeShotLookAt(shot);
      assert.equal(look.x, shot.actorPos.x);
      assert.equal(look.z, shot.actorPos.z);
      assert.ok(look.y > 0.9 && look.y < 2, `${stepId} 的 lookAt 高度不合理`);
      assert.ok(Math.abs(look.y - shot.cameraPos.y) < 0.75, `${stepId} 的鏡頭俯仰角太陡`);
    }
  });

  it('第 1、3、4 站角色轉向鏡頭（正面特寫），第 2 站正面斜角，第 5 站側面特寫', () => {
    for (const stepId of ['sanmon', 'bellTower', 'hondo'] as TempleStepId[]) {
      const shot = templeGestureShot(stepId);
      const toCamera = Math.atan2(shot.cameraPos.x - shot.actorPos.x, shot.cameraPos.z - shot.actorPos.z);
      assert.ok(angleDelta(shot.actorFacing, toCamera) < Math.PI / 6, `${stepId} 沒有轉向鏡頭，動作會被身體擋住`);
    }
    const censer = templeGestureShot('censer');
    assert.ok(angleDelta(censer.actorFacing, Math.atan2(29.0 - 28.2, 5.0 - 3.4)) < 0.2, '常香爐要面向爐體斜側');
    const nokyosho = templeGestureShot('nokyosho');
    assert.ok(angleDelta(nokyosho.actorFacing, Math.PI) < 0.2, '納經所玩家要面向櫃檯僧侶');

    // 任務 B：常香爐特寫前移到風雷山門內側、寶藏門與常香爐之間的開闊參道，
    // 以正面斜角（與角色面向夾 25～55 度）拍攝，山門屋頂不再遮住角色。
    const censerToCamera = Math.atan2(
      censer.cameraPos.x - censer.actorPos.x,
      censer.cameraPos.z - censer.actorPos.z,
    );
    const censerDegrees = (angleDelta(censer.actorFacing, censerToCamera) * 180) / Math.PI;
    assert.ok(censerDegrees > 25 && censerDegrees < 55, `常香爐要正面斜角（目前 ${censerDegrees.toFixed(0)}°）`);
    assert.ok(censer.cameraPos.x > 27.2 && censer.cameraPos.x < 29.0, '常香爐鏡頭要落在寶藏門與常香爐之間');
    assert.ok(censer.cameraPos.z > 6.0, '常香爐鏡頭要在參道北側的開闊空地，避開山門屋頂');

    // 納經所維持側面特寫：鏡頭與角色面向夾角落在 60～120 度。
    const nokyoshoToCamera = Math.atan2(
      nokyosho.cameraPos.x - nokyosho.actorPos.x,
      nokyosho.cameraPos.z - nokyosho.actorPos.z,
    );
    const nokyoshoDegrees = (angleDelta(nokyosho.actorFacing, nokyoshoToCamera) * 180) / Math.PI;
    assert.ok(nokyoshoDegrees > 60 && nokyoshoDegrees < 120, `納經所的側面特寫角度不對（${nokyoshoDegrees.toFixed(0)}°）`);
  });

  it('舊版「相對偏移」機位會被同一支稽核判為遮擋（守門有效）', () => {
    const occluders = templeShotOccluders();
    assert.ok(occluders.length > 20, '遮擋物清單不完整');
    const blocked = new Set<string>();
    for (const stepId of STEPS) {
      const shot = templeGestureShot(stepId);
      const look = templeShotLookAt(shot);
      const yaw = 0.42;
      const pitch = 0.24;
      const distance = 4.6;
      const legacy: TempleGestureShot = {
        ...shot,
        cameraPos: {
          x: look.x + Math.sin(yaw) * Math.cos(pitch) * distance,
          y: look.y + Math.sin(pitch) * distance,
          z: look.z + Math.cos(yaw) * Math.cos(pitch) * distance,
        },
      };
      for (const id of templeShotSightBlockers(legacy, legacy.lookHeight)) blocked.add(id);
    }
    assert.ok(blocked.size > 0, '舊版相對偏移機位應該會被遮擋稽核抓到');
    assert.ok(blocked.has('hondo-body') || blocked.has('censer'), '稽核沒有抓到常香爐或大本堂本體');
  });
});

describe('古寺特寫機位：3D 接線', () => {
  it('場景依當前站別挑機位，並把同一份站位交給步行控制器', () => {
    const contents = stripComments(read('src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx'));
    assert.match(contents, /templeGestureShot\(gestureStep\)/);
    assert.match(contents, /poseShot: shot/);
    assert.match(contents, /shot=\{shot\}/);
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /gestureStep=\{activeStep\.id\}/);
    const scene = read('src/components/islands/temple-joya/TempleJoyaScene.tsx');
    assert.match(scene, /gestureStep=\{gestureStep\}/);
  });

  it('環景鏡頭用絕對座標插值，不再由角色面向推導相對偏移', () => {
    const rig = stripComments(read('src/components/islands/temple-joya/scenes/templeCameraRig.tsx'));
    assert.match(rig, /shot\.cameraPos\.x/);
    assert.match(rig, /templeShotLookAt\(shot\)/);
    assert.match(rig, /lerpVectors\(orbitPosition\.current, shotPosition\.current, weight\)/);
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    assert.match(walker, /poseShot/);
    assert.match(walker, /poseShot\.actorFacing/);
  });
});
