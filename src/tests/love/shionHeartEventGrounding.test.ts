import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { loveHeartEventsFor } from '@/data/love/heartEvents';
import { LOVE_DATE_SPOTS } from '@/data/love/heartEventStages';
import { LOVE_BOARDWALK_SURFACE_Y, LOVE_SAND_SURFACE_Y } from '@/data/love/island';
import { LOVE_CUTSCENE_GROUND_OFFSET } from '@/features/love/constants';
import { loveCutsceneGroundY, loveGroundFlatness } from '@/features/love/selectors/loveCutsceneGrounding';
import { loveHeartEventScene } from '@/features/love/selectors/loveHeartEvents';
import { loveDateStaging } from '@/features/love/selectors/loveDateSpotStaging';
import {
  LOVE_WATER_Y,
  getLoveGroundHeight,
  isLoveBlocked,
  loveCutscenePlacement,
} from '@/components/world/love/loveLayout';
import { loveBoardwalkHeight } from '@/features/love/selectors/loveTerrainRules';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');
const CAMERA = read('src/components/world/love/useLoveIslandCamera.ts');
const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');

const spot = LOVE_DATE_SPOTS.shion;
const STANCES = [
  ['紫苑', spot.x, spot.z],
  ['玩家', spot.player.x, spot.player.z],
] as const;

/** 站位周圍 0.3m 也要留白，避免角色卡進長椅、燈柱或圍欄。 */
function hasClearRing(x: number, z: number, radius = 0.3): boolean {
  for (let index = 0; index < 16; index++) {
    const angle = (index / 16) * Math.PI * 2;
    if (isLoveBlocked(x + Math.cos(angle) * radius, z + Math.sin(angle) * radius)) return false;
  }
  return true;
}

describe('shion 心動劇場：約會站位已離開沙灘斜坡', () => {
  it('紫苑與玩家都站在海風木棧道甲板上，不再落在沙面高度', () => {
    for (const [role, x, z] of STANCES) {
      assert.equal(loveBoardwalkHeight(x, z), LOVE_BOARDWALK_SURFACE_Y, `${role} 不在木棧道甲板上`);
      assert.equal(getLoveGroundHeight(x, z), LOVE_BOARDWALK_SURFACE_Y, `${role} 腳底高度不是甲板頂面`);
      assert.notEqual(getLoveGroundHeight(x, z), LOVE_SAND_SURFACE_Y, `${role} 仍站在沙灘高度`);
    }
  });

  it('站位周圍 0.6m 完全水平：最高與最低地面高度差為 0，絕不下陷', () => {
    for (const [role, x, z] of STANCES) {
      assert.equal(loveGroundFlatness(x, z, getLoveGroundHeight), 0, `${role} 周圍地面有坡度`);
    }
  });

  it('兩人腳底同高、高於水面與沙面，且 0.3m 內沒有家具碰撞體', () => {
    const npcY = getLoveGroundHeight(spot.x, spot.z);
    const playerY = getLoveGroundHeight(spot.player.x, spot.player.z);
    assert.equal(npcY, playerY);
    assert.ok(npcY > LOVE_WATER_Y);
    assert.ok(npcY > LOVE_SAND_SURFACE_Y);
    for (const [role, x, z] of STANCES) {
      assert.equal(isLoveBlocked(x, z), false, `${role} 站在不可站立處`);
      assert.ok(hasClearRing(x, z), `${role} 半徑 0.3m 內撞到長椅／燈柱／圍欄`);
    }
  });

  it('站位就在海景長椅與海岸路燈旁，面對面距離維持 1.8m', () => {
    const bench = { x: -39.3, z: 16.4 };
    const lamp = { x: -34.2, z: 15 };
    assert.ok(Math.hypot(spot.x - bench.x, spot.z - bench.z) < 3, '紫苑離海景長椅太遠');
    assert.ok(Math.hypot(spot.x - lamp.x, spot.z - lamp.z) < 4, '紫苑離海岸路燈太遠');
    assert.equal(Math.round(Math.hypot(spot.player.x - spot.x, spot.player.z - spot.z) * 10) / 10, 1.8);
  });
});

describe('shion 心動劇場：Lv.1～Lv.5 全部貼地', () => {
  it('五場事件共用同一組木棧道座標，傳送點就是玩家站位', () => {
    const events = loveHeartEventsFor('shion');
    assert.equal(events.length, 5);
    for (const event of events) {
      assert.deepEqual(event.location, spot, `${event.id} 站位與站位表不一致`);
      const scene = loveHeartEventScene(event);
      assert.equal(scene.x, spot.player.x, `${event.id} 玩家傳送 X 偏移`);
      assert.equal(scene.z, spot.player.z, `${event.id} 玩家傳送 Z 偏移`);
      assert.equal(scene.theme, 'night');
    }
  });

  it('每一級演出都能算出合法且水平的站位，角色與玩家腳底等高', () => {
    for (const event of loveHeartEventsFor('shion')) {
      const placement = loveCutscenePlacement(event.npcId);
      assert.ok(placement, `${event.id} 站位不合法`);
      assert.equal(placement.blocked, false);
      assert.equal(placement.level, true);
      assert.equal(placement.npc.y, LOVE_BOARDWALK_SURFACE_Y);
      assert.equal(placement.player.y, LOVE_BOARDWALK_SURFACE_Y);
      assert.equal(loveGroundFlatness(placement.npc.x, placement.npc.z, getLoveGroundHeight), 0);
      assert.equal(loveGroundFlatness(placement.player.x, placement.player.z, getLoveGroundHeight), 0);
    }
  });

  it('注入的高度一律被採用，貼地偏移量固定為 2cm', () => {
    const staging = loveDateStaging('shion', () => 0.3, () => false);
    assert.ok(staging);
    assert.equal(staging.npc.y, 0.3);
    assert.equal(LOVE_CUTSCENE_GROUND_OFFSET, 0.02);
    assert.equal(loveCutsceneGroundY(spot.x, spot.z, getLoveGroundHeight), LOVE_BOARDWALK_SURFACE_Y + 0.02);
  });
});

describe('心動劇場貼地實作：NPC 與玩家共用 getLoveGroundHeight + 安全偏移', () => {
  it('演出 NPC 帶上貼地偏移，玩家傳送也走同一份計算', () => {
    assert.match(SCENE, /groundOffset: LOVE_CUTSCENE_GROUND_OFFSET/);
    assert.match(SCENE, /import \{ LOVE_CUTSCENE_GROUND_OFFSET \} from '\.\.\/\.\.\/\.\.\/features\/love\/constants'/);
    assert.match(CAMERA, /loveCutsceneGroundY\(x, z, getLoveGroundHeight\)/);
    assert.match(SANDBOX, /handleTeleport\(x, z, label, undefined, true\)/);
  });

  it('貼地偏移只作用於劇場傳送，一般瞬移仍精準踩在地面', () => {
    assert.match(CAMERA, /teleportRequest\.cutscene\s*\n?\s*\? loveCutsceneGroundY/);
    assert.match(CAMERA, /: getLoveGroundHeight\(x, z\)/);
  });
});
