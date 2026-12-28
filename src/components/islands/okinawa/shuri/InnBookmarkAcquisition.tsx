'use client';

/**
 * 住宿第三幕的三線書籤 3D 演出：升到玩家頭頂置中放大 1.5 秒，
 * 再縮小收進胸口口袋，結束後回報 `onAcquired` 讓角色改成右手提著書籤。
 *
 * 位置固定在玩家站位正上方（不隨鏡頭漂移）；時間軸與縮放比例全部來自
 * `features/okinawa/engine/okinawaInnKeepsake.ts`。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  OKINAWA_INN_KEEPSAKE_TOTAL_MS,
  okinawaInnKeepsakeLiftAt,
  okinawaInnKeepsakeScaleAt,
} from '../../../../features/okinawa/engine/okinawaInnKeepsake';
import { playKeepsakeFanfare } from '../../../../utils/soundEffects';
import { createSanshinBookmarkProp, disposeSanshinBookmarkProp } from '../../../avatar/sanshinBookmarkProp';

/** 玩家站位（與 `ShuriInnInteriorStage` 的角色座標一致），書籤懸在頭頂正上方。 */
const PLAYER_POSITION = { x: -1.2, z: 1.45 };
const HEAD_TOP_Y = 1.78;
const RESTING_Y = 1.18;

export default function InnBookmarkAcquisition({
  active,
  onAcquired,
}: {
  active: boolean;
  onAcquired: () => void;
}) {
  const object = useMemo(() => createSanshinBookmarkProp(), []);
  const groupRef = useRef<THREE.Group>(null);
  const startedAt = useRef<number | null>(null);
  const reported = useRef(false);

  useEffect(() => () => disposeSanshinBookmarkProp(object), [object]);
  useEffect(() => {
    startedAt.current = null;
    reported.current = false;
  }, [active]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    if (!active) {
      group.visible = false;
      return;
    }
    if (startedAt.current === null) {
      startedAt.current = performance.now();
      playKeepsakeFanfare();
    }
    const elapsed = performance.now() - startedAt.current;
    const finished = elapsed >= OKINAWA_INN_KEEPSAKE_TOTAL_MS;
    group.visible = !finished;
    if (finished) {
      if (!reported.current) {
        reported.current = true;
        onAcquired();
      }
      return;
    }
    const lift = okinawaInnKeepsakeLiftAt(elapsed);
    group.scale.setScalar(okinawaInnKeepsakeScaleAt(elapsed));
    group.position.set(PLAYER_POSITION.x, RESTING_Y + lift + (HEAD_TOP_Y - RESTING_Y), PLAYER_POSITION.z);
    // 面向鏡頭（+z）再輕輕左右擺動，讓書籤的正反面都能看清楚。
    group.rotation.y = Math.sin(clock.elapsedTime * 1.6) * 0.5;
    group.rotation.z = Math.sin(clock.elapsedTime * 2.2) * 0.05;
  });

  return <group ref={groupRef} position={[PLAYER_POSITION.x, HEAD_TOP_Y + 0.35, PLAYER_POSITION.z]} visible={false}>
    <primitive object={object} />
  </group>;
}
