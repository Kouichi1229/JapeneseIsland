import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { islands, islandBridges } from '../../data/islands';
import { VOCAB_RPG_ISLAND_ID } from '../../utils/vocabRpg/constants';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const CSS = read('src/styles/vocabRpg.css');

function filesUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(ROOT, dir, name);
    return statSync(path).isDirectory() ? filesUnder(join(dir, name)) : [path];
  });
}

describe('既有系統與資料隔離', () => {
  it('單字冒險島已納入秘境分類，且維持無橋與預設開放', () => {
    const vocab = islands.find((island) => island.id === VOCAB_RPG_ISLAND_ID);
    expect(vocab?.region).toBe('secret');
    expect(vocab?.hidden).toBe(true);
    expect(vocab?.alwaysUnlocked).toBe(true);
    expect(islandBridges.flat().includes(VOCAB_RPG_ISLAND_ID)).toBe(false);
  });

  it('不更動既有存檔鍵，也不寫進護照計數資料', () => {
    // 常數與存檔實作已下沉到 features/vocabRpg；utils 只留相容 re-export。
    const constants = read('src/data/vocabRpg/constants.ts');
    const storage = read('src/features/vocabRpg/persistence/storage.ts');
    expect(constants).toContain("VOCAB_RPG_STORAGE_KEY = 'jli_vocab_rpg_v1'");
    expect(storage).toContain('VOCAB_RPG_STORAGE_KEY');
    const passportSources = ['src/app/page.tsx', 'src/data/islands.ts', 'src/data/islandsDataA.ts', 'src/data/islandsDataB.ts']
      .map((path) => read(path))
      .join('\n');
    expect(passportSources).not.toContain("'vocab-rpg-island': {");
    expect(read('src/data/cosmetics.ts')).not.toContain("'vocab-rpg-island'");
  });
});

