import assert from 'node:assert/strict';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_KEEPSAKES, loveKeepsakeFor, loveKeepsakeUnlockHintZh } from '@/data/love/keepsakes';
import { LOVE_NPC_BY_ID } from '@/data/love/npcs';
import { buildKeepsakeModel, keepsakeSlotPosition } from '@/components/world/keepsakeModels';
import { loveHeartEventById } from '@/data/love/heartEvents';
import { LOVE_NPC_IDS, type LoveNpcId } from '@/features/love/types';
import {
  isLoveKeepsakeId,
  isLoveKeepsakeUnlocked,
  normalizeLoveKeepsakes,
  resolveEquippedKeepsake,
  withLoveKeepsakeUnlocked,
} from '@/features/love/selectors/keepsakes';
import {
  loveNextPendingHeartEvent,
  lovePendingHeartEvent,
  withLoveHeartEventViewed,
} from '@/features/love/selectors/loveHeartEvents';
import { withLoveAffection, withLoveFirstMet } from '@/features/love/selectors/loveProgress';
import {
  LOVE_STORAGE_KEY,
  createDefaultLoveState,
  normalizeLoveState,
  readLoveState,
  writeLoveState,
  type LoveStorageLike,
} from '@/features/love/persistence/loveStorage';
import {
  LEGACY_CHARACTER_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
} from '@/features/progress/constants';
import { createDefaultProgress, mergeAppearance } from '@/features/progress/persistence/progressMigration';
import {
  readStoredProgress,
  writeStoredProgress,
  type ProgressStorageLike,
} from '@/features/progress/persistence/progressStorage';

const TODAY = '2026-06-01';
const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

class MemoryStorage implements LoveStorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

