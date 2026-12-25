import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS } from '@/data/love/npcs';
import {
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_SAND_SURFACE_Y,
  getLoveGroundHeight,
  isLoveBlocked,
  loveBridgeHeight,
  loveCutscenePlacement,
} from '@/components/world/love/loveLayout';
import { loveDateStaging } from '@/features/love/selectors/loveDateSpotStaging';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');
const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');

describe('心動劇場約會站位：貼地與碰撞', () => {
  it('六位角色都能算出合法站位，兩人貼地同高且相距約 1.9m', () => {
    for (const npc of LOVE_NPCS) {
      const placement = loveCutscenePlacement(npc.id);
      assert.ok(placement, `${npc.id} 站位不合法`);
      assert.equal(placement.blocked, false, `${npc.id} 站位被碰撞體擋住`);
      assert.equal(placement.level, true, `${npc.id} 兩人腳底不同高`);
      assert.ok(placement.gap > 1.2 && placement.gap < 2.5, `${npc.id} 面對面距離異常`);
      assert.equal(placement.npc.y, getLoveGroundHeight(placement.npc.x, placement.npc.z));
      assert.equal(placement.player.y, getLoveGroundHeight(placement.player.x, placement.player.z));
      assert.equal(isLoveBlocked(placement.npc.x, placement.npc.z), false);
      assert.equal(isLoveBlocked(placement.player.x, placement.player.z), false);
    }
  });

  it('momo 站在紅橋橋面正中央，高度含橋板厚度而非掉進運河', () => {
    const placement = loveCutscenePlacement('momo');
    assert.ok(placement);
    const bridge = loveBridgeHeight(placement.npc.x, placement.npc.z);
    assert.ok(bridge !== null);
    assert.ok(Math.abs(placement.npc.y - bridge) < 1e-9);
    assert.ok(placement.npc.y > 0.5);
  });

  it('shion 站在海風木棧道甲板中央，不陷進沙灘也不被碰撞體阻擋', () => {
    const placement = loveCutscenePlacement('shion');
    assert.ok(placement);
    assert.equal(placement.npc.y, LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(placement.player.y, LOVE_BOARDWALK_SURFACE_Y);
    assert.ok(placement.npc.y > LOVE_SAND_SURFACE_Y);
    assert.equal(isLoveBlocked(placement.npc.x, placement.npc.z), false);
    assert.equal(isLoveBlocked(placement.player.x, placement.player.z), false);
  });

  it('純邏輯站位會注入 groundHeight／isBlocked，不寫死 Y 值', () => {
    const staging = loveDateStaging('shion', () => 2.5, () => false);
    assert.ok(staging);
    assert.equal(staging.npc.y, 2.5);
    assert.equal(staging.player.y, 2.5);
    assert.equal(staging.level, true);

    const blocked = loveDateStaging('shion', () => 0, () => true);
    assert.ok(blocked);
    assert.equal(blocked.blocked, true);
  });

  it('場景使用 loveCutscenePlacement，導演模式播放前也先驗證站位', () => {
    assert.match(SCENE, /loveCutscenePlacement\(heartCutscene\.npcId/);
    assert.match(SANDBOX, /if \(!loveCutscenePlacement\(npcId\)\)/);
  });
});
