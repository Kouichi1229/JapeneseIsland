'use client';

/**
 * 長椅點擊熱區：每張長椅上方覆蓋一個透明碰撞盒，
 * 玩家直接點 3D 長椅就能坐下，不必先走到提示圈內。
 */
import React from 'react';
import type { OkinawaBenchSpot } from '../../../data/okinawa/benchSpots';

export interface OkinawaBenchHitboxesProps {
  benches: readonly OkinawaBenchSpot[];
  onSit: (benchId: string) => void;
  sittingId: string | null;
}

export const OkinawaBenchHitboxes: React.FC<OkinawaBenchHitboxesProps> = ({ benches, onSit, sittingId }) => (
  <group>
    {benches.map((bench) => (
      <mesh
        key={`bench-hit-${bench.id}`}
        position={[bench.x, bench.baseY + 0.55, bench.z]}
        rotation={[0, bench.rotation, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (sittingId !== bench.id) onSit(bench.id);
        }}
      >
        <boxGeometry args={[bench.width + 0.5, 1.2, 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

export default OkinawaBenchHitboxes;
