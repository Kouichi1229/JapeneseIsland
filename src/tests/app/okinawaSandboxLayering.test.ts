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

/** 以「實際行數」計算：檔案結尾的換行不算一行。 */
function lineCount(path: string): number {
  return readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
}

/** PR A：45m 五大觀光沙盒島、跟隨相機與觀光導覽雷達。 */
const OKINAWA_SANDBOX_FILES = [
  'src/data/okinawa/tourZones.ts',
  'src/data/okinawa/worldProps.ts',
  'src/data/okinawaRoute.ts',
  'src/data/okinawaSceneLayout.ts',
  'src/features/okinawa/engine/okinawaWorldLayout.ts',
  'src/features/okinawa/engine/okinawaWalkSurface.ts',
  'src/features/okinawa/engine/okinawaCoast.ts',
  'src/features/okinawa/engine/okinawaFollowCamera.ts',
  'src/features/okinawa/engine/okinawaRadarTargets.ts',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
  'src/components/islands/okinawa/OkinawaGuideRadar.tsx',
  'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  'src/components/islands/okinawa/okinawaStreetModels.tsx',
  'src/components/islands/okinawa/okinawaCoastalPath.tsx',
  'src/components/islands/okinawa/okinawaCopy.ts',
  'src/components/world/scenes/okinawa/landmarks/taketomi/coastalBeach.tsx',
  'src/tests/okinawa/okinawaWalkSurface.test.ts',
  'src/tests/okinawa/okinawaGuideRadar.test.ts',
  'src/tests/okinawa/okinawaSceneMaps.test.ts',
  'src/tests/app/okinawaSandboxLayering.test.ts',
  'src/features/okinawa/engine/okinawaSceneMaps.ts',
  'src/features/okinawa/engine/okinawaSceneTravel.ts',
  'src/features/okinawa/engine/okinawaLocomotion.ts',
  'src/features/okinawa/engine/okinawaDialogueFocus.ts',
  'src/features/okinawa/hooks/useOkinawaSceneTravel.ts',
  'src/components/islands/okinawa/okinawaGroundPick.ts',
  'src/components/islands/okinawa/useOkinawaCameraControls.ts',
  'src/components/islands/okinawa/OkinawaAdminGate.tsx',
  'src/components/islands/okinawa/OkinawaStageHeader.tsx',
  'src/components/islands/okinawa/OkinawaLevelList.tsx',
  'src/components/islands/okinawa/OkinawaStageHud.tsx',
  'src/components/islands/okinawa/zones/okinawaMapGround.tsx',
];

/** 五大觀光區的建築模組、資料與引擎層：資料夾內每個檔案都必須 < 400 行。 */
const OKINAWA_SANDBOX_DIRS = [
  'src/data/okinawa',
  'src/features/okinawa/engine',
  'src/features/okinawa/travelChats',
  'src/features/okinawa/persistence',
  'src/features/okinawa/hooks',
  'src/components/islands/okinawa/zones',
  'src/components/islands/okinawa/casual',
];

const OKINAWA_ZONE_MODULES = [
  'src/components/islands/okinawa/zones/NahaAirportZone.tsx',
  'src/components/islands/okinawa/zones/KokusaiDoriZone.tsx',
  'src/components/islands/okinawa/zones/ShuriStreetZone.tsx',
  'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
  'src/components/islands/okinawa/zones/TaketomiBeachZone.tsx',
];

const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}]/u;

