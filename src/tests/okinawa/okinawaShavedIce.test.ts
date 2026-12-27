import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';
import {
  OKINAWA_GOYA_ACHIEVEMENT,
  OKINAWA_GOYA_ACHIEVEMENT_ID,
  OKINAWA_SHAVED_ICE_FLAVORS,
  OKINAWA_SHAVED_ICE_FLAVOR_IDS,
  findOkinawaShavedIceFlavor,
  isOkinawaShavedIceFlavorId,
} from '@/data/okinawa/shavedIce';
import { SENAGA_PLAZA_DECOR_BOXES } from '@/data/okinawa/senagaPlazaDecor';
import { SENAGA_SHAVED_ICE_STAND } from '@/data/okinawa/senagaPlaza';
import { OKINAWA_LEVELS, isOkinawaHandPropId } from '@/data/okinawa';
import { okinawaSceneObstacleBoxes, isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_SHAVED_ICE_NEAR_RADIUS,
  isNearSenagaShavedIce,
  isNearShavedIceOnMap,
  senagaShavedIceDistance,
} from '@/features/okinawa/engine/okinawaShavedIceStand';
import {
  finishShavedIce,
  holdShavedIce,
  purchaseShavedIce,
} from '@/features/okinawa/engine/shavedIcePurchase';
import { OKINAWA_EASTER_EGG_IDS } from '@/features/okinawa/persistence/okinawaEasterEggStorage';
import { createDefaultOkinawaState, normalizeOkinawaState } from '@/features/okinawa/persistence/okinawaStorage';
import { OKINAWA_STORAGE_KEY } from '@/features/okinawa/constants';
import type { OkinawaSaveState } from '@/features/okinawa/types';

