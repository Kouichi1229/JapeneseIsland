import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  KOKUSAI_ARCH,
  KOKUSAI_SHOP_BOXES,
  KOKUSAI_SHOPS,
  KOKUSAI_SIDEWALK_OUTER,
  KOKUSAI_STREET,
  KOKUSAI_STREET_SIGNS,
} from '@/data/okinawa/kokusaiDori';
import { SENAGA_CLUSTER, SENAGA_CLUSTER_SHOPS } from '@/data/okinawa/senagaTerrace';
import {
  SENAGA_PLAZA_BENCHES,
  SENAGA_PLAZA_BINOCULARS,
  SENAGA_PLAZA_EAST_PLAIN,
  SENAGA_PLAZA_PARASOLS,
  SENAGA_PLAZA_TOURISTS,
  SENAGA_PLAZA_TRUCK,
} from '@/data/okinawa/senagaPlaza';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { OKINAWA_OBSTACLE_BOXES } from '@/data/okinawa/worldProps';
import { isOkinawaSceneBlocked } from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  LOVE_KEEPSAKE_IDS,
  OKINAWA_TOURIST_HEADWEAR,
  createOkinawaTouristAppearance,
  isLoveKeepsakeId,
  isTouristHeadwear,
} from '@/features/okinawa/engine/okinawaTouristAppearance';
import { containsEnglishText, OKINAWA_SPOT_CARDS } from '@/features/okinawa/engine/okinawaSpotDeck';
import { OKINAWA_RIM_PROPS } from '@/features/okinawa/engine/okinawaRimScenery';
import { isOkinawaBlocked, isOkinawaWalkable, okinawaHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';
import { railStationFrame, railStationWorldPoint } from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import { OKINAWA_ZONE_LAYOUT } from '@/features/okinawa/engine/okinawaWorldLayout';
import { casualNpcAppearance } from '@/components/islands/okinawa/casual/casualNpcAppearance';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function insideBox(x: number, z: number, box: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  return x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ;
}

describe('沖繩路人 NPC 造型池', () => {
  it('六件戀愛島定情信物全部列入禁用清單', () => {
    assert.equal(LOVE_KEEPSAKE_IDS.length, 6);
    assert.deepEqual([...LOVE_KEEPSAKE_IDS].sort(), ['haru', 'kotoha', 'momo', 'reina', 'ren', 'shion']);
    for (const id of LOVE_KEEPSAKE_IDS) assert.equal(isLoveKeepsakeId(id), true);
  });

  it('隨機路人只會戴旅遊帽、草帽、太陽眼鏡或無頭飾，且不配戴任何定情信物', () => {
    for (let seed = 0; seed < 400; seed += 1) {
      const appearance = createOkinawaTouristAppearance(seededRandom(seed + 1));
      assert.equal(isTouristHeadwear(appearance.headwear), true, `seed ${seed} 頭飾 ${appearance.headwear}`);
      assert.equal(OKINAWA_TOURIST_HEADWEAR.includes(appearance.headwear), true);
      assert.equal(appearance.pet, 'none');
      assert.equal(appearance.equippedKeepsake ?? null, null);
      for (const keepsakeId of LOVE_KEEPSAKE_IDS) {
        assert.notEqual(appearance.headwear as string, keepsakeId);
      }
    }
  });

  it('12 位自由對話 NPC 的固定外觀同樣通過旅遊造型白名單', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const appearance = casualNpcAppearance(npc.id);
      assert.equal(isTouristHeadwear(appearance.headwear), true, `${npc.id} 戴了非旅遊頭飾`);
      assert.equal(appearance.pet, 'none');
      assert.equal(appearance.equippedKeepsake ?? null, null, `${npc.id} 配戴了定情信物`);
    }
    for (const path of [
      'src/components/islands/okinawa/casual/casualNpcAppearance.ts',
      'src/components/islands/okinawa/OkinawaStreetScene.tsx',
    ]) {
      assert.match(read(path), /sanitizeOkinawaTouristAppearance/, `${path} 必須套用旅遊造型淨化`);
    }
  });
});

