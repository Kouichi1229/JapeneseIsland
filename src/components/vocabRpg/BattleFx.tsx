'use client';

import React from 'react';

export interface BattleFxProps {
  wrongPulse: number;
}

/** 答錯時的紅色暈影；言靈光球、命中爆裂與奧義法陣已改由 3D 場景演出。 */
export function BattleFx({ wrongPulse }: BattleFxProps) {
  return (
    <div className="vrpg-fx-layer" aria-hidden="true">
      {wrongPulse > 0 ? <span key={`wrong-${wrongPulse}`} className="vrpg-wrong-fx" /> : null}
    </div>
  );
}

export default BattleFx;
