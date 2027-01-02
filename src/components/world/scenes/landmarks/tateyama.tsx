'use client';

/**
 * 立山黑部（極限與強調島）的島心地標：立山室堂山莊／高原車站廣場。
 *
 * 建築＝石砌基座 ＋ 暖白外牆（木框窗）＋ 紅褐色切妻雙斜屋頂（封閉三角形山牆）
 * ＋ 平鋪在斜瓦面上的殘雪 ＋ 正面門口旁的雙柱木框看板。
 * 幾何來自 `features/world/engine/tateyamaTrailheadParts`（純 TS），
 * 牌面文字貼圖再疊一層 `TateyamaHutBoard`。
 */
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { TateyamaHutBoard } from '../../districts/tateyamaSign';
import { tateyamaTrailheadParts } from '../../../../features/world/engine/tateyamaTrailheadParts';

export function TateyamaTrailheadLandmark({ night = false }: { night?: boolean }) {
  return <group name="tateyama-trailhead">
    <DistrictInstancedBatch groups={tateyamaTrailheadParts({ night })} />
    <TateyamaHutBoard />
  </group>;
}
