import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { islands } from '@/data/islands';
import { DIRECT_ENTER_ISLAND_IDS } from '@/data/worldArchipelagoLayout';
import {
  LOVE_LANDMARK_PLAN,
  WORD_ADVENTURE_LANDMARK_PLAN,
  entranceBlocked,
  landmarkBuildingFootprint,
  landmarkCoverage,
  landmarkFootprint,
} from '@/features/world/engine/islandLandmarkPlan';
import { islandSpawnPoint } from '@/components/world/islandLayout';
import { KNOWLEDGE_HALL } from '@/components/world/knowledgeIslandLayout';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const romance = read('src/components/world/scenes/landmarks/RomanceIslandLandmark.tsx');
const wordAdventure = read('src/components/world/scenes/landmarks/WordAdventureLandmark.tsx');
const worldIslands = read('src/components/world/scenes/WorldIslands.tsx');
const worldLandmarks = read('src/components/world/scenes/WorldLandmarks.tsx');

const loveIsland = islands.find((island) => island.id === 'love-island')!;
const vocabIsland = islands.find((island) => island.id === 'vocab-rpg-island')!;

describe('戀愛心動島世界地圖地標量體', () => {
  it('自繪島基半徑對齊世界群島島嶼半徑，不再縮成中央小島', () => {
    assert.ok(LOVE_LANDMARK_PLAN.baseRadius >= (loveIsland.radius ?? 0) * 0.9);
    assert.ok(LOVE_LANDMARK_PLAN.baseRadius > 10, '戀愛島島基必須覆蓋整座大島');
    assert.match(romance, /const \{ baseRadius, lawnRadius, surfaceY \} = LOVE_LANDMARK_PLAN;/);
  });

  it('主體建築群覆蓋島基 75% 以上面積，包圍盒跨距也達 75%', () => {
    const coverage = landmarkCoverage(LOVE_LANDMARK_PLAN);
    assert.ok(coverage >= 0.75, `戀愛島建築群覆蓋率僅 ${(coverage * 100).toFixed(1)}%`);
    const footprint = landmarkFootprint(LOVE_LANDMARK_PLAN);
    assert.ok(footprint.width >= LOVE_LANDMARK_PLAN.baseRadius * 1.5);
    assert.ok(Math.min(footprint.width, footprint.depth) / (LOVE_LANDMARK_PLAN.baseRadius * 2) >= 0.75);
  });

  it('純白海誓鐘樓教堂與鐘樓量體至少與知識之島大殿同級', () => {
    assert.ok(LOVE_LANDMARK_PLAN.cathedral.width >= KNOWLEDGE_HALL.halfWidth * 2);
    assert.ok(LOVE_LANDMARK_PLAN.cathedral.bodyHeight >= KNOWLEDGE_HALL.bodyHeight);
    const towerTop = LOVE_LANDMARK_PLAN.surfaceY + 0.3 + LOVE_LANDMARK_PLAN.bellTower.shaftHeight + 2.05;
    assert.ok(towerTop >= 10, `鐘樓總高僅 ${towerTop.toFixed(2)}`);
  });

  it('所有量體都留在島基範圍內，不會浮出海岸線', () => {
    for (const mass of LOVE_LANDMARK_PLAN.masses) {
      assert.ok(Math.abs(mass.x) + mass.width / 2 <= LOVE_LANDMARK_PLAN.baseRadius + 0.01, `${mass.kind} 量體超出島基`);
      assert.ok(Math.abs(mass.z) + mass.depth / 2 <= LOVE_LANDMARK_PLAN.baseRadius + 0.01, `${mass.kind} 量體超出島基`);
    }
  });

  it('中庭三座花拱門與 10～12 棵大型粉櫻填滿左右', () => {
    assert.equal(LOVE_LANDMARK_PLAN.arches.length, 3);
    assert.ok(LOVE_LANDMARK_PLAN.sakura.length >= 10 && LOVE_LANDMARK_PLAN.sakura.length <= 12);
    assert.match(read('src/components/world/scenes/landmarks/romance/SakuraGrove.tsx'), /LoveInstanced/);
    assert.match(read('src/components/world/scenes/landmarks/romance/HeartGarden.tsx'), /function FlowerArch/);
  });
});

describe('單字冒險島世界地圖地標量體', () => {
  it('八角島基與青石城垣基座鋪滿島嶼主體', () => {
    assert.ok(WORD_ADVENTURE_LANDMARK_PLAN.baseRadius >= (vocabIsland.radius ?? 0) * 0.9);
    assert.equal(WORD_ADVENTURE_LANDMARK_PLAN.bailey.radius, 10.5);
    assert.match(wordAdventure, /const \{ baseRadius, bailey, surfaceY \} = WORD_ADVENTURE_LANDMARK_PLAN;/);
  });

  it('三層言靈天守閣與城垣、鳥居、靈石柱覆蓋島基 70% 以上', () => {
    const coverage = landmarkCoverage(WORD_ADVENTURE_LANDMARK_PLAN);
    assert.ok(coverage >= 0.7, `單字冒險島建築群覆蓋率僅 ${(coverage * 100).toFixed(1)}%`);
    const building = landmarkBuildingFootprint(WORD_ADVENTURE_LANDMARK_PLAN);
    assert.ok(building.width >= WORD_ADVENTURE_LANDMARK_PLAN.baseRadius * 1.5);
  });

  it('天守閣三層尺寸與知識之島主殿同一量級', () => {
    const [tierOne, , tierThree] = WORD_ADVENTURE_LANDMARK_PLAN.keep.tiers;
    assert.ok(tierOne.width >= KNOWLEDGE_HALL.halfWidth * 2);
    assert.ok(tierOne.height + WORD_ADVENTURE_LANDMARK_PLAN.keep.tiers[1].height >= KNOWLEDGE_HALL.bodyHeight);
    assert.ok(tierThree.width >= 3.6);
    assert.equal(WORD_ADVENTURE_LANDMARK_PLAN.runeRing.count, 6);
    assert.match(read('src/components/world/scenes/landmarks/wordAdventure/RunePillarRing.tsx'), /RunePillar/);
  });
});

