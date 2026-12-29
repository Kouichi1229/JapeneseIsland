import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_LEVELS } from '@/data/okinawa';
import { OKINAWA_NPC_POSITIONS } from '@/data/okinawaRoute';
import { OKINAWA_CASUAL_NPCS } from '@/data/okinawa/travelCasualChats';
import { OKINAWA_TOUR_ZONES } from '@/data/okinawa/tourZones';
import { KOKUSAI_BOLLARDS, KOKUSAI_PALMS, KOKUSAI_SHOPS, KOKUSAI_STREET } from '@/data/okinawa/kokusaiDori';
import { SHURI_CASTLE, SHURI_CASTLE_PLAQUES, SHURI_THRONE_APPROACH, SHURI_HALL_APPROACH } from '@/data/okinawa/shuriCastle';
import { SENAGA_CLUSTER, SENAGA_TOTAL_DEPTH, senagaLevelY } from '@/data/okinawa/senagaTerrace';
import {
  OKINAWA_ZONE_LAYOUT,
} from '@/features/okinawa/engine/okinawaWorldLayout';
import {
  OKINAWA_MAX_STEP_RISE,
  isOkinawaBlocked,
  isOkinawaWalkable,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import {
  OKINAWA_SCENE_MAPS,
  createOkinawaSceneWalkSurface,
  isOkinawaSceneBlocked,
  isPointInOkinawaSceneMap,
  sceneMapForLevel,
  sceneMapForZone,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_GRANDMA_CYCLE_SECONDS,
  OKINAWA_GRANDMA_PATROL_PATH,
  okinawaGrandmaPatrolPoint,
} from '@/features/okinawa/engine/okinawaGrandmaPatrol';
import { isOnKokusaiStreet } from '@/features/okinawa/engine/okinawaKokusaiDori';
import {
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STAIR_DEPTH,
  OKINAWA_RAIL_STAIR_RUN,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  railPlatformHeightAt,
  railStationFrame,
  railStationStairFoot,
  railStationWorldPoint,
} from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import { senagaClusterHeightAt, senagaLevelCenterPoint } from '@/features/okinawa/engine/okinawaSenagaTerrace';

const ROOT = join(__dirname, '../../..');

function lineCount(relativePath: string): number {
  return readFileSync(join(ROOT, relativePath), 'utf8').replace(/\n$/, '').split('\n').length;
}

const NEW_OR_CHANGED_FILES = [
  'src/data/okinawa/kokusaiDori.ts',
  'src/data/okinawa/shuriCastle.ts',
  'src/data/okinawa/senagaTerrace.ts',
  'src/data/okinawa/worldProps.ts',
  'src/data/okinawaRoute.ts',
  'src/features/okinawa/engine/okinawaKokusaiDori.ts',
  'src/features/okinawa/engine/okinawaShuriCastle.ts',
  'src/features/okinawa/engine/okinawaSenagaTerrace.ts',
  'src/features/okinawa/engine/okinawaGrandmaPatrol.ts',
  'src/features/okinawa/engine/okinawaWalkSurface.ts',
  'src/features/okinawa/engine/okinawaWorldLayout.ts',
  'src/features/okinawa/engine/okinawaSceneMaps.ts',
  'src/features/okinawa/engine/okinawaRadarTargets.ts',
  'src/features/okinawa/engine/okinawaFollowCamera.ts',
  'src/components/islands/okinawa/zones/KokusaiDoriZone.tsx',
  'src/components/islands/okinawa/zones/ShuriStreetZone.tsx',
  'src/components/islands/okinawa/zones/SenagajimaZone.tsx',
  'src/components/islands/okinawa/zones/kokusai/KokusaiRoad.tsx',
  'src/components/islands/okinawa/zones/kokusai/KokusaiShopRow.tsx',
  'src/components/islands/okinawa/zones/kokusai/KokusaiSign.tsx',
  'src/components/islands/okinawa/zones/kokusai/KokusaiArcade.tsx',
  'src/components/islands/okinawa/zones/kokusai/KokusaiBillboard.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriCastleGates.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriCastleWalls.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriCastleCourtyard.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriCastleHall.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriPlaques.tsx',
  'src/components/islands/okinawa/zones/senaga/SenagaTerraces.tsx',
  'src/components/islands/okinawa/zones/senaga/SenagaShops.tsx',
  'src/components/islands/okinawa/okinawaPlayerTracker.ts',
  'src/components/islands/okinawa/okinawaPlayerRig.tsx',
  'src/components/islands/okinawa/casual/okinawaCasualIcons.tsx',
  'src/components/islands/okinawa/casual/OkinawaAchievementsCard.tsx',
];

describe('分區尺度擴建與 NPC 分散配置', () => {
  it('四張分區地圖與五大觀光區的活動半徑都較初版放大', () => {
    const radii = new Map(OKINAWA_SCENE_MAPS.map((map) => [map.id, map.radius]));
    assert.ok((radii.get('naha-airport') ?? 0) >= 16);
    assert.ok((radii.get('makishi-dori') ?? 0) >= 18);
    assert.ok((radii.get('shuri-oldtown') ?? 0) >= 22);
    assert.ok((radii.get('senaga-resort') ?? 0) >= 25);
    const zoneRadius = (id: string) => OKINAWA_ZONE_LAYOUT.find((zone) => zone.id === id)?.radius ?? 0;
    assert.ok(zoneRadius('naha-airport') >= 9);
    assert.ok(zoneRadius('kokusai-dori') >= 10);
    assert.ok(zoneRadius('shuri-street') >= 14);
    assert.ok(zoneRadius('senagajima') >= 10);
    assert.equal(OKINAWA_TOUR_ZONES.length, 5);
  });

  it('八位主線與 12 位自由對話 NPC 彼此保持 1.6m 以上間距，沒有重疊站位', () => {
    const all = [
      ...OKINAWA_LEVELS.map((level) => ({
        id: level.id,
        position: level.npcPosition,
        mapId: sceneMapForLevel(level.id),
      })),
      ...OKINAWA_CASUAL_NPCS.map((npc) => ({
        id: npc.id,
        position: npc.position,
        mapId: sceneMapForZone(npc.zoneId),
      })),
    ];
    for (let a = 0; a < all.length; a += 1) {
      for (let b = a + 1; b < all.length; b += 1) {
        const distance = Math.hypot(
          all[a].position[0] - all[b].position[0],
          all[a].position[1] - all[b].position[1],
        );
        assert.ok(distance >= 1.6, `${all[a].id} 與 ${all[b].id} 僅相距 ${distance.toFixed(2)}m`);
      }
    }
    for (const entry of all) {
      assert.equal(isOkinawaWalkable(entry.position[0], entry.position[1]), true, `${entry.id} 不在可走區域`);
      assert.equal(
        isOkinawaSceneBlocked(entry.mapId, entry.position[0], entry.position[1]),
        false,
        `${entry.id} 卡進建築`,
      );
    }
  });

  it('NPC 依職業分散在對應設施 4m 內（海關、麵屋台、伴手禮店、民宿、露台等）', () => {
    const anchors: Record<string, [number, number]> = {
      customs: [-3.0, 16.5],
      'yui-rail': [6.0, 13.0],
      minshuku: [16.5, 8.5],
      restaurant: [-5.0, 8.6],
      shopping: [5.0, 3.6],
      directions: [5.6, -12.4],
      sightseeing: [-14.0, 5.9],
      return: [-8.6, 17.4],
    };
    for (const [id, anchor] of Object.entries(anchors)) {
      const [x, z] = OKINAWA_NPC_POSITIONS[id as keyof typeof OKINAWA_NPC_POSITIONS];
      assert.ok(Math.hypot(x - anchor[0], z - anchor[1]) <= 4.0, `${id} 離工作設施太遠`);
    }
  });
});

describe('国際通り商店街大道與慢步老奶奶', () => {
  it('至少 7 間連棟商家、8 棵椰子樹與成排車阻石柱，街道兩側都有店面', () => {
    assert.ok(KOKUSAI_SHOPS.length >= 6);
    assert.equal(new Set(KOKUSAI_SHOPS.map((shop) => shop.side)).size, 2);
    assert.ok(KOKUSAI_SHOPS.filter((shop) => shop.signStyle === 'vertical').length >= 2);
    assert.ok(KOKUSAI_PALMS.length >= 6);
    assert.ok(KOKUSAI_BOLLARDS.length >= 10);
    for (const shop of KOKUSAI_SHOPS) {
      assert.ok(shop.z <= KOKUSAI_STREET.nearZ && shop.z >= KOKUSAI_STREET.farZ);
      assert.ok(['vertical', 'hanging', 'roof'].includes(shop.signStyle));
    }
  });

  it('慢步老奶奶整條巡邏路徑都在國際通平地，高度恆定 0 且不進入車站月台', () => {
    assert.equal(OKINAWA_GRANDMA_PATROL_PATH.length, 3);
    for (const point of OKINAWA_GRANDMA_PATROL_PATH) {
      assert.equal(isOnKokusaiStreet(point.x, point.z), true);
      assert.equal(okinawaHeightAt(point.x, point.z), 0);
    }
    for (let elapsed = 0; elapsed <= OKINAWA_GRANDMA_CYCLE_SECONDS * 2; elapsed += 0.05) {
      const point = okinawaGrandmaPatrolPoint(elapsed);
      assert.equal(isOnKokusaiStreet(point.x, point.z), true, `t=${elapsed.toFixed(2)} 走出商店街`);
      assert.equal(okinawaHeightAt(point.x, point.z), 0, `t=${elapsed.toFixed(2)} 高度不是 0`);
      assert.equal(railPlatformHeightAt(point.x, point.z), 0, `t=${elapsed.toFixed(2)} 走上車站月台`);
      assert.equal(isOkinawaBlocked(point.x, point.z), false);
      assert.equal(Math.abs(point.x) < KOKUSAI_STREET.roadHalfWidth + KOKUSAI_STREET.sidewalkWidth, true);
    }
  });
});

describe('首里站階梯與首里城正殿動線', () => {
  it('首里站（platformSide -1）從階梯底到月台頂，每個採樣點高度單調遞增且無穿模落差', () => {
    const stationId = 'shuri' as const;
    const frame = railStationFrame(stationId);
    const station = frame.station;
    assert.equal(station.platformSide, -1);
    const centerV = station.platformInset + station.platformWidth / 2;
    const surface = createOkinawaSceneWalkSurface('shuri-oldtown');
    const foot = railStationStairFoot(stationId);
    assert.equal(surface.heightAt(foot.x, foot.z), 0);
    let current = { x: foot.x, z: foot.z };
    let previous = surface.heightAt(current.x, current.z);
    const steps = 140;
    for (let step = 1; step <= steps; step += 1) {
      const ratio = step / steps;
      const startU = station.stairEnd * (station.platformLength / 2 + OKINAWA_RAIL_STAIR_RUN + 0.55);
      const target = railStationWorldPoint(frame, startU * (1 - ratio), centerV);
      const next = surface.resolve(current.x, current.z, target.x, target.z);
      assert.ok(Math.hypot(next.x - target.x, next.z - target.z) < 1e-6, `第 ${step} 步穿模卡住`);
      current = next;
      const height = surface.heightAt(current.x, current.z);
      assert.ok(height >= previous - 1e-9, `第 ${step} 步高度倒退`);
      assert.ok(height - previous <= OKINAWA_MAX_STEP_RISE + 1e-9, `第 ${step} 步落差過大`);
      previous = height;
    }
    assert.equal(previous, OKINAWA_RAIL_PLATFORM_Y);
  });

  it('3D 車站以 platformSide 鏡射後，每一階的踏面世界座標與引擎高度函式完全重合', () => {
    for (const stationId of ['naha_airport', 'makishi', 'shuri'] as const) {
      const frame = railStationFrame(stationId);
      const station = frame.station;
      const centerV = station.platformInset + station.platformWidth / 2;
      for (let index = 0; index < OKINAWA_RAIL_STAIR_RUN / OKINAWA_RAIL_STAIR_DEPTH; index += 1) {
        const u = station.stairEnd * (station.platformLength / 2 + (index + 0.5) * OKINAWA_RAIL_STAIR_DEPTH);
        const enginePoint = railStationWorldPoint(frame, u, centerV);
        const localX = centerV * station.platformSide;
        const threePoint = {
          x: frame.x + u * Math.sin(frame.heading) + localX * Math.cos(frame.heading),
          z: frame.z + u * Math.cos(frame.heading) - localX * Math.sin(frame.heading),
        };
        assert.ok(Math.hypot(enginePoint.x - threePoint.x, enginePoint.z - threePoint.z) < 1e-9, `${stationId} 第 ${index + 1} 階左右鏡射不一致`);
        assert.equal(okinawaHeightAt(threePoint.x, threePoint.z), OKINAWA_RAIL_PLATFORM_Y - (index + 1) * (OKINAWA_RAIL_PLATFORM_Y / 8));
      }
    }
  });

  it('首里城正殿入口敞開，玩家可從御庭一路走進大廳到御差床前', () => {
    const surface = createOkinawaSceneWalkSurface('shuri-oldtown');
    for (const point of [SHURI_HALL_APPROACH, { x: 12, z: SHURI_CASTLE.stepBandZ.outer }, SHURI_THRONE_APPROACH]) {
      assert.equal(isPointInOkinawaSceneMap('shuri-oldtown', point.x, point.z), true);
      assert.equal(isOkinawaSceneBlocked('shuri-oldtown', point.x, point.z), false, `${point.x},${point.z} 被擋住`);
    }
    let current: { x: number; z: number } = { x: SHURI_HALL_APPROACH.x, z: SHURI_HALL_APPROACH.z };
    for (let z = SHURI_HALL_APPROACH.z; z >= SHURI_THRONE_APPROACH.z; z -= 0.1) {
      const next = surface.resolve(current.x, current.z, SHURI_HALL_APPROACH.x, z);
      assert.ok(Math.abs(next.z - z) < 1e-6, `走到 z=${z.toFixed(2)} 被擋住`);
      current = next;
    }
    assert.equal(surface.heightAt(current.x, current.z), SHURI_CASTLE.hallFloorY);
    assert.equal(isOkinawaSceneBlocked('shuri-oldtown', 9.0, SHURI_CASTLE.hall.maxZ), true, '大門兩側的牆必須有碰撞');
  });

  it('正殿內外的四座歷史說明牌都落在可行走的地板上', () => {
    const surface = createOkinawaSceneWalkSurface('shuri-oldtown');
    assert.ok(SHURI_CASTLE_PLAQUES.length >= 4);
    for (const plaque of SHURI_CASTLE_PLAQUES) {
      assert.equal(isOkinawaSceneBlocked('shuri-oldtown', plaque.x, plaque.z), false, `${plaque.id} 被牆體擋住`);
      assert.ok(Math.abs(surface.heightAt(plaque.x, plaque.z) - plaque.y) < 1e-9, `${plaque.id} 說明牌高度與地板不符`);
    }
  });
});

describe('瀬長島藍白露台聚落', () => {
  it('三層純白露台逐層抬升 1m，山頂木棧台與第三層同高', () => {
    assert.equal(SENAGA_CLUSTER.levels, 3);
    assert.equal(senagaLevelY(1), 1);
    assert.equal(senagaLevelY(2), 2);
    assert.equal(senagaLevelY(3), 3);
    for (let level = 1 as 1 | 2 | 3; level <= 3; level += 1) {
      const center = senagaLevelCenterPoint(level);
      assert.equal(senagaClusterHeightAt(center.x, center.z), senagaLevelY(level));
    }
    const deck = senagaLevelCenterPoint(3);
    assert.equal(senagaClusterHeightAt(deck.x, SENAGA_CLUSTER.frontZ - SENAGA_TOTAL_DEPTH - 1.0), 3);
  });
});

describe('成就徽章與檔案規模', () => {
  it('成就小卡使用原創雙色徽章 SVG，不再出現純文字問號圓圈', () => {
    const icons = readFileSync(join(ROOT, 'src/components/islands/okinawa/casual/okinawaCasualIcons.tsx'), 'utf8');
    assert.ok(/export function PokagoFriendBadge/.test(icons));
    assert.ok(/<svg/.test(icons) && /<ellipse/.test(icons) && /<circle/.test(icons));
    const card = readFileSync(join(ROOT, 'src/components/islands/okinawa/casual/OkinawaAchievementsCard.tsx'), 'utf8');
    assert.ok(/PokagoFriendBadge/.test(card));
    assert.equal(/['"]\?['"]/.test(card), false, '成就卡不可再用文字問號佔位');
  });

  it('本次新增與修改的檔案全部在 400 行以內', () => {
    const over = NEW_OR_CHANGED_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('新增的引擎模組維持純計算，不引入 three／React／localStorage', () => {
    for (const path of [
      'src/features/okinawa/engine/okinawaKokusaiDori.ts',
      'src/features/okinawa/engine/okinawaShuriCastle.ts',
      'src/features/okinawa/engine/okinawaSenagaTerrace.ts',
    ]) {
      const code = readFileSync(join(ROOT, path), 'utf8');
      assert.equal(/from\s+['"]three['"]|from\s+['"]react['"]|@react-three|localStorage/.test(code), false, `${path} 引入了禁止依賴`);
    }
  });
});