describe('手機直向戰鬥版面（靜態樣式檢查）', () => {
  const battleBaseRule = () => CSS.match(/^\.vrpg-battle\{[^}]*\}/m)?.[0] ?? '';

  it('戰鬥容器以 min-height:100dvh 垂直流排版，不用固定高度＋overflow:hidden 裁切選項', () => {
    const base = battleBaseRule();
    expect(base).toContain('flex-direction:column');
    expect(base).toContain('justify-content:space-between');
    expect(base).toContain('min-height:100dvh');
    expect(base).toContain('overflow-x:hidden');
    expect(base).toContain('padding-bottom:calc(16px + env(safe-area-inset-bottom))');
    expect(base).toContain('width:100%;max-width:100%');
    expect(base).not.toMatch(/[^-]height:100dvh/);
    expect(base).not.toContain('overflow:hidden');
  });

  it('頂部狀態列高度 ≤ 40px，手機 3D 戰場收斂為 30dvh 且最高 220px', () => {
    expect(CSS).toMatch(/\.vrpg-topbar\{[^}]*height:calc\(40px \+ env\(safe-area-inset-top\)\)/);
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*flex:0 0 30dvh/);
    expect(CSS).toMatch(/\.vrpg-stage\{[^}]*max-height:220px/);
  });

  it('題目與蓄力區緊湊：題目主字 1.5rem、奧義蓄力條 36px', () => {
    expect(CSS).toMatch(/\.vrpg-question-card\{[^}]*padding:8px 12px/);
    expect(CSS).toMatch(/\.vrpg-question-prompt\{[^}]*font-size:1\.5rem/);
    expect(CSS).toMatch(/\.vrpg-ultimate-gauge svg\{[^}]*height:36px/);
  });

  it('作答區 2×2 觸控格，按鈕最小 48px 且允許捲動不被裁切', () => {
    expect(CSS).toMatch(/\.vrpg-options\{[^}]*grid-template-columns:repeat\(2/);
    expect(CSS).toMatch(/\.vrpg-options\{[^}]*grid-template-rows:repeat\(2,minmax\(48px,auto\)\)/);
    expect(CSS).toMatch(/\.vrpg-option\{[^}]*min-height:48px/);
    expect(CSS).toMatch(/\.vrpg-answers\{[^}]*overflow:visible/);
  });

  it('寬容器全部 100% 滿寬，沒有限制手機縮小的固定 min-width', () => {
    expect(CSS).toMatch(/\.vrpg-shell\{[^}]*width:100%;max-width:100%;overflow-x:hidden/);
    expect(CSS).not.toMatch(/\.vrpg-battle\{[^}]*min-width/);
    expect(CSS).not.toContain('min-width:56rem');
  });

  it('雙方血條絕對定位貼齊戰場左上與右上角落', () => {
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*position:absolute[^}]*top:/);
    expect(CSS).toMatch(/\.vrpg-hp-bars\{[^}]*justify-content:space-between/);
    expect(CSS).toMatch(/\.vrpg-hp\{[^}]*width:42%/);
  });

  it('題目框為和風卷軸，奧義按鈕採朱紅印章造型', () => {
    expect(CSS).toMatch(/\.vrpg-question-card\{[^}]*border:2px solid #C9A46A/);
    expect(CSS).toContain('.vrpg-question-card::before');
    expect(CSS).toMatch(/\.vrpg-ultimate-btn\{[^}]*background:linear-gradient/);
    expect(CSS).toMatch(/\.vrpg-ultimate-btn\{[^}]*transform:rotate\(-2deg\)/);
  });

  it('扁平 2D 妖怪立牌與 DOM 光球特效樣式已全部移除', () => {
    expect(CSS).not.toContain('.vrpg-yokai-wrap');
    expect(CSS).not.toContain('.vrpg-spirit-orb');
    expect(CSS).not.toContain('@keyframes vrpg-orb-fly');
  });

  it('言靈光球改由 3D 場景演出，只保留答錯暈影', () => {
    const fx = read('src/components/vocabRpg/BattleFx.tsx');
    expect(fx).toContain('wrongPulse');
    expect(fx).not.toContain('vrpg-spirit-orb');
    expect(read('src/components/vocabRpg/BattleActors.tsx')).toContain('createBattleProjectile');
  });

  it('結算與復活使用底部抽屜，最高 75dvh 且按鈕固定底部', () => {
    expect(CSS).toMatch(/\.vrpg-sheet\{[^}]*max-height:75dvh/);
    expect(CSS).toMatch(/\.vrpg-sheet-footer\{[^}]*border-top/);
    expect(CSS).toMatch(/\.vrpg-sheet-body\{[^}]*overflow-y:auto/);
  });

  it('768px 以上桌面版仍居中 56rem 寬幅舞台、52dvh 戰場且不切成左右雙欄', () => {
    const desktop = CSS.slice(CSS.indexOf('@media (min-width:768px)'));
    expect(desktop).toContain('max-width:56rem');
    expect(desktop).toContain('flex:0 0 52dvh');
    expect(desktop).not.toContain('grid-template-columns:1fr 1fr');
  });

  it('戰鬥時隱藏全站導覽與頁尾，100dvh 舞台貼齊視窗', () => {
    expect(CSS).toContain('body.vrpg-battle-mode .site-nav');
    expect(CSS).toContain('body.vrpg-battle-mode .site-footer');
    expect(read('src/components/vocabRpg/BattleView.tsx')).toContain("classList.add('vrpg-battle-mode')");
  });

  it('樣式已掛進全站 globals.css', () => {
    expect(read('src/app/globals.css')).toContain("@import '../styles/vocabRpg.css';");
  });
});

describe('手機視口與頁面寬度', () => {
  it('root layout 明確宣告 device-width、鎖定縮放與 viewport-fit=cover', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain("width: 'device-width'");
    expect(layout).toContain('initialScale: 1');
    expect(layout).toContain('maximumScale: 1');
    expect(layout).toContain("viewportFit: 'cover'");
  });

  it('全站 html/body 禁止水平溢出（避免手機被縮成桌面縮小版）', () => {
    expect(read('src/styles/base.css')).toMatch(/html,body\{[^}]*max-width:100%[^}]*overflow-x:hidden/);
  });

  it('單字冒險島不再被直向橫放遮罩阻擋', () => {
    expect(read('src/components/ui/LandscapeGate.tsx')).toContain("pathname?.startsWith('/vocab-rpg')");
  });
});

