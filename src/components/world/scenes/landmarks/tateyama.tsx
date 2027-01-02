'use client';

/**
 * 立山黑部（極限與強調島）的島心地標：立山黑部阿爾卑斯路線的登山口廣場。
 *
 * 原本的兩片白色方塊與懸空灰薄板改成實心山小屋：石基座貼地、白漆喰牆體、
 * 封閉山牆屋頂壓殘雪，站前立一支單柱木牌，廣場四周散落殘雪堆與高山松。
 * 幾何來自 `features/world/engine/tateyamaTrailheadParts`（純 TS）。
 */
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { tateyamaTrailheadParts } from '../../../../features/world/engine/tateyamaTrailheadParts';

export function TateyamaTrailheadLandmark({ night = false }: { night?: boolean }) {
  return <group>
    <DistrictInstancedBatch groups={tateyamaTrailheadParts({ night })} />
  </group>;
}
