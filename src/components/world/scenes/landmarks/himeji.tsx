'use client';

/**
 * 兵庫縣・姬路島的「白鷺天守 ＋ 石垣基座 ＋ 護城河 ＋ 朱紅木橋」。
 *
 * 量體全部來自 `features/world/engine/himejiParts`（純幾何片段），
 * 由 `DistrictInstancedBatch` 依「同幾何＋同材質」合成少量 InstancedMesh：
 * 28 段石堤、9 塊橋板與 8 根欄杆柱各只佔 1 個 draw call。
 * 尺寸與走面高度讀 `data/world/himejiLayout` 與 `himejiMoat`，
 * 碰撞在 `islandLayout` 的 `resolveIslandPosition`（護城河不可踏入、只能走木橋）。
 */
import { useMemo } from 'react';
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { himejiMoatedCastleParts } from '@/features/world/engine/himejiParts';

export function HimejiMoatedCastleLandmark({ night = false }: { night?: boolean }) {
  const parts = useMemo(() => himejiMoatedCastleParts({ night }), [night]);
  return <group name="himeji-moated-castle">
    <DistrictInstancedBatch groups={parts} />
  </group>;
}
