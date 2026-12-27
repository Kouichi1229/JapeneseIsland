'use client';

/**
 * 接駁巴士站牌的感應圈：讀取玩家追蹤座標，靠近該地圖的車門才回報 true。
 *
 * 座標由 `okinawaPlayerRig` 每幀寫入共用的追蹤器，這裡只以 rAF 低頻比對距離，
 * 只有狀態改變才觸發 React 重繪；判斷式本身留在純計算引擎。
 */
import { useEffect, useState } from 'react';
import type { OkinawaSceneMapId } from '../engine/okinawaSceneMaps';
import { isNearOkinawaShuttleBusOnMap } from '../engine/okinawaShuttleBus';
import { shuttleBusStopForMap } from '../../../data/okinawa/shuttleBus';

export interface OkinawaShuttleTrackerLike {
  x: number;
  z: number;
}

export function useOkinawaShuttleBusProximity(
  tracker: OkinawaShuttleTrackerLike,
  mapId: OkinawaSceneMapId,
  enabled: boolean,
): boolean {
  const [near, setNear] = useState(false);
  const hasStop = Boolean(shuttleBusStopForMap(mapId));

  useEffect(() => {
    if (!enabled || !hasStop) {
      setNear(false);
      return;
    }
    let last = false;
    let frame = 0;
    const tick = () => {
      const next = isNearOkinawaShuttleBusOnMap(mapId, tracker.x, tracker.z);
      if (next !== last) {
        last = next;
        setNear(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, hasStop, mapId, tracker]);

  return near;
}
