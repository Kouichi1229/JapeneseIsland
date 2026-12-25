import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_KEEPSAKES, loveKeepsakeUnlockHintZh } from '@/data/love/keepsakes';
import { LOVE_NPC_BY_ID } from '@/data/love/npcs';
import {
  isLoveKeepsakeId,
  resolveEquippedKeepsake,
  withEquippedKeepsake,
} from '@/features/love/selectors/keepsakes';
import { mergeAppearance } from '@/features/progress/persistence/progressMigration';
import type { LoveNpcId } from '@/features/love/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const CUSTOMIZER = read('src/components/world/CharacterCustomizerModal.tsx');
const ACCESSORY_TAB = read('src/components/world/KeepsakeAccessoryTab.tsx');
const COMPONENTS_CSS = read('src/styles/components.css');
const PAGE = read('src/app/page.tsx');
const PROGRESS_HOOK = read('src/features/progress/hooks/useProgress.ts');

describe('衣櫃「✨ 裝飾品（定情信物）」分類分頁', () => {
  it('分類標籤列確實加入 accessory（keepsake）分頁，且顯示 ✨ 裝飾品', () => {
    assert.match(CUSTOMIZER, /id: 'accessory' as const/);
    assert.match(CUSTOMIZER, /label: t\('✨ 裝飾品'\)/);
    assert.match(CUSTOMIZER, /setWardrobeTab\(item\.id\)/);
    assert.match(CUSTOMIZER, /wardrobeTab === 'accessory' && <KeepsakeAccessoryTab/);
  });

  it('分頁按鈕帶 is-keepsake 樣式與已解鎖數量徽章，並附橫向捲動提示', () => {
    assert.match(CUSTOMIZER, /item\.id === 'accessory' \? 'is-keepsake' : ''/);
    assert.match(CUSTOMIZER, /customizer-category-badge/);
    assert.match(CUSTOMIZER, /keepsakes\.unlockedKeepsakes\.length/);
    assert.match(CUSTOMIZER, /customizer-category-scroll-hint/);
    assert.match(CUSTOMIZER, /橫向滑動分類列/);
  });

  it('分類列在桌面換行、手機保留橫向捲動與右側漸層提示，不會把最後一頁截掉', () => {
    assert.match(COMPONENTS_CSS, /\.customizer-category-tabs\{[^}]*flex-wrap:wrap/);
    assert.match(COMPONENTS_CSS, /\.customizer-category-tab\.is-keepsake\{/);
    assert.match(COMPONENTS_CSS, /\.customizer-category-scroll-hint\{display:none/);
    assert.match(COMPONENTS_CSS, /@media\(max-width:767px\)\{\.customizer-category-tabs\{[^}]*flex-wrap:nowrap/);
    assert.match(COMPONENTS_CSS, /@media\(max-width:767px\)\{[^@]*\.customizer-category-scroll-hint\{display:block\}/);
    assert.match(COMPONENTS_CSS, /mask-image:linear-gradient\(90deg,#000 0,#000 calc\(100% - 22px\),transparent 100%\)/);
  });

  it('分頁內容含「無（卸下）」與六位角色的定情信物卡片', () => {
    assert.match(ACCESSORY_TAB, /t\('無（卸下）'\)/);
    assert.match(ACCESSORY_TAB, /onEquipKeepsake\?\.\(null\)/);
    assert.match(ACCESSORY_TAB, /LOVE_KEEPSAKES\.map\(\(keepsake\) =>/);
    assert.equal(LOVE_KEEPSAKES.length, 6);
    for (const id of ['haru', 'momo', 'ren', 'kotoha', 'reina', 'shion']) {
      assert.ok(LOVE_KEEPSAKES.some((keepsake) => keepsake.id === id), `${id} 缺少定情信物`);
    }
  });

  it('未解鎖卡片顯示鎖定狀態與「與｛角色名｝達成 Lv.5 滿溢紅心告白事件解鎖」提示', () => {
    assert.match(ACCESSORY_TAB, /const unlocked = unlockedKeepsakes\.includes\(keepsake\.id\)/);
    assert.match(ACCESSORY_TAB, /loveKeepsakeUnlockHintZh\(npc\?\.name \?\? keepsake\.nameZh\)/);
    assert.match(ACCESSORY_TAB, /disabled=\{locked\}/);
    assert.match(ACCESSORY_TAB, /grayscale\(1\)/);
    assert.equal(loveKeepsakeUnlockHintZh(LOVE_NPC_BY_ID.get('reina')?.name ?? 'レイナ'), '與レイナ達成 Lv.5 滿溢紅心告白事件解鎖');
  });

  it('已解鎖點選即套用到 3D 預覽，未解鎖的信物一律視為卸下', () => {
    assert.match(ACCESSORY_TAB, /onClick=\{onClick\}/);
    assert.match(ACCESSORY_TAB, /\(\) => onEquipKeepsake\?\.\(keepsake\.id\)/);
    const unlocked: LoveNpcId[] = ['haru'];
    assert.equal(resolveEquippedKeepsake('haru', unlocked), 'haru');
    assert.equal(resolveEquippedKeepsake('shion', unlocked), null);
    assert.equal(resolveEquippedKeepsake(null, unlocked), null);
    assert.equal(isLoveKeepsakeId('haru'), true);
    assert.equal(isLoveKeepsakeId('unknown'), false);
  });

  it('withEquippedKeepsake 只換信物欄位，未解鎖或未持有時退回卸下', () => {
    const appearance = mergeAppearance({ headwear: 'straw-hat', outfit: 'hakone-yukata' });
    const equipped = withEquippedKeepsake(appearance, 'haru', ['haru', 'ren']);
    assert.equal(equipped.equippedKeepsake, 'haru');
    assert.equal(equipped.headwear, appearance.headwear);
    assert.equal(equipped.outfit, appearance.outfit);
    assert.equal(withEquippedKeepsake(appearance, 'momo', ['haru']).equippedKeepsake, null);
    assert.equal(withEquippedKeepsake(equipped, null, ['haru']).equippedKeepsake, null);
  });

  it('衣櫃點擊信物時透過 onAppearanceChange 立即寫回外觀存檔，不依賴外層額外接線', () => {
    assert.match(CUSTOMIZER, /const keepsakeSelection = resolveEquippedKeepsake\(/);
    assert.match(CUSTOMIZER, /const selectKeepsake = \(keepsakeId: LoveNpcId \| null\) => \{/);
    assert.match(CUSTOMIZER, /withEquippedKeepsake\(appearance, keepsakeId, keepsakes\.unlockedKeepsakes\)/);
    assert.match(CUSTOMIZER, /update\(next\);/);
    assert.match(CUSTOMIZER, /onEquipKeepsake=\{selectKeepsake\}/);
    assert.match(CUSTOMIZER, /const finishWardrobe = \(\) => \{[\s\S]*onAppearanceChange\(appearance\);[\s\S]*onClose\(\);[\s\S]*\};/);
    assert.match(CUSTOMIZER, /onClick=\{finishWardrobe\}/);
  });

  it('存檔層提供只更新信物欄位的 action，完成衣櫃時不會被舊外觀覆蓋回 null', () => {
    assert.match(PROGRESS_HOOK, /const setEquippedKeepsake = useCallback/);
    assert.match(PROGRESS_HOOK, /appearance: \{ \.\.\.value\.appearance, equippedKeepsake: keepsakeId \}/);
    assert.match(PAGE, /setEquippedKeepsake,/);
    assert.match(PAGE, /onEquipKeepsake=\{setEquippedKeepsake\}/);
  });

  it('信物卡片帶 data-keepsake-id 與 aria-pressed，選中框使用藍框樣式', () => {
    assert.match(ACCESSORY_TAB, /data-keepsake-id=\{key\}/);
    assert.match(ACCESSORY_TAB, /aria-pressed=\{selected\}/);
    assert.match(COMPONENTS_CSS, /\.keepsake-card\.selected\{[^}]*border-color:#5b8def/);
  });
});