describe('戰鬥操作與寬幅舞台元件', () => {
  it('主容器手機滿寬 max-w-full，桌機才放大到 max-w-4xl，且不使用 h-screen', () => {
    const battle = read('src/components/vocabRpg/BattleView.tsx');
    expect(battle).toContain('vrpg-battle mx-auto w-full max-w-full overflow-x-hidden md:max-w-4xl');
    expect(battle).not.toContain('h-screen');
    expect(battle).not.toContain('overflow-hidden');
    expect(battle).not.toContain('BattleStageCanvas');
  });

  it('2×2 選項支援鍵盤 1～4 與滑鼠／觸控', () => {
    const options = read('src/components/vocabRpg/OptionsGrid.tsx');
    expect(options).toContain("window.addEventListener('keydown'");
    expect(options).toContain('aria-keyshortcuts');
    expect(options).toContain('Number(event.key)');
    expect(options).toContain('onClick={() => onPick(option, index)}');
  });

  it('上半戰場由 3D 玩家、3D 妖怪與 DOM 傷害層組成', () => {
    const stage = read('src/components/vocabRpg/BattleStage.tsx');
    expect(stage).toContain('BattleStageCanvas');
    expect(stage).toContain('enemyId');
    expect(stage).toContain('BattleFx');
    expect(stage).toContain('damagePopups');
  });

  it('手機題目 text-2xl、桌機 text-4xl，選項 min-h-[48px] 與 text-xl font-bold', () => {
    const card = read('src/components/vocabRpg/QuestionCard.tsx');
    expect(card).toContain('text-2xl');
    expect(card).toContain('md:text-4xl');
    const options = read('src/components/vocabRpg/OptionsGrid.tsx');
    expect(options).toContain('min-h-[48px]');
    expect(options).toContain('text-xl font-bold');
  });

  it('手機窄螢幕（aspect < 1）自動把 3D 攝影機 z 軸退到 6.2', () => {
    const stage3d = read('src/components/vocabRpg/art/BattleStage3D.ts');
    expect(stage3d).toContain('NARROW_CAMERA_Z = 6.2');
    expect(stage3d).toContain('aspect < 1');
    expect(stage3d).toContain('home.z = NARROW_CAMERA_Z');
    const rig = read('src/components/vocabRpg/BattleCameraRig.tsx');
    expect(rig).toContain('battleCameraHome');
    expect(rig).toContain('window.innerWidth');
  });
});

