'use client';

import type { ReactNode } from 'react';
import { DistrictInstancedBatch } from './DistrictInstancedBatch';
import type { PartGroup } from '../../../features/world/engine/districtParts';

/**
 * 單一打卡點的街區：把靜態裝飾合併成少量 InstancedMesh，互動／逐幀動畫元件
 * （風車、蒸氣、船、合掌屋等）仍以原本的獨立 mesh 畫在 `children` 裡。
 */
export function DistrictSpot({ parts, children }: { parts: PartGroup[]; children?: ReactNode }) {
  return <group>
    <DistrictInstancedBatch groups={parts} />
    {children}
  </group>;
}
