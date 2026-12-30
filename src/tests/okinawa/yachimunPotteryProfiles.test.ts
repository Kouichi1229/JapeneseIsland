import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  POTTERY_PROFILE_NAMES,
  potteryProfile,
  potteryProfileBounds,
  stackedBowlOffset,
  wetClayBodyProfile,
} from '@/features/okinawa/engine/yachimunPotteryProfiles';
import {
  OKINAWA_OBSTACLE_BOXES,
  SHURI_STREET_PROPS,
  SHURI_YACHIMUN_WORKSHOP,
} from '@/data/okinawa/worldProps';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { isOkinawaSceneBlocked, okinawaSceneHeightAt } from '@/features/okinawa/engine/okinawaSceneMaps';
import { isOkinawaWalkable } from '@/features/okinawa/engine/okinawaWalkSurface';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

const PALETTE = 'src/components/world/scenes/okinawa/landmarks/tsuboya/yachimunPalette.ts';
const POTTERY = 'src/components/world/scenes/okinawa/landmarks/tsuboya/yachimunPottery.tsx';
const WHEEL = 'src/components/world/scenes/okinawa/landmarks/tsuboya/yachimunWheel.tsx';
const TSUBOYA = 'src/components/world/scenes/okinawa/landmarks/tsuboya.tsx';
const PROFILE_ENGINE = 'src/features/okinawa/engine/yachimunPotteryProfiles.ts';

function insideBox(x: number, z: number, box: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  return x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;
}

describe('壺屋燒陶器輪廓：五種以 LatheGeometry 車削的曲線器型', () => {
  it('五種器型都存在、點列合法，且都是真正的旋轉體輪廓', () => {
    assert.equal(POTTERY_PROFILE_NAMES.length, 5);
    for (const name of POTTERY_PROFILE_NAMES) {
      const points = potteryProfile(name);
      assert.ok(points.length >= 8, `${name} 的輪廓點太少`);
      assert.equal(points[0][0], 0, `${name} 底部必須從軸心開始`);
      for (let index = 1; index < points.length; index += 1) {
        assert.ok(points[index][1] >= points[index - 1][1], `${name} 高度不可倒退`);
        assert.ok(points[index][0] >= 0, `${name} 半徑不可為負`);
      }
      const bounds = potteryProfileBounds(points);
      assert.ok(bounds.height > 0.1 && bounds.maxRadius > 0.05, `${name} 尺寸不合理`);
      assert.ok(points[points.length - 1][1] > points[0][1] + 0.1, `${name} 沒有實際高度`);
    }
  });

  it('寬口大陶甕、細頸花瓶、湯吞茶杯、深盤與碗的比例各不相同', () => {
    const jar = potteryProfileBounds(potteryProfile('wideJar'));
    const vase = potteryProfileBounds(potteryProfile('narrowVase'));
    const cup = potteryProfileBounds(potteryProfile('yachimunCup'));
    const plate = potteryProfileBounds(potteryProfile('deepPlate'));
    const bowl = potteryProfileBounds(potteryProfile('bowl'));
    assert.ok(jar.maxRadius > vase.maxRadius * 1.6, '大陶甕不夠寬口');
    assert.ok(vase.mouthRadius < vase.maxRadius * 0.7, '花瓶沒有細頸');
    assert.ok(cup.height > cup.mouthRadius * 2.2, '湯吞不是直筒杯');
    assert.ok(plate.maxRadius > plate.height * 1.15, '深盤不夠寬淺');
    assert.ok(bowl.mouthRadius > bowl.baseRadius * 2, '碗口沒有敞開');
  });

  it('濕潤陶土坯體帶有手拉坯指痕起伏', () => {
    const points = wetClayBodyProfile({ ridgeCount: 6, segments: 24 });
    const bounds = potteryProfileBounds(points);
    assert.ok(bounds.height > 0.2 && bounds.maxRadius > 0.08);
    let turns = 0;
    let previous = 0;
    for (let index = 2; index < points.length - 1; index += 1) {
      const delta = points[index][0] - points[index - 1][0];
      if (delta * previous < 0) turns += 1;
      if (delta !== 0) previous = delta;
    }
    assert.ok(turns >= 6, `指痕起伏只有 ${turns} 次`);
  });

  it('碗疊的堆疊間距小於碗高，上層碗底會坐在下層碗口', () => {
    const bowl = potteryProfile('bowl');
    const offset = stackedBowlOffset(bowl, 0.55);
    assert.ok(offset > 0 && offset < potteryProfileBounds(bowl).height * 0.55);
  });
});

