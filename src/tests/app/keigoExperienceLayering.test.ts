import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

/** 本單新增與修改的檔案：一律必須 ≤ 400 行。 */
const TOUCHED_FILES = [
  'src/data/keigo/certificate.ts',
  'src/data/keigo/coaching.ts',
  'src/data/keigo/types.ts',
  'src/data/islandShops.ts',
  'src/features/keigo/engine/kanazawaCertificate.ts',
  'src/features/keigo/hooks/useKanazawaCertificate.ts',
  'src/features/keigo/engine/keigoCoaching.ts',
  'src/features/keigo/engine/keigoStationFlow.ts',
  'src/features/world/engine/teaStreetShopExit.ts',
  'src/features/world/engine/teaStreetBackdrop.ts',
  'src/features/world/engine/teaStreetPlayerGesture.ts',
  'src/data/keigo/ui.ts',
  'src/components/world/tea-street/teaStreetHandProps.ts',
  'src/components/world/tea-street/TeaStreetAdventurer.tsx',
  'src/components/world/tea-street/TeaStreetHud.tsx',
  'src/components/world/tea-street/TeaStreetMenu.tsx',
  'src/components/world/tea-street/TeaStreetScene.tsx',
  'src/components/world/tea-street/TeaStreetBackdrop.tsx',
  'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
  'src/components/world/tea-street/KeigoDialogueOverlay.tsx',
  'src/components/world/tea-street/interior/ShopInteriorStage.tsx',
  'src/components/world/tea-street/interior/ShopInteriorExit.tsx',
  'src/components/progress/KanazawaCertificateSection.tsx',
  'src/components/progress/ProgressHandheldPassport.tsx',
  'src/components/world/CharacterCustomizerModal.tsx',
  'src/app/progress/page.tsx',
  'src/tests/keigo/kanazawaCertificate.test.ts',
  'src/tests/keigo/kanazawaCertificateSection.vitest.ts',
  'src/tests/keigo/keigoWashiTheme.test.ts',
  'src/tests/keigo/keigoOverlayUi.vitest.ts',
  'src/tests/world/teaStreetBackdrop.test.ts',
  'src/tests/keigo/keigoFreeReview.test.ts',
  'src/tests/world/teaStreetShopExit.test.ts',
  'src/tests/world/teaStreetPlayerGesture.test.ts',
  'src/tests/world/teaStreetMobileLayout.test.ts',
  'src/tests/app/keigoExperienceLayering.test.ts',
];

/** 純邏輯檔：不得引入 three／React，也不碰瀏覽器存檔。 */
const ENGINE_FILES = [
  'src/features/keigo/engine/kanazawaCertificate.ts',
  'src/features/keigo/engine/keigoStationFlow.ts',
  'src/features/world/engine/teaStreetShopExit.ts',
  'src/features/world/engine/teaStreetBackdrop.ts',
  'src/features/world/engine/teaStreetPlayerGesture.ts',
];

/** 3D 元件與場景：不得直接呼叫 localStorage。 */
const VIEW_FILES = [
  'src/components/world/tea-street/teaStreetHandProps.ts',
  'src/components/world/tea-street/TeaStreetAdventurer.tsx',
  'src/components/world/tea-street/TeaStreetHud.tsx',
  'src/components/world/tea-street/TeaStreetMenu.tsx',
  'src/components/world/tea-street/TeaStreetScene.tsx',
  'src/components/world/tea-street/TeaStreetBackdrop.tsx',
  'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
  'src/components/world/tea-street/interior/ShopInteriorExit.tsx',
];

describe('金澤敬語體驗優化・分層與檔案行數守則', () => {
  it('本單動到的檔案全部在 400 行以內', () => {
    const over = TOUCHED_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('出口光圈、手持道具與兩階段進度的純邏輯留在 features/engine', () => {
    for (const path of ENGINE_FILES) {
      const code = stripComments(read(path));
      assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|from\s+['"]@react-three/.test(code), false, `${path} 不得引入 3D／React`);
      assert.equal(/localStorage|window\./.test(code), false, `${path} 不得碰瀏覽器 API`);
      assert.equal(/from\s+['"][^'"]*components\//.test(code), false, `${path} 不得反向依賴 components`);
    }
  });

  it('3D 元件不直接讀寫存檔，也不新增 LocalStorage key', () => {
    for (const path of VIEW_FILES) {
      assert.equal(/localStorage/.test(stripComments(read(path))), false, `${path} 不得直接呼叫 localStorage`);
    }
    const flow = stripComments(read('src/features/keigo/engine/keigoStationFlow.ts'));
    assert.match(flow, /export function keigoFreeReviewUnlocked/);
    assert.equal(/localStorage|jli-/.test(flow), false, '自由複習只由記憶體進度推導，不寫存檔');
  });

  it('手持道具只掛在既有手部錨點，不動 public/ 素材', () => {
    const adventurer = stripComments(read('src/components/world/tea-street/TeaStreetAdventurer.tsx'));
    assert.match(adventurer, /cheerHandsRef=\{hands\}/);
    assert.match(adventurer, /createTeaStreetHandProp/);
    const props = stripComments(read('src/components/world/tea-street/teaStreetHandProps.ts'));
    assert.equal(/public\//.test(props), false, '手持道具必須是純幾何，不得引用 public/ 素材');
    assert.match(props, /disposeTeaStreetHandProp/);
  });
});