/** PR B：ゆいレール 沖繩都市單軌電車真實搭乘系統。 */
const OKINAWA_RAIL_FILES = [
  'src/data/okinawa/railStations.ts',
  'src/features/okinawa/engine/okinawaYuiRailLayout.ts',
  'src/features/okinawa/engine/okinawaYuiRailPath.ts',
  'src/features/okinawa/engine/okinawaYuiRailPlatform.ts',
  'src/features/okinawa/engine/okinawaYuiRailRide.ts',
  'src/features/okinawa/engine/okinawaRailRideTransition.ts',
  'src/features/okinawa/engine/okinawaRailBroadcast.ts',
  'src/features/okinawa/engine/okinawaRailTimeline.ts',
  'src/features/okinawa/engine/okinawaRailTicket.ts',
  'src/features/okinawa/engine/okinawaInputMode.ts',
  'src/features/okinawa/audio/okinawaRailBroadcastPlayer.ts',
  'src/features/okinawa/audio/okinawaRailBroadcastGain.ts',
  'src/features/okinawa/hooks/useOkinawaRailBroadcast.ts',
  'src/features/okinawa/hooks/useOkinawaYuiRail.ts',
  'src/features/okinawa/hooks/useOkinawaVirtualJoystick.ts',
  'src/components/islands/okinawa/rail/okinawaRailCopy.ts',
  'src/components/islands/okinawa/rail/okinawaRailIcons.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailGuideway.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailStation.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailSystem.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailRideTrain.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailCarInterior.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailCockpit.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailLedBoard.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailOverlays.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailSkyClouds.tsx',
  'src/components/islands/okinawa/rail/OkinawaYuiRailTrain.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailMapPanel.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx',
  'src/tests/okinawa/okinawaYuiRail.test.ts',
  'src/tests/okinawa/okinawaRailBroadcast.test.ts',
  'src/tests/okinawa/okinawaRailRideTransition.test.ts',
  'src/tests/okinawa/okinawaInputMode.test.ts',
];

const OKINAWA_RAIL_ENGINE = [
  'src/features/okinawa/engine/okinawaYuiRailLayout.ts',
  'src/features/okinawa/engine/okinawaYuiRailPath.ts',
  'src/features/okinawa/engine/okinawaYuiRailPlatform.ts',
  'src/features/okinawa/engine/okinawaYuiRailRide.ts',
  'src/features/okinawa/engine/okinawaRailRideTransition.ts',
];

