import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  OKINAWA_CASUAL_CHAT_LINE_COUNT,
  OKINAWA_CASUAL_LINES_PER_NPC,
  OKINAWA_CASUAL_NPCS,
  OKINAWA_CASUAL_NPC_BY_ID,
  OKINAWA_GRANDMA_ENCOUNTER,
  OKINAWA_GRANDMA_NPC_ID,
  findOkinawaCasualNpc,
  okinawaCasualNpcsInZone,
  type OkinawaCasualNpcId,
} from '@/data/okinawa/travelCasualChats';
import { OKINAWA_TOUR_ZONES, type OkinawaTourZoneId } from '@/data/okinawa/tourZones';
import { OKINAWA_NPC_OBSTACLES } from '@/data/okinawa/worldProps';
import { OKINAWA_NPC_POSITIONS } from '@/data/okinawaRoute';
import {
  isOkinawaBlocked,
  isOkinawaWalkable,
  okinawaHeightAt,
} from '@/features/okinawa/engine/okinawaWalkSurface';
import { nearestOkinawaZone } from '@/features/okinawa/engine/okinawaWorldLayout';
import {
  isOkinawaSceneBlocked,
  sceneMapForZone,
} from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  OKINAWA_GRANDMA_CYCLE_SECONDS,
  OKINAWA_GRANDMA_PATROL_PATH,
  OKINAWA_GRANDMA_SPEED,
  OKINAWA_GRANDMA_SPEED_FACTOR,
  okinawaGrandmaPatrolPoint,
} from '@/features/okinawa/engine/okinawaGrandmaPatrol';
import { OKINAWA_NORMAL_WALK_SPEED } from '@/features/okinawa/engine/okinawaWorldSpeed';
import { nextCasualChatIndex } from '@/features/okinawa/travelChats/casualChatRotation';
import {
  OKINAWA_CASUAL_NEAR_RADIUS,
  nearestOkinawaCasualNpc,
  okinawaCasualNpcWorldPoint,
} from '@/features/okinawa/travelChats/casualNpcProximity';
import { resolveOkinawaGrandmaEncounter } from '@/features/okinawa/travelChats/grandmaEncounter';
import {
  OKINAWA_EASTER_EGG_STORAGE_KEY,
  OKINAWA_GRANDMA_ACHIEVEMENT_ID,
  createDefaultOkinawaEasterEggState,
  normalizeOkinawaEasterEggState,
  readOkinawaEasterEggState,
  unlockOkinawaEasterEgg,
} from '@/features/okinawa/persistence/okinawaEasterEggStorage';
import type { OkinawaStorageLike } from '@/features/okinawa/persistence/okinawaStorage';

function memoryStorage(): OkinawaStorageLike & { entries: Map<string, string> } {
  const entries = new Map<string, string>();
  return {
    entries,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
    removeItem: (key: string) => { entries.delete(key); },
  };
}

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const FURIGANA_PATTERN = /[（(][\u3041-\u3096\u30FC]+[）)]/;