describe('国際通り招牌、牌樓與車站座標', () => {
  it('所有立牌都退到人行道緣石邊，車道與雙黃線保持淨空', () => {
    for (const sign of KOKUSAI_STREET_SIGNS) {
      assert.ok(Math.abs(sign.x) > KOKUSAI_STREET.roadHalfWidth, `${sign.text} 插在馬路中央`);
      assert.ok(Math.abs(sign.x) <= KOKUSAI_SIDEWALK_OUTER, `${sign.text} 超出人行道`);
      assert.ok(Math.abs(sign.rotation) > 0, `${sign.text} 招牌沒有轉正`);
      if (sign.x < 0) assert.ok(sign.rotation > 0);
      else assert.ok(sign.rotation < 0);
    }
    const international = KOKUSAI_STREET_SIGNS.find((sign) => sign.text === '国際通り');
    assert.ok(international);
    assert.ok(Math.abs(international.x) > KOKUSAI_STREET.roadHalfWidth);
  });

  it('紅牌樓獨立站在商店街最北端：柱子與屋簷都不碰店家量體', () => {
    for (const side of [-1, 1]) {
      const postX = (side * KOKUSAI_ARCH.width) / 2;
      for (const box of KOKUSAI_SHOP_BOXES) {
        assert.equal(insideBox(postX, KOKUSAI_ARCH.z, box), false, `牌樓柱插進 ${box.id}`);
      }
    }
    const roofHalfWidth = KOKUSAI_ARCH.width / 2 + 0.9;
    for (const shop of KOKUSAI_SHOPS) {
      const shopInnerEdge = Math.abs(shop.side) * (KOKUSAI_SIDEWALK_OUTER + KOKUSAI_STREET.shopSetback);
      assert.ok(roofHalfWidth < shopInnerEdge, `牌樓屋簷壓到 ${shop.id} 店頂`);
      assert.ok(KOKUSAI_ARCH.z >= shop.z + shop.width / 2, `牌樓與 ${shop.id} 重疊`);
    }
  });

  it('牧志站月台四角都不落在人行道店面碰撞箱內', () => {
    const frame = railStationFrame('makishi');
    const station = frame.station;
    const corners = [-1, 1].flatMap((uSide) => [-1, 1].map((vSide) => railStationWorldPoint(
      frame,
      uSide * station.platformLength / 2,
      vSide > 0 ? station.platformInset + station.platformWidth : station.platformInset,
    )));
    for (const point of corners) {
      for (const box of KOKUSAI_SHOP_BOXES) {
        assert.equal(insideBox(point.x, point.z, box), false, `月台壓進 ${box.id}`);
      }
    }
  });

  it('車站只保留一面鎖在雨棚的站名牌，人行道中央不再有重複紅牌', () => {
    const station = read('src/components/islands/okinawa/rail/OkinawaRailStation.tsx');
    assert.equal((station.match(/text=\{station\.nameJa\}/g) ?? []).length, 1, '每座車站只保留一面站名牌');
    assert.match(station, /railStationSignU\(station\)/);
    assert.match(station, /railStationSignWidth\(station\)/);
    const platform = read('src/features/okinawa/engine/okinawaYuiRailPlatform.ts');
    assert.equal(/signPostSpread/.test(platform.split('export function isRailStationFixtureBlocked')[1] ?? ''), false, '站名牌柱不該再佔用月台走道');
  });

  it('商店橫式招牌以實際寬高比繪製貼圖，不再被拉扁', () => {
    const sign = read('src/components/islands/okinawa/zones/kokusai/KokusaiSign.tsx');
    assert.match(sign, /useHorizontalSignTexture/);
    assert.match(sign, /canvas\.width = Math\.max\(128, Math\.round\(height \* Math\.max\(aspect, 0\.6\)\)\)/);
    const row = read('src/components/islands/okinawa/zones/kokusai/KokusaiShopRow.tsx');
    assert.match(row, /ShopWallSign/);
    assert.equal(/M\.gold\)\}<boxGeometry args=\{\[shop\.width \* 0\.7, 0\.42/.test(row), false, '御菓子店招不可再是空白金板');
  });
});