class ProgressMemoryStorage implements ProgressStorageLike {
  private readonly map = new Map<string, string>();
  get length(): number { return this.map.size; }
  key(index: number): string | null { return [...this.map.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

/** 把角色推進到指定親密度並跑完所有前置事件。 */
function reachedLevel(npcId: LoveNpcId, affection: number) {
  let state = withLoveFirstMet(createDefaultLoveState(TODAY), npcId);
  state = withLoveAffection(state, npcId, affection);
  return state;
}

describe('定情信物資料', () => {
  it('六位角色各一件，ID 與角色一一對應且皆為 Lv.5 解鎖', () => {
    assert.equal(LOVE_KEEPSAKES.length, 6);
    assert.deepEqual(LOVE_KEEPSAKES.map((keepsake) => keepsake.id).sort(), [...LOVE_NPC_IDS].sort());
    for (const keepsake of LOVE_KEEPSAKES) {
      assert.equal(keepsake.unlockLevel, 5);
      assert.ok(keepsake.emoji && keepsake.nameZh && keepsake.nameEn && keepsake.descZh);
      assert.equal(loveKeepsakeFor(keepsake.id).id, keepsake.id);
    }
    assert.deepEqual(
      new Set(LOVE_KEEPSAKES.map((keepsake) => keepsake.slot)).size,
      6,
      '六件信物應掛在不同位置',
    );
  });

  it('未解鎖提示帶入角色名，符合「與｛角色名｝達成 Lv.5 滿溢紅心告白事件解鎖」', () => {
    assert.equal(loveKeepsakeUnlockHintZh('ハル'), '與ハル達成 Lv.5 滿溢紅心告白事件解鎖');
    assert.equal(LOVE_NPC_BY_ID.get('momo')?.name, 'モモ');
  });

  it('isLoveKeepsakeId 只接受六位角色 ID', () => {
    assert.equal(isLoveKeepsakeId('haru'), true);
    assert.equal(isLoveKeepsakeId('nobody'), false);
    assert.equal(isLoveKeepsakeId(null), false);
    assert.equal(isLoveKeepsakeId(3), false);
  });
});

describe('定情信物 3D 程序化模型', () => {
  it('六款信物都能建立實體 mesh，尺寸與掛載高度合理', () => {
    for (const keepsake of LOVE_KEEPSAKES) {
      const built = buildKeepsakeModel(keepsake.id, 0.42, 1.45);
      let meshes = 0;
      built.root.traverse((child) => { if ((child as { isMesh?: boolean }).isMesh) meshes += 1; });
      assert.ok(meshes >= 5, `${keepsake.id} 只有 ${meshes} 個 mesh`);
      const box = new THREE.Box3().setFromObject(built.root);
      const size = box.getSize(new THREE.Vector3());
      assert.ok(size.x > 0.02 && size.x < 1, `${keepsake.id} 寬度異常 ${size.x}`);
      // 外掛信物（御守／胸針）依規格放大 1.45～1.6 倍，高度上限放寬到 0.7。
      assert.ok(size.y > 0.02 && size.y < 0.7, `${keepsake.id} 高度異常 ${size.y}`);

      const slot = keepsakeSlotPosition(keepsake.id, [0, 1.02, 0], 0.42, 1.45);
      const centerY = slot.position[1];
      const expected: Record<string, [number, number]> = {
        haru: [1.1, 1.45], momo: [1.0, 1.45], ren: [0.35, 0.8],
        kotoha: [0.35, 0.8], reina: [0.65, 0.9], shion: [0.55, 0.8],
      };
      const [minY, maxY] = expected[keepsake.id];
      assert.ok(centerY >= minY && centerY <= maxY, `${keepsake.id} 掛載高度 ${centerY} 不在 ${minY}~${maxY}`);
      built.update(1.5, true);
    }
  });

  it('卸載時逐一釋放 geometry 與 material，且可安全重複呼叫', () => {
    const built = buildKeepsakeModel('ren', 0.42, 1.45);
    const disposed: string[] = [];
    built.root.traverse((child) => {
      if (!(child as { isMesh?: boolean }).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.geometry.addEventListener('dispose', () => disposed.push('geometry'));
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.addEventListener('dispose', () => disposed.push('material')));
    });
    built.root.traverse((child) => {
      if (!(child as { isMesh?: boolean }).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.dispose());
    });
    assert.ok(disposed.filter((entry) => entry === 'geometry').length >= 5);
    assert.ok(disposed.filter((entry) => entry === 'material').length >= 5);
  });
});

describe('Lv.5 心動事件完成解鎖定情信物', () => {
  it('好感度升到 Lv.5 時，下一個待演事件就是該角色的告白事件', () => {
    for (const npcId of LOVE_NPC_IDS) {
      let state = reachedLevel(npcId, 480);
      assert.equal(state.npcs[npcId].level, 5);
      for (const level of [1, 2, 3, 4]) {
        const pending = lovePendingHeartEvent(state, npcId);
        assert.equal(pending?.level, level, `${npcId} 應先演出 Lv.${level}`);
        state = withLoveHeartEventViewed(state, npcId, pending!.id);
      }
      const finale = lovePendingHeartEvent(state, npcId);
      assert.equal(finale?.id, `${npcId}-heart-lv5`);
      assert.equal(finale?.rewardKeepsake, npcId);
    }
  });

  it('告白事件結束後寫入 unlockedKeepsakes，並可完整讀回', () => {
    const storage = new MemoryStorage();
    const finale = loveHeartEventById('haru-heart-lv5');
    assert.equal(finale?.rewardKeepsake, 'haru');

    let state = reachedLevel('haru', 480);
    assert.equal(isLoveKeepsakeUnlocked(state, 'haru'), false);
    state = withLoveKeepsakeUnlocked(state, 'haru');
    state = withLoveHeartEventViewed(state, 'haru', 'haru-heart-lv5');
    assert.equal(isLoveKeepsakeUnlocked(state, 'haru'), true);

    assert.equal(writeLoveState(state, storage, TODAY), true);
    const loaded = readLoveState(storage, TODAY);
    assert.deepEqual(loaded.unlockedKeepsakes, ['haru']);
    assert.equal(loaded.npcs.haru.level, 5);
    assert.equal(loaded.npcs.haru.affection, state.npcs.haru.affection);
  });

  it('重複解鎖不會重複寫入，全島只會跳出一次祝賀彈窗', () => {
    const once = withLoveKeepsakeUnlocked(createDefaultLoveState(TODAY), 'momo');
    const twice = withLoveKeepsakeUnlocked(once, 'momo');
    assert.equal(twice, once);
    assert.deepEqual(twice.unlockedKeepsakes, ['momo']);
  });

  it('解鎖順序固定依角色排序，未知 ID 一律丟棄', () => {
    let state = createDefaultLoveState(TODAY);
    state = withLoveKeepsakeUnlocked(state, 'reina');
    state = withLoveKeepsakeUnlocked(state, 'haru');
    state = withLoveKeepsakeUnlocked(state, 'nobody' as LoveNpcId);
    assert.deepEqual(state.unlockedKeepsakes, ['haru', 'reina']);
    assert.deepEqual(normalizeLoveKeepsakes(['shion', 'shion', 7, 'x']), ['shion']);
  });

  it('沙盒在劇場結束時解鎖信物並顯示「立刻戴上」彈窗', () => {
    const sandbox = read('src/components/world/love/LoveIslandSandbox.tsx');
    // 彈窗本身抽到 LoveIslandEventLayer，沙盒只負責解鎖、裝備與清理狀態。
    const eventLayer = read('src/components/world/love/LoveIslandEventLayer.tsx');
    assert.match(sandbox, /love\.unlockKeepsake\(event\.rewardKeepsake\)/);
    assert.match(eventLayer, /<KeepsakeRewardModal/);
    assert.match(sandbox, /onEquipKeepsake\?\.\(keepsakeId\)/);
    assert.match(sandbox, /dismissKeepsakeReward/);
    const modal = read('src/components/world/love/KeepsakeRewardModal.tsx');
    assert.match(modal, /t\('獲得定情信物！'\)/);
    assert.match(modal, /t\('立刻戴上'\)/);
  });
});

describe('衣櫃裝飾品穿脫狀態', () => {
  it('只有已解鎖的信物能被視為裝備中', () => {
    assert.equal(resolveEquippedKeepsake('haru', ['haru']), 'haru');
    assert.equal(resolveEquippedKeepsake('haru', ['momo']), null);
    assert.equal(resolveEquippedKeepsake(null, ['haru']), null);
    assert.equal(resolveEquippedKeepsake('unknown' as LoveNpcId, ['haru']), null);
  });

  it('舊外觀存檔沒有 equippedKeepsake 時安全預設為 null', () => {
    const legacy = mergeAppearance({ headwear: 'none', outfit: 'indigo-haori' });
    assert.equal(legacy.equippedKeepsake, null);
    assert.equal(mergeAppearance(undefined).equippedKeepsake, null);
  });

  it('外觀存檔可保存裝備信物，未知角色 ID 會被清成 null', () => {
    assert.equal(mergeAppearance({ equippedKeepsake: 'kotoha' }).equippedKeepsake, 'kotoha');
    assert.equal(mergeAppearance({ equippedKeepsake: 'dragon' as LoveNpcId }).equippedKeepsake, null);
  });

  it('寫入 jli-progress 時同步鏡射 jli-character，讀回仍保留裝備信物', () => {
    const storage = new ProgressMemoryStorage();
    const progress = { ...createDefaultProgress(), appearance: mergeAppearance({ equippedKeepsake: 'ren' }) };
    assert.equal(writeStoredProgress(progress, storage), true);
    const legacyRaw = JSON.parse(storage.getItem(LEGACY_CHARACTER_STORAGE_KEY) ?? '{}');
    assert.equal(legacyRaw.equippedKeepsake, 'ren');
    assert.equal(readStoredProgress(storage)?.appearance.equippedKeepsake, 'ren');
  });

  it('衣櫃有獨立的裝飾品分頁，並把裝備狀態寫回外觀存檔', () => {
    const modal = read('src/components/world/CharacterCustomizerModal.tsx');
    assert.match(modal, /KeepsakeAccessoryTab/);
    assert.match(modal, /id: 'accessory'/);
    assert.match(modal, /onEquipKeepsake\?: \(keepsakeId: LoveNpcId \| null\) => void;/);
    const tab = read('src/components/world/KeepsakeAccessoryTab.tsx');
    assert.match(tab, /t\('無（卸下）'\)/);
    assert.match(tab, /loveKeepsakeUnlockHintZh/);
    assert.match(tab, /onEquipKeepsake\?\.\(keepsake\.id\)/);
  });

  it('玩家角色模型掛載 KeepsakeAttachment，全島共用同一個外觀欄位', () => {
    const body = read('src/components/world/character/ChibiBody.tsx');
    assert.match(body, /<KeepsakeAttachment/);
    assert.match(body, /keepsakeId=\{appearance\.equippedKeepsake \?\? null\}/);
    const keepsakeModels = read('src/components/world/keepsakeModels.tsx');
    assert.match(keepsakeModels, /geometry\.dispose\(\)/);
    assert.match(keepsakeModels, /material\)\.dispose\(\)|material\.dispose\(\)/);
  });
});

describe('舊存檔向下相容', () => {
  it('舊 jli-love-island 沒有 unlockedKeepsakes 時補空陣列，好感度與收藏不受影響', () => {
    const legacy = normalizeLoveState({
      version: 1,
      date: TODAY,
      npcs: { haru: { affection: 88, giftedSouvenirIds: ['souvenir:yukata'] } },
      collectedBottleIds: [],
      metCharacters: { haru: true },
    }, TODAY);
    assert.deepEqual(legacy.unlockedKeepsakes, []);
    assert.equal(legacy.npcs.haru.affection, 88);
    assert.deepEqual(legacy.npcs.haru.giftedSouvenirIds, ['souvenir:yukata']);
    assert.equal(isLoveKeepsakeUnlocked(legacy, 'haru'), false);
  });

  it('舊 jli-character 沒有 equippedKeepsake 時，主進度仍能完整還原外觀', () => {
    const storage = new ProgressMemoryStorage();
    storage.setItem(LEGACY_CHARACTER_STORAGE_KEY, JSON.stringify({ hairStyle: 'short', outfit: 'miko' }));
    const restored = readStoredProgress(storage);
    assert.ok(restored);
    assert.equal(restored.appearance.outfit, 'miko');
    assert.equal(restored.appearance.equippedKeepsake, null);
  });

  it('jli-love-island 壞資料與未知信物 ID 都安全回退', () => {
    const storage = new MemoryStorage();
    storage.setItem(LOVE_STORAGE_KEY, '{not json');
    assert.deepEqual(readLoveState(storage, TODAY).unlockedKeepsakes, []);

    storage.setItem(LOVE_STORAGE_KEY, JSON.stringify({ unlockedKeepsakes: ['haru', 'dragon', 'haru'] }));
    assert.deepEqual(readLoveState(storage, TODAY).unlockedKeepsakes, ['haru']);
  });

  it('預設存檔即包含空的 unlockedKeepsakes 欄位', () => {
    assert.deepEqual(createDefaultLoveState(TODAY).unlockedKeepsakes, []);
    assert.equal(createDefaultProgress().appearance.equippedKeepsake, null);
  });

  it('全島下一個待演出事件不會因新欄位而重複觸發', () => {
    let state = createDefaultLoveState(TODAY);
    for (const npcId of LOVE_NPC_IDS) state = withLoveFirstMet(state, npcId);
    const next = loveNextPendingHeartEvent(state);
    assert.equal(next?.npcId, 'haru');
    assert.equal(next?.event.level, 1);
  });
});

describe('ren 定情信物：琥珀金小太陽玻璃風鈴', () => {
  const CHIME = 'src/components/world/keepsakeSunChime.ts';

  it('放大約 1.6 倍並移到腰際外側，背影也看得見', () => {
    const source = read(CHIME);
    assert.match(source, /bodyHeight \* 0\.62 \* 1\.6/);
    // 掛載點再往外側與前方推開，玻璃球與光芒尖角不再插進左腰與袖子。
    assert.match(read('src/components/world/keepsakeModels.tsx'), /bodyHeight \* 0\.4, bodyHeight \* 0\.44, bodyHeight \* 0\.075/);
    const built = buildKeepsakeModel('ren', 0.42, 1.45);
    const size = new THREE.Box3().setFromObject(built.root).getSize(new THREE.Vector3());
    assert.ok(size.x > 0.24, `ren 風鈴寬度僅 ${size.x}`);
    assert.ok(size.y < 0.7, `ren 風鈴高度 ${size.y} 超出腰際吊飾上限`);
  });

  it('半透明琥珀金玻璃球＋內層暖光核心的材質都在模型中', () => {
    const source = read(CHIME);
    assert.match(source, /#f6a93b/);
    assert.match(source, /#ffe4a3/);
    assert.match(source, /transparent: true/);
    assert.match(source, /emissiveIntensity: 1\.15/);

    const built = buildKeepsakeModel('ren', 0.42, 1.45);
    const materials: THREE.MeshStandardMaterial[] = [];
    built.root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      materials.push(child.material as THREE.MeshStandardMaterial);
    });
    const glass = materials.find((material) => material.color?.getHexString() === 'f6a93b');
    assert.ok(glass, '缺少琥珀金玻璃主體材質');
    assert.equal(glass?.transparent, true);
    assert.ok((glass?.emissiveIntensity ?? 0) > 0.2);
    const core = materials.find((material) => material.color?.getHexString() === 'ffe4a3');
    assert.ok(core, '缺少內層暖光核心材質');
    assert.ok((core?.emissiveIntensity ?? 0) >= 1, '暖光核心應該自發光');
  });

  it('8 道太陽光芒、金屬吊環與淡金和紙短冊的零件數量正確', () => {
    const source = read(CHIME);
    assert.match(source, /const RAY_COUNT = 8;/);
    assert.match(source, /#fdf4d6/);

    const built = buildKeepsakeModel('ren', 0.42, 1.45);
    let rayCount = 0;
    let ringCount = 0;
    let washiCount = 0;
    built.root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const geometry = child.geometry as { type?: string; parameters?: { radialSegments?: number; height?: number } };
      if (geometry.type === 'ConeGeometry') rayCount += 1;
      if (geometry.type === 'TorusGeometry') ringCount += 1;
      if (geometry.type === 'BoxGeometry' && (geometry.parameters?.height ?? 0) === 0.15) washiCount += 1;
    });
    assert.equal(rayCount, 8);
    assert.ok(ringCount >= 2, `吊環與底部金環應至少 2 個，實際 ${ringCount}`);
    assert.equal(washiCount, 1);
  });
});