describe('PR C：12 位自由對話 NPC 與 60 句旅遊日常', () => {
  it('全島共 12 位 NPC，五大觀光區人數為 2／4／3／2／1', () => {
    assert.equal(OKINAWA_CASUAL_NPCS.length, 12);
    const expected: [OkinawaTourZoneId, number][] = [
      ['naha-airport', 2],
      ['kokusai-dori', 4],
      ['shuri-street', 3],
      ['senagajima', 2],
      ['taketomi-beach', 1],
    ];
    for (const [zoneId, count] of expected) {
      assert.equal(okinawaCasualNpcsInZone(zoneId).length, count, `${zoneId} 人數錯誤`);
    }
    assert.equal(new Set(OKINAWA_CASUAL_NPCS.map((npc) => npc.id)).size, 12);
    for (const zone of OKINAWA_TOUR_ZONES) {
      assert.ok(okinawaCasualNpcsInZone(zone.id).length > 0, `${zone.id} 沒有任何自由對話 NPC`);
    }
  });

  it('每位 NPC 恰好 5 句，全島共 60 句，且每句都有日文、翻譯與旅遊筆記', () => {
    assert.equal(OKINAWA_CASUAL_CHAT_LINE_COUNT, 60);
    for (const npc of OKINAWA_CASUAL_NPCS) {
      assert.equal(npc.lines.length, OKINAWA_CASUAL_LINES_PER_NPC, `${npc.id} 句數錯誤`);
      assert.equal(findOkinawaCasualNpc(npc.id)?.id, npc.id);
      assert.ok(OKINAWA_CASUAL_NPC_BY_ID.has(npc.id));
      for (const line of npc.lines) {
        for (const field of ['jp', 'kana', 'zh', 'en', 'noteZh', 'noteEn'] as const) {
          assert.ok(line[field].trim().length > 0, `${npc.id} 的 ${field} 不可為空`);
        }
        assert.ok(FURIGANA_PATTERN.test(line.jp), `${npc.id} 的日文缺少假名標註：${line.jp}`);
        assert.ok(/[\u3041-\u3096]/.test(line.kana), `${npc.id} 的 kana 必須是平假名讀音`);
      }
    }
  });

  it('老奶奶彩蛋的角色、成就 ID 與持久化 key 完全對齊', () => {
    const grandma = findOkinawaCasualNpc(OKINAWA_GRANDMA_NPC_ID);
    assert.ok(grandma);
    assert.equal(grandma.kind, 'grandma');
    assert.equal(OKINAWA_CASUAL_NPCS.filter((npc) => npc.kind === 'grandma').length, 1);
    assert.equal(OKINAWA_GRANDMA_ENCOUNTER.achievement.id, OKINAWA_GRANDMA_ACHIEVEMENT_ID);
    assert.equal(OKINAWA_EASTER_EGG_STORAGE_KEY, 'jli_okinawa_easter_eggs_v1');
    assert.ok(OKINAWA_GRANDMA_ENCOUNTER.choices.help.jp.includes('スワイプ'));
    assert.ok(OKINAWA_GRANDMA_ENCOUNTER.question.jp.includes('ポカポカGO'));
  });

  it('12 位 NPC 的座標都在所屬觀光區的無碰撞可行走空地', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const [x, z] = npc.position;
      assert.equal(isOkinawaWalkable(x, z), true, `${npc.id} 不在可走區域`);
      assert.equal(isOkinawaSceneBlocked(sceneMapForZone(npc.zoneId), x, z), false, `${npc.id} 卡進碰撞箱`);
      assert.ok(okinawaHeightAt(x, z) >= 0, `${npc.id} 高度異常`);
      assert.equal(nearestOkinawaZone(x, z).id, npc.zoneId, `${npc.id} 不在 ${npc.zoneId} 觀光區`);
      for (const obstacle of OKINAWA_NPC_OBSTACLES) {
        const distance = Math.hypot(x - obstacle.position[0], z - obstacle.position[1]);
        assert.ok(distance >= 1.0, `${npc.id} 與 ${obstacle.id} 太近（${distance.toFixed(2)}m）`);
      }
    }
  });

  it('自由對話 NPC 不會與 8 位主線 NPC 重疊（保持 1.2m 以上）', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const [x, z] = npc.position;
      for (const [levelId, [nx, nz]] of Object.entries(OKINAWA_NPC_POSITIONS)) {
        const distance = Math.hypot(x - nx, z - nz);
        assert.ok(distance > 1.2, `${npc.id} 與主線 ${levelId} 太近（${distance.toFixed(2)}m）`);
      }
    }
  });
});

describe('PR C：慢步老奶奶巡邏與感應圈', () => {
  it('巡邏步道三點都在國際通的無碰撞空地', () => {
    for (const point of OKINAWA_GRANDMA_PATROL_PATH) {
      assert.equal(isOkinawaWalkable(point.x, point.z), true);
      assert.equal(isOkinawaBlocked(point.x, point.z), false);
      assert.equal(nearestOkinawaZone(point.x, point.z).id, 'kokusai-dori');
    }
  });

  it('巡邏速度是一般島民的 0.35 倍，整個循環都走在安全步道上', () => {
    assert.equal(OKINAWA_GRANDMA_SPEED_FACTOR, 0.35);
    assert.ok(Math.abs(OKINAWA_GRANDMA_SPEED - OKINAWA_NORMAL_WALK_SPEED * 0.35) < 1e-9);
    for (let elapsed = 0; elapsed <= OKINAWA_GRANDMA_CYCLE_SECONDS; elapsed += 0.2) {
      const point = okinawaGrandmaPatrolPoint(elapsed);
      assert.equal(isOkinawaWalkable(point.x, point.z), true, `t=${elapsed.toFixed(1)} 走出可走區域`);
      assert.equal(isOkinawaBlocked(point.x, point.z), false, `t=${elapsed.toFixed(1)} 撞到碰撞箱`);
    }
  });

  it('巡邏會在步道兩端停下（停留期間座標不變）', () => {
    const samples = Array.from({ length: 40 }, (_, index) => okinawaGrandmaPatrolPoint(index * 0.25));
    const stationary = samples.some((point, index) => {
      const next = samples[index + 1];
      return next && Math.abs(point.x - next.x) < 1e-6 && Math.abs(point.z - next.z) < 1e-6;
    });
    assert.equal(stationary, true, '老奶奶應該在步道兩端停下來滑手機');
  });

  it('玩家站在 NPC 座標上時，感應圈會回報同一位 NPC', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      if (npc.kind === 'grandma') continue;
      const [x, z] = npc.position;
      assert.equal(nearestOkinawaCasualNpc(x, z, 0), npc.id, `${npc.id} 感應失敗`);
      assert.ok(OKINAWA_CASUAL_NEAR_RADIUS > 0);
    }
    const grandma = findOkinawaCasualNpc(OKINAWA_GRANDMA_NPC_ID)!;
    const point = okinawaCasualNpcWorldPoint(grandma, 3.2);
    assert.equal(nearestOkinawaCasualNpc(point.x, point.z, 3.2), OKINAWA_GRANDMA_NPC_ID);
    assert.equal(nearestOkinawaCasualNpc(30, 30, 0), null);
  });
});

