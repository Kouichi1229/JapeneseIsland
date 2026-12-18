"use client";

import { useMemo, useState } from "react";
import * as THREE from "three";
import { PUSHPIN_COLORS } from "./regionPalette";

/** 針頭球心高度：JapanMiniatureMap 的螢幕空間選取判定也以此為投影點。 */
export const PUSHPIN_HEAD_Y = 0.58;

const HEAD_GEOMETRY = new THREE.SphereGeometry(0.26, 14, 10);
const NEEDLE_GEOMETRY = new THREE.CylinderGeometry(0.018, 0.055, 0.46, 6);
const NEEDLE_MATERIAL = new THREE.MeshStandardMaterial({ color: "#c6d2db", roughness: 0.26, metalness: 0.88 });
const SHADOW_GEOMETRY = new THREE.CircleGeometry(0.14, 10);
const SHADOW_MATERIAL = new THREE.MeshBasicMaterial({ color: "#2f5568", transparent: true, opacity: 0.22, depthWrite: false });
const HALO_GEOMETRY = new THREE.RingGeometry(0.17, 0.26, 16);
const HALO_MATERIAL = new THREE.MeshBasicMaterial({ color: PUSHPIN_COLORS.selected, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
const HIT_GEOMETRY = new THREE.SphereGeometry(0.46, 6, 4);
const HIT_MATERIAL = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

const headMaterials = new Map<string, THREE.MeshStandardMaterial>();
function headMaterial(color: string) {
  const cached = headMaterials.get(color);
  if (cached) return cached;
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.08,
    emissive: color === PUSHPIN_COLORS.selected ? "#c98a12" : "#3a0703",
    emissiveIntensity: color === PUSHPIN_COLORS.selected ? 0.3 : 0.18,
  });
  headMaterials.set(color, material);
  return material;
}

export interface PrefectureMarkerProps {
  x: number;
  z: number;
  selected: boolean;
  dimmed: boolean;
}

/**
 * 單一縣市大頭針：金屬針尖插在地形上、圓球針頭在上方。
 *
 * 選取由 JapanMiniatureMap 的「最近 marker」螢幕空間判定處理，因此密集的關東各縣
 * 不需要互相重疊的巨大 hitbox；此元件只提供 hover 放大與選取光環。
 */
export default function PrefectureMarker({ x, z, selected, dimmed }: PrefectureMarkerProps) {
  const [hovered, setHovered] = useState(false);
  const color = useMemo(
    () => (selected ? PUSHPIN_COLORS.selected : dimmed ? "#b9c6cf" : PUSHPIN_COLORS.base),
    [dimmed, selected],
  );
  const material = useMemo(() => headMaterial(color), [color]);
  const scale = selected ? 1.3 : hovered ? 1.15 : 1;

  return <group position={[x, 0, z]}>
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={SHADOW_GEOMETRY} material={SHADOW_MATERIAL} />
    <mesh position={[0, 0.23, 0]} geometry={NEEDLE_GEOMETRY} material={NEEDLE_MATERIAL} />
    <mesh position={[0, PUSHPIN_HEAD_Y, 0]} scale={scale} geometry={HEAD_GEOMETRY} material={material} />
    {selected && <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={HALO_GEOMETRY} material={HALO_MATERIAL} />}
    <mesh
      position={[0, PUSHPIN_HEAD_Y, 0]}
      geometry={HIT_GEOMETRY}
      material={HIT_MATERIAL}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    />
  </group>;
}
