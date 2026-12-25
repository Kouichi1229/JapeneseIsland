import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  countLoveCharacterInstances,
  loveCutscenePatrolNpcs,
  loveCutsceneSingerId,
} from '@/features/love/selectors/loveCutsceneCast';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');
const CAST = read('src/components/world/love/LoveIslandCast.tsx');

const SCHEDULED = ['haru', 'momo', 'ren', 'kotoha', 'reina', 'shion'].map((id) => ({ id }));

describe('心動劇場角色卡司：同一時間只有一個演出實例', () => {
  it('Reina Lv.5 星光舞台：巡邏 Reina 卸載、歌姬不另建，場上只剩劇場 Reina', () => {
    const patrol = loveCutscenePatrolNpcs(SCHEDULED, 'reina', 'reina');
    assert.equal(patrol.some((npc) => npc.id === 'reina'), false);
    assert.equal(patrol.length, 5);
    assert.equal(loveCutsceneSingerId('reina', 'reina'), null);
    assert.equal(countLoveCharacterInstances('reina', {
      scheduledNpcIds: SCHEDULED.map((npc) => npc.id),
      cutsceneNpcId: 'reina',
      liveNpcId: 'reina',
    }), 1);
  });

  it('一般 Live：巡邏歌姬卸載，只保留舞台歌姬一實例', () => {
    const patrol = loveCutscenePatrolNpcs(SCHEDULED, null, 'reina');
    assert.equal(patrol.some((npc) => npc.id === 'reina'), false);
    assert.equal(loveCutsceneSingerId('reina', null), 'reina');
    assert.equal(countLoveCharacterInstances('reina', {
      scheduledNpcIds: SCHEDULED.map((npc) => npc.id),
      liveNpcId: 'reina',
    }), 1);
  });

  it('自由探索時六位角色各一實例，沒有劇場或歌姬時不誤刪', () => {
    const patrol = loveCutscenePatrolNpcs(SCHEDULED);
    assert.equal(patrol.length, 6);
    for (const npc of SCHEDULED) {
      assert.equal(countLoveCharacterInstances(npc.id, {
        scheduledNpcIds: SCHEDULED.map((entry) => entry.id),
      }), 1);
    }
  });

  it('場景把巡邏名單與歌姬 ID 交給卡司選擇器，不再直接 map 全部 NPC', () => {
    assert.match(SCENE, /const activeNpcs = useMemo\(\s*\(\) => loveCutscenePatrolNpcs\(/);
    assert.match(SCENE, /loveCutsceneSingerId\(livePerform\?\.npcId, heartCutscene\?\.npcId\)/);
    // 劇場限定場景（haru／ren）期間舞台歌姬一併卸載，避免歌姬浮在專屬場景外。
    assert.match(SCENE, /\{!theaterStage && singerSpec && <LoveStageSinger/);
    assert.match(SCENE, /npcs=\{theaterStage \? \[\] : activeNpcs\}/);
    assert.match(CAST, /\{npcs\.map\(\(npc\) => \(/);
  });
});
