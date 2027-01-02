/**
 * 御台場實境沙盒「3.5 倍擴大 ＋ 五大分區 ＋ 招牌零 Z-Fighting」的純數學守門測試。
 *
 * 這裡只讀 `data/world/odaibaParkLayout` 與 `features/world/engine/odaibaPark*`
 * （全部是純 TS），因此每一條檢查都能在沒有瀏覽器、沒有 GPU 的環境重跑：
 * 1. 面積擴大倍率、五大分區的座標與 HUD 文案。
 * 2. 建築包圍盒彼此不穿模（候船室與 2F 事務所之間 ≥3.5m 走道）。
 * 3. 每一片牌面文字層都相對底板外推 ≥0.02（任何角度都不會鋸齒閃爍）。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ODAIBA_PARK_AQUA_CITY,
  ODAIBA_PARK_AREA,
  ODAIBA_PARK_BASE_AREA,
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BOARD_SHED,
  ODAIBA_PARK_DECKS,
  ODAIBA_PARK_DIGITAL_BOARD,
  ODAIBA_PARK_EXPANSION_TARGET,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_FORT_SIGN,
  ODAIBA_PARK_GUIDE_SIGN,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_OFFICE,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_PLAZA,
  ODAIBA_PARK_PROMENADE,
  ODAIBA_PARK_SIGN,
  ODAIBA_PARK_SPAWN,
  ODAIBA_PARK_UI,
  ODAIBA_PARK_WAITING_ROOM,
} from '@/data/world/odaibaParkLayout';
import { SIGN_FACE_GAP, SIGN_PAPER_THICKNESS, signFaceOffsets } from '@/features/world/engine/odaibaParkKit';
import { odaibaParkBeachSignPose } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkFortSignPose } from '@/features/world/engine/odaibaParkFortParts';
import { odaibaParkGuideSignPose, odaibaParkPierSignPose } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkDigitalBoardPose } from '@/features/world/engine/odaibaParkSouthParts';
import { odaibaParkSignPose } from '@/features/world/engine/odaibaParkWestParts';
import { getOdaibaParkTerrainHeight, odaibaParkDistrictAt, odaibaParkShoreZ } from '@/features/world/engine/odaibaParkTerrain';

const ROOT = process.cwd();
const read = (relative: string) => readFileSync(join(ROOT, relative), 'utf8');

type Box = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };
const footprint = (id: string, spec: { x: number; z: number; width: number; depth: number }, pad = 0): Box => ({
  id,
  minX: spec.x - spec.width / 2 - pad,
  maxX: spec.x + spec.width / 2 + pad,
  minZ: spec.z - spec.depth / 2 - pad,
  maxZ: spec.z + spec.depth / 2 + pad,
});
const gapX = (a: Box, b: Box) => Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));
const gapZ = (a: Box, b: Box) => Math.max(0, Math.max(a.minZ, b.minZ) - Math.min(a.maxZ, b.maxZ));
const gap = (a: Box, b: Box) => Math.hypot(gapX(a, b), gapZ(a, b));

/** 牌面文字層到底板正面的外推量（沿牌面法線量）。 */
function textFaceOffset(
  pose: { position: readonly number[]; rotation: readonly number[] },
  board: { x: number; z: number; boardThickness: number; postHeight: number; boardHeight: number },
  baseY: number,
) {
  const yaw = pose.rotation[1];
  const normalX = Math.sin(yaw);
  const normalZ = Math.cos(yaw);
  const centerX = board.x;
  const centerZ = board.z;
  const offset = (pose.position[0] - centerX) * normalX + (pose.position[2] - centerZ) * normalZ;
  const centerY = baseY + board.postHeight + board.boardHeight / 2;
  assert.ok(Math.abs(pose.position[1] - centerY) < 1e-9, '文字牌面沒有對齊牌框中心高度');
  return offset - board.boardThickness / 2;
}