describe('沖繩五大觀光沙盒島分層守則', () => {
  it('本次修改與新增的檔案（含三個資料夾）全部在 400 行以內', () => {
    const dirFiles = OKINAWA_SANDBOX_DIRS.flatMap((dir) => walk(join(ROOT, dir))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path)));
    const over = [...new Set([...OKINAWA_SANDBOX_FILES, ...dirFiles])]
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('五大觀光區依區域拆成獨立模組，每個模組都共用引擎常數或資料座標', () => {
    for (const path of OKINAWA_ZONE_MODULES) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      assert.ok(/export function \w+Zone/.test(code), `${path} 缺少 Zone 元件`);
      assert.equal(
        /features\/okinawa\/engine\/okinawaWalkSurface/.test(code) || /worldProps/.test(code),
        true,
        `${path} 必須共用引擎常數或資料座標`,
      );
    }
  });

  it('地形高度、區域座標與碰撞純計算留在 features/okinawa/engine，不引入 three／React', () => {
    const offenders = walk(join(ROOT, 'src/features/okinawa/engine'))
      .filter((path) => /\.ts$/.test(path))
      .filter((path) => {
        const code = stripComments(readFileSync(path, 'utf8'));
        return /from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('data/okinawa 只放純資料，不引入 React／Three.js／瀏覽器 API', () => {
    const offenders = walk(join(ROOT, 'src/data/okinawa'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .filter((path) => {
        const code = stripComments(readFileSync(path, 'utf8'));
        return /from\s+['"]react['"]|from\s+['"]three['"]|@react-three|localStorage|window\./.test(code);
      });
    assert.deepEqual(offenders, []);
  });

  it('導覽雷達使用原創 SVG 圖標，且場景元件不直接呼叫 localStorage', () => {
    const radar = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaGuideRadar.tsx'), 'utf8'));
    assert.ok(/<svg/.test(radar), '導覽雷達必須使用原創 SVG 圖標');
    assert.equal(EMOJI_PATTERN.test(radar), false, '導覽雷達不可使用 emoji 當按鈕圖標');
    const offenders = OKINAWA_SANDBOX_FILES
      .filter((path) => path.startsWith('src/components/'))
      .filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('PR B 的ゆいレール 檔案（含 rail 資料夾）全部在 400 行以內', () => {
    const dirFiles = walk(join(ROOT, 'src/components/islands/okinawa/rail'))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => relative(ROOT, path));
    const over = [...new Set([...OKINAWA_RAIL_FILES, ...dirFiles])]
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('軌道插值、月台高度與乘車狀態機留在 features/okinawa/engine，不引入 three／React', () => {
    for (const path of OKINAWA_RAIL_ENGINE) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(code), false, `${path} 引入了禁止依賴`);
    }
    const platform = stripComments(readFileSync(join(ROOT, OKINAWA_RAIL_ENGINE[2]), 'utf8'));
    assert.ok(/railStationLandingPoint/.test(platform), '月台安全落地座標必須由引擎計算');
    const ride = stripComments(readFileSync(join(ROOT, OKINAWA_RAIL_ENGINE[3]), 'utf8'));
    assert.ok(/advanceRailRide/.test(ride) && /railRideTrainTransform/.test(ride), '乘車狀態機必須提供推進與列車座標');
  });

  it('ゆいレール 的 UI 按鈕使用原創 SVG 圖標，且元件不直接呼叫 localStorage', () => {
    const icons = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/okinawaRailIcons.tsx'), 'utf8'));
    assert.ok(/<svg/.test(icons), '圖標必須是原創 SVG');
    for (const path of [
      'src/components/islands/okinawa/rail/OkinawaRailMapPanel.tsx',
      'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx',
    ]) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      assert.ok(/okinawaRailIcons/.test(code), `${path} 必須使用共用 SVG 圖標`);
      assert.equal(EMOJI_PATTERN.test(code), false, `${path} 不可使用 emoji 當按鈕圖標`);
    }
    const offenders = OKINAWA_RAIL_FILES
      .filter((path) => path.startsWith('src/components/'))
      .filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
  });

  it('場景組裝ゆいレール，頁面用引擎落點傳送玩家、演出不與村民對話彈窗衝突', () => {
    const scene = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaStreetScene.tsx'), 'utf8'));
    assert.ok(/OkinawaRailSystem/.test(scene), '場景必須組裝ゆいレール');
    assert.ok(/railRide/.test(scene) && /onNearRailChange/.test(scene));
    const page = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaIslandPage.tsx'), 'utf8'));
    assert.ok(/useOkinawaYuiRail/.test(page), '頁面必須使用乘車 hook');
    assert.ok(/railStationLandingPoint/.test(page), '到站落點必須來自引擎');
    assert.ok(/setActiveLevelId\(null\)/.test(page), '上車前必須關閉村民對話彈窗');
    assert.ok(/OkinawaRailOverlays/.test(page), '頁面必須組裝乘車 UI 層');
    const overlays = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailOverlays.tsx'), 'utf8'));
    assert.ok(/OkinawaRailRideOverlay/.test(overlays) && /OkinawaRailMapPanel/.test(overlays));
    assert.ok(/useOkinawaRailBroadcast/.test(overlays), '乘車 UI 層必須播放站員廣播');
  });

  it('桌面隱藏搖桿、放大搭車提示、3D 電車可點擊且車內過場由引擎驅動', () => {
    const hud = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaStageHud.tsx'), 'utf8'));
    assert.ok(/useOkinawaVirtualJoystick/.test(hud) && /showJoystick/.test(hud), '搖桿必須依觸控裝置顯示');
    assert.ok(/okinawa-kbd/.test(hud), '桌面提示必須包含鍵盤快捷鍵');
    const page = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaIslandPage.tsx'), 'utf8'));
    assert.ok(/onSelectTrain/.test(page) && /openRailPanel/.test(page), '點擊電車必須開啟選站面板');
    assert.ok(/sceneMapStation/.test(page) && /rail\.select/.test(page));
    const train = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailRideTrain.tsx'), 'utf8'));
    assert.ok(/onPointerOver/.test(train) && /onClick/.test(train), '列車必須有游標提示與點擊射線');
    assert.ok(/railRideInteriorCameraPose/.test(train) && /OkinawaRailCarInterior/.test(train), '乘車時必須切到車內視角');
    const overlay = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx'), 'utf8'));
    assert.ok(/okinawa-rail-skip-top/.test(overlay), '略過演出必須固定在右上角');
  });

  it('觀光導覽雷達的傳送點由共用引擎計算驗證', () => {
    const code = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaRadarTargets.ts'), 'utf8'));
    assert.ok(/isSafeOkinawaTeleport/.test(code));
    assert.ok(/isOkinawaWalkable/.test(code) && /isOkinawaBlocked/.test(code));
  });
});

/** PR C：12 位自由對話 NPC、60 句旅遊日常與慢步老奶奶《ポカポカGO》彩蛋。 */
const OKINAWA_CASUAL_FILES = [
  'src/data/okinawa/travelCasualChats/types.ts',
  'src/data/okinawa/travelCasualChats/index.ts',
  'src/data/okinawa/travelCasualChats/zoneNahaAirport.ts',
  'src/data/okinawa/travelCasualChats/zoneKokusaiDori.ts',
  'src/data/okinawa/travelCasualChats/zoneShuri.ts',
  'src/data/okinawa/travelCasualChats/zoneSenagajima.ts',
  'src/data/okinawa/travelCasualChats/zoneTaketomi.ts',
  'src/data/okinawa/travelCasualChats/grandmaEncounter.ts',
  'src/data/okinawa/travelCasualChats/grandmaCgScript.ts',
  'src/features/okinawa/engine/okinawaGrandmaPatrol.ts',
  'src/features/okinawa/engine/okinawaWorldSpeed.ts',
  'src/features/okinawa/travelChats/casualChatRotation.ts',
  'src/features/okinawa/travelChats/casualNpcProximity.ts',
  'src/features/okinawa/travelChats/grandmaEncounter.ts',
  'src/features/okinawa/travelChats/grandmaCgFlow.ts',
  'src/features/okinawa/audio/okinawaGrandmaVoicePlayer.ts',
  'src/features/okinawa/hooks/useOkinawaGrandmaCg.ts',
  'src/features/okinawa/persistence/okinawaEasterEggStorage.ts',
  'src/features/okinawa/hooks/useOkinawaEasterEggs.ts',
  'src/components/islands/okinawa/casual/okinawaCasualCopy.ts',
  'src/components/islands/okinawa/casual/okinawaCasualIcons.tsx',
  'src/components/islands/okinawa/casual/OkinawaCasualChatCard.tsx',
  'src/components/islands/okinawa/casual/OkinawaCasualChatPanel.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaTalk.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaCgPanel.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaMesh.tsx',
  'src/components/islands/okinawa/casual/grandmaTextures.ts',
  'src/components/islands/okinawa/casual/casualNpcAppearance.ts',
  'src/components/islands/okinawa/casual/OkinawaCasualNpcs.tsx',
  'src/components/islands/okinawa/casual/OkinawaAchievementBanner.tsx',
  'src/components/islands/okinawa/casual/OkinawaAchievementsCard.tsx',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
  'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  'src/tests/okinawa/okinawaCasualNpcs.test.ts',
];

const OKINAWA_CASUAL_UI_FILES = OKINAWA_CASUAL_FILES
  .filter((path) => path.startsWith('src/components/islands/okinawa/casual/'));

describe('沖繩自由對話 NPC 與ポカポカGO 彩蛋分層守則', () => {
  it('PR C 新增與修改的檔案全部在 400 行以內', () => {
    const over = OKINAWA_CASUAL_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('自由對話 UI 使用原創 SVG 圖標，且不使用 emoji 當按鈕圖標', () => {
    const icons = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/casual/okinawaCasualIcons.tsx'), 'utf8'));
    assert.ok(/<svg/.test(icons), '圖標必須是原創 SVG');
    for (const path of OKINAWA_CASUAL_UI_FILES) {
      const code = stripComments(readFileSync(join(ROOT, path), 'utf8'));
      if (path.endsWith('.tsx')) {
        assert.equal(EMOJI_PATTERN.test(code), false, `${path} 不可使用 emoji`);
      }
    }
  });

  it('UI 元件不直接呼叫 localStorage，彩蛋成就只經 features 的持久化模組', () => {
    const offenders = OKINAWA_CASUAL_UI_FILES
      .filter((path) => /localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    assert.deepEqual(offenders, []);
    const storage = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/persistence/okinawaEasterEggStorage.ts'), 'utf8'));
    assert.ok(/jli_okinawa_easter_eggs_v1/.test(storage));
    const hook = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/hooks/useOkinawaEasterEggs.ts'), 'utf8'));
    assert.equal(/localStorage/.test(hook), false);
  });

  it('慢步老奶奶保留 0.88 身高、20° 前傾、銀白髮色與動態臉部貼圖', () => {
    const mesh = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/casual/OkinawaGrandmaMesh.tsx'), 'utf8'));
    assert.ok(/scale=\{0\.88\}/.test(mesh), '老奶奶身高必須是 0.88 倍');
    assert.ok(/rotation=\{\[0\.35, 0, 0\]\}/.test(mesh), '上半身必須前傾 0.35 rad（約 20°）');
    assert.ok(/#E5E7EB/.test(mesh), '銀白髮色必須是 #E5E7EB');
    assert.ok(/createGrandmaFaceTexture/.test(mesh) && /createPhoneScreenTexture/.test(mesh));
    assert.ok(/cylinderGeometry/.test(mesh), '拐杖必須是幾何圓柱');
    const textures = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/casual/grandmaTextures.ts'), 'utf8'));
    assert.ok(/drawSmilingEye/.test(textures) && /quadraticCurveTo/.test(textures), '臉部貼圖必須畫彎月眯眼與皺紋');
    assert.equal(/精靈球|PokagoBall|ポカGO/.test(textures), false, '手機螢幕不可再畫精靈球或精靈球商標');
    const patrol = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/engine/okinawaGrandmaPatrol.ts'), 'utf8'));
    assert.ok(/OKINAWA_GRANDMA_SPEED_FACTOR = 0\.35/.test(patrol), '巡邏速度必須是一般速度的 0.35 倍');
  });

  it('場景與頁面已組裝自由對話 NPC、對話面板與成就橫幅', () => {
    const scene = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaStreetScene.tsx'), 'utf8'));
    assert.ok(/OkinawaCasualNpcs/.test(scene) && /nearCasualId/.test(scene));
    const page = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/OkinawaIslandPage.tsx'), 'utf8'));
    assert.ok(/OkinawaCasualChatPanel/.test(page));
    assert.ok(/useOkinawaEasterEggs/.test(page) && /OkinawaAchievementBanner/.test(page));
    assert.ok(/OkinawaAchievementsCard/.test(page));
    const rig = stripComments(readFileSync(join(ROOT, 'src/components/islands/okinawa/okinawaPlayerRig.tsx'), 'utf8'));
    assert.ok(/nearestOkinawaCasualNpc/.test(rig) && /onNearCasualChange/.test(rig));
  });

  it('自由對話資料為純資料，輪替與彩蛋邏輯留在 features', () => {
    const dataCode = OKINAWA_CASUAL_FILES
      .filter((path) => path.startsWith('src/data/'))
      .map((path) => stripComments(readFileSync(join(ROOT, path), 'utf8')))
      .join('\n');
    assert.equal(/from\s+['"]react['"]|from\s+['"]three['"]|@react-three|localStorage|window\./.test(dataCode), false);
    const rotation = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/travelChats/casualChatRotation.ts'), 'utf8'));
    assert.ok(/nextCasualChatIndex/.test(rotation));
    const encounter = stripComments(readFileSync(join(ROOT, 'src/features/okinawa/travelChats/grandmaEncounter.ts'), 'utf8'));
    assert.ok(/resolveOkinawaGrandmaEncounter/.test(encounter));
  });
});