describe('瀬長島招牌與石板廣場', () => {
  it('三間露台小店的招牌都貼在自家櫃檯正面，不再重複加上店名座標', () => {
    const shops = read('src/components/islands/okinawa/zones/senaga/SenagaShops.tsx');
    assert.match(shops, /const signZ = shop\.depth \/ 2 \+ 0\.03;/);
    assert.equal(/shop\.z \+ shop\.depth \/ 2/.test(shops), false, '招牌 z 不可再重複疊加店家座標');
    assert.equal(SENAGA_CLUSTER_SHOPS.length, 3);
  });

  it('頂樓觀景平台不再掛ウミカジテラス大看板，招牌清冊也不再登記', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/SenagajimaZone.tsx'));
    const shops = stripComments(read('src/components/islands/okinawa/zones/senaga/SenagaShops.tsx'));
    const registry = stripComments(read('src/data/okinawa/signRegistrySenaga.ts'));
    assert.equal((zone.match(/text="ウミカジテラス"/g) ?? []).length, 0, '頂樓大看板必須整組刪除');
    assert.equal((shops.match(/text="ウミカジテラス"/g) ?? []).length, 0);
    assert.equal(/senaga-terrace-billboard/.test(registry), false, '招牌清冊還留著頂樓大看板');
    assert.equal(/senaga-terrace-post/.test(zone + registry), false, '看板支架還在');
  });

  it('石板廣場備有遮陽傘桌椅、刨冰餐車、觀景望遠鏡與海邊長椅', () => {
    assert.ok(SENAGA_PLAZA_PARASOLS.length >= 2);
    assert.ok(SENAGA_PLAZA_BINOCULARS.length >= 1);
    assert.ok(SENAGA_PLAZA_BENCHES.length >= 2);
    assert.ok(SENAGA_PLAZA_TRUCK.z > SENAGA_CLUSTER.frontZ);
    for (const prop of [...SENAGA_PLAZA_PARASOLS, ...SENAGA_PLAZA_BINOCULARS, ...SENAGA_PLAZA_BENCHES]) {
      assert.equal(isOkinawaWalkable(prop.x, prop.z), true, `設施 ${prop.x},${prop.z} 掉到海裡`);
      assert.equal(isOkinawaSceneBlocked('senaga-resort', prop.x, prop.z), false);
    }
  });

  it('廣場上有 3 位觀光客，站位與散步路線都不穿模', () => {
    assert.equal(SENAGA_PLAZA_TOURISTS.length, 3);
    for (const tourist of SENAGA_PLAZA_TOURISTS) {
      for (const point of [tourist.from, tourist.to]) {
        assert.equal(isOkinawaWalkable(point.x, point.z), true, `${tourist.id} 走出島外`);
        assert.equal(isOkinawaBlocked(point.x, point.z), false, `${tourist.id} 卡進設施`);
        assert.equal(okinawaHeightAt(point.x, point.z), 0);
        const plainDistance = Math.hypot(
          point.x - SENAGA_PLAZA_EAST_PLAIN.x,
          point.z - SENAGA_PLAZA_EAST_PLAIN.z,
        );
        assert.ok(plainDistance <= SENAGA_PLAZA_EAST_PLAIN.radius, `${tourist.id} 不在右側石板平原`);
      }
      for (const box of OKINAWA_OBSTACLE_BOXES) {
        for (const point of [tourist.from, tourist.to]) {
          assert.equal(insideBox(point.x, point.z, box), false, `${tourist.id} 與 ${box.id} 重疊`);
        }
      }
    }
  });

  it('外圈收邊景觀貼著海岸線，不會長進五大觀光區，也不壓到海岸木棧道', () => {
    // 木棧道佔用西側海岸後，收邊景觀只剩北側與東側；仍要保留三種素材。
    assert.ok(OKINAWA_RIM_PROPS.length >= 5);
    assert.ok(new Set(OKINAWA_RIM_PROPS.map((prop) => prop.kind)).size >= 3);
    for (const prop of OKINAWA_RIM_PROPS) {
      const radius = Math.hypot(prop.x, prop.z);
      assert.ok(radius > 20.8 && radius < 21.9, `收邊景觀半徑 ${radius.toFixed(2)} 不對`);
      for (const zone of OKINAWA_ZONE_LAYOUT) {
        assert.ok(Math.hypot(prop.x - zone.center.x, prop.z - zone.center.z) > zone.radius, `收邊景觀長進 ${zone.id}`);
      }
    }
  });
});

