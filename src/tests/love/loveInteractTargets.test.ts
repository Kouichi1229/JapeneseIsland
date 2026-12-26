import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LOVE_BULLETIN_SPOT,
  LOVE_EMA_SPOT,
  LOVE_INTERACT_RADIUS,
  LOVE_OMIKUJI_SPOT,
  buildLoveInteractCandidates,
  findLoveTarget,
} from '@/features/love/engine/loveInteractTargets';
import { LOVE_BENCH_SPOTS } from '@/data/love/benchSpots';

const LABELS = {
  npc: (name: string) => `和 ${name} 聊聊`,
  bottle: '讀取語錄漂流瓶',
  bulletin: '查看戀愛公告欄',
  omikuji: '搖鈴抽戀愛御神籤',
  bench: '坐下休息',
  ema: '繪馬祈願',
};

const NPCS = [
  { id: 'haru', name: 'ハル', position: [0, 0] as const },
  { id: 'momo', name: 'モモ', position: [10, 0] as const },
];
const BOTTLES = [{ x: 0, z: 6 }];

function candidates(npcPositions: Record<string, { x: number; z: number }> = {}) {
  return buildLoveInteractCandidates({ npcs: NPCS, npcPositions, bottles: BOTTLES, labels: LABELS });
}

describe('findLoveTarget 互動熱點搜尋', () => {
  it('候選清單包含 NPC、漂流瓶、公告欄、御神籤、繪馬架與所有長椅', () => {
    const list = candidates();
    assert.deepEqual(list.map((entry) => entry.id), [
      'npc:haru',
      'npc:momo',
      'bottle:0',
      'bulletin',
      'omikuji',
      'ema',
      ...LOVE_BENCH_SPOTS.map((spot) => `bench:${spot.id}`),
    ]);
    assert.equal(list[5].kind, 'ema');
    assert.equal(list[5].x, LOVE_EMA_SPOT.x);
    assert.equal(list[6].kind, 'bench');
    assert.equal(list[6].label, '坐下休息');
    assert.equal(list[0].label, '和 ハル 聊聊');
    assert.equal(list[2].label, '讀取語錄漂流瓶');
    assert.equal(list[2].bottleIndex, 0);
    assert.equal(list[3].radius, LOVE_INTERACT_RADIUS.bulletin);
    assert.equal(list[3].x, LOVE_BULLETIN_SPOT.x);
    assert.equal(list[4].x, LOVE_OMIKUJI_SPOT.x);
  });

  it('範圍內沒有任何目標時回傳 null', () => {
    assert.equal(findLoveTarget({ x: 40, z: 40 }, candidates()), null);
  });

  it('取最近且在感應半徑內的目標，距離剛好等於半徑不算', () => {
    const list = candidates();
    assert.equal(findLoveTarget({ x: 0, z: 0.5 }, list)?.id, 'npc:haru');
    // 漂流瓶感應半徑 2.2：距離 2.2 剛好在邊界外。
    assert.equal(findLoveTarget({ x: 0, z: 6 - LOVE_INTERACT_RADIUS.bottle }, list), null);
    const inside = findLoveTarget({ x: 0, z: 6 - LOVE_INTERACT_RADIUS.bottle + 0.01 }, list);
    assert.equal(inside?.kind, 'bottle');
  });

  it('巡遊中的 NPC 以場景回報的即時座標覆蓋預設站位', () => {
    const moved = candidates({ momo: { x: 0, z: 1.4 } });
    const target = findLoveTarget({ x: 0, z: 2 }, moved);
    assert.equal(target?.npcId, 'momo');
    // 同一個位置在未覆蓋的清單裡，最近的仍是站在原點的 haru。
    assert.equal(findLoveTarget({ x: 0, z: 2 }, candidates())?.npcId, 'haru');
  });

  it('靠近長椅回傳可入座的 bench 目標與長椅 ID', () => {
    const spot = LOVE_BENCH_SPOTS[0];
    const target = findLoveTarget({ x: spot.x, z: spot.z }, candidates());
    assert.equal(target?.kind, 'bench');
    assert.equal(target?.benchId, spot.id);
    assert.equal(target?.radius, LOVE_INTERACT_RADIUS.bench);
  });

  it('繪馬架使用獨立的感應半徑與在地化標籤', () => {
    const target = findLoveTarget(
      { x: LOVE_EMA_SPOT.x, z: LOVE_EMA_SPOT.z - LOVE_INTERACT_RADIUS.ema + 0.05 },
      candidates(),
    );
    assert.equal(target?.kind, 'ema');
    assert.equal(target?.label, '繪馬祈願');
  });

  it('公告欄與御神籤各自使用自己的感應半徑', () => {
    const list = candidates();
    const bulletin = findLoveTarget(
      { x: LOVE_BULLETIN_SPOT.x, z: LOVE_BULLETIN_SPOT.z - LOVE_INTERACT_RADIUS.bulletin + 0.05 },
      list,
    );
    assert.equal(bulletin?.kind, 'bulletin');
    const omikuji = findLoveTarget(
      { x: LOVE_OMIKUJI_SPOT.x, z: LOVE_OMIKUJI_SPOT.z + LOVE_INTERACT_RADIUS.omikuji - 0.05 },
      list,
    );
    assert.equal(omikuji?.kind, 'omikuji');
  });
});