describe('やちむん工坊擴建：三台拉坯機、兩座展示架與師傅新站位', () => {
  const workshop = SHURI_YACHIMUN_WORKSHOP;

  it('師父站在拉坯機旁、面向轉輪，感應半徑同步更新到新站位', () => {
    const potter = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'tsuboya-potter')!;
    assert.ok(potter);
    assert.equal(potter.nearRadius, 2.4);
    assert.equal(potter.facing, workshop.masterFacing);
    assert.deepEqual(potter.position, [workshop.masterStand.x, workshop.masterStand.z]);
    assert.equal(potter.standY, workshop.deck.topY);

    const nearest = workshop.wheelStands
      .map((stand) => ({
        stand,
        distance: Math.hypot(stand.x - workshop.masterStand.x, stand.z - workshop.masterStand.z),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
    const toWheel = {
      x: (nearest.stand.x - workshop.masterStand.x) / nearest.distance,
      z: (nearest.stand.z - workshop.masterStand.z) / nearest.distance,
    };
    assert.ok(nearest.distance >= 0.7 && nearest.distance <= 1.4, `師父離拉坯機 ${nearest.distance.toFixed(2)}m`);
    assert.ok(Math.sin(potter.facing) * toWheel.x + Math.cos(potter.facing) * toWheel.z >= 0.999, '師父沒有面向拉坯機');

    const frontEdge = workshop.local.centerZ + workshop.local.depth / 2;
    const frontReach = Math.hypot(frontEdge - workshop.local.masterLocal.z, 0) * workshop.scale;
    assert.ok(frontReach < potter.nearRadius!, '感應圈碰不到工坊前走道');
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), 0);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', workshop.masterStand.x, workshop.masterStand.z), false);
    assert.equal(isOkinawaWalkable(workshop.masterStand.x, workshop.masterStand.z), true);
  });

  it('三台拉坯機、木凳與兩座展示架互不重疊，碰撞箱跟著新座標', () => {
    const { wheelStations, racks } = workshop.local;
    assert.equal(wheelStations.length, 3);
    assert.equal(racks.length, 2);
    for (const station of wheelStations) {
      const stool = { x: station.x, z: station.z - 0.62 };
      for (const other of wheelStations) {
        if (other === station) continue;
        assert.ok(Math.hypot(station.x - other.x, station.z - other.z) >= 0.9, '拉坯機互相重疊');
      }
      for (const rack of racks) {
        assert.ok(Math.hypot(station.x - rack.x, station.z - rack.z) > 0.9, '拉坯機撞進展示架');
      }
      assert.ok(Math.hypot(stool.x - station.x, stool.z - station.z) >= 0.5);
      assert.ok(Math.hypot(stool.x - workshop.local.masterLocal.x, stool.z - workshop.local.masterLocal.z) >= 0.55);
    }
    const yachimunBoxes = OKINAWA_OBSTACLE_BOXES.filter((box) => box.id.startsWith('shuri-yachimun-'));
    assert.ok(yachimunBoxes.length >= 8, '拉坯機、展示架、登窯與柴堆缺少碰撞箱');
    for (const box of yachimunBoxes) {
      assert.equal(
        insideBox(workshop.masterStand.x, workshop.masterStand.z, box),
        false,
        `師父站進 ${box.id}`,
      );
    }
  });

  it('登窯在工坊左側、柴堆在窯邊，都不壓進木地板', () => {
    const deckWest = workshop.local.centerX - workshop.local.width / 2;
    assert.ok(workshop.kilnLocal.x < deckWest - 0.2, '登窯沒有移到工坊左側');
    assert.ok(workshop.firewoodLocal.x < deckWest - 0.2, '柴堆沒有放在窯邊');
    assert.ok(Math.abs(workshop.kilnLocal.z - workshop.firewoodLocal.z) < 1.12, '柴堆離登窯太遠');
  });

  it('やちむん木牌仍在工坊正前方、不穿模也不貼住石疊道', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((sign) => sign.text === 'やちむん');
    assert.equal(signs.length, 1);
    const [sign] = signs;
    assert.ok(workshop.signStand.x === sign.x && workshop.signStand.z === sign.z);
    assert.ok(workshop.local.centerZ + workshop.local.depth / 2 < 3.9);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', sign.x, sign.z), false);
    assert.equal(isOkinawaWalkable(sign.x, sign.z), true);
  });
});