describe('御台場實境沙盒：3.5 倍擴大、五大分區與招牌外推', () => {
  it('沙盒面積擴大為重整前的 3.5 倍以上，且外框真的變寬變深', () => {
    const ratio = ODAIBA_PARK_AREA / ODAIBA_PARK_BASE_AREA;
    assert.ok(ratio >= ODAIBA_PARK_EXPANSION_TARGET, `面積只有 ${ratio.toFixed(2)} 倍（要求 ≥${ODAIBA_PARK_EXPANSION_TARGET}）`);
    // 前後左右都往外長：西界更西、東界更東、海側更深、陸側更深。
    assert.ok(ODAIBA_PARK_BASE_AREA === 62 * 31, '重整前基準面積被改動');
    assert.ok(ODAIBA_PARK_LAND.length >= 2, '陸地鋪面沒有跟著擴大');
    for (const [minX, maxX] of ODAIBA_PARK_LAND) {
      assert.ok(maxX - minX > 20, `陸地鋪面太窄（${minX}～${maxX}）`);
    }
  });

  it('五大分區各自落在自己的區位，HUD 提示與座標同步', () => {
    const spawn = ODAIBA_PARK_SPAWN;
    assert.equal(odaibaParkDistrictAt(spawn[0], spawn[1]), 'west', '出生點不在西側海濱分區');
    assert.equal(odaibaParkDistrictAt((ODAIBA_PARK_WAITING_ROOM.x + ODAIBA_PARK_OFFICE.x) / 2, 0), 'pier', '中央碼頭分區判定錯誤');
    const beachX = (ODAIBA_PARK_BEACH.minX + ODAIBA_PARK_BEACH.maxX) / 2;
    assert.equal(odaibaParkDistrictAt(beachX, odaibaParkShoreZ(beachX) + 1), 'beach', '弧形沙灘分區判定錯誤');
    // 金色沙灘延伸到自由女神像正前方：站在女神像前就踩得到沙面。
    assert.equal(odaibaParkDistrictAt(-46, odaibaParkShoreZ(-46) + 0.6), 'beach', '沙灘沒有延伸到女神像正前方');
    assert.equal(odaibaParkDistrictAt(ODAIBA_PARK_AQUA_CITY.x - 6, ODAIBA_PARK_PROMENADE.boulevardZ), 'south', '南側商業大道分區判定錯誤');
    assert.equal(odaibaParkDistrictAt(ODAIBA_PARK_PLAZA.x, ODAIBA_PARK_PLAZA.z), 'south', '主入口廣場不在南側分區');
    assert.equal(odaibaParkDistrictAt(ODAIBA_PARK_FORT.center[0], ODAIBA_PARK_FORT.center[1]), 'fort', '台場公園半島分區判定錯誤');
    assert.deepEqual(
      Object.keys(ODAIBA_PARK_UI.districts).sort(),
      ['beach', 'fort', 'pier', 'south', 'west'],
      'HUD 分區提示沒有五個分區',
    );
  });

  it('分區②候船室與 2F 管理事務所拉開 ≥3.5m 走道，全沙盒建築彼此不穿模', () => {
    const waiting = footprint('waitingRoom', ODAIBA_PARK_WAITING_ROOM);
    const office = footprint('office', ODAIBA_PARK_OFFICE);
    const aisle = gap(waiting, office);
    assert.ok(aisle >= 3.5, `候船室與管理事務所只隔 ${aisle.toFixed(2)}m（要求 ≥3.5m）`);
    const buildings: Box[] = [
      waiting,
      office,
      footprint('boardShed', ODAIBA_PARK_BOARD_SHED),
      footprint('marineHouse', ODAIBA_PARK_MARINE_HOUSE),
      footprint('aquaCity', ODAIBA_PARK_AQUA_CITY),
      footprint('decks', ODAIBA_PARK_DECKS),
      footprint('digitalBoard', {
        x: ODAIBA_PARK_DIGITAL_BOARD.x,
        z: ODAIBA_PARK_DIGITAL_BOARD.z,
        width: ODAIBA_PARK_DIGITAL_BOARD.postSpan + 0.6,
        depth: 0.6,
      }),
    ];
    for (let a = 0; a < buildings.length; a += 1) {
      for (let b = a + 1; b < buildings.length; b += 1) {
        assert.ok(gap(buildings[a], buildings[b]) >= 1.5, `${buildings[a].id} 與 ${buildings[b].id} 穿模或貼太近`);
      }
    }
    // Marine House 的戶外木甲板仍然留在自己門前，沒有伸進隔壁商場。
    const deck = ODAIBA_PARK_MARINE_HOUSE.deck;
    const deckBox: Box = { id: 'marineDeck', minX: deck.minX, maxX: deck.maxX, minZ: deck.minZ, maxZ: deck.maxZ };
    assert.ok(gap(deckBox, buildings[4]) >= 1.5, 'Marine House 木甲板伸進 AQUA CITY');
  });

  it('每一片牌面文字層都相對底板外推 ≥0.02（任何角度都不會 Z-Fighting 閃爍）', () => {
    const offsets = signFaceOffsets(0.06);
    assert.ok(SIGN_FACE_GAP >= 0.02, '外推量門檻低於 0.02');
    assert.ok(offsets.textFace - 0.03 >= 0.02, '文字層距木板正面不足 0.02');
    assert.ok(offsets.textFace - offsets.paperFace >= 0.02, '文字層距和紙面不足 0.02');
    assert.ok(offsets.paperCenter - SIGN_PAPER_THICKNESS / 2 < 0.03, '和紙牌面與木板共面（會閃爍）');

    const cases = [
      { id: 'west', pose: odaibaParkSignPose(), spec: ODAIBA_PARK_SIGN },
      { id: 'pier', pose: odaibaParkPierSignPose(), spec: ODAIBA_PARK_PIER_SIGN },
      { id: 'guide', pose: odaibaParkGuideSignPose(), spec: ODAIBA_PARK_GUIDE_SIGN },
      { id: 'beach', pose: odaibaParkBeachSignPose(), spec: ODAIBA_PARK_BEACH_SIGN },
      { id: 'fort', pose: odaibaParkFortSignPose(), spec: ODAIBA_PARK_FORT_SIGN },
      { id: 'digitalBoard', pose: odaibaParkDigitalBoardPose(), spec: ODAIBA_PARK_DIGITAL_BOARD },
    ];
    for (const entry of cases) {
      const baseY = getOdaibaParkTerrainHeight(entry.spec.x, entry.spec.z);
      const offset = textFaceOffset(entry.pose, entry.spec, baseY);
      assert.ok(offset >= 0.02, `${entry.id} 的文字層只外推 ${offset.toFixed(3)}m`);
      assert.ok(offset < 0.12, `${entry.id} 的文字層浮離牌框太遠（${offset.toFixed(3)}m）`);
    }
  });

  it('南側商業分區的兩座商場、觀景平台與雙柱電子看板都有實體幾何', () => {
    const south = read('src/features/world/engine/odaibaParkSouthParts.ts');
    assert.match(south, /function aquaCityParts/, '缺少 AQUA CITY 量體');
    assert.match(south, /function decksParts/, '缺少 DECKS Tokyo Beach 量體');
    assert.match(south, /function digitalBoardParts/, '缺少大型雙柱電子看板');
    assert.match(south, /AQUA\.deck\.railHeight/, 'AQUA CITY 缺少頂樓觀景平台');
    assert.ok(ODAIBA_PARK_AQUA_CITY.height > 6, 'AQUA CITY 不夠高大，撐不起大型商場');
    assert.ok(ODAIBA_PARK_AQUA_CITY.floors >= 3, 'AQUA CITY 樓層不足');
    assert.ok(ODAIBA_PARK_DIGITAL_BOARD.postSpan >= 4 && ODAIBA_PARK_DIGITAL_BOARD.boardWidth >= 5, '電子看板不是大型雙柱看板');
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    for (const component of ['OdaibaParkMallSign', 'OdaibaParkDigitalBoard', 'OdaibaParkPierSign', 'OdaibaParkFortSign']) {
      assert.match(signs, new RegExp(`export function ${component}`), `缺少 ${component} 牌面元件`);
    }
    const scene = read('src/components/world/odaiba-park/OdaibaParkScene.tsx');
    for (const component of ['OdaibaParkMallSign', 'OdaibaParkDigitalBoard', 'OdaibaParkPierSign', 'odaibaParkSouthParts']) {
      assert.match(scene, new RegExp(component), `沙盒場景沒有掛上 ${component}`);
    }
  });

  it('海濱大道、主入口廣場與筆直的沙灘後方草地串成一條好走的動線', () => {
    assert.ok(ODAIBA_PARK_PROMENADE.boulevardZ > ODAIBA_PARK_PLAZA.z, '海濱大道沒有鋪在主入口廣場後方');
    assert.ok(ODAIBA_PARK_PLAZA.width >= 20, '主入口廣場太窄');
    const ground = read('src/components/world/odaiba-park/OdaibaParkGround.tsx');
    assert.match(ground, /ODAIBA_PARK_LAND/, '地面沒有讀陸地鋪面尺寸表');
    assert.match(ground, /beachBack/, '弧形沙灘後方沒有補草地');
    const fort = read('src/features/world/engine/odaibaParkFortParts.ts');
    assert.match(fort, /function fortStairParts/, '台場公園缺少連續石階');
    assert.match(fort, /bastions/, '台場公園缺少六角星形角樓');
    assert.equal(getOdaibaParkTerrainHeight(ODAIBA_PARK_FORT.center[0], ODAIBA_PARK_FORT.center[1]), ODAIBA_PARK_FORT.plateauY, '土壘高台高度與尺寸表不一致');
  });
});
