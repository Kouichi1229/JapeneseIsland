'use client';

/**
 * 北海道・富良野島的世界地圖地標：波浪緩坡彩虹花海 ＋ 十勝岳連峰 ＋ 美瑛白金青池。
 *
 * 量體全部來自 `features/world/engine/furanoParts`（純幾何片段），由
 * `DistrictInstancedBatch` 依「同幾何＋同材質」壓成少量 InstancedMesh：
 * 7 道花毯、168 朵花叢、8 座雪峰與 14 根池中枯木都各只佔 1 個 draw call。
 * 三個打卡點街區（花丘展望台、森林精靈露台、風景牧場）仍由
 * `districts/modifierDistricts` 各自繪製，走面高度與碰撞見 `islandLayout`。
 */
import { useMemo } from 'react';
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { furanoLandmarkParts } from '@/features/world/engine/furanoParts';

export function FuranoLandmark() {
  const parts = useMemo(() => furanoLandmarkParts(), []);
  return <group name="furano-landmark">
    <DistrictInstancedBatch groups={parts} />
  </group>;
}