const ROOT = join(__dirname, '../../..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const baseState = (): OkinawaSaveState => createDefaultOkinawaState();

describe('瀬長島刨冰攤位六種沖繩口味', () => {
  it('完整收錄六種口味，含沖繩香檬與苦瓜鳳梨特調', () => {
    assert.equal(OKINAWA_SHAVED_ICE_FLAVORS.length, 6);
    assert.deepEqual(OKINAWA_SHAVED_ICE_FLAVOR_IDS, [
      'kokutou-kinako',
      'mango-passion',
      'churaumi-soda',
      'shikwasa',
      'beniimo-gelato',
      'goya-special',
    ]);
    const names = OKINAWA_SHAVED_ICE_FLAVORS.map((flavor) => flavor.nameJa);
    assert.ok(names.includes('沖縄黒糖きなこかき氷'));
    assert.ok(names.includes('マンゴーパッションかき氷'));
    assert.ok(names.includes('美ら海塩ソーダかき氷'));
    assert.ok(names.includes('シークヮーサーかき氷'));
    assert.ok(names.includes('紅芋ジェラート'));
    assert.ok(names.includes('ゴーヤーパインスペシャル'));
  });

  it('售價 15～25 金幣，每種都有日文／繁中名稱與風味短評', () => {
    for (const flavor of OKINAWA_SHAVED_ICE_FLAVORS) {
      assert.ok(flavor.price >= 15 && flavor.price <= 25, `${flavor.nameJa} 售價超出 15～25 金幣`);
      assert.ok(flavor.nameJa.length > 0 && flavor.nameZh.length > 0 && flavor.nameEn.length > 0);
      assert.ok(flavor.noteZh.length > 0 && flavor.noteEn.length > 0);
      assert.ok(isOkinawaShavedIceFlavorId(flavor.id));
    }
    assert.equal(findOkinawaShavedIceFlavor('goya-special')?.price, 25);
    assert.equal(findOkinawaShavedIceFlavor('mango-passion')?.price, 18);
    assert.equal(findOkinawaShavedIceFlavor('unknown'), null);
  });

  it('限定特調標註「勇者嘗鮮推薦！」並掛上隱藏成就', () => {
    const goya = findOkinawaShavedIceFlavor('goya-special');
    assert.ok(goya?.badgeZh?.includes('勇者嘗鮮推薦'));
    assert.equal(goya?.unlockAchievement, true);
    assert.equal(OKINAWA_GOYA_ACHIEVEMENT.id, 'goya-challenger');
    assert.equal(OKINAWA_GOYA_ACHIEVEMENT.nameZh, '沖繩味覺冒險家');
    assert.equal(OKINAWA_GOYA_ACHIEVEMENT.nameJa, 'ゴーヤーチャレンジャー');
    assert.ok((OKINAWA_EASTER_EGG_IDS as readonly string[]).includes(OKINAWA_GOYA_ACHIEVEMENT_ID));
  });
});

describe('嚴格扣款：金幣不足時拒絕購買', () => {
  it('餘額低於售價時不扣款、不掛手持刨冰、回報 insufficient-coins', () => {
    for (const flavor of OKINAWA_SHAVED_ICE_FLAVORS) {
      const state = baseState();
      const outcome = purchaseShavedIce(state, flavor.price - 1, flavor.id);
      assert.equal(outcome.ok, false);
      assert.equal(outcome.reason, 'insufficient-coins');
      assert.equal(outcome.charged, 0);
      assert.equal(outcome.coinsLeft, flavor.price - 1);
      assert.equal(outcome.state.heldShavedIceId, null, '沒有錢不能拿到免費刨冰');
      assert.equal(outcome.state, state, '失敗時存檔必須原封不動');
    }
  });

  it('金幣 0 或非法數值時一律不能買', () => {
    assert.equal(purchaseShavedIce(baseState(), 0, 'kokutou-kinako').reason, 'insufficient-coins');
    assert.equal(purchaseShavedIce(baseState(), Number.NaN, 'kokutou-kinako').ok, false);
    assert.equal(purchaseShavedIce(baseState(), 15, 'goya-special').ok, false);
  });

  it('未知口味直接拒絕，且不會扣款', () => {
    const outcome = purchaseShavedIce(baseState(), 999, 'melon-soda');
    assert.equal(outcome.ok, false);
    assert.equal(outcome.reason, 'unknown-flavor');
    assert.equal(outcome.charged, 0);
    assert.equal(outcome.coinsLeft, 999);
  });
});

describe('購買限定特調：扣款、手持狀態與隱藏成就', () => {
  it('金幣足夠時扣 25 金幣並把苦瓜鳳梨特調掛在手上', () => {
    const outcome = purchaseShavedIce(baseState(), 40, 'goya-special');
    assert.equal(outcome.ok, true);
    assert.equal(outcome.charged, 25);
    assert.equal(outcome.coinsLeft, 15);
    assert.equal(outcome.state.heldShavedIceId, 'goya-special');
    assert.equal(outcome.unlockedAchievement, true);
  });

  it('已解鎖過成就時不再重複慶祝，但仍正常扣款', () => {
    const outcome = purchaseShavedIce(baseState(), 30, 'goya-special', [OKINAWA_GOYA_ACHIEVEMENT_ID]);
    assert.equal(outcome.ok, true);
    assert.equal(outcome.unlockedAchievement, false);
    assert.equal(outcome.state.heldShavedIceId, 'goya-special');
  });

  it('一般口味不會解鎖隱藏成就', () => {
    const outcome = purchaseShavedIce(baseState(), 30, 'shikwasa');
    assert.equal(outcome.ok, true);
    assert.equal(outcome.unlockedAchievement, false);
    assert.equal(outcome.state.heldShavedIceId, 'shikwasa');
  });

  it('吃不完可以換口味、享用完畢後回到空手', () => {
    const held = purchaseShavedIce(baseState(), 60, 'beniimo-gelato').state;
    const switched = holdShavedIce(held, 'mango-passion');
    assert.equal(switched.heldShavedIceId, 'mango-passion');
    assert.equal(finishShavedIce(switched).heldShavedIceId, null);
    assert.equal(holdShavedIce(held, null).heldShavedIceId, null);
    assert.equal(holdShavedIce(held, 'not-a-flavor' as never), held);
  });
});

describe('存檔向後相容', () => {
  it('沿用既有的 jli-okinawa key 與既有欄位格式', () => {
    assert.equal(OKINAWA_STORAGE_KEY, 'jli-okinawa');
    const state = createDefaultOkinawaState();
    assert.deepEqual(Object.keys(state).sort(), [
      'adminUnlocked',
      'completedLevelIds',
      'equippedHandProp',
      'heldShavedIceId',
      'unlockedSouvenirIds',
      'version',
    ]);
    assert.equal(state.heldShavedIceId, null);
  });

  it('舊存檔沒有 heldShavedIceId 時預設為空手，其他進度完整保留', () => {
    const propLevel = OKINAWA_LEVELS.find((level) => isOkinawaHandPropId(level.souvenirId));
    assert.ok(propLevel, '找不到可手持的紀念品，無法驗證舊存檔');
    const legacy = {
      version: 1,
      adminUnlocked: true,
      completedLevelIds: [...new Set(['yui-rail', propLevel.id])],
      unlockedSouvenirIds: [propLevel.souvenirId],
      equippedHandProp: propLevel.souvenirId,
    };
    const normalized = normalizeOkinawaState(legacy as unknown as OkinawaSaveState);
    assert.equal(normalized.heldShavedIceId, null);
    assert.equal(normalized.adminUnlocked, true);
    assert.deepEqual(normalized.completedLevelIds, [...new Set(['yui-rail', propLevel.id])]);
    assert.ok(normalized.unlockedSouvenirIds.includes(propLevel.souvenirId));
    assert.equal(normalized.equippedHandProp, propLevel.souvenirId);
  });

  it('存檔中的未知口味會被安全清成空手', () => {
    const normalized = normalizeOkinawaState({
      version: 1,
      adminUnlocked: false,
      completedLevelIds: [],
      unlockedSouvenirIds: [],
      equippedHandProp: '',
      heldShavedIceId: 'wasabi-slush',
    } as unknown as OkinawaSaveState);
    assert.equal(normalized.heldShavedIceId, null);
  });
});

describe('攤位互動範圍與碰撞', () => {
  it('外帶窗口前可以互動，遠處與其他地圖都不會誤觸', () => {
    assert.ok(isNearSenagaShavedIce(SENAGA_SHAVED_ICE_STAND.service.x, SENAGA_SHAVED_ICE_STAND.service.z));
    assert.equal(senagaShavedIceDistance(SENAGA_SHAVED_ICE_STAND.x, SENAGA_SHAVED_ICE_STAND.z)
      <= OKINAWA_SHAVED_ICE_NEAR_RADIUS, true, '攤車本體也在互動範圍內');
    assert.equal(isNearSenagaShavedIce(-14.0, 15.2), false, '露台前不應觸發刨冰提示');
    assert.equal(isNearShavedIceOnMap('senaga-resort', SENAGA_SHAVED_ICE_STAND.service.x, SENAGA_SHAVED_ICE_STAND.service.z), true);
    assert.equal(isNearShavedIceOnMap('makishi-dori', SENAGA_SHAVED_ICE_STAND.service.x, SENAGA_SHAVED_ICE_STAND.service.z), false);
  });

  it('互動站立點不在瀬長島任何碰撞箱內，玩家真的走得到', () => {
    assert.equal(
      isOkinawaSceneBlocked('senaga-resort', SENAGA_SHAVED_ICE_STAND.service.x, SENAGA_SHAVED_ICE_STAND.service.z),
      false,
    );
  });

  it('廣場新設施都有碰撞箱，且不與攤車或彼此重疊', () => {
    assert.ok(SENAGA_PLAZA_DECOR_BOXES.length >= 7, '打卡地標、花牆、花圃、長椅、舞台都要有碰撞箱');
    const sceneBoxes = okinawaSceneObstacleBoxes('senaga-resort');
    for (const decor of SENAGA_PLAZA_DECOR_BOXES) {
      assert.ok(decor.id.startsWith('senaga-'), `${decor.id} 必須掛在瀬長島分區`);
      const box = {
        id: decor.id,
        minX: decor.x - decor.width / 2,
        maxX: decor.x + decor.width / 2,
        minZ: decor.z - decor.depth / 2,
        maxZ: decor.z + decor.depth / 2,
      };
      assert.ok(sceneBoxes.some((obstacle) => obstacle.id === decor.id), `${decor.id} 未併入瀬長島碰撞表`);
      for (const other of sceneBoxes) {
        if (other.id === decor.id) continue;
        const overlaps = box.minX < other.maxX && other.minX < box.maxX && box.minZ < other.maxZ && other.minZ < box.maxZ;
        assert.equal(overlaps, false, `${decor.id} 與 ${other.id} 碰撞箱重疊`);
      }
    }
  });
});

describe('本次新增檔案的 400 行守門', () => {
  it('刨冰與招牌相關的新模組全部 ≤ 400 行', () => {
    const files = [
      'src/data/okinawa/shavedIce.ts',
      'src/data/okinawa/senagaPlazaDecor.ts',
      'src/features/okinawa/engine/shavedIcePurchase.ts',
      'src/features/okinawa/engine/okinawaShavedIceStand.ts',
      'src/features/okinawa/audio/okinawaRailBroadcastController.ts',
      'src/features/okinawa/hooks/useOkinawaShavedIce.ts',
      'src/components/avatar/shavedIceHandProp.ts',
      ...walk(join(ROOT, 'src/components/islands/okinawa/senaga')).map((path) => relative(ROOT, path)),
      ...walk(join(ROOT, 'src/components/islands/okinawa/zones/senaga')).map((path) => relative(ROOT, path)),
      'src/components/islands/okinawa/casual/OkinawaTasteAdventurerBadge.tsx',
    ];
    const over = files
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => ({ path, lines: readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('刨冰純邏輯不引入 three／React，資料層保持純資料', () => {
    for (const path of [
      'src/features/okinawa/engine/shavedIcePurchase.ts',
      'src/features/okinawa/engine/okinawaShavedIceStand.ts',
      'src/data/okinawa/shavedIce.ts',
      'src/data/okinawa/senagaPlazaDecor.ts',
    ]) {
      const code = readFileSync(join(ROOT, path), 'utf8');
      assert.equal(/from ['"]three['"]|from ['"]react['"]|@react-three|localStorage|window\./.test(code), false, `${path} 引入了禁止依賴`);
    }
  });
});
