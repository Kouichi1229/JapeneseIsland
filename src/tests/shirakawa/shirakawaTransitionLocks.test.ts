import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_ZONES, type ShirakawaZoneId } from '@/data/shirakawa/zones';
import { SHIRAKAWA_FINALE_SECONDS } from '@/features/shirakawa/engine/shirakawaFinaleCamera';
import {
  SHIRAKAWA_VIEW_UNLOCKED,
  resetShirakawaTransitionLocks,
  shirakawaFinaleElapsedFor,
  shirakawaViewLocks,
} from '@/features/shirakawa/engine/shirakawaTransitionLocks';
import {
  SHIRAKAWA_TREE_TRUNK_RADIUS,
  shirakawaResolveWalkPosition,
  shirakawaTreeBlockedAt,
  shirakawaTreeColliders,
  shirakawaWalkSpawn,
} from '@/features/shirakawa/engine/shirakawaWalkSurface';
import { SHIRAKAWA_PLAYER } from '@/data/shirakawa/player';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const PAGE = read('src/components/islands/shirakawa/ShirakawaIslandPage.tsx');

const ZONE_IDS = SHIRAKAWA_ZONES.map((zone) => zone.id);

describe('白川鄉分區切換：點燈遠景後不再定住', () => {
  it('點燈遠景演出中同時鎖住相機與移動', () => {
    const locks = shirakawaViewLocks({
      zoneId: 'deai_bridge',
      finale: true,
      finaleElapsed: 1.2,
      certificateOpen: false,
    });
    assert.equal(locks.finaleCameraLocked, true);
    assert.equal(locks.isWalkingLocked, true);
    assert.equal(shirakawaFinaleElapsedFor(locks, 1.2), 1.2);
  });

  it('遠景播畢自動解鎖並回到第三人稱跟隨視角', () => {
    const locks = shirakawaViewLocks({
      zoneId: 'deai_bridge',
      finale: true,
      finaleElapsed: SHIRAKAWA_FINALE_SECONDS + 0.1,
      certificateOpen: false,
    });
    assert.deepEqual(locks, SHIRAKAWA_VIEW_UNLOCKED);
    assert.equal(shirakawaFinaleElapsedFor(locks, SHIRAKAWA_FINALE_SECONDS + 0.1), -1);
  });

  it('玩家關掉點燈紀念證書浮層後立刻解鎖', () => {
    const playing = shirakawaViewLocks({
      zoneId: 'deai_bridge',
      finale: true,
      finaleElapsed: 0.4,
      certificateOpen: true,
    });
    assert.equal(playing.isWalkingLocked, false);
    assert.equal(playing.finaleCameraLocked, false);
  });

  it('沒觸發過遠景、或不在相逢橋分區時不鎖任何東西', () => {
    for (const zoneId of ZONE_IDS) {
      const locks = shirakawaViewLocks({ zoneId, finale: false, finaleElapsed: 0.5, certificateOpen: false });
      assert.deepEqual(locks, SHIRAKAWA_VIEW_UNLOCKED, `${zoneId} 不該被鎖住`);
    }
    const otherZone = shirakawaViewLocks({
      zoneId: 'wada_village',
      finale: true,
      finaleElapsed: 0.5,
      certificateOpen: false,
    });
    assert.deepEqual(otherZone, SHIRAKAWA_VIEW_UNLOCKED);
  });

  it('切換分區前強制重置所有過場鏡頭與移動鎖定', () => {
    const reset = resetShirakawaTransitionLocks();
    assert.equal(reset.finaleCameraLocked, false);
    assert.equal(reset.isWalkingLocked, false);
    assert.notEqual(reset, SHIRAKAWA_VIEW_UNLOCKED, '回傳新物件，避免共用參考被就地改寫');
    for (const zoneId of ZONE_IDS) {
      const locks = shirakawaViewLocks({ zoneId, finale: false, finaleElapsed: -1, certificateOpen: false });
      assert.equal(locks.isWalkingLocked, false);
    }
  });

  it('頁面在接駁巴士啟程與到站時都呼叫重置，並把鎖接回 3D 場景', () => {
    assert.match(PAGE, /resetShirakawaTransitionLocks/);
    assert.match(PAGE, /const resetViewLocks = useCallback\(\(\) => \{/);
    assert.match(PAGE, /const depart = \(destination: ShirakawaZoneId\) => \{\n    resetViewLocks\(\);/);
    assert.match(PAGE, /shirakawaViewLocks\(\{ zoneId, finale/);
    assert.match(PAGE, /shirakawaFinaleElapsedFor\(viewLocks, illuminationElapsed\)/);
    assert.match(PAGE, /frozen=\{[^}]*viewLocks\.isWalkingLocked\}/);
    assert.match(PAGE, /finaleElapsed=\{finaleElapsed\}/);
  });
});

describe('白川鄉樹木碰撞：雪松與杉樹不再穿身而過', () => {
  it('四大分區都有雪松／杉樹的樹幹碰撞圓', () => {
    for (const zoneId of ZONE_IDS) {
      const trees = shirakawaTreeColliders(zoneId);
      assert.ok(trees.length >= 4, `${zoneId} 的樹木碰撞圓太少`);
      for (const tree of trees) {
        assert.equal(tree.radius, SHIRAKAWA_TREE_TRUNK_RADIUS);
        assert.ok(tree.radius > 0);
        assert.ok(Number.isFinite(tree.x) && Number.isFinite(tree.z));
      }
      const ids = new Set(trees.map((tree) => tree.id));
      assert.equal(ids.size, trees.length, `${zoneId} 的樹木 id 重複`);
    }
  });

  it('樹幹中心被判定為阻擋，離開樹幹就放行', () => {
    for (const zoneId of ZONE_IDS) {
      for (const tree of shirakawaTreeColliders(zoneId)) {
        assert.ok(shirakawaTreeBlockedAt(zoneId, tree.x, tree.z), `${tree.id} 的樹心沒有碰撞`);
        const clear = tree.radius + SHIRAKAWA_PLAYER.radius + 0.4;
        assert.equal(
          shirakawaTreeBlockedAt(zoneId, tree.x + clear, tree.z),
          null,
          `${tree.id} 旁邊 0.4m 外應該可以站`,
        );
      }
    }
  });

  it('走進樹幹會被平滑推到樹外，不會停在樹心', () => {
    for (const zoneId of ZONE_IDS) {
      for (const tree of shirakawaTreeColliders(zoneId)) {
        const resolved = shirakawaResolveWalkPosition(zoneId as ShirakawaZoneId, tree.x, tree.z);
        const distance = Math.hypot(resolved.x - tree.x, resolved.z - tree.z);
        assert.ok(
          distance >= tree.radius + SHIRAKAWA_PLAYER.radius - 1e-6,
          `${zoneId} 的 ${tree.id} 沒有把玩家推出樹幹（只剩 ${distance.toFixed(2)}m）`,
        );
        assert.equal(shirakawaTreeBlockedAt(zoneId, resolved.x, resolved.z), null);
      }
    }
  });

  it('沿著樹邊擦身而過時只被輕推，不會被彈到遠處', () => {
    for (const zoneId of ZONE_IDS) {
      const tree = shirakawaTreeColliders(zoneId)[0];
      const skin = tree.radius + SHIRAKAWA_PLAYER.radius - 0.05;
      const resolved = shirakawaResolveWalkPosition(zoneId as ShirakawaZoneId, tree.x + skin, tree.z);
      const moved = Math.hypot(resolved.x - (tree.x + skin), resolved.z - tree.z);
      assert.ok(moved > 0, `${zoneId} 擦到樹幹時應該被推開`);
      assert.ok(moved < 1.2, `${zoneId} 擦到樹幹被彈太遠（${moved.toFixed(2)}m）`);
    }
  });

  it('各分區出生點都落在樹幹之外，不會一落地就被推走', () => {
    for (const zoneId of ZONE_IDS) {
      const spawn = shirakawaWalkSpawn(zoneId as ShirakawaZoneId);
      assert.equal(shirakawaTreeBlockedAt(zoneId, spawn.x, spawn.z), null, `${zoneId} 出生點卡在樹裡`);
    }
  });
});
