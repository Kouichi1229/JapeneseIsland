import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  EASTER_EGG_VISIT_CHANCE,
  EASTER_EGG_VISIT_MAX_NPCS,
  createEasterEggVisitSession,
  rollEasterEggVisit,
  type EasterEggVisitOptions,
} from '@/features/world/engine/easterEggVisit';
import {
  SAFE_SPAWN_NPC_RADIUS,
  findSafeSpawnPoints,
  type SpawnCircle,
} from '@/features/world/engine/npcSafeSpawn';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 依序吐出固定數列的偽隨機（用來模擬「每次靠近都重抽」的惡劣情境）。 */
function sequence(values: number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

const SLOTS = [
  { x: 2.4, z: 1.2, y: 0.56 },
  { x: -2.1, z: 2.6, y: 0.56 },
];

const options = (overrides: Partial<EasterEggVisitOptions> = {}): EasterEggVisitOptions => ({
  key: 'adjective-island',
  spawnPoints: SLOTS,
  ...overrides,
});

describe('彩蛋 NPC 單次進島抽籤（施工單任務一）', () => {
  it('以設定機率決定本趟造訪有沒有彩蛋：50% 出現、50% 不出現', () => {
    assert.equal(EASTER_EGG_VISIT_CHANCE, 0.5);
    const absent = rollEasterEggVisit(options({ random: sequence([0.9]) }));
    assert.equal(absent.present, false);
    assert.deepEqual(absent.characters, []);
    assert.deepEqual(absent.slots, []);

    const present = rollEasterEggVisit(options({ random: sequence([0.2, 0.3, 0.7, 0.4]) }));
    assert.equal(present.present, true);
    assert.ok(present.characters.length >= 1 && present.characters.length <= EASTER_EGG_VISIT_MAX_NPCS);
    assert.equal(present.characters.length, present.slots.length, '角色與站位沒有配成一對一');
    for (const slot of present.slots) assert.deepEqual(slot, SLOTS.find((entry) => entry.x === slot.x));
  });

  it('沒有安全生成點時不生成角色（不會硬塞在危險座標上）', () => {
    const roll = rollEasterEggVisit(options({ spawnPoints: [], random: sequence([0.1]) }));
    assert.equal(roll.present, false);
    assert.deepEqual(roll.characters, []);
  });

  it('同一趟造訪多次靠近都不會重抽角色、也不會換座標', () => {
    const session = createEasterEggVisitSession();
    // 每次呼叫都換一組隨機數：若還會重抽，角色一定跟著變。
    const first = session.enter(options({ random: sequence([0.1, 0.92, 0.05, 0.31, 0.77]) }));
    assert.equal(first.present, true);
    const lockedIds = first.characters.map((character) => character.id);
    const lockedSlots = first.slots.map((slot) => ({ ...slot }));
    for (let visit = 0; visit < 40; visit += 1) {
      const again = session.enter(options({ random: sequence([0.1, 0.02, 0.98, 0.55]) }));
      assert.equal(again, first, '重繪時回傳了新的抽籤結果');
      assert.deepEqual(again.characters.map((character) => character.id), lockedIds);
      assert.deepEqual(again.slots, lockedSlots);
      for (const character of again.characters) assert.ok(character.line.length > 0, '台詞必須一起鎖定');
    }
  });

  it('不出現的造訪同樣鎖定：不會走著走著突然冒出角色', () => {
    const session = createEasterEggVisitSession();
    const first = session.enter(options({ random: sequence([0.95]) }));
    assert.equal(first.present, false);
    for (let visit = 0; visit < 20; visit += 1) {
      const again = session.enter(options({ random: sequence([0.01, 0.99]) }));
      assert.equal(again.present, false);
      assert.equal(again.characters.length, 0);
    }
  });

  it('換島或重新登島才重新抽籤（新的一趟造訪）', () => {
    const session = createEasterEggVisitSession();
    session.enter(options({ key: 'adjective-island', random: sequence([0.95]) }));
    const other = session.enter(options({ key: 'extent-island', random: sequence([0.1, 0.4, 0.8]) }));
    assert.equal(other.key, 'extent-island');
    assert.equal(other.present, true);
    session.leave();
    const remount = session.enter(options({ key: 'adjective-island', random: sequence([0.1, 0.4, 0.8]) }));
    assert.equal(remount.present, true, '離島再登島必須重新抽籤');
  });

  it('有巴士／水池／山體等障礙物時，彩蛋角色必定避開並踩在空地上', () => {
    const obstacles: SpawnCircle[] = [
      { x: 0, z: 0, radius: 1.4 }, // 觀光巴士
      { x: 3, z: -1.6, radius: 1.2 }, // 水池
      { x: -3.4, z: -1.2, radius: 1.8 }, // 山體
    ];
    const heightAt = (x: number, z: number) => 0.56 + Math.max(0, 1.6 - Math.hypot(x, z) * 0.3);
    const result = findSafeSpawnPoints({
      landRadius: 6,
      obstacles,
      heightAt,
      entrance: { x: 0, z: 4.6 },
      reserved: [{ x: 0, z: 4.6, radius: 0.28 }],
      count: EASTER_EGG_VISIT_MAX_NPCS,
      random: sequence([0.13, 0.62, 0.37, 0.88, 0.21, 0.74]),
    });
    assert.equal(result.points.length, EASTER_EGG_VISIT_MAX_NPCS);
    for (const point of result.points) {
      for (const obstacle of obstacles) {
        const gap = Math.hypot(point.x - obstacle.x, point.z - obstacle.z);
        assert.ok(gap >= obstacle.radius + SAFE_SPAWN_NPC_RADIUS - 1e-9, `彩蛋角色被塞進障礙物（${gap.toFixed(2)}）`);
      }
      assert.ok(Math.abs(point.y - heightAt(point.x, point.z)) < 1e-9, '腳底沒有貼齊該座標的地面高度');
    }
    // 兩個角色的站位不會疊在一起。
    assert.ok(Math.hypot(result.points[0].x - result.points[1].x, result.points[0].z - result.points[1].z) >= 1.6);
  });

  it('抽籤狀態機是純計算，且元件端不再重抽角色', () => {
    const engine = read('src/features/world/engine/easterEggVisit.ts');
    assert.doesNotMatch(engine, /from ['"]three['"]|from ['"]react['"]|@react-three/, 'engine 不得引入 three／React');
    const cast = read('src/components/world/EasterEggNpc.tsx');
    assert.doesNotMatch(cast, /pickIslandEasterEggs/, '元件不得再自己抽角色');
    assert.match(cast, /visit\.characters/, '角色名單必須來自律颳鎖定的抽籤結果');
    for (const scene of ['IslandWalkScene.tsx', 'CanalIslandWalkScene.tsx', 'KaraokeLoungeScene.tsx']) {
      const source = read(`src/components/world/${scene}`);
      assert.match(source, /useEasterEggVisit\(/, `${scene} 沒有接上單次進島抽籤`);
    }
  });

  it('新增檔案維持 400 行以內（分層與檔案規模）', () => {
    for (const path of [
      'src/features/world/engine/easterEggVisit.ts',
      'src/features/world/hooks/useEasterEggVisit.ts',
      'src/components/world/EasterEggNpc.tsx',
    ]) {
      const lines = read(path).split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行`);
    }
  });
});