describe('景點說明卡片', () => {
  it('四張首里城說明卡同時提供中英文，中文版不含英文段落、英文版不含中文', () => {
    assert.equal(OKINAWA_SPOT_CARDS.length, 4);
    for (const card of OKINAWA_SPOT_CARDS) {
      assert.ok(card.titleZh.trim().length > 0);
      assert.ok(card.bodyZh.trim().length > 0);
      assert.equal(containsEnglishText(card.titleZh), false, `${card.id} 標題夾帶英文`);
      assert.equal(containsEnglishText(card.bodyZh), false, `${card.id} 內文夾帶英文`);
      assert.ok(card.titleEn.trim().length > 0, `${card.id} 缺少英文標題`);
      assert.ok(card.bodyEn.trim().length > 0, `${card.id} 缺少英文內文`);
      assert.equal(/[\u3400-\u9fff]/.test(card.titleEn + card.bodyEn), false, `${card.id} 英文版夾帶中文`);
    }
    const usasuka = OKINAWA_SPOT_CARDS.find((card) => card.id === 'shuri-plaque-throne');
    assert.ok(usasuka?.bodyZh.includes('御差床') || usasuka?.titleZh.includes('御差床'));
    assert.match(usasuka?.titleJa ?? '', /御差床（ウサスカ）/);
  });

  it('說明卡固定在畫面下方，不再用 3D 對話泡泡浮在場景中央', () => {
    const plaques = read('src/components/islands/okinawa/zones/shuri/ShuriPlaques.tsx');
    assert.equal(/NpcSpeechBubble/.test(plaques), false, '說明牌不可再用漂浮對話泡泡');
    assert.equal(/bodyEn/.test(plaques), false, '說明牌不可再渲染英文段落');
    assert.match(plaques, /setOkinawaSpotCard/);
    const card = read('src/components/islands/okinawa/OkinawaSpotCard.tsx');
    assert.match(card, /okinawa-spot-card/);
    assert.match(card, /card\.titleEn/, '英文模式必須渲染英文標題');
    assert.match(card, /card\.bodyEn/, '英文模式必須渲染英文內文');
    assert.match(card, /locale === 'en'/, '說明卡必須依語系切換');
    const css = read('src/styles/okinawa.css');
    assert.match(css, /\.okinawa-spot-card\{[^}]*position:\s*fixed/);
    assert.match(css, /\.okinawa-spot-card\{[^}]*bottom:\s*calc\(84px/);
  });
});

describe('本次沖繩精修檔案規模', () => {
  it('所有新增與修改的檔案都在 400 行以內', () => {
    const files = [
      'src/data/okinawa/senagaPlaza.ts',
      'src/data/okinawa/kokusaiDori.ts',
      'src/data/okinawa/worldProps.ts',
      'src/features/okinawa/engine/okinawaTouristAppearance.ts',
      'src/features/okinawa/engine/okinawaSpotDeck.ts',
      'src/features/okinawa/engine/okinawaSpotTracker.ts',
      'src/features/okinawa/engine/okinawaRimScenery.ts',
      'src/features/okinawa/hooks/useOkinawaSpotCard.ts',
      'src/components/islands/okinawa/OkinawaSpotCard.tsx',
      'src/components/islands/okinawa/OkinawaIslandPage.tsx',
      'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
      'src/components/islands/okinawa/zones/senaga/SenagaPlaza.tsx',
      'src/components/islands/okinawa/zones/senaga/SenagaShops.tsx',
      'src/components/islands/okinawa/zones/kokusai/KokusaiSign.tsx',
      'src/components/islands/okinawa/zones/kokusai/KokusaiShopRow.tsx',
      'src/components/islands/okinawa/zones/okinawaWorldGround.tsx',
      'src/components/islands/okinawa/rail/OkinawaRailStation.tsx',
    ];
    for (const path of files) {
      assert.ok(read(path).replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
    }
  });
});