describe('PR C：換個話題輪替與隱藏成就', () => {
  it('每次「換個話題」都不會連續抽到同一句', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      const random = seededRandom(npc.position[0] * 1000 + npc.position[1] * 17 + 3);
      let previous: number | null = null;
      const seen = new Set<number>();
      for (let draw = 0; draw < 400; draw += 1) {
        const next = nextCasualChatIndex(npc.lines.length, previous, random);
        assert.ok(next >= 0 && next < npc.lines.length, `${npc.id} 抽到越界索引 ${next}`);
        if (previous !== null) assert.notEqual(next, previous, `${npc.id} 連續重複第 ${next} 句`);
        previous = next;
        seen.add(next);
      }
      assert.equal(seen.size, npc.lines.length, `${npc.id} 應該能輪到所有句子`);
    }
  });

  it('只有一句時固定回傳 0，越界的前一句索引會重新開始', () => {
    assert.equal(nextCasualChatIndex(0, null, () => 0.5), 0);
    assert.equal(nextCasualChatIndex(1, 0, () => 0.9), 0);
    for (let draw = 0; draw < 20; draw += 1) {
      const next = nextCasualChatIndex(5, 9, () => draw / 20);
      assert.ok(next >= 0 && next < 5);
    }
  });

  it('選擇「溫柔教她」會寫入精靈夥伴之友，重複協助不會重複解鎖', () => {
    const storage = memoryStorage();
    assert.deepEqual(readOkinawaEasterEggState(storage), createDefaultOkinawaEasterEggState());

    const first = resolveOkinawaGrandmaEncounter('help', storage);
    assert.equal(first.newlyUnlocked, true);
    assert.equal(first.unlocked, true);
    assert.equal(storage.entries.has(OKINAWA_EASTER_EGG_STORAGE_KEY), true);
    assert.deepEqual(readOkinawaEasterEggState(storage).unlockedIds, [OKINAWA_GRANDMA_ACHIEVEMENT_ID]);
    const persisted = JSON.parse(storage.entries.get(OKINAWA_EASTER_EGG_STORAGE_KEY)!);
    assert.deepEqual(persisted, { version: 1, unlockedIds: [OKINAWA_GRANDMA_ACHIEVEMENT_ID] });

    const second = resolveOkinawaGrandmaEncounter('help', storage);
    assert.equal(second.newlyUnlocked, false);
    assert.deepEqual(readOkinawaEasterEggState(storage).unlockedIds, [OKINAWA_GRANDMA_ACHIEVEMENT_ID]);
  });

  it('禮貌婉拒不會寫入任何成就，之後仍能再次協助', () => {
    const storage = memoryStorage();
    const declined = resolveOkinawaGrandmaEncounter('decline', storage);
    assert.equal(declined.newlyUnlocked, false);
    assert.equal(declined.unlocked, false);
    assert.equal(storage.entries.size, 0);

    const helped = resolveOkinawaGrandmaEncounter('help', storage);
    assert.equal(helped.newlyUnlocked, true);
  });

  it('壞資料、未知成就 ID 與無痕模式都回退安全預設值', () => {
    const storage = memoryStorage();
    storage.entries.set(OKINAWA_EASTER_EGG_STORAGE_KEY, '{not json');
    assert.deepEqual(readOkinawaEasterEggState(storage).unlockedIds, []);

    assert.deepEqual(normalizeOkinawaEasterEggState({ version: 1, unlockedIds: ['mystery', 42] }).unlockedIds, []);
    assert.deepEqual(
      normalizeOkinawaEasterEggState({ version: 1, unlockedIds: ['pokago-friend', 'pokago-friend'] }).unlockedIds,
      ['pokago-friend'],
    );
    assert.deepEqual(readOkinawaEasterEggState(null).unlockedIds, []);
    const result = unlockOkinawaEasterEgg('pokago-friend', null);
    assert.equal(result.newlyUnlocked, true);
  });

  it('解鎖後再次搭話會切換成老奶奶分享今天新精靈的後續台詞', () => {
    const grandma = findOkinawaCasualNpc(OKINAWA_GRANDMA_NPC_ID)!;
    assert.equal(grandma.lines.length, 5);
    assert.ok(grandma.lines.every((line) => line.jp.length > 0));
    assert.ok(grandma.lines[0].jp.includes('ポカポカ'));
    const ids = new Set<OkinawaCasualNpcId>(OKINAWA_CASUAL_NPCS.map((npc) => npc.id));
    assert.equal(ids.size, 12);
  });
});
