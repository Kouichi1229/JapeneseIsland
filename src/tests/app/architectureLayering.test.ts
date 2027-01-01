import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

/** PR3 動到的檔案：一律必須 < 400 行。 */
const REFACTORED_FILES = [
  'src/components/world/love/LoveIslandScene.tsx', 'src/components/world/love/LoveIslandSandbox.tsx',
  'src/components/world/love/LoveIslandEnvironment.tsx', 'src/components/world/love/LoveIslandCast.tsx',
  'src/components/world/love/LoveNpc.tsx', 'src/components/world/love/useLoveWalker.ts',
  'src/components/world/shared/IslandCanvas.tsx', 'src/components/world/shared/islandCanvasSettings.ts',
  'src/components/world/shared/soloCanvasLock.ts', 'src/components/world/shared/useSoloWebGLCanvas.ts',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx', 'src/components/islands/okinawa/SouvenirRewardModal.tsx',
  'src/components/vocabRpg/TeaShopCanvas.tsx', 'src/components/vocabRpg/BattleStageCanvas.tsx',
  'src/components/vocabRpg/IslandOverviewCanvas.tsx', 'src/components/vocabRpg/CharacterPreviewCanvas.tsx',
  'src/utils/dracoLoader.ts', 'src/features/love/audio/loveAudioManager.ts',
  'src/features/love/audio/bgm/loveBgmMix.ts', 'src/features/love/audio/bgm/loveBgmFade.ts',
  'src/features/love/audio/bgm/loveBgmSynth.ts', 'src/features/love/audio/bgm/loveBgmChannel.ts',
  'src/features/love/audio/loveVisibilityGuard.ts', 'src/features/love/engine/loveInteractTargets.ts',
];

describe('四層架構分層守則', () => {
  it('src/features/ 不得反向 import src/components/', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/features'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const code = stripComments(readFileSync(file, 'utf8'));
      for (const match of code.matchAll(/(?:from\s+|import\(\s*)['"]([^'"]+)['"]/g)) {
        if (/(^|\/)components\//.test(match[1])) offenders.push(`${file} → ${match[1]}`);
      }
    }
    assert.deepEqual(offenders, []);
  });

  it('src/data/ 不得引入 React 或瀏覽器 API', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/data'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const code = stripComments(readFileSync(file, 'utf8'));
      if (/from\s+['"]react['"]|from\s+['"]@react-three|from\s+['"]next\//.test(code)) offenders.push(file);
    }
    assert.deepEqual(offenders, []);
  });
});

