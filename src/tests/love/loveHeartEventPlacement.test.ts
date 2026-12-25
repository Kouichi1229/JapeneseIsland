import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { loveHeartEventsFor } from '@/data/love/heartEvents';
import { LOVE_DATE_SPOTS } from '@/data/love/heartEventStages';
import { LOVE_STAGE_PLATFORM, LOVE_STAIR } from '@/data/love/island';
import { LOVE_NPC_IDS } from '@/features/love/types';
import {
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_BRIDGE_POINTS,
  LOVE_WATER_Y,
  getLoveGroundHeight,
  isInsideLoveCanal,
  isLoveBlocked,
  loveBridgeHeight,
  resolveLoveWalk,
} from '@/components/world/love/loveLayout';

/** 站位不只要站得住，周圍 0.3m 也要留白，避免角色卡進長椅、桌子或屋台邊角。 */
function hasClearRing(x: number, z: number, radius = 0.3): boolean {
  for (let index = 0; index < 16; index++) {
    const angle = (index / 16) * Math.PI * 2;
    if (isLoveBlocked(x + Math.cos(angle) * radius, z + Math.sin(angle) * radius)) return false;
  }
  return true;
}

describe('心動劇場六組約會站位座標', () => {
  it('六位角色共用一份站位表，且五場事件都指向同一組座標', () => {
    assert.deepEqual([...LOVE_NPC_IDS].sort(), Object.keys(LOVE_DATE_SPOTS).sort());
    for (const npcId of LOVE_NPC_IDS) {
      const events = loveHeartEventsFor(npcId);
      assert.equal(events.length, 5, `${npcId} 不是五場`);
      for (const event of events) {
        assert.deepEqual(event.location, LOVE_DATE_SPOTS[npcId], `${event.id} 站位與站位表不一致`);
      }
    }
  });

  it('角色與玩家都站在可站立的地面，且周圍 0.3m 沒有家具碰撞體', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const spot = LOVE_DATE_SPOTS[npcId];
      const stances = [
        ['角色', spot.x, spot.z],
        ['玩家', spot.player.x, spot.player.z],
      ] as const;
      for (const [role, x, z] of stances) {
        assert.equal(isLoveBlocked(x, z), false, `${npcId} ${role} (${x}, ${z}) 站在不可站立處`);
        assert.ok(hasClearRing(x, z), `${npcId} ${role} 半徑 0.3m 內撞到長椅／桌子／樹幹／圍欄`);
      }
    }
  });

  it('雙方高度貼合同一份地面或橋面，且腳底高於水面', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const spot = LOVE_DATE_SPOTS[npcId];
      const npcY = getLoveGroundHeight(spot.x, spot.z);
      const playerY = getLoveGroundHeight(spot.player.x, spot.player.z);
      assert.ok(Math.abs(npcY - playerY) < 0.01, `${npcId} 兩人站立高度不一致`);
      assert.ok(npcY > LOVE_WATER_Y, `${npcId} 站位低於水面`);
    }
  });

  it('兩人面對面距離保持在 1.6～2.0 單位', () => {
    for (const npcId of LOVE_NPC_IDS) {
      const spot = LOVE_DATE_SPOTS[npcId];
      const distance = Math.hypot(spot.player.x - spot.x, spot.player.z - spot.z);
      assert.ok(distance >= 1.6 && distance <= 2.0, `${npcId} 距離 ${distance.toFixed(2)} 不在 1.6～2.0 之間`);
    }
  });
});

describe('momo 跨運河紅橋站位', () => {
  const spot = LOVE_DATE_SPOTS.momo;
  const center = LOVE_BRIDGE_POINTS[0];

  it('角色與玩家都踩在紅橋橋心兩側的木板橋面上', () => {
    for (const [x, z] of [[spot.x, spot.z], [spot.player.x, spot.player.z]] as const) {
      const deckY = loveBridgeHeight(x, z);
      assert.notEqual(deckY, null, `(${x}, ${z}) 不在紅橋橋面範圍內`);
      assert.equal(getLoveGroundHeight(x, z), deckY);
      assert.ok(deckY! > 0.5, '橋面高度不合理');
      assert.ok(Math.hypot(x - center.x, z - center.z) < 1.2, `(${x}, ${z}) 偏離紅橋正中央`);
    }
  });

  it('運河上方的站位由橋面承接，不會被判定成掉進水裡', () => {
    for (const [x, z] of [[spot.x, spot.z], [spot.player.x, spot.player.z]] as const) {
      if (isInsideLoveCanal(x, z)) assert.notEqual(loveBridgeHeight(x, z), null);
      assert.equal(isLoveBlocked(x, z), false);
    }
    const walk = resolveLoveWalk(center.x, center.z, spot.player.x, spot.player.z);
    assert.equal(walk.x, spot.player.x);
    assert.equal(walk.z, spot.player.z);
  });
});

describe('其他約會地點精準貼合場景表面', () => {
  it('reina 站在夜海星光舞台木地板中央', () => {
    const spot = LOVE_DATE_SPOTS.reina;
    assert.equal(getLoveGroundHeight(spot.x, spot.z), LOVE_STAGE_PLATFORM.y);
    assert.equal(getLoveGroundHeight(spot.player.x, spot.player.z), LOVE_STAGE_PLATFORM.y);
  });

  it('kotoha 站在結緣神社參道高地，高度等於石階頂端', () => {
    const spot = LOVE_DATE_SPOTS.kotoha;
    assert.equal(getLoveGroundHeight(spot.x, spot.z), LOVE_STAIR.height);
    assert.equal(getLoveGroundHeight(spot.player.x, spot.player.z), LOVE_STAIR.height);
  });

  it('haru 站在花田旁、ren 站在風鈴工坊前，皆為島嶼基準地面', () => {
    for (const npcId of ['haru', 'ren'] as const) {
      const spot = LOVE_DATE_SPOTS[npcId];
      assert.equal(getLoveGroundHeight(spot.x, spot.z), getLoveGroundHeight(spot.player.x, spot.player.z));
      assert.ok(getLoveGroundHeight(spot.x, spot.z) >= -0.31);
    }
  });

  it('shion 站在海風木棧道甲板上，脫離沙灘斜坡且完全水平', () => {
    const spot = LOVE_DATE_SPOTS.shion;
    for (const [x, z] of [[spot.x, spot.z], [spot.player.x, spot.player.z]] as const) {
      assert.equal(getLoveGroundHeight(x, z), LOVE_BOARDWALK_SURFACE_Y);
    }
  });
});

describe('劇場傳送座標來源', () => {
  const cutscene = readFileSync(join(process.cwd(), 'src/components/world/love/HeartEventCutscene.tsx'), 'utf8');

  it('HeartEventCutscene 以 location.player 傳送，不再硬編 +2.4 位移', () => {
    assert.match(cutscene, /loveHeartEventScene\(event\)/);
    assert.doesNotMatch(cutscene, /location\.z \+ 2\.4/);
    assert.doesNotMatch(cutscene, /onSceneChange\(event\.timeOfDay, event\.location/);
  });
});
