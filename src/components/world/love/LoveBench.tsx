'use client';

/**
 * 場景中「可入座」的長椅：依 `data/love/benchSpots.ts` 的座標擺放木椅，
 * 並把整組長椅變成可點擊的互動目標（點一下即坐下／起身）。
 *
 * 座面高度與角色坐姿換算在 `features/love/engine/loveBench.ts`，
 * 本檔只負責把既有 Bench／ArcBench 幾何放到正確位置。
 */
import type { ThreeEvent } from '@react-three/fiber';
import { LOVE_BENCH_SPOT_BY_ID } from '../../../data/love/benchSpots';
import { ArcBench, Bench } from './lovePropsCore';
import { BleacherBench } from './loveStageBleachers';

type LoveBenchProps = {
  spotId: string;
  onActivate?: (spotId: string) => void;
};

export default function LoveBench({ spotId, onActivate }: LoveBenchProps) {
  const spot = LOVE_BENCH_SPOT_BY_ID.get(spotId);
  if (!spot) return null;

  const activate = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onActivate?.(spot.id);
  };
  const cursor = (value: string) => { document.body.style.cursor = value; };

  return <group
    position={[spot.x, spot.baseY, spot.z]}
    rotation={[0, spot.rotation, 0]}
    onClick={activate}
    onPointerOver={(event) => { event.stopPropagation(); cursor('pointer'); }}
    onPointerOut={() => cursor('')}
  >
    {spot.kind === 'arc'
      ? <ArcBench position={[0, 0, 0]} />
      : spot.kind === 'bleacher'
        ? <BleacherBench position={[0, 0, 0]} width={spot.width} color={spot.color} />
        : <Bench position={[0, 0, 0]} color={spot.color} />}
  </group>;
}