describe('PR3 檔案行數上限', () => {
  it('所有動到的檔案都必須在 400 行以內', () => {
    const over = REFACTORED_FILES.map((path) => ({
      path,
      lines: readFileSync(join(ROOT, path), 'utf8').split('\n').length,
    })).filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('LoveIslandScene 保持精簡組裝層（250～320 行）', () => {
    const lines = readFileSync(join(ROOT, 'src/components/world/love/LoveIslandScene.tsx'), 'utf8').split('\n').length;
    assert.ok(lines >= 250 && lines <= 320, `LoveIslandScene 目前 ${lines} 行`);
  });
});

/** PR4 動到的檔案：一律必須 < 400 行。 */
const PR4_FILES = [
  'src/app/island/[islandId]/page.tsx', 'src/components/audio/BgmManager.tsx',
  'src/components/layout/ThemeSwitcher.tsx', 'src/components/world/CharacterCustomizerModal.tsx',
  'src/components/world/wardrobe/stageThemes.ts', 'src/components/island/KanaWritingPractice.tsx',
  'src/components/island/IslandLandscapeView.tsx', 'src/components/island/IslandShopModal.tsx',
  'src/components/island/LandscapeQuizCard.tsx', 'src/components/island/lazyIslandPages.tsx',
  'src/data/changelog.ts', 'src/data/stageThemes.ts',
  'src/data/culture/geographyQuizGenerator.ts', 'src/data/love/types.ts',
  'src/data/vocabRpg/types.ts', 'src/data/vocabRpg/constants.ts',
  'src/data/vocabRpg/chapters.ts', 'src/data/vocabRpg/equipment.ts',
  'src/data/vocabRpg/island.ts', 'src/features/progress/hooks/useVisitedIslandIds.ts',
  'src/features/progress/persistence/visitedIslandsStorage.ts', 'src/types/icons.ts',
  'src/utils/canalIsland.ts', 'src/utils/karaokeIsland.ts',
];

/** 新增的領域模組資料夾：裡面每個檔案都必須 < 400 行。 */
const PR4_DIRS = [
  'src/features/study',
  'src/features/canal',
  'src/features/wardrobe',
  'src/features/writing',
  'src/features/theme',
  'src/features/vocabRpg',
  'src/features/karaoke',
  'src/features/culture/geography',
];

/** `src/utils/` 只允許既有的通用工具；新檔案請放進 `features/<領域>/` 或 `data/`。 */
const UTILS_ALLOWED = new Set([
  'canalIsland.ts',
  'canvasQuality.ts',
  'chunkLoadRecovery.ts',
  'dailyTreasure.ts',
  'dracoLoader.ts',
  'faceTexture.ts',
  'furigana.ts',
  'japaneseSpeech.ts',
  'kanaAudio.ts',
  'karaokeAudio.ts',
  'karaokeIsland.ts',
  'okinawaIsland.ts',
  'quizQuestion.ts',
  'sharedResourceRegistry.ts',
  'shuffle.ts',
  'soundEffects.ts',
  'threeResources.tsx',
]);

/**
 * 已知且暫存的 data → features 反向相依（PR4 範圍外，待文化模組型別下沉時一併處理）。
 */
const KNOWN_DATA_REVERSE_IMPORTS = ['/src/data/culture/'];

/** 只剩 `export ... from '...'` 的相容轉接檔。 */
function isReExportShim(code: string): boolean {
  const stripped = stripComments(code)
    .replace(/export\s+(?:\*|\{[\s\S]*?\})\s+from\s+['"][^'"]+['"];/g, '')
    .trim();
  return stripped.length === 0 && /export\s+/.test(code);
}

/** 以「實際行數」計算：檔案結尾的換行不算一行。 */
function lineCount(path: string): number {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
}

describe('PR4 四層架構清理守則', () => {
  it('src/data/ 不得反向 import components／features／utils／hooks', () => {
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src/data'))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const source = readFileSync(file, 'utf8');
      // 純 re-export 的相容 barrel（例如 geographyQuizGenerator）允許指向新位置。
      if (isReExportShim(source)) continue;
      const code = stripComments(source);
      for (const match of code.matchAll(/(?:from\s+|import\(\s*)['"]([^'"]+)['"]/g)) {
        if (/(^|\/)(components|features|utils|hooks)\//.test(match[1])) offenders.push(`${file} → ${match[1]}`);
      }
    }
    // 既有債：data/culture/* 仍直接引用 features/culture/types，屬後續單檔 PR 範圍。
    const unexpected = offenders.filter((entry) => !KNOWN_DATA_REVERSE_IMPORTS.some((known) => entry.includes(known)));
    assert.deepEqual(unexpected, []);
  });

  it('src/utils/ 不得新增領域邏輯檔案（只能保留既有通用工具與相容 shim）', () => {
    const unexpected = readdirSync(join(ROOT, 'src/utils'))
      .filter((name) => statSync(join(ROOT, 'src/utils', name)).isFile())
      .filter((name) => !UTILS_ALLOWED.has(name));
    assert.deepEqual(unexpected, []);

    const shims = [
      'src/utils/canalIsland.ts',
      'src/utils/karaokeIsland.ts',
      ...readdirSync(join(ROOT, 'src/utils/vocabRpg')).map((name) => `src/utils/vocabRpg/${name}`),
    ];
    const offenders = shims.filter((path) => !isReExportShim(readFileSync(join(ROOT, path), 'utf8')));
    assert.deepEqual(offenders, []);
  });

  it('已抽離存檔的元件不再直接呼叫 localStorage', () => {
    const targets = [
      'src/app/island/[islandId]/page.tsx',
      'src/components/audio/BgmManager.tsx',
      'src/components/layout/ThemeSwitcher.tsx',
      'src/components/world/CharacterCustomizerModal.tsx',
      'src/components/world/wardrobe/stageThemes.ts',
      'src/components/island/KanaWritingPractice.tsx',
      'src/components/island/IslandLandscapeView.tsx',
    ];
    const offenders = targets.filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('PR4 動到的檔案與新增模組全部在 400 行以內', () => {
    const dirFiles = PR4_DIRS.flatMap((dir) => walk(join(ROOT, dir))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path)));
    const over = [...new Set([...PR4_FILES, ...dirFiles])]
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('data 層的 GameIconName 契約與 GameIcons.tsx 完全一致', () => {
    const names = (source: string) => {
      const block = source.match(/export type GameIconName =([\s\S]*?);/)?.[1] ?? '';
      return block.split('|').map((token) => token.trim().replace(/['"]/g, '')).filter(Boolean).sort();
    };
    const contract = names(readFileSync(join(ROOT, 'src/types/icons.ts'), 'utf8'));
    const component = names(readFileSync(join(ROOT, 'src/components/ui/GameIcons.tsx'), 'utf8'));
    assert.ok(contract.length > 0);
    assert.deepEqual(contract, component);
  });
});

/** 本章（單字冒險島出題純淨度、和風 HUD、三章浮空島）新增或改寫的檔案。 */
const VOCAB_RPG_UI_FILES = [
  'src/components/vocabRpg/BattleTopBar.tsx',
  'src/components/vocabRpg/BattleView.tsx',
  'src/components/vocabRpg/HpBars.tsx',
  'src/components/vocabRpg/QuestionCard.tsx',
  'src/components/vocabRpg/ChapterMapView.tsx',
  'src/components/vocabRpg/VrpgMapHeader.tsx',
  'src/components/vocabRpg/PrepShopBanner.tsx',
  'src/components/vocabRpg/CoinPurse.tsx',
  'src/components/vocabRpg/TeaShopView.tsx',
  'src/components/vocabRpg/EquipmentSlots.tsx',
  'src/components/vocabRpg/CharacterStatsPanel.tsx',
  'src/components/vocabRpg/CharacterEquipmentPanel.tsx',
  'src/components/vocabRpg/art/StatIcons.tsx',
  'src/tests/vocabRpg/prepShopVisual.vitest.ts',
  'src/components/vocabRpg/art/IslandHero3D.ts',
  'src/components/vocabRpg/art/SceneAtmosphere3D.ts',
  'src/components/vocabRpg/art/islandHero/chapterIslandThemes.ts',
  'src/components/vocabRpg/art/islandHero/autumnCapitalIsland3D.ts',
  'src/components/vocabRpg/art/islandHero/divineRealmIsland3D.ts',
  'src/features/vocabRpg/engine/exampleDistractors.ts',
  'src/features/vocabRpg/engine/questionGenerator.ts',
  'src/features/vocabRpg/engine/wordHints.ts',
];

describe('單字冒險島 UI 與出題引擎分層守則', () => {
  it('本章所有檔案都在 400 行以內', () => {
    const over = VOCAB_RPG_UI_FILES.map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('出題與干擾項邏輯留在 features/vocabRpg/engine，且不反向依賴 components', () => {
    const engine = walk(join(ROOT, 'src/features/vocabRpg/engine'))
      .filter((path) => /\.ts$/.test(path));
    assert.ok(engine.some((path) => path.endsWith('exampleDistractors.ts')));
    const offenders = engine.filter((path) => {
      const code = stripComments(readFileSync(path, 'utf8'));
      return /from\s+['"][^'"]*components\//.test(code);
    });
    assert.deepEqual(offenders, []);
  });

  it('3D 島嶼元件不直接寫 localStorage', () => {
    const islandFiles = VOCAB_RPG_UI_FILES.filter((path) => /Island|Scene/.test(path));
    const offenders = islandFiles.filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
  });
});

/** 沖繩島半徑擴充與瀨長島白色露台：本次動到的檔案。 */
const OKINAWA_TERRACE_FILES = [
  'src/features/okinawa/engine/okinawaWalkSurface.ts',
  'src/components/world/scenes/okinawa/landmarks/senagaTerrace.tsx',
  'src/components/world/scenes/okinawa/landmarks/sobaShop.tsx',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  'src/components/islands/okinawa/okinawaCoastalPath.tsx',
  'src/components/islands/okinawa/okinawaStreetModels.tsx',
  'src/data/okinawaSceneLayout.ts',
  'src/tests/okinawa/okinawaWalkSurface.test.ts',
];

describe('沖繩瀨長島露台分層守則', () => {
  it('本次動到的檔案全部在 400 行以內', () => {
    const over = OKINAWA_TERRACE_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('地形高度純計算留在 features/okinawa/engine，不引入 three 或 React', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaWalkSurface.ts'), 'utf8'));
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|from\s+['"]@react-three/.test(code), false);
    assert.equal(/localStorage/.test(code), false);
  });

  it('3D 場景只透過 features 的常數取得露台尺寸，不自己硬寫高度', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaStreetScene.tsx'), 'utf8'));
    assert.ok(/from\s+['"][^'"]*features\/okinawa\/engine\/okinawaWalkSurface['"]/.test(code));
  });
});

/** 沖繩石獅子門柱與竹富島星砂海灘重製：本次動到的檔案。 */
const OKINAWA_SHISA_BEACH_FILES = [
  'src/components/world/scenes/okinawa/ShisaGate.tsx',
  'src/components/world/scenes/okinawa/landmarks/tsuboya.tsx',
  'src/components/world/scenes/okinawa/landmarks/taketomiBeach.tsx',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/okinawaModels.tsx',
  'src/components/islands/okinawa/okinawaCoastalPath.tsx',
  'src/features/okinawa/engine/okinawaCoast.ts',
  'src/data/okinawaSceneLayout.ts',
  'src/tests/okinawa/okinawaCoast.test.ts',
];

/** 竹富島海灘零件資料夾：裡面每個檔案都必須 < 400 行。 */
const OKINAWA_SHISA_BEACH_DIRS = [
  'src/components/world/scenes/okinawa/landmarks/taketomi',
];

describe('沖繩石獅子門柱與竹富島沙灘分層守則', () => {
  it('本次動到的檔案與新增模組全部在 400 行以內', () => {
    const dirFiles = OKINAWA_SHISA_BEACH_DIRS.flatMap((dir) => walk(join(ROOT, dir))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path)));
    const over = [...new Set([...OKINAWA_SHISA_BEACH_FILES, ...dirFiles])]
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('沙灘幾何純計算留在 features/okinawa/engine，不引入 three 或 React', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaCoast.ts'), 'utf8'));
    assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|from\s+['"]@react-three/.test(code), false);
    assert.equal(/localStorage/.test(code), false);
  });

  it('沙灘場景只透過 features 的常數取得扇區角度，不自己硬寫半徑', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx'), 'utf8'));
    assert.ok(/from\s+['"][^'"]*features\/okinawa\/engine\/okinawaCoast['"]/.test(code));
  });

  it('海堤護欄的缺口判斷只在 features 定義一次，場景不重複實作', () => {
    const coastPath = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/okinawaCoastalPath.tsx'), 'utf8'));
    assert.ok(/from\s+['"][^'"]*features\/okinawa\/engine\/okinawaCoast['"]/.test(coastPath));
    assert.equal(/TERRACE_ARC_FROM|function inTerraceGap/.test(coastPath), false);
  });
});

/** 心動相簿（CG Gallery）與 Lv.2 CG 演出：本次動到與新增的檔案。 */
const LOVE_CG_FILES = [
  'src/data/love/loveCgs.ts', 'src/features/love/types.ts',
  'src/features/love/persistence/loveCgStorage.ts', 'src/features/love/persistence/loveCgSaveAdapter.ts',
  'src/features/love/hooks/useLoveCgUnlocked.ts', 'src/features/progress/persistence/saveCodeBundle.ts',
  'src/components/world/love/LoveCgGalleryModal.tsx', 'src/components/world/love/LoveCgCard.tsx',
  'src/components/world/love/LoveCgLightbox.tsx', 'src/components/world/love/LoveCgAvatar.tsx',
  'src/components/world/love/LoveCutsceneCgStage.tsx', 'src/components/world/love/HeartEventCutscene.tsx',
  'src/components/world/love/LoveHud.tsx', 'src/components/world/love/LoveIslandChrome.tsx',
  'src/components/world/love/LoveIslandEventLayer.tsx', 'src/components/world/love/LoveIslandSandbox.tsx',
  'src/components/world/love/LoveAlbumIcon.tsx', 'src/components/world/keepsakeSunChime.ts',
  'src/components/world/keepsakeModels.tsx', 'src/components/world/KeepsakeAccessoryTab.tsx',
  'src/components/avatar/KeepsakePreviewSvg.tsx', 'src/data/love/keepsakes.ts',
  'src/tests/love/loveCgStorage.test.ts', 'src/tests/love/loveKeepsakes.test.ts',
  'src/tests/love/loveDirector.test.ts', 'src/tests/love/loveAlbumIconAndChimeUi.test.ts',
];

describe('心動相簿與 CG 演出分層守則', () => {
  it('本次新增與修改的檔案全部在 400 行以內', () => {
    const over = LOVE_CG_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('CG 清單留在 data/love，且不引入 React／瀏覽器 API／Three.js', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/data/love/loveCgs.ts'), 'utf8'));
    assert.equal(/from\s+['"]react['"]|@react-three|from\s+['"]three['"]/.test(code), false);
    assert.equal(/localStorage|window\./.test(code), false);
    assert.ok(/export const LOVE_CGS/.test(code));
  });

  it('CG 解鎖持久化與 adapter 不反向依賴 components，也不讓元件直接碰 localStorage', () => {
    const storageCode = stripComments(readFileSync(join(ROOT, 'src/features/love/persistence/loveCgStorage.ts'), 'utf8'));
    const adapterCode = stripComments(readFileSync(join(ROOT, 'src/features/love/persistence/loveCgSaveAdapter.ts'), 'utf8'));
    assert.equal(/from\s+['"][^'"]*components\//.test(storageCode), false);
    assert.equal(/from\s+['"][^'"]*components\//.test(adapterCode), false);
    assert.ok(/jli_love_unlocked_cgs_v1/.test(storageCode));

    const offenders = LOVE_CG_FILES
      .filter((path) => path.startsWith('src/components/'))
      .filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('CG adapter 已掛進 JLI1- 存檔碼標準流程', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/features/progress/persistence/saveCodeBundle.ts'), 'utf8'));
    assert.ok(/splitLoveCgState|attachLoveCgState|writeLoveCgState/.test(code));
    assert.equal(/localStorage/.test(code), false);
  });
});
