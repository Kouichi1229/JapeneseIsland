import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}]/u;

/** PR D：四張獨立分區地圖、點擊移動、對話框避開人物與車站階梯修復。 */
const OKINAWA_SCENE_FILES = [
  'src/features/okinawa/engine/okinawaSceneMaps.ts',
  'src/features/okinawa/engine/okinawaSceneTravel.ts',
  'src/features/okinawa/engine/okinawaLocomotion.ts',
  'src/features/okinawa/engine/okinawaDialogueFocus.ts',
  'src/features/okinawa/hooks/useOkinawaSceneTravel.ts',
  'src/components/islands/okinawa/okinawaGroundPick.ts',
  'src/components/islands/okinawa/useOkinawaCameraControls.ts',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
  'src/components/islands/okinawa/OkinawaGuideRadar.tsx',
  'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  'src/components/islands/okinawa/OkinawaAdminGate.tsx',
  'src/components/islands/okinawa/OkinawaStageHeader.tsx',
  'src/components/islands/okinawa/OkinawaLevelList.tsx',
  'src/components/islands/okinawa/OkinawaStageHud.tsx',
  'src/components/islands/okinawa/zones/okinawaMapGround.tsx',
  'src/components/islands/okinawa/casual/OkinawaCasualChatCard.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaTalk.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaMesh.tsx',
  'src/components/islands/okinawa/casual/grandmaTextures.ts',
  'src/components/islands/okinawa/rail/OkinawaRailStation.tsx',
  'src/tests/okinawa/okinawaSceneMaps.test.ts',
];

describe('沖繩分區地圖切換與操作手感分層守則', () => {
  it('分區地圖相關檔案全部在 400 行以內', () => {
    const over = OKINAWA_SCENE_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('分區地圖狀態與切換計算留在 engine，不引入 three／React', () => {
    for (const path of OKINAWA_SCENE_FILES.filter((file) => file.startsWith('src/features/okinawa/engine/'))) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(code), false, `${path} 引入了禁止依賴`);
    }
  });

  it('場景只渲染當前地圖的觀光區、車站與 NPC', () => {
    const scene = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaStreetScene.tsx'), 'utf8'));
    assert.ok(/map\.zoneIds/.test(scene) && /zoneIds\.map/.test(scene), '場景只組裝當前地圖的觀光區');
    assert.ok(/OkinawaMapGround/.test(scene) && /OkinawaWorldGround/.test(scene) && /sceneMapForLevel/.test(scene));
    const rail = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailSystem.tsx'), 'utf8'));
    assert.ok(/sceneMapStation/.test(rail), '車站必須依目前地圖載入');
  });

  it('頁面用分區地圖狀態機換圖，並支援接駁與雷達跨圖傳送', () => {
    const page = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaIslandPage.tsx'), 'utf8'));
    assert.ok(/switchMap/.test(page) && /useOkinawaSceneTravel/.test(page));
    assert.ok(/okinawaSceneShuttleAvailable/.test(page), '接駁巴士站牌由所在分區判斷');
    const radar = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaGuideRadar.tsx'), 'utf8'));
    assert.ok(/OKINAWA_RADAR_MAP_ENTRIES/.test(radar) && /onSelectMap/.test(radar), '導覽雷達必須支援跨地圖傳送');
    assert.equal(EMOJI_PATTERN.test(radar), false, '導覽雷達不可使用 emoji');
  });

  it('桌面版恢復滑鼠點擊地面移動，並顯示柔和目標光圈', () => {
    const rig = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/okinawaPlayerRig.tsx'), 'utf8'));
    assert.ok(/pickOkinawaGroundPoint/.test(rig), '必須用射線挑選地面目標點');
    assert.ok(/moveAlongOkinawaSurface/.test(rig), '點擊移動必須拆成小步爬上階梯');
    assert.ok(/ringGeometry/.test(rig) && /moveTarget/.test(rig), '點擊目標必須有光圈提示');
    assert.ok(/useOkinawaCameraControls/.test(rig), '拖曳旋轉視角必須保留');
    const controls = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/useOkinawaCameraControls.ts'), 'utf8'));
    assert.ok(/pointerdown/.test(controls) && /DRAG_THRESHOLD_PX/.test(controls), '短點擊與拖曳必須區分');
  });

  it('NPC 對話框固定在畫面底部，老奶奶彩蛋改為全屏 CG，相機對焦人物中上方', () => {
    const card = stripComments(readFileSync(
      join(ROOT, 'src/components/islands/okinawa/casual/OkinawaCasualChatCard.tsx'), 'utf8',
    ));
    assert.ok(/okinawa-dialogue-dock/.test(card), '一般 NPC 對話卡必須釘在畫面底部');
    const grandma = stripComments(readFileSync(
      join(ROOT, 'src/components/islands/okinawa/casual/OkinawaGrandmaTalk.tsx'), 'utf8',
    ));
    assert.ok(/okinawa-grandma-cg/.test(grandma), '老奶奶彩蛋必須是全屏 CG');
    assert.ok(/OkinawaGrandmaCgPanel/.test(grandma), 'CG 對話框必須放在底部面板');
    const panel = stripComments(readFileSync(
      join(ROOT, 'src/components/islands/okinawa/casual/OkinawaGrandmaCgPanel.tsx'), 'utf8',
    ));
    assert.ok(/okinawa-grandma-cg-panel/.test(panel), '底部面板必須使用 CG 對話框樣式');
    const css = stripComments(readFileSync(join(ROOT, 'src/styles/okinawa.css'), 'utf8'));
    assert.ok(/\.okinawa-dialogue-dock/.test(css) && /bottom:/.test(css));
    assert.ok(/\.okinawa-grandma-cg-panel/.test(css) && /max-height:\s*40dvh/.test(css));
    const focus = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaDialogueFocus.ts'), 'utf8'));
    assert.ok(/okinawaDialogueCameraPose/.test(focus) && /lookY: groundY - 0\.45/.test(focus), '對話鏡頭必須對焦人物中上方');
  });

  it('車站階梯 3D 與引擎共用起點、寬度、斜率，且站名牌不擋樓梯口', () => {
    const station = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailStation.tsx'), 'utf8'));
    assert.ok(/railStationFixtureLocal/.test(station) && /railStationSignU\(station\)/.test(station));
    const platform = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaYuiRailPlatform.ts'), 'utf8'));
    assert.ok(/OKINAWA_RAIL_STAIR_RAIL_MARGIN/.test(platform), '可站立階梯寬度必須內縮避開扶手');
    assert.ok(/isRailStationFixtureBlocked/.test(platform), '月台長椅與站名牌柱必須有碰撞');
  });
});
