"use client";

import { useState } from "react";
import * as THREE from "three";

const RING_ROTATION: [number, number, number] = [-Math.PI / 2, 0, 0];

export interface PrefectureMarkerProps {
  x: number;
  z: number;
  color: string;
  selected: boolean;
  dimmed: boolean;
}

/**
 * 單一縣市 marker：低面數圓錐 + 地面圓環。
 *
 * 選取由 JapanMiniatureMap 的「最近 marker」螢幕空間判定處理，因此密集的關東各縣
 * 不需要互相重疊的巨大 hitbox；此元件只提供 hover 回饋（滑鼠）與視覺狀態。
 */
export default function PrefectureMarker({ x, z, color, selected, dimmed }: PrefectureMarkerProps) {
  const [hovered, setHovered] = useState(false);
  const scale = selected ? 1.6 : hovered ? 1.28 : 1;
  const markerColor = selected ? "#f6d365" : dimmed ? "#93a0ad" : color;

  return <group position={[x, 0.06, z]}>
    <mesh position={[0, 0.28, 0]} scale={scale}>
      <coneGeometry args={[0.17, 0.52, 6]} />
      <meshStandardMaterial
        color={markerColor}
        roughness={0.45}
        metalness={0.12}
        emissive={selected ? "#f6d365" : "#000000"}
        emissiveIntensity={selected ? 0.45 : 0}
      />
    </mesh>
    <mesh position={[0, 0.012, 0]} rotation={RING_ROTATION}>
      <ringGeometry args={[0.2, 0.3, 14]} />
      <meshBasicMaterial
        color={markerColor}
        transparent
        opacity={selected ? 0.95 : 0.42}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
    <mesh
      position={[0, 0.2, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[0.34, 8, 6]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </group>;
}