describe('やちむん工坊 3D 組裝：赤瓦屋頂、LatheGeometry 陶器與紅磚登窯', () => {
  it('拉坯機與陶器架改用 LatheGeometry，陶器不再使用球體或方塊', () => {
    const wheel = stripComments(read(WHEEL));
    const pottery = stripComments(read(POTTERY));
    assert.match(wheel, /latheGeometry/, '濕陶土坯體沒有用 LatheGeometry 車削');
    assert.match(wheel, /wetClayBodyProfile/, '拉坯機沒有套用指痕輪廓');
    assert.match(pottery, /latheGeometry/, '陶器沒有用 LatheGeometry 車削');
    assert.equal(/sphereGeometry/.test(pottery), false, '陶器架仍殘留圓球堆疊');
    assert.match(pottery, /PotteryRack/);
    assert.match(pottery, /PotteryWorkbench/);
    assert.match(pottery, /unfiredClay|seaGlaze|amberGlaze|whiteGlaze/);
  });

  it('工坊使用赤瓦斜屋頂、白色灰泥收邊與三台拉坯機', () => {
    const source = stripComments(read(TSUBOYA));
    for (const token of [
      'gableRoofAcrossX',
      'WORKSHOP_ROOF.panels',
      'PotteryWheel',
      'PotteryRack',
      'KilnMouth',
      'KilnSmoke',
      'emissive',
      'opacity',
      'roofTile',
      'plaster',
    ]) {
      assert.match(source, new RegExp(token.replace('.', '\\.')), `工坊缺少 ${token}`);
    }
    assert.equal((source.match(/<PotteryWheel/g) ?? []).length, 1, '三台拉坯機應由資料 map 產生');
    assert.match(source, /WORKSHOP\.wheelStations\.map/);
    assert.match(source, /<YachimunWorkshop \/>/);
  });

  it('色票符合沖繩赤瓦、海藍釉、飴釉與窯火餘燼的指定色', () => {
    const palette = read(PALETTE);
    for (const hex of ['#B8523A', '#E8DFD1', '#6E4E34', '#A84A32', '#E07A38', '#7A5638', '#9C6644', '#C29B70', '#2E6F8E', '#5C3A21']) {
      assert.ok(palette.includes(hex), `色票缺少 ${hex}`);
    }
  });

  it('新增模組全部在 400 行以內，且不直接碰 localStorage', () => {
    for (const path of [TSUBOYA, POTTERY, WHEEL, PALETTE, PROFILE_ENGINE]) {
      assert.ok(lineCount(path) <= 400, `${path} 超過 400 行`);
      assert.equal(/localStorage|sessionStorage/.test(read(path)), false, `${path} 直接使用瀏覽器儲存`);
    }
  });
});
