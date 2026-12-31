'use client';

import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import { shirakawaBusStop } from '../../../data/shirakawa/busRoute';
import {
  SHIRAKAWA_BUS_RIDE_SECONDS,
  shirakawaBusProgress,
  type ShirakawaBusRideState,
} from '../../../features/shirakawa/engine/shirakawaBusRide';
import { GameIcon } from '../../ui/GameIcons';

/** 雪夜接駁巴士轉場：3.4 秒車內過場、廣播字幕與目的地站牌。 */
export default function ShirakawaBusOverlay({
  copy,
  ride,
  onSkip,
}: {
  copy: ShirakawaCopy;
  ride: ShirakawaBusRideState;
  onSkip: () => void;
}) {
  if (ride.phase === 'idle' || !ride.to) return null;
  const stop = shirakawaBusStop(ride.to);
  const progress = shirakawaBusProgress(ride);
  const phaseLabel = ride.phase === 'arriving'
    ? copy.busArriving
    : ride.phase === 'arrived'
      ? copy.busArrived
      : ride.phase === 'boarding'
        ? copy.busDepart
        : copy.busRiding;
  const elapsed = Math.min(SHIRAKAWA_BUS_RIDE_SECONDS, ride.elapsed);

  return <div className="shirakawa-bus-overlay" role="dialog" aria-modal="true" aria-label={copy.busPanelTitle}>
    <div className="shirakawa-bus-cabin" aria-hidden="true">
      <div className="shirakawa-bus-window">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={`bus-snow-${index}`} className="shirakawa-bus-flake" style={{ animationDelay: `${index * 0.35}s` }} />
        ))}
      </div>
      <div className="shirakawa-bus-seat" />
    </div>
    <div className="shirakawa-bus-copy">
      <p className="shirakawa-eyebrow"><GameIcon name="ticket" size={13} /> {copy.busButton}</p>
      <h2>{phaseLabel}</h2>
      <p className="shirakawa-bus-destination"><span lang="ja" className="font-jp">{stop.nameJa}</span> · {copy.zones[ride.to].title}</p>
      <p className="shirakawa-bus-announcement" lang="ja">{stop.announcementJa}</p>
      <div className="shirakawa-bus-meter" aria-hidden="true"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
      <div className="shirakawa-bus-footer">
        <span>{elapsed.toFixed(1)} / {SHIRAKAWA_BUS_RIDE_SECONDS.toFixed(1)}s</span>
        <button type="button" className="shirakawa-secondary" onClick={onSkip}>{copy.busSkip}</button>
      </div>
    </div>
  </div>;
}