describe('玩家點擊島嶼移動與進島互動', () => {
  it('入口站立點就是角色移動既有的登島落點，且不被建築或樹木佔住', () => {
    for (const [plan, island] of [
      [LOVE_LANDMARK_PLAN, loveIsland],
      [WORD_ADVENTURE_LANDMARK_PLAN, vocabIsland],
    ] as const) {
      const [spawnX, spawnZ] = islandSpawnPoint(island.radius ?? 3.5);
      assert.ok(Math.abs(plan.entrance.x - spawnX) < 1e-6);
      assert.ok(Math.abs(plan.entrance.z - spawnZ) < 1e-6);
      assert.equal(entranceBlocked(plan), false, `${plan.id} 的登島落點被建築擋住`);
    }
  });

  it('兩座島仍走「點擊島嶼 → 角色移動 → 進島」既有流程', () => {
    assert.ok(DIRECT_ENTER_ISLAND_IDS.includes('love-island'));
    assert.ok(DIRECT_ENTER_ISLAND_IDS.includes('vocab-rpg-island'));
    assert.match(worldIslands, /const tapIsland = \(\) => \{/);
    assert.match(worldIslands, /if \(directEnter && onEnterWalk\) \{ onEnterWalk\(item\.id\); return; \}/);
    assert.match(worldIslands, /onGroundClick\(event\.point\.x, event\.point\.z\)/);
    assert.match(worldIslands, /onTravel\(item\.id\)/);
  });

  it('地標仍接收懸停狀態，點擊與浮動島名沿用既有入口', () => {
    assert.match(worldLandmarks, /case 'love-island':\s*\n\s*return <LoveIslandWorldLandmark hovered=\{hovered\} \/>;/);
    assert.match(worldLandmarks, /case 'vocab-rpg':\s*\n\s*return <VocabAdventureIslandLandmark hovered=\{hovered\} \/>;/);
    assert.match(romance, /hovered = false/);
    assert.match(wordAdventure, /hovered = false/);
    assert.match(worldIslands, /island-float-label/);
  });

  it('沉浸式島嶼的實際島面半徑改由量體計畫提供，不再硬寫 5.2', () => {
    assert.match(worldIslands, /LOVE_LANDMARK_PLAN\.baseRadius/);
    assert.match(worldIslands, /WORD_ADVENTURE_LANDMARK_PLAN\.baseRadius/);
    assert.equal(/const surfaceRadius = immersiveModel \? 5\.2 : radius;/.test(worldIslands), false);
  });
});

describe('沉浸式島嶼外觀與分層守則', () => {
  it('不再為戀愛島與單字冒險島疊上通用灰色八角岩盤', () => {
    const guard = worldIslands.indexOf('{!immersiveModel && <>');
    const base = worldIslands.indexOf('cylinderGeometry args={[radius * 0.91');
    const guardEnd = worldIslands.indexOf('</>}', guard);
    assert.ok(guard >= 0, '缺少沉浸式島嶼的通用島基守門');
    assert.ok(base > guard && base < guardEnd, '通用岩盤必須包在沉浸式島嶼守門內');
    assert.match(worldIslands, /const showSpotPins = !immersiveModel;/);
    assert.match(worldIslands, /\{showSpotPins && spots\.map/);
  });

  it('舊地標檔案以 barrel 形式保留相容匯出', () => {
    assert.match(read('src/components/world/scenes/landmarks/loveIsland.tsx'), /export \{ default \} from '\.\/RomanceIslandLandmark';/);
    assert.match(read('src/components/world/scenes/landmarks/vocabAdventureIsland.tsx'), /export \{ default \} from '\.\/WordAdventureLandmark';/);
  });

  it('島基不與知識之島重疊，維持海上間距', () => {
    const knowledge = islands.find((island) => island.id === 'knowledge-island')!;
    const distance = Math.hypot(loveIsland.position[0] - knowledge.position[0], loveIsland.position[2] - knowledge.position[2]);
    assert.ok(distance > LOVE_LANDMARK_PLAN.baseRadius + (knowledge.radius ?? 0));
  });

  it('本次新增與修改的檔案皆 ≤ 400 行，且地標畫面字串零中文殘留', () => {
    const files = [
      'src/features/world/engine/islandLandmarkPlan.ts',
      'src/components/world/scenes/landmarks/RomanceIslandLandmark.tsx',
      'src/components/world/scenes/landmarks/WordAdventureLandmark.tsx',
      'src/components/world/scenes/landmarks/romance/SeasideCathedral.tsx',
      'src/components/world/scenes/landmarks/romance/HeartGarden.tsx',
      'src/components/world/scenes/landmarks/romance/SakuraGrove.tsx',
      'src/components/world/scenes/landmarks/wordAdventure/KotodamaKeep.tsx',
      'src/components/world/scenes/landmarks/wordAdventure/RunePillarRing.tsx',
      'src/components/world/scenes/WorldIslands.tsx',
      'src/tests/world/islandLandmarkPresentation.test.ts',
    ];
    for (const path of files) {
      const source = read(path);
      assert.ok(source.replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
      if (path.startsWith('src/components/world/scenes/landmarks/')) {
        const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        assert.equal(HAN.test(code), false, `${path} 的畫面字串仍有中文`);
      }
    }
  });
});
