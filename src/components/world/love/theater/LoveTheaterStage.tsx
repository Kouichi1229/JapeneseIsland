'use client';

import { useEffect, useMemo } from 'react';
import type { LoveTheaterSceneKind } from '../../../../data/love/theaterScenes';
import { createLoveTheaterAssets, disposeLoveTheaterAssets } from './loveTheaterAssets';
import LoveFlowerGazebo from './LoveFlowerGazebo';
import LoveWindChimeWorkshop from './LoveWindChimeWorkshop';

type LoveTheaterStageProps = {
  kind: LoveTheaterSceneKind;
  /** 場景中心（兩人約會站位的中點，世界座標）。 */
  center: { x: number; z: number };
  /** 場景地板高度，沿用約會站位的真實地面高度。 */
  groundY: number;
  night?: boolean;
};

/**
 * 劇場限定專屬約會場景（haru 花田涼亭／ren 風鈴工坊）。
 *
 * 只有在對應的心動小劇場演出期間才會被掛載：平時自由探索完全不存在，
 * 零常駐 GPU 負擔。卸載（劇場結束、黑幕轉場回到戀愛島）時立刻
 * `disposeLoveTheaterAssets` 釋放整組幾何與材質。
 */
export default function LoveTheaterStage({ kind, center, groundY, night = false }: LoveTheaterStageProps) {
  const bundle = useMemo(() => createLoveTheaterAssets(kind), [kind]);
  useEffect(() => () => disposeLoveTheaterAssets(bundle), [bundle]);
  return <group position={[center.x, groundY, center.z]}>
    {kind === 'flower-gazebo'
      ? <LoveFlowerGazebo bundle={bundle} night={night} />
      : <LoveWindChimeWorkshop bundle={bundle} night={night} />}
  </group>;
}
