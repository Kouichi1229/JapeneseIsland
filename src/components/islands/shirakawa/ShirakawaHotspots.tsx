'use client';

import { useState } from 'react';
import type { ShirakawaInteraction } from '../../../data/shirakawa/interactions';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { shirakawaHeightAt, shirakawaZoneInteractions } from '../../../features/shirakawa/engine/shirakawaSceneMaps';

/** 分區互動熱點：金色光環與浮動標記，點擊即觸發站牌、雪階、大門與點燈開關。 */
export default function ShirakawaHotspots({
  zoneId,
  onSelect,
}: {
  zoneId: ShirakawaZoneId;
  onSelect: (interaction: ShirakawaInteraction) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  return <>
    {shirakawaZoneInteractions(zoneId).map((interaction) => {
      const y = shirakawaHeightAt(zoneId, interaction.x, interaction.z);
      const active = hovered === interaction.id;
      return <group
        key={interaction.id}
        position={[interaction.x, y, interaction.z]}
        onClick={(event) => { event.stopPropagation(); onSelect(interaction); }}
        onPointerOver={(event) => { event.stopPropagation(); setHovered(interaction.id); }}
        onPointerOut={() => setHovered(null)}
      >
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.7, 28]} />
          <meshBasicMaterial color="#FFB84D" transparent opacity={active ? 0.95 : 0.62} depthWrite={false} />
        </mesh>
        <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[active ? 0.26 : 0.2, 0]} />
          <meshStandardMaterial color="#FFD9A0" emissive="#FFB84D" emissiveIntensity={active ? 1.8 : 1.0} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.9, 6]} />
          <meshBasicMaterial color="#FFB84D" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      </group>;
    })}
  </>;
}