describe('日式道具屋 3D 攤位與行前整備面板', () => {
  it('3D 攤位改用開放式階梯展示架、雙層櫃檯且不再掛低垂布簾', () => {
    const shop = read('src/components/vocabRpg/art/TeaShop3D.ts');
    const booth = read('src/components/vocabRpg/art/teashop/teashopBooth3D.ts');
    expect(shop).toContain('createShopBooth');
    expect(shop).toContain('createGoodsDisplay');
    expect(shop).toContain('createShopEnvironment');
    expect(booth).not.toContain('noren');
    expect(booth).not.toContain('布簾');
    expect(booth).toContain('SHOP_NPC_ANCHOR');
    expect(booth).toContain('lower');
    expect(booth).toContain('upper');
  });

  it('商品模型涵蓋武器架、護符托盤與茶點區全部品項', () => {
    const goods = read('src/components/vocabRpg/art/teashop/teashopGoods3D.ts');
    expect(goods).toContain('createWeaponRackGoods');
    expect(goods).toContain('createAmuletTrayGoods');
    expect(goods).toContain('createTeaSnackGoods');
    for (const label of ['ema', 'mask', 'fan', 'Lantern']) expect(goods).toContain(label);
    for (const label of ['koban', 'magnifier', 'chasen', 'goheiStick']) expect(goods).toContain(label);
    for (const label of ['daifuku', 'tube', 'pot']) expect(goods).toContain(label);
    expect(goods).toContain('emissiveIntensity: 0');
  });

  it('石板地面、櫻花樹、暖光石燈籠與遠山雲霧', () => {
    const env = read('src/components/vocabRpg/art/teashop/teashopEnvironment3D.ts');
    expect(env).toContain('createStonePatio');
    expect(env).toContain('createCherryTree');
    expect(env).toContain('createStoneLantern');
    expect(env).toContain('createMistyMountains');
    expect(env).toContain('emissiveIntensity');
  });

  it('購買時商品閃爍金光，掌櫃以獨立造型欠身答謝', () => {
    const canvas = read('src/components/vocabRpg/TeaShopCanvas.tsx');
    expect(canvas).toContain('celebration');
    expect(canvas).toContain('celebration={celebration}');
    expect(canvas).toContain('rig.celebrate(clock.elapsedTime)');
    const storefront = read('src/components/vocabRpg/ShopStorefront.tsx');
    expect(storefront).toContain('setCelebration');
    expect(storefront).toContain('celebration={celebration}');
  });

  it('道具屋老闆改用獨立掌櫃造型，不再掛載玩家自己的裝扮小人', () => {
    const canvas = read('src/components/vocabRpg/TeaShopCanvas.tsx');
    expect(canvas).not.toContain('CharacterModel');
    expect(canvas).not.toContain('appearance');
    const shop = read('src/components/vocabRpg/art/TeaShop3D.ts');
    expect(shop).toContain('createShopkeeperNpc');
    expect(shop).toContain('shopkeeper');
    const npc = read('src/components/vocabRpg/art/teashop/teashopShopkeeper3D.ts');
    expect(npc).toContain('teashop_shopkeeper');
    expect(npc).toContain('TENUGUI');
    expect(npc).toContain('APRON');
    expect(npc).toContain('INDIGO');
  });

  it('行前整備拆成「角色裝備」與「道具屋商店」兩個獨立分頁', () => {
    const view = read('src/components/vocabRpg/TeaShopView.tsx');
    expect(view).toContain("labelKey: 'vrpg.prep.tabCharacter'");
    expect(view).toContain("labelKey: 'vrpg.prep.tabShop'");
    expect(view).toContain('<CharacterEquipmentPanel');
    expect(view).toContain('<ShopStorefront');
    expect(view).not.toContain('CurrentLoadoutBar');

    const panel = read('src/components/vocabRpg/CharacterEquipmentPanel.tsx');
    expect(panel).toContain('CharacterPreviewCanvas');
    expect(panel).toContain('side="left"');
    expect(panel).toContain('side="right"');
    expect(panel).toContain('<CharacterStatsPanel');
    expect(panel).toContain('compareLoadoutStats');

    const storefront = read('src/components/vocabRpg/ShopStorefront.tsx');
    const hero = storefront.indexOf('vrpg-shop-hero');
    const list = storefront.indexOf('<ShopItemList');
    expect(hero).toBeGreaterThan(-1);
    expect(list).toBeGreaterThan(hero);
    expect(storefront).not.toContain('onEquip');
  });

  it('紙娃娃面板：中央立繪、左右裝備槽與綠色高亮屬性卡樣式齊備', () => {
    expect(CSS).toMatch(/\.vrpg-equip-board\{[^}]*grid-template-areas:"portrait portrait" "left right"/);
    expect(CSS).toMatch(/\.vrpg-equip-slot\.equipped\{[^}]*border-color:#D4AF37/);
    expect(CSS).toMatch(/\.vrpg-stat-card\.improved\{[^}]*border-color:#16A34A/);
    expect(CSS).toMatch(/@media \(min-width:768px\)\{[^}]*\.vrpg-equip-board\{[^}]*grid-template-areas:"left portrait right"/);
    expect(CSS).toMatch(/\.vrpg-stats-grid\{[^}]*grid-template-columns:repeat\(2/);
  });
});

describe('檔案拆分與純邏輯邊界', () => {
  it('單字冒險島所有檔案都 ≤ 400 行', () => {
    const dirs = [
      'src/components/vocabRpg',
      'src/utils/vocabRpg',
      'src/data/vocabRpg',
      'src/i18n/vocabRpg',
      'src/tests/vocabRpg',
    ];
    const files = dirs.flatMap(filesUnder);
    expect(files.length).toBeGreaterThan(20);
    for (const path of files) {
      const lines = readFileSync(path, 'utf8').split('\n').length;
      expect(lines, `${relative(ROOT, path)} 有 ${lines} 行`).toBeLessThanOrEqual(400);
    }
  });

  it('src/utils/vocabRpg 只含純邏輯，不引入 React／three／next', () => {
    for (const path of filesUnder('src/utils/vocabRpg')) {
      const source = readFileSync(path, 'utf8');
      expect(source, relative(ROOT, path)).not.toMatch(/from ['"](react|three|next)(\/[^'"]*)?['"]/);
      expect(source, relative(ROOT, path)).not.toMatch(/['"]use client['"]/);
    }
  });

  it('純單字與漢字試煉：不引入任何文法題庫', () => {
    for (const path of [...filesUnder('src/utils/vocabRpg'), ...filesUnder('src/components/vocabRpg'), ...filesUnder('src/data/vocabRpg')]) {
      const source = readFileSync(path, 'utf8');
      expect(source, relative(ROOT, path)).not.toMatch(/from ['"][^'"]*grammar(s|Registry)?['"]/i);
      expect(source, relative(ROOT, path)).not.toMatch(/GrammarItem/);
    }
  });

  it('戰鬥邏輯沒有隨機性，同一 seed 可重現', () => {
    for (const path of filesUnder('src/utils/vocabRpg')) {
      expect(readFileSync(path, 'utf8'), relative(ROOT, path)).not.toContain('Math.random');
    }
  });

  it('UI 元件與純程式碼美術分層（art 目錄只放 3D／SVG 產生器）', () => {
    const artFiles = filesUnder('src/components/vocabRpg/art');
    expect(artFiles.length).toBeGreaterThanOrEqual(5);
    for (const path of artFiles) {
      const source = readFileSync(path, 'utf8');
      expect(source).toMatch(/export (function|const)/);
    }
  });
});
