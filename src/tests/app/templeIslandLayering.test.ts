import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function lineCount(path: string): number {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function read(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8');
}

/** 分島施工單新增或修改的檔案（古剎・除夜鐘島獨立化）。 */
const TEMPLE_FILES = [
  'src/data/culture/templeIsland.ts',
  'src/data/culture/templeIslandCopy.ts',
  'src/data/culture/shrineIslandDeck.ts',
  'src/features/culture/temple/engine/templeIslandGeometry.ts',
  'src/features/culture/temple/engine/templeIslandWalk.ts',
  'src/features/culture/temple/engine/templeIslandCollision.ts',
  'src/features/culture/temple/engine/templeSignLayout.ts',
  'src/features/culture/temple/engine/templeWorshipMode.ts',
  'src/features/culture/temple/hooks/useTempleWorship.ts',
  'src/components/islands/temple-joya/TempleIslandPage.tsx',
  'src/components/islands/temple-joya/TempleJoyaScene.tsx',
  'src/components/islands/temple-joya/useTempleIslandController.ts',
  'src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx',
  'src/components/islands/temple-joya/scenes/useTempleWalker.ts',
  'src/components/islands/temple-joya/scenes/templeCameraRig.tsx',
  'src/components/islands/temple-joya/scene/TempleIslandScene.tsx',
  'src/components/islands/temple-joya/scene/TempleIslandTerrace.tsx',
  'src/components/islands/temple-joya/scene/templeMaterials.ts',
  'src/components/islands/temple-joya/panels/TemplePilgrimagePanel.tsx',
  'src/components/islands/shrine-goshuin/ShrineIslandPage.tsx',
  'src/components/islands/shrine-goshuin/ShrineCatalogPanel.tsx',
  'src/components/islands/shrine-goshuin/scenes/useShrineWalker.ts',
  'src/components/islands/shrine-goshuin/scenes/ShrineSceneContents.tsx',
  'src/components/islands/shrine-goshuin/scenes/shrineSceneTypes.ts',
  'src/components/islands/shrine-goshuin/scenes/islandStructures.tsx',
  'src/components/islands/shrine-goshuin/scenes/forest.ts',
  'src/components/world/scenes/landmarks/templeJoya.tsx',
  'src/components/world/scenes/WorldLandmarks.tsx',
  'src/components/world/scenes/WorldIslands.tsx',
  'src/data/islands.ts',
  'src/data/islandsDataB.ts',
  'src/data/worldArchipelagoLayout.ts',
  'src/i18n/content/islands.en.ts',
  'src/app/island/[islandId]/page.tsx',
  'src/components/island/lazyIslandPages.tsx',
  'src/tests/culture/templeIsland.test.ts',
  'src/tests/culture/templePilgrimage.test.ts',
  'src/tests/culture/templeRitualUi.vitest.ts',
  'src/tests/world/worldArchipelagoLayout.test.ts',
  // 施工單 1/2：首頁古剎島外部碰撞、參道自動走位與四大古剎專屬體驗。
  'src/data/culture/templeJoyaWalkPlan.ts',
  'src/data/culture/templeWalkNodes.ts',
  'src/data/culture/templeSignature.ts',
  'src/data/culture/templeSignatureCopy.ts',
  'src/features/world/engine/templeJoyaWalk.ts',
  'src/features/culture/temple/engine/templeWalkRoute.ts',
  'src/features/culture/temple/engine/templeSignatureRitual.ts',
  'src/features/culture/temple/hooks/useTempleBellQuest.ts',
  'src/features/culture/temple/hooks/useTempleSignature.ts',
  'src/components/islands/temple-joya/panels/TempleSignaturePanel.tsx',
  'src/components/islands/temple-joya/scene/AsakusaTempleGroup.tsx',
  'src/components/islands/temple-joya/scene/KyotoTempleGroup.tsx',
  'src/components/islands/temple-joya/scene/NaraTempleGroup.tsx',
  'src/components/islands/temple-joya/scene/KamakuraTempleGroup.tsx',
  'src/components/islands/temple-joya/scene/TempleGroupHall.tsx',
  'src/components/islands/temple-joya/scene/TempleGroupTrees.tsx',
  'src/components/islands/temple-joya/scene/TempleTerrace.tsx',
  'src/components/islands/temple-joya/panels/TempleHudSwitcher.tsx',
  'src/data/culture/templeGroups.ts',
  'src/data/culture/templeSwitchCopy.ts',
  'src/components/islands/temple-joya/scene/TempleOtowaStage.tsx',
  'src/components/islands/temple-joya/scene/TempleDaibutsuShrine.tsx',
  'src/components/islands/temple-joya/scene/TempleHaseBuddha.tsx',
  'src/components/islands/temple-joya/scene/templeSignatureMaterials.ts',
  'src/tests/world/templeJoyaWalkCollision.test.ts',
  'src/tests/culture/templeStepAutoWalk.test.ts',
  'src/tests/culture/templeSignatureRitual.test.ts',
  // 施工單：梵鐘懸吊結構、納經所招牌淨空與 3D 禮儀動作手勢。
  'src/features/culture/temple/engine/templeBellHanger.ts',
  'src/features/culture/temple/engine/templeNokyoshoSign.ts',
  'src/components/islands/temple-joya/scene/TempleBronzeBell.tsx',
  'src/tests/culture/templeBellSuspension.test.ts',
  'src/tests/culture/templeNokyoshoSign.test.ts',
  'src/tests/culture/templeGestureArmPose.test.ts',
];

const TEMPLE_DIRS = [
  'src/features/culture/temple',
  'src/components/islands/temple-joya',
];

describe('古剎・除夜鐘島分層守則', () => {
  it('新增與修改的檔案全部在 400 行以內', () => {
    const dirFiles = TEMPLE_DIRS.flatMap((dir) => walk(join(ROOT, dir))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path)));
    const over = [...new Set([...TEMPLE_FILES, ...dirFiles])]
      .filter((path) => existsSync(join(ROOT, path)))
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('古剎純計算留在 features/culture/temple/engine，不引入 three／React／瀏覽器 API', () => {
    const files = walk(join(ROOT, 'src/features/culture/temple/engine')).filter((path) => /\.ts$/.test(path));
    assert.ok(files.length >= 4);
    const offenders = files.filter((path) => {
      const code = stripComments(readFileSync(path, 'utf8'));
      return /from\s+['"](three|react|@react-three)['"]/.test(code) || /localStorage|window\./.test(code);
    });
    assert.deepEqual(offenders, []);
  });

  it('引擎不反向依賴 components 層', () => {
    const offenders = walk(join(ROOT, 'src/features/culture/temple'))
      .filter((path) => /\.ts$/.test(path))
      .filter((path) => /from\s+['"][^'"]*components\//.test(stripComments(readFileSync(path, 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('data 層的古剎佈局與文案不引入 React、three 或瀏覽器 API', () => {
    const offenders = ['src/data/culture/templeIsland.ts', 'src/data/culture/templeIslandCopy.ts', 'src/data/culture/shrineIslandDeck.ts']
      .filter((path) => {
        const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
        return /from\s+['"](react|three|@react-three|next)/.test(code) || /localStorage|window\./.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('古剎 3D 元件不直接讀寫 localStorage，也不自行 new DRACOLoader', () => {
    const offenders = walk(join(ROOT, 'src/components/islands/temple-joya'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .filter((path) => {
        const code = stripComments(readFileSync(path, 'utf8'));
        return /localStorage|new DRACOLoader/.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('古剎 3D 元件只透過 data／engine 取得尺寸，不自己硬寫座標', () => {
    const terrace = stripComments(read('src/components/islands/temple-joya/scene/TempleIslandTerrace.tsx'));
    assert.match(terrace, /from\s+['"]@\/data\/culture\/templeIsland['"]/);
    const walker = stripComments(read('src/components/islands/temple-joya/scenes/useTempleWalker.ts'));
    assert.match(walker, /features\/culture\/temple\/engine\/templeIslandWalk/);
    assert.match(walker, /templeIslandWalkable/);
    assert.match(walker, /templeStepAllowed/);
  });

  it('古剎島台與四座古剎建築群都掛進獨立島場景，且不再有連通橋', () => {
    const scene = read('src/components/islands/temple-joya/scene/TempleIslandScene.tsx');
    for (const part of ['TempleIslandPlatform', 'TempleStonePath', 'TempleCenser', 'TempleNokyosho', 'TempleStepMarkers']) {
      assert.ok(scene.includes(part), `古剎場景缺少 ${part}`);
    }
    for (const group of ['AsakusaTempleGroup', 'KyotoTempleGroup', 'NaraTempleGroup', 'KamakuraTempleGroup']) {
      assert.ok(scene.includes(`<${group}`), `古剎場景缺少 ${group}`);
    }
    assert.equal(scene.includes('TempleBridge'), false, '獨立島不該再有連通橋');
    const asakusa = read('src/components/islands/temple-joya/scene/AsakusaTempleGroup.tsx');
    for (const part of ['TempleSanmon', 'TempleNakamise', 'TempleHozomon', 'TempleBellTower', 'TempleHondo', 'TemplePagoda']) {
      assert.ok(asakusa.includes(`<${part}`), `淺草建築群缺少 ${part}`);
    }
    const contents = read('src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx');
    assert.match(contents, /TempleIslandScene/);
  });

  it('四座古剎的建築群各自獨立：只有淺草有雷門、仲見世通與寶藏門', () => {
    const scene = read('src/components/islands/temple-joya/scene/TempleIslandScene.tsx');
    for (const [group, component] of [
      ['asakusa-kinryu', 'AsakusaTempleGroup'],
      ['kyoto-otowa', 'KyotoTempleGroup'],
      ['nara-daibutsu', 'NaraTempleGroup'],
      ['kamakura-hase', 'KamakuraTempleGroup'],
    ] as const) {
      assert.ok(
        scene.includes(`group === "${group}" && <${component}`),
        `${group} 必須條件渲染自己的建築群`,
      );
    }
    for (const file of ['KyotoTempleGroup', 'NaraTempleGroup', 'KamakuraTempleGroup']) {
      const source = stripComments(read(`src/components/islands/temple-joya/scene/${file}.tsx`));
      for (const shared of ['TempleSanmon', 'TempleNakamise', 'TempleHozomon']) {
        assert.equal(source.includes(shared), false, `${file} 不得共用 ${shared}`);
      }
      assert.match(source, /from "@\/data\/culture\/templeGroups"/, `${file} 必須讀 templeGroups 的尺寸`);
    }
    const groups = stripComments(read('src/data/culture/templeGroups.ts'));
    assert.equal(/from\s+['"](react|three|@react-three)/.test(groups), false, 'templeGroups 不得引入 React／three');
    assert.match(groups, /export function templeBuildingGroup/);
    assert.match(groups, /export function templePaving/);
  });

  it('左上角 HUD 有「🏯 切換古剎」快捷選擇器，列出四座古剎與御朱印狀態', () => {
    const switcher = read('src/components/islands/temple-joya/panels/TempleHudSwitcher.tsx');
    assert.match(switcher, /TEMPLE_SHRINE_GOSHUIN\.map/);
    assert.match(switcher, /templeSwitchCopy/);
    assert.match(switcher, /aria-expanded/);
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /<TempleHudSwitcher/);
    assert.match(page, /onSelect=\{handleSelectTemple\}/);
    const css = read('src/styles/templeRitual.css');
    assert.match(css, /\.temple-hud-switcher-menu\{/);
    assert.match(css, /\.temple-hud-switcher-option\.is-selected\{/);
  });

  it('神社島場景不再組裝古寺，右側面板只剩神社動線', () => {
    const shrineScene = read('src/components/islands/shrine-goshuin/scenes/ShrineSceneContents.tsx');
    assert.equal(shrineScene.includes('TempleIslandScene'), false);
    const shrinePage = read('src/components/islands/shrine-goshuin/ShrineIslandPage.tsx');
    assert.equal(shrinePage.includes('useTempleWorship'), false);
    assert.equal(shrinePage.includes('TempleApproach'), false);
    assert.equal(shrinePage.includes('TempleStepPanel'), false);
    assert.equal(shrinePage.includes('TempleBellQuestPanel'), false);
    assert.match(shrinePage, /<ShrineApproach/);
    const shrineWalker = stripComments(read('src/components/islands/shrine-goshuin/scenes/useShrineWalker.ts'));
    assert.equal(shrineWalker.includes('templeIslandWalk'), false);
    assert.equal(shrineWalker.includes('worshipModeAt'), false);
  });

  it('獨立頁面：古剎頁只掛五步動線、108 鐘入口與四大古剎圖鑑', () => {
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /<TemplePilgrimagePanel/);
    assert.match(page, /<TempleBellQuestPanel/);
    assert.match(page, /<TempleGoshuinModal/);
    assert.match(page, /<TempleSelector/);
    assert.match(page, /onOpenBell/);
    assert.equal(page.includes('ShrineApproach'), false, '古剎頁不該出現神社動線');
    const route = read('src/app/island/[islandId]/page.tsx');
    assert.match(route, /islandId === 'temple-joya'/);
  });

  it('點「演出 3D 禮儀動作」時彈窗收合、鏡頭拉近，演完自動復原', () => {
    const page = read('src/components/islands/temple-joya/TempleIslandPage.tsx');
    assert.match(page, /gestureFocus=\{temple\.gestureFocus\}/);
    assert.match(page, /\{temple\.stepOpen && !temple\.gestureFocus && <TempleStepPanel/);
    assert.match(page, /temple-gesture-hint/);
    const controller = read('src/components/islands/temple-joya/useTempleIslandController.ts');
    assert.match(controller, /temple\.stepOpen && !temple\.gestureFocus/);
    const hook = read('src/features/culture/temple/hooks/useTempleWorship.ts');
    assert.match(hook, /templeGestureFocusMillis\(\)/);
    assert.match(hook, /setGestureFocus\(false\)/);
    const rig = read('src/components/islands/temple-joya/scenes/templeCameraRig.tsx');
    assert.match(rig, /TEMPLE_FOCUS_DISTANCE/);
    assert.match(rig, /facing\.current/);
    const contents = read('src/components/islands/temple-joya/scenes/TempleJoyaSceneContents.tsx');
    assert.match(contents, /focus=\{gestureFocus\}/);
  });

  it('僧侶 NPC 復用玩家同款 Q 版三頭身骨架與 ChibiHead', () => {
    const monk = read('src/components/islands/temple-joya/scene/TempleMonk.tsx');
    assert.match(monk, /ChibiNpcBody/);
    assert.match(monk, /ChibiNpcHead/);
    assert.match(read('src/components/islands/temple-joya/scene/TempleNokyosho.tsx'), /TempleMonk/);
  });

  it('鐘樓保留撞木與大鐘的擺動介面，並吃 strikeToken 播聲波光環', () => {
    const bell = read('src/components/islands/temple-joya/scene/TempleBellTower.tsx');
    assert.match(bell, /useTempleBellRig/);
    assert.match(bell, /bellRef/);
    assert.match(bell, /strikerRef/);
    assert.match(bell, /strikeToken/);
    assert.match(bell, /templeBellWaveRings/);
    const tone = read('src/features/culture/temple/audio/templeBellTone.ts');
    assert.match(tone, /\/audio\/temple\/joya-bell\.mp3/);
  });

  it('風雷山門不再掛浮動白牌，巨型燈籠前方不會被遮擋', () => {
    const sanmon = stripComments(read('src/components/islands/temple-joya/scene/TempleSanmon.tsx'));
    assert.equal(sanmon.includes('<Html'), false);
    assert.equal(sanmon.includes('shrine-landmark-label'), false);
    assert.match(sanmon, /TEMPLE_SANMON/);
  });

  it('不新增或修改 public/ 素材、不動既有 LocalStorage key', () => {
    const offenders = walk(join(ROOT, 'src/components/islands/temple-joya'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .filter((path) => /jli-|jli_/.test(stripComments(readFileSync(path, 'utf8'))));
    assert.deepEqual(offenders, []);
    const data = stripComments(read('src/data/culture/templeIsland.ts'));
    assert.equal(/jli-|jli_/.test(data), false);
  });

  it('3D 禮儀動作：鞠躬、撥煙、撞鐘、合掌、領印都接進 Q 版骨架', () => {
    const chibi = read('src/components/world/character/ChibiBody.tsx');
    assert.match(chibi, /isTempleGestureId/);
    assert.match(chibi, /templeGestureFrame/);
    assert.match(read('src/components/world/CharacterModel.tsx'), /templeGestureFrame/);
    const types = read('src/types/index.ts');
    for (const pose of ['bow', 'waveIncense', 'strikeBell', 'gassho', 'receiveSeal']) {
      assert.ok(types.includes(pose), `CharacterPose 缺少 ${pose}`);
    }
  });
});
