'use client';

import React from 'react';

export interface BattleFxProps {
  attackPulse: number;
  hitPulse: number;
  ultimatePulse: number;
  wrongPulse: number;
  crit: boolean;
}

const BURST_ANGLES = Array.from({ length: 12 }, (_, index) => index * 30);

/** 橫越整個寬幅舞台的言靈光球、命中爆裂與奧義法陣（純 DOM／CSS，不佔 3D 預算）。 */
export function BattleFx({ attackPulse, hitPulse, ultimatePulse, wrongPulse, crit }: BattleFxProps) {
  return (
    <div className="vrpg-fx-layer" aria-hidden="true">
      {attackPulse > 0 ? (
        <span key={`orb-${attackPulse}`} className={crit ? 'vrpg-spirit-orb crit' : 'vrpg-spirit-orb'}>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {hitPulse > 0 ? (
        <span key={`burst-${hitPulse}`} className="vrpg-hit-burst">
          {BURST_ANGLES.map((angle) => (
            <i key={angle} style={{ '--a': `${angle}deg` } as React.CSSProperties} />
          ))}
        </span>
      ) : null}
      {ultimatePulse > 0 ? (
        <span key={`ultimate-${ultimatePulse}`} className="vrpg-ultimate-fx">
          <i />
        </span>
      ) : null}
      {wrongPulse > 0 ? <span key={`wrong-${wrongPulse}`} className="vrpg-wrong-fx" /> : null}
    </div>
  );
}

export default BattleFx;
